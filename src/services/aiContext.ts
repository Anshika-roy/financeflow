import type { Transaction } from '@/types';
import { getMonthlySummary, getPreviousMonthSummary, getCategoryBreakdown } from './financialAnalytics';
import { detectAnomalies } from './anomalyService';
import { forecastSpending } from './forecastService';

// Builds a compact context to send to the AI without raw transactions
export function buildAIContext(transactions: Transaction[], date: Date = new Date()) {
  const currentMonth = getMonthlySummary(transactions, date);
  const prevMonth = getPreviousMonthSummary(transactions, date);
  const breakdown = getCategoryBreakdown(transactions, date).slice(0, 4); // Top 4 to save tokens
  const forecast = forecastSpending(transactions, date);
  const anomalies = detectAnomalies(transactions).slice(0, 3); // Top 3 anomalies max
  
  // Expose a few recent transactions if explicitly needed for context, but keep it minimal
  const recent = [...transactions].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5);

  return {
    date: date.toISOString().split('T')[0],
    currentMonth: {
      income: currentMonth.income,
      expenses: currentMonth.expenses,
      balance: currentMonth.balance,
      averageDailySpending: currentMonth.averageDailySpending
    },
    previousMonth: {
      expenses: prevMonth.expenses
    },
    topCategories: breakdown,
    forecast: {
      projectedExpenses: forecast.projectedExpenses,
      confidence: forecast.confidence
    },
    anomalies: anomalies.map(a => ({ reason: a.reason, severity: a.severity })),
    recentTransactions: recent.map(t => ({ amount: t.amount, category: t.category, date: t.day, type: t.isExpense ? "expense" : "income" }))
  };
}
