export type BudgetStatus = "normal" | "approaching_limit" | "likely_over_budget" | "over_budget";

export interface BudgetPacing {
  budgetUsed: number;
  budgetRemaining: number;
  percentageUsed: number;
  projectedOverUnder: number;
  daysRemaining: number;
  status: BudgetStatus;
}

export interface SavingsGoalMetrics {
  remainingAmount: number;
  daysRemaining: number;
  requiredMonthlySavings: number;
  requiredWeeklySavings: number;
}

export function analyzeBudget(spent: number, limit: number, date: Date = new Date()): BudgetPacing {
  const currentDay = date.getDate();
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const daysRemaining = daysInMonth - currentDay;
  
  const percentageUsed = limit > 0 ? spent / limit : 0;
  const budgetRemaining = limit - spent;
  
  const avgDailySpent = currentDay > 0 ? spent / currentDay : 0;
  const projectedTotal = avgDailySpent * daysInMonth;
  const projectedOverUnder = projectedTotal - limit;

  let status: BudgetStatus = "normal";
  
  if (spent >= limit) {
    status = "over_budget";
  } else if (projectedTotal > limit) {
    status = "likely_over_budget";
  } else if (percentageUsed > 0.85) {
    status = "approaching_limit";
  }

  return {
    budgetUsed: spent,
    budgetRemaining,
    percentageUsed,
    projectedOverUnder,
    daysRemaining,
    status
  };
}

export function analyzeSavingsGoal(targetAmount: number, currentSaved: number, targetDate: Date, currentDate: Date = new Date()): SavingsGoalMetrics {
  const remainingAmount = Math.max(0, targetAmount - currentSaved);
  
  const timeDiff = targetDate.getTime() - currentDate.getTime();
  const daysRemaining = Math.max(0, Math.ceil(timeDiff / (1000 * 3600 * 24)));
  
  const monthsRemaining = daysRemaining / 30.44; // average days in a month
  const weeksRemaining = daysRemaining / 7;

  return {
    remainingAmount,
    daysRemaining,
    requiredMonthlySavings: monthsRemaining > 0 ? remainingAmount / monthsRemaining : remainingAmount,
    requiredWeeklySavings: weeksRemaining > 0 ? remainingAmount / weeksRemaining : remainingAmount
  };
}
