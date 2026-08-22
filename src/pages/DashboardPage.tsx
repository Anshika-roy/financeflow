import { useNavigate } from 'react-router-dom';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { BalanceCard } from '@/components/dashboard/BalanceCard';
import { BudgetCard } from '@/components/dashboard/BudgetCard';
import { CategoriesCard } from '@/components/dashboard/CategoriesCard';
import { AiInsightCard } from '@/components/dashboard/AiInsightCard';
import { useLiveQuery } from 'dexie-react-hooks';
import { loadTransactions } from '@/services/transactionService';
import { db } from '@/services/db';
import type { SpendingCategory, BudgetSummary } from '@/types';

export function DashboardPage() {
  const navigate = useNavigate();

  const transactions = useLiveQuery(() => loadTransactions()) || [];
  const latestInsight = useLiveQuery(() => db.financial_insights.orderBy('created_at').reverse().first());
  const budgets = useLiveQuery(() => db.budgets.toArray()) || [];
  
  const income = transactions.filter(t => !t.isExpense).reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9]/g, '')), 0);
  const expenses = transactions.filter(t => t.isExpense).reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9]/g, '')), 0);
  const balanceSummary = {
    totalBalance: income - expenses,
    income,
    expenses
  };

  const insightToDisplay = latestInsight ? latestInsight.description : (transactions.length === 0 ? "Add your first transaction to get personalized AI insights." : "No AI insights generated yet. AI analyzes patterns after significant transactions.");

  // Compute Categories dynamically
  const categoryMap = new Map<string, { amount: number, key: string }>();
  transactions.filter(t => t.isExpense).forEach(t => {
    const amt = Number(t.amount.replace(/[^0-9]/g, ''));
    if (!categoryMap.has(t.category)) {
      categoryMap.set(t.category, { amount: 0, key: t.categoryKey || t.category.toLowerCase() });
    }
    categoryMap.get(t.category)!.amount += amt;
  });

  const categoriesData: SpendingCategory[] = Array.from(categoryMap.entries()).map(([name, data]) => ({
    key: data.key as any,
    name,
    amount: '\u20B9' + data.amount.toLocaleString('en-IN'),
    percent: expenses > 0 ? Math.round((data.amount / expenses) * 100) : 0,
    colorVar: `cat-${data.key}`
  })).sort((a, b) => b.percent - a.percent);

  // Compute Budgets dynamically
  const budgetLimit = budgets.length > 0 ? budgets.reduce((sum, b) => sum + Number(b.amount), 0) : 0;
  
  // Calculate days left in month
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate();

  const budgetSummary: BudgetSummary = {
    spent: expenses,
    limit: budgetLimit > 0 ? budgetLimit : 20000, // Fallback if no budgets set
    daysLeft
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 md:px-8 md:py-8">
      <DashboardHeader />

      <div className="mt-5 grid grid-cols-1 gap-4 md:mt-8 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
        <div className="md:col-span-2 xl:col-span-2">
          <BalanceCard summary={balanceSummary} />
        </div>
        <div className="xl:row-span-2">
          <BudgetCard summary={budgetSummary} />
        </div>
        <div className="md:col-span-2 xl:col-span-2">
          <CategoriesCard categories={categoriesData} />
        </div>
        <div className="md:col-span-2 xl:col-span-1">
          <AiInsightCard insight={insightToDisplay} onViewDetails={() => navigate('/chat')} />
        </div>
      </div>
    </div>
  );
}
