
import { db } from './db';
import { supabase } from '@/lib/supabase';

// This is a simple online checker. Real PWA would listen to 'online'/'offline' events.
export const isOnline = () => navigator.onLine;

export async function hydrateDownstream() {
  if (!isOnline()) return;

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;

  try {
    // 1. Fetch categories
    const { data: cats, error: catError } = await supabase.from('categories').select('*');
    if (!catError && cats) {
      await db.categories.bulkPut(cats);
    }
    
    // 2. Fetch budgets
    const { data: budgets, error: budError } = await supabase.from('budgets').select('*');
    if (!budError && budgets) {
      await db.budgets.bulkPut(budgets);
    }

    // 3. Fetch transactions
    const { data: txs, error: txError } = await supabase.from('transactions').select('*');
    if (!txError && txs) {
      // Do not overwrite pending local changes. We filter out ones that exist in syncQueue.
      const pendingTxOp = await db.syncQueue.where('table_name').equals('transactions').toArray();
      const pendingTxIds = new Set(pendingTxOp.map(op => op.record_id));
      
      const safeTxs = txs.filter(tx => !pendingTxIds.has(tx.id)).map(tx => {
        // Resolve category name locally since we just synced them
        const localCat = cats?.find(c => c.id === tx.category_id);
        const catName = localCat?.name || 'Other';
        const catKey = localCat?.name?.toLowerCase().replace(/\\s+/g, '') || 'other';

        return {
          id: tx.id,
          title: tx.description,
          category: catName,
          categoryKey: catKey as any,
          amount: (tx.type === 'expense' ? '-' : '+') + '\u20B9' + tx.amount,
          isExpense: tx.type === 'expense',
          time: new Date(tx.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
          day: tx.transaction_date
        };
      });
      await db.transactions.bulkPut(safeTxs);
    }

    // 4. Fetch financial insights
    const { data: insights, error: inError } = await supabase.from('financial_insights').select('*');
    if (!inError && insights) {
      await db.financial_insights.bulkPut(insights);
    }

    // 5. Fetch profile
    const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('user_id', session.user.id).single();
    if (!profileError && profile) {
      const pendingProfileOp = await db.syncQueue.where('table_name').equals('profiles').toArray();
      if (pendingProfileOp.length === 0) {
        await db.profiles.put(profile);
      }
    }
  } catch (err) {
    console.error('Downstream hydration error', err);
  }
}

export async function processSyncQueue() {
  if (!isOnline()) return;

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return; // User must be logged in to sync

  // Get pending operations
  const pending = await db.syncQueue.where('sync_status').equals('pending').toArray();
  if (pending.length === 0) return;

  for (const op of pending) {
    try {
      if (op.operation === 'INSERT' || op.operation === 'UPDATE') {
        const payloadWithUser = {
          ...op.payload,
          user_id: session.user.id
        };

        const { error } = await supabase
          .from(op.table_name)
          .upsert(payloadWithUser);

        if (error) throw error;
      } else if (op.operation === 'DELETE') {
        const { error } = await supabase
          .from(op.table_name)
          .delete()
          .eq('id', op.record_id);

        if (error) throw error;
      }

      await db.syncQueue.delete(op.id);
    } catch (err: any) {
      console.error('Sync error:', err);
      await db.syncQueue.update(op.id, {
        sync_status: 'failed',
        error_message: err.message
      });
    }
  }
}

// Add a listener to run sync when coming online
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    processSyncQueue();
    hydrateDownstream();
  });
}
