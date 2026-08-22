import type { Transaction } from '@/types';

export type Severity = "low" | "medium" | "high";

export interface AnomalyResult {
  transactionId: string;
  reason: string;
  severity: Severity;
}

function parseAmount(amountStr: string): number {
  return Number(amountStr.replace(/[^0-9.-]+/g, ''));
}

export function detectAnomalies(transactions: Transaction[]): AnomalyResult[] {
  const anomalies: AnomalyResult[] = [];
  const expenses = transactions.filter(t => t.isExpense);
  
  if (expenses.length < 5) {
    return anomalies; // Not enough data for statistical significance
  }

  // Group by category to find historical averages
  const categoryStats = new Map<string, { sum: number; count: number; values: number[] }>();
  
  expenses.forEach(t => {
    const amt = parseAmount(t.amount);
    if (!categoryStats.has(t.category)) {
      categoryStats.set(t.category, { sum: 0, count: 0, values: [] });
    }
    const stat = categoryStats.get(t.category)!;
    stat.sum += amt;
    stat.count += 1;
    stat.values.push(amt);
  });

  const catAverages = new Map<string, { mean: number; stdDev: number; count: number }>();
  categoryStats.forEach((stat, cat) => {
    const mean = stat.sum / stat.count;
    let variance = 0;
    if (stat.count > 1) {
      variance = stat.values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (stat.count - 1);
    }
    const stdDev = Math.sqrt(variance);
    catAverages.set(cat, { mean, stdDev, count: stat.count });
  });

  // Check recent transactions (last 30 days roughly) for anomalies
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentExpenses = expenses.filter(t => new Date(t.day) >= thirtyDaysAgo);

  recentExpenses.forEach(t => {
    const amt = parseAmount(t.amount);
    const stats = catAverages.get(t.category);
    
    if (stats && stats.count >= 3 && stats.stdDev > 0) {
      const zScore = (amt - stats.mean) / stats.stdDev;
      
      if (zScore > 2.5) {
        anomalies.push({
          transactionId: t.id,
          reason: `Unusually high compared with your previous spending in ${t.category}.`,
          severity: zScore > 4 ? "high" : (zScore > 3 ? "medium" : "low")
        });
      }
    }
  });

  return anomalies;
}
