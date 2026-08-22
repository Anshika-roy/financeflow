// Mirrors app/src/main/java/com/moneyai/app/data/Models.kt from the Android source.

export type ChatMessage = ChatTextMessage | ChatSpendingSummaryMessage | ChatTransactionConfirmationMessage;

export interface ChatTextMessage {
  id: string;
  type: 'text';
  fromUser: boolean;
  content: string;
}

export interface ChatSpendingSummaryMessage {
  id: string;
  type: 'summary';
  fromUser: false;
  rangeLabel: string;
  dateRange: string;
  totalSpent: string;
  dailyAverage: string;
  highestSpend: string;
  insight: string;
}

export interface PendingTransaction {
  amount: number;
  type: "expense" | "income";
  category: string;
  description: string;
  date: string;
}

export interface ChatTransactionConfirmationMessage {
  id: string;
  type: 'transaction_confirmation';
  fromUser: false;
  content: string; // E.g., "I found an expense of ₹350 for lunch."
  transaction: PendingTransaction;
  isConfirmed?: boolean;
  isCancelled?: boolean;
}

export type AiIntent = "financial_question" | "transaction_create" | "advice" | "clarification" | "unknown";

export interface AIResponse {
  intent: AiIntent;
  message: string;
  transaction: PendingTransaction | null;
  requires_confirmation: boolean;
}

export interface UserAIPreferences {
  language: string;
  currency: string;
  responseStyle: "simple" | "detailed";
  adviceLevel: "none" | "moderate" | "strict";
  preferredCategories: CategoryKey[];
  financialGoals: string[];
}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  avatar_url: string | null;
  preferences: UserAIPreferences;
  created_at: string;
  updated_at: string;
}

export interface SuggestionChip {
  label: string;
}

export type CategoryKey = 'food' | 'travel' | 'fun' | 'shopping' | 'bills';

export interface SpendingCategory {
  key: CategoryKey;
  name: string;
  amount: string;
  percent: number;
  colorVar: string; // tailwind color token, e.g. 'cat-food'
}

export interface Transaction {
  id: string;
  title: string;
  category: string;
  categoryKey: CategoryKey;
  amount: string;
  isExpense: boolean;
  time: string;
  /** ISO day string, e.g. "2026-08-07" */
  day: string;
}

export type DayMarker = 'none' | 'income' | 'expense' | 'both';

export interface CalendarDay {
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  marker: DayMarker;
}

export interface BalanceSummary {
  totalBalance: number;
  income: number;
  expenses: number;
}

export interface BudgetSummary {
  spent: number;
  limit: number;
  daysLeft: number;
}
