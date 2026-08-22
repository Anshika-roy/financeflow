import type { Transaction, CategoryKey } from '@/types';
import { seedTransactions } from '@/data/seed';
import { db } from './db';
import { v4 as uuidv4 } from 'uuid';

import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export async function initializeSeedData() {
  const isAuth = isSupabaseConfigured();
  if (isAuth) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) return; // Do not seed fake data for authenticated users
  }

  const count = await db.transactions.count();
  if (count === 0) {
    const seeded = seedTransactions();
    await db.transactions.bulkAdd(seeded);
  }
}

export async function loadTransactions(): Promise<Transaction[]> {
  await initializeSeedData();
  const txs = await db.transactions.toArray();
  return txs.reverse();
}

export function transactionsForDay(transactions: Transaction[], isoDay: string): Transaction[] {
  return transactions.filter((t) => t.day === isoDay);
}

export interface NewTransactionInput {
  title: string;
  categoryKey: CategoryKey;
  category: string;
  amount: number;
  isExpense: boolean;
  day: string;
}

export async function addTransaction(input: NewTransactionInput): Promise<Transaction> {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const formattedAmount = `${input.isExpense ? '-' : '+'}\u20B9${input.amount.toLocaleString('en-IN')}`;

  const next: Transaction = {
    id: uuidv4(),
    title: input.title,
    category: input.category,
    categoryKey: input.categoryKey,
    amount: formattedAmount,
    isExpense: input.isExpense,
    time,
    day: input.day
  };

  await db.transactions.add(next);
  
  // Phase 5: Add to sync queue
  await db.syncQueue.add({
    id: uuidv4(),
    table_name: 'transactions',
    operation: 'INSERT',
    record_id: next.id,
    payload: {
      id: next.id,
      amount: input.amount.toString(),
      type: input.isExpense ? 'expense' : 'income',
      description: input.title,
      transaction_date: input.day,
      category_id: input.categoryKey,
      sync_status: 'pending'
    },
    sync_status: 'pending',
    created_at: now.toISOString()
  });

  // Phase 12: Trigger proactive local heuristic checks
  const { generateLocalInsights } = await import('./proactiveInsightService');
  await generateLocalInsights();

  return next;
}

export async function deleteTransaction(id: string): Promise<void> {
  await db.transactions.delete(id);
  
  await db.syncQueue.add({
    id: uuidv4(),
    table_name: 'transactions',
    operation: 'DELETE',
    record_id: id,
    payload: null,
    sync_status: 'pending',
    created_at: new Date().toISOString()
  });
}

export async function editTransaction(id: string, updates: Partial<Transaction>): Promise<void> {
  await db.transactions.update(id, updates);
  
  // Need to get the updated transaction to send the full payload or partial
  const updated = await db.transactions.get(id);
  if (!updated) return;

  await db.syncQueue.add({
    id: uuidv4(),
    table_name: 'transactions',
    operation: 'UPDATE',
    record_id: id,
    payload: {
      id: updated.id,
      amount: Number(updated.amount.toString().replace(/[^0-9-]/g, '')),
      type: updated.isExpense ? 'expense' : 'income',
      category_id: null,
      description: updated.title,
      transaction_date: updated.day,
      payment_method: null,
      notes: null,
      sync_status: 'synced',
    },
    sync_status: 'pending',
    created_at: new Date().toISOString()
  });
}

