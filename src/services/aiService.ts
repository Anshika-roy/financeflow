import { supabase } from '@/lib/supabase';
import type { AIResponse } from '@/types';
import { defaultAiProvider } from './aiProvider';

export async function askFinancialAI(message: string, financialContext: any): Promise<AIResponse> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return {
        intent: "unknown",
        message: "You need to be logged in to ask the AI assistant.",
        transaction: null,
        requires_confirmation: false
      };
    }

    return await defaultAiProvider.generateResponse(message, financialContext);
  } catch (err) {
    console.error("AI Service Exception:", err);
    return {
      intent: "unknown",
      message: "AI is temporarily unavailable. I can still show your spending and balance from your saved transactions offline.",
      transaction: null,
      requires_confirmation: false
    };
  }
}
