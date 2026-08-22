import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Using Deno for Supabase Edge Functions

serve(async (req) => {
  // CORS Headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }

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

    // Get the user making the request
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

    // Initialize Service Role client to bypass RLS for data aggregation, 
    // BUT strictly filter by the authenticated user's ID to ensure security.
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 1. Fetch user data securely
    const { data: transactions, error: txError } = await supabaseAdmin
      .from('transactions')
      .select('amount, type, category_id, transaction_date')
      .eq('user_id', user.id)
      .order('transaction_date', { ascending: false })
      .limit(100);

    if (txError) throw txError;

    // 2. Sanitize and aggregate (Do not send PII or raw descriptions)
    let totalIncome = 0;
    let totalExpense = 0;
    const categorySpending: Record<string, number> = {};

    transactions.forEach(tx => {
      const amount = parseFloat(tx.amount);
      if (tx.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;
        categorySpending[tx.category_id] = (categorySpending[tx.category_id] || 0) + amount;
      }
    });

    const sanitizedData = {
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
      categorySpending
    };

    // 3. Call AI Service (e.g. OpenAI)
    const openAiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAiApiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const systemPrompt = `You are a financial advisor analyzing a user's spending data: ${JSON.stringify(sanitizedData)}.
Generate exactly one useful financial insight based on this data. It should be one of these types:
- unusually high spending
- category overspending
- budget progress
- spending trends
- savings opportunities
- recurring expense patterns

STRICT RULES:
1. Do not invent any financial statistics. Only use the data provided.
2. If there is no data or insufficient data (e.g., $0 income and expenses), return a polite "insufficient_data" message.
3. Do not assume or hallucinate any numbers or categories.

Respond strictly with a JSON object in this format:
{
  "title": "Short title of the insight",
  "description": "The detailed insight message",
  "insight_type": "type of insight (e.g. 'savings', 'alert', 'summary')"
}`;

    const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt }
        ],
        response_format: { type: "json_object" }
      })
    });
    
    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      throw new Error(`OpenAI API error: ${aiResponse.status} - ${errorText}`);
    }

    const aiResult = await aiResponse.json();
    const rawContent = aiResult.choices[0].message.content;
    let parsedInsight;
    try {
      parsedInsight = JSON.parse(rawContent);
    } catch(e) {
      parsedInsight = {
        title: "Weekly Spending Overview",
        description: `Based on your recent transactions, your net balance is ₹${sanitizedData.net}.`,
        insight_type: "summary"
      };
    }

    const insightTitle = parsedInsight.title || 'Weekly Spending Overview';
    const insightText = parsedInsight.description || `Based on your recent transactions, your net balance is ₹${sanitizedData.net}.`;
    const insightType = parsedInsight.insight_type || 'summary';

    // 4. Save Insight to Database
    const { error: insertError } = await supabaseAdmin
      .from('financial_insights')
      .insert({
        user_id: user.id,
        title: insightTitle,
        description: insightText,
        insight_type: insightType,
        is_read: false
      });

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({ message: 'Insight generated successfully', data: insightText, title: insightTitle }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error: any) {
    console.error('Insight generation error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
