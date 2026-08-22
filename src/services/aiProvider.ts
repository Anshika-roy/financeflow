import type { AIResponse } from '@/types';
import { supabase } from '@/lib/supabase';

/**
 * Interface defining the AI Provider structure.
 * This ensures FinanceFlow is not permanently tied to one specific model backend.
 */
export interface AIProvider {
  generateResponse(input: string, context: Record<string, any>): Promise<AIResponse>;
}

/**
 * Implementation of the AI Provider using Supabase Edge Functions.
 * The Edge Function securely holds the actual OpenAI/Provider API keys.
 */
export class EdgeFunctionAIProvider implements AIProvider {
  async generateResponse(input: string, context: Record<string, any>): Promise<AIResponse> {
    try {
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: input,
          financialContext: context,
        },
      });

      if (error) {
        throw new Error(`Edge Function Error: ${error.message}`);
      }

      return data as AIResponse;
    } catch (e) {
      console.error('AI Provider Error:', e);
      return {
        intent: "unknown",
        message: "I'm having trouble connecting to my AI service right now. Please try again later.",
        transaction: null,
        requires_confirmation: false
      };
    }
  }
}

// Export a singleton instance of the default provider
export const defaultAiProvider = new EdgeFunctionAIProvider();
