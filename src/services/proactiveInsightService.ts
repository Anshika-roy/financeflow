import { db } from './db';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '@/lib/supabase';

export async function generateLocalInsights(): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;
  const userId = session.user.id;

  const transactions = await db.transactions.toArray();
  const budgets = await db.budgets.toArray();
  const existingInsights = await db.financial_insights.toArray();

  const newInsights: any[] = [];
  const today = new Date();

  // Helper to check if we already generated a similar insight recently (last 7 days)
  const isDuplicate = (type: string, title: string) => {
    const cutoff = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    return existingInsights.some(i => 
      i.insight_type === type && 
      i.title === title && 
      new Date(i.created_at) > cutoff
    );
  };

  const addInsight = (title: string, desc: string, type: string) => {
    if (isDuplicate(type, title)) return;
    
    newInsights.push({
      id: uuidv4(),
      user_id: userId,
      title,
      description: desc,
      insight_type: type,
      is_read: false,
      created_at: new Date().toISOString()
    });
  };

  const expenses = transactions.filter(t => t.isExpense);
  
  // Rule 1: Unusually large transaction
  if (expenses.length > 5) {
    const amounts = expenses.map(t => Number(t.amount.replace(/[^0-9]/g, '')));
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const stdDev = Math.sqrt(amounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / amounts.length);
    
    const threshold = avg + (3 * stdDev);
    
    const largeTx = expenses.find(t => Number(t.amount.replace(/[^0-9]/g, '')) > threshold);
    if (largeTx) {
      addInsight(
        `Large Transaction Detected`,
        `You recently spent ${largeTx.amount} on ${largeTx.title}. This is unusually high compared to your average spending of ₹${Math.round(avg)}.`,
        'alert'
      );
    }
  }

  // Rule 2: Budget Exceeded or Nearing Limit
  const currentMonthStr = today.toISOString().slice(0, 7); // YYYY-MM
  const currentMonthExpenses = expenses.filter(t => t.day.startsWith(currentMonthStr));
  
  for (const b of budgets) {
    const catExpenses = currentMonthExpenses.filter(t => t.categoryKey === b.category_id || t.category.toLowerCase() === b.category_id);
    const spent = catExpenses.reduce((sum, t) => sum + Number(t.amount.replace(/[^0-9]/g, '')), 0);
    const limit = Number(b.amount);
    
    if (limit > 0) {
      if (spent >= limit) {
        addInsight(`Budget Exceeded`, `You have exceeded your ${b.category_id} budget of ₹${limit}. You spent ₹${spent}.`, 'budget');
      } else if (spent >= limit * 0.9) {
        addInsight(`Budget Nearing Limit`, `You have spent ${Math.round((spent/limit)*100)}% of your ${b.category_id} budget.`, 'budget');
      }
    }
  }

  // Persist new insights locally and queue for upstream sync
  for (const insight of newInsights) {
    await db.financial_insights.put(insight);
    await db.syncQueue.add({
      id: uuidv4(),
      table_name: 'financial_insights',
      operation: 'INSERT',
      record_id: insight.id,
      payload: insight,
      sync_status: 'pending',
      created_at: new Date().toISOString()
    });
  }
}
