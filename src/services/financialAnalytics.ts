import type { Transaction, CategoryKey } from '@/types';

export interface FinancialSummary {
  income: number;
  expenses: number;
  balance: number;
  savingsRate: number;
  averageDailySpending: number;
  projectedMonthlySpending: number;
}

export interface CategoryBreakdown {
  category: CategoryKey | string;
  amount: number;
  percentage: number;
}

export interface MonthComparison {
  currentAmount: number;
  previousAmount: number;
  absoluteDifference: number;
  percentageDifference: number | null;
}

// Helper to convert localized amount strings back to numbers
function parseAmount(amountStr: string): number {
  return Number(amountStr.replace(/[^0-9.-]+/g, ''));
}

function filterByMonth(transactions: Transaction[], date: Date): Transaction[] {
  const targetMonth = date.getMonth();
  const targetYear = date.getFullYear();
  return transactions.filter(t => {
    const d = new Date(t.day);
    return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
  });
}

export function getMonthlySummary(transactions: Transaction[], date: Date = new Date()): FinancialSummary {
  const monthlyTx = filterByMonth(transactions, date);
  let income = 0;
  let expenses = 0;
  
  monthlyTx.forEach(t => {
    const amt = parseAmount(t.amount);
    if (t.isExpense) expenses += amt;
    else income += amt;
  });

  const balance = income - expenses;
  const savingsRate = income > 0 ? (income - expenses) / income : 0;
  
  const currentDay = date.getDate();
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  
  const averageDailySpending = currentDay > 0 ? expenses / currentDay : 0;
  const projectedMonthlySpending = averageDailySpending * daysInMonth;

  return {
    income,
    expenses,
    balance,
    savingsRate,
    averageDailySpending,
    projectedMonthlySpending
  };
}

export function getPreviousMonthSummary(transactions: Transaction[], currentDate: Date = new Date()): FinancialSummary {
  const prevDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  return getMonthlySummary(transactions, prevDate);
}

export function getCategoryBreakdown(transactions: Transaction[], date: Date = new Date()): CategoryBreakdown[] {
  const monthlyTx = filterByMonth(transactions, date).filter(t => t.isExpense);
  const total = monthlyTx.reduce((sum, t) => sum + parseAmount(t.amount), 0);
  
  if (total === 0) return [];

  const catMap = new Map<string, number>();
  monthlyTx.forEach(t => {
    catMap.set(t.category, (catMap.get(t.category) || 0) + parseAmount(t.amount));
  });

  const breakdown: CategoryBreakdown[] = [];
  catMap.forEach((amt, cat) => {
    breakdown.push({
      category: cat,
      amount: amt,
      percentage: amt / total
    });
  });
  
  return breakdown.sort((a, b) => b.amount - a.amount);
}

export function getCategoryTrend(transactions: Transaction[], category: string, date: Date = new Date()): MonthComparison {
  const currMonthly = filterByMonth(transactions, date).filter(t => t.isExpense && t.category === category);
  const prevDate = new Date(date.getFullYear(), date.getMonth() - 1, 1);
  const prevMonthly = filterByMonth(transactions, prevDate).filter(t => t.isExpense && t.category === category);

  const currAmount = currMonthly.reduce((sum, t) => sum + parseAmount(t.amount), 0);
  const prevAmount = prevMonthly.reduce((sum, t) => sum + parseAmount(t.amount), 0);
  
  const absoluteDifference = currAmount - prevAmount;
  let percentageDifference = null;
  if (prevAmount > 0) {
    percentageDifference = absoluteDifference / prevAmount;
  }

  return {
    currentAmount: currAmount,
    previousAmount: prevAmount,
    absoluteDifference,
    percentageDifference
  };
}

export function getLargestTransactions(transactions: Transaction[], limit: number = 5): Transaction[] {
  return [...transactions]
    .filter(t => t.isExpense)
    .sort((a, b) => parseAmount(b.amount) - parseAmount(a.amount))
    .slice(0, limit);
}
