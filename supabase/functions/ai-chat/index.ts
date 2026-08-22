import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: { headers: { Authorization: req.headers.get('Authorization')! } },
      }
    )

    // 1 & 2 & 3: Require auth, never trust user_id from browser, get from JWT
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser()

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { message, financialContext } = await req.json()

    if (!message || typeof message !== 'string') {
      return new Response(JSON.stringify({ error: 'Message is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Phase 13: Deployment Safety Limits
    if (message.length > 1000) {
      return new Response(JSON.stringify({ error: 'Message is too long' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const openAiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAiApiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    // Phase 11: Fetch user preferences securely
    const { data: profile } = await supabaseClient.from('profiles').select('preferences').eq('user_id', user.id).single();
    const prefs = profile?.preferences || {};

    const systemPrompt = `You are FinanceFlow AI, a helpful and concise financial assistant.
You have been provided with the user's verified, offline-first financial context:
${JSON.stringify(financialContext)}

User Preferences:
- Language: ${prefs.language || 'en'}
- Currency: ${prefs.currency || 'INR'}
- Response Style: ${prefs.responseStyle || 'simple'}
- Advice Level: ${prefs.adviceLevel || 'moderate'}
- Financial Goals: ${(prefs.financialGoals || []).join(', ')}

IMPORTANT AI RULES (Priority Order):
1. Safety and correctness.
2. Never fabricate financial facts. Never invent transactions. Never output an imaginary transaction ID.
3. Follow structured JSON schema.
4. Use financialContext as the source of financial facts. If the context doesn't contain enough information, explicitly say that.
5. Transaction creation always requires confirmation. Never make a transaction creation response with requires_confirmation=false. Never claim a transaction was created before confirmation. Never modify data directly.
6. Ask clarification questions when information is missing. If amount is missing, ask for the amount. If transaction type is unclear, ask for clarification. If category is unclear, infer only when highly obvious; otherwise ask.
7. Give useful but cautious financial advice. Advice must be clearly presented as advice, not fact. Do not provide guarantees about financial outcomes.

You MUST respond strictly with a JSON object exactly matching this interface:
{
  "intent": "financial_question" | "transaction_create" | "advice" | "budget_question" | "spending_analysis" | "unknown",
  "message": "Human-readable response or advice",
  "transaction": {
    "amount": number,
    "type": "expense" | "income",
    "category": "string (e.g. 'Food', 'Travel')",
    "description": "string",
    "date": "YYYY-MM-DD"
  } | null,
  "requires_confirmation": boolean
}

For "transaction_create", fill out the "transaction" object and set "requires_confirmation" to true.
For other intents, leave "transaction" as null and "requires_confirmation" as false.`;

    const finetunedModel = Deno.env.get('OPENAI_FINETUNED_MODEL');
    let targetModel = finetunedModel || 'gpt-4o-mini';

    let openAiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: targetModel,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!openAiResponse.ok && finetunedModel) {
      console.warn(`Fine-tuned model ${finetunedModel} failed. Falling back to gpt-4o-mini.`);
      openAiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openAiApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
          ],
          response_format: { type: "json_object" }
        })
      });
    }

    if (!openAiResponse.ok) {
      const errorText = await openAiResponse.text();
      throw new Error(`OpenAI API error: ${openAiResponse.status} - ${errorText}`);
    }

    const aiResult = await openAiResponse.json();
    const rawContent = aiResult.choices[0].message.content;
    let parsedContent;
    try {
      parsedContent = JSON.parse(rawContent);
    } catch(e) {
      parsedContent = {
        intent: "unknown",
        message: "I had trouble understanding that.",
        transaction: null,
        requires_confirmation: false
      };
    }

    return new Response(JSON.stringify(parsedContent), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error: any) {
    // 10 & 11: Handle errors safely without leaking secrets
    console.error('AI Chat Error:', error.message);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})
