import type { ChatMessage } from '@/types';
import { newId, seedMessages } from '@/data/seed';
import { readStorage, writeStorage } from './storage';

const KEY = 'chat_messages';

export function loadMessages(): ChatMessage[] {
  return readStorage<ChatMessage[]>(KEY, [
    { id: newId(), type: 'text', fromUser: false, content: "Hi! \u{1F44B}\nI am FinanceFlow AI. Ask me about your spending or tell me to add a transaction." }
  ]);
}

export function saveMessages(messages: ChatMessage[]): void {
  writeStorage(KEY, messages);
}

import type { AIResponse } from '@/types';
import { loadTransactions } from './transactionService';

// Dev-only logging mechanism
function logAiInteraction(input: string, response: AIResponse) {
  if (import.meta.env.DEV) {
    console.log(`[AI Logger] ${new Date().toISOString()}`);
    console.log(`Input: "${input}"`);
    console.log(`Detected Intent: ${response.intent}`);
    console.log(`Requires Confirmation: ${response.requires_confirmation}`);
    console.log(`Response:`, response);
  }
}

export async function getAssistantReply(userText: string): Promise<AIResponse> {
  const lowerText = userText.toLowerCase();
  const transactions = await loadTransactions();
  const expenses = transactions.filter(t => t.isExpense);
  const income = transactions.filter(t => !t.isExpense);
  
  const totalExpense = expenses.reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9]/g, '')), 0);
  const totalIncome = income.reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9]/g, '')), 0);
  const balance = totalIncome - totalExpense;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayTotal = expenses.filter(t => t.day === todayStr)
    .reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9]/g, '')), 0);
    
  const sums: Record<string, number> = {};
  expenses.forEach(t => {
    sums[t.category] = (sums[t.category] || 0) + Number(t.amount.replace(/[^0-9]/g, ''));
  });
  const sortedCats = Object.entries(sums).sort((a, b) => b[1] - a[1]);
  const topCategories = sortedCats.slice(0, 3).map(c => ({ name: c[0], amount: c[1] }));
  
  // 1. Check deterministic intents offline
  let localAnswer = null;

  if (lowerText.includes('balance')) {
    localAnswer = `Your current balance is ₹${balance.toLocaleString('en-IN')}.`;
  } else if (lowerText.includes('spend this month')) {
    localAnswer = `You have spent ₹${totalExpense.toLocaleString('en-IN')} so far this month.`;
  } else if (lowerText.includes('spend on food')) {
    const foodTotal = expenses.filter(t => t.categoryKey === 'food')
      .reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9]/g, '')), 0);
    localAnswer = `You have spent ₹${foodTotal.toLocaleString('en-IN')} on food.`;
  } else if (lowerText.includes('where did i spend the most')) {
    if (sortedCats.length > 0) {
      localAnswer = `You spent the most on ${sortedCats[0][0]} (₹${sortedCats[0][1].toLocaleString('en-IN')}).`;
    } else {
      localAnswer = `You haven't spent anything yet.`;
    }
  } else if (lowerText.includes('spend today')) {
    localAnswer = `You have spent ₹${todayTotal.toLocaleString('en-IN')} today.`;
  }

  if (localAnswer) {
    return {
      intent: "financial_question",
      message: localAnswer,
      transaction: null,
      requires_confirmation: false
    };
  }

  // 2. Build context for AI
  const financialContext = {
    period: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    income: totalIncome,
    expenses: totalExpense,
    balance: balance,
    todayExpenses: todayTotal,
    topCategories: topCategories,
    transactionCount: transactions.length,
    largestExpenses: [] // Optional
  };

  // 3. Fallback to real AI Service for advisory queries and transaction intents
  const { askFinancialAI } = await import('./aiService');
  let aiReply = await askFinancialAI(userText, financialContext);
  
  // 4. Deterministic validation layer for transaction creation
  if (aiReply.intent === "transaction_create" && aiReply.transaction) {
    const t = aiReply.transaction;
    const amount = Number(t.amount);
    
    // Validate rules
    const isValidAmount = !isNaN(amount) && amount > 0;
    const isValidType = t.type === 'expense' || t.type === 'income';
    const isValidDate = !isNaN(Date.parse(t.date));
    const hasCategory = !!t.category;
    
    if (!isValidAmount || !isValidType || !isValidDate || !hasCategory) {
      // Fallback if AI produced a malformed transaction
      aiReply = {
        intent: "clarification",
        message: "I couldn't quite understand the transaction details. Could you provide the exact amount and category?",
        transaction: null,
        requires_confirmation: false
      };
    } else {
      // Force confirmation true for safety
      aiReply.requires_confirmation = true;
    }
  }

  logAiInteraction(userText, aiReply);
  return aiReply;
}

export function resetChat(): ChatMessage[] {
  const fresh: ChatMessage[] = [
    { id: newId(), type: 'text', fromUser: false, content: "Hi! \u{1F44B}\nI am FinanceFlow AI. Ask me about your spending or tell me to add a transaction." }
  ];
  saveMessages(fresh);
  return fresh;
}

export { newId };
