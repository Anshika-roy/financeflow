import type { Transaction } from '@/types';
import { getMonthlySummary } from './financialAnalytics';

export type Confidence = "low" | "medium" | "high";

export interface ForecastResult {
  projectedExpenses: number;
  confidence: Confidence;
  explanation: string;
}

export function forecastSpending(transactions: Transaction[], date: Date = new Date()): ForecastResult {
  const summary = getMonthlySummary(transactions, date);
  const currentDay = date.getDate();
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const remainingDays = daysInMonth - currentDay;

  // Need at least a few days of data for a medium/high confidence forecast
  let confidence: Confidence = "low";
  let explanation = "Not enough data in the current month to generate a reliable forecast.";
  
  if (currentDay > 20) {
    confidence = "high";
    explanation = "Based on your spending rate late in the month, this forecast is highly confident.";
  } else if (currentDay >= 7) {
    confidence = "medium";
    explanation = "Based on your current average daily spending, here is your estimated monthly total.";
  } else if (currentDay < 7 && summary.averageDailySpending > 0) {
    explanation = "It is early in the month. This estimate may fluctuate as you log more transactions.";
  }

  const projectedExpenses = summary.expenses + (summary.averageDailySpending * remainingDays);

  return {
    projectedExpenses,
    confidence,
    explanation
  };
}
