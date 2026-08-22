import Dexie, { Table } from 'dexie';
import type { Transaction, UserProfile } from '@/types';

export class FinanceFlowDB extends Dexie {
  transactions!: Table<Transaction, string>;
  categories!: Table<any, string>;
  budgets!: Table<any, string>;
  syncQueue!: Table<SyncOperation, string>; // For Phase 5
  financial_insights!: Table<FinancialInsight, string>; // For Phase 8
  profiles!: Table<UserProfile, string>; // For Phase 11

  constructor() {
    super('FinanceFlowDB');
    this.version(4).stores({
      transactions: 'id, day, categoryKey',
      categories: 'id, type',
      budgets: 'id, category_id',
      syncQueue: 'id, table_name, operation, sync_status',
      financial_insights: 'id, created_at, is_read',
      profiles: 'user_id'
    });
  }
}

export interface SyncOperation {
  id: string; // UUID
  table_name: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  record_id: string;
  payload: any;
  sync_status: 'pending' | 'failed';
  error_message?: string;
  created_at: string;
}

export interface FinancialInsight {
  id: string;
  user_id: string;
  title: string;
  description: string;
  insight_type: string;
  is_read: boolean;
  created_at: string;
}

export const db = new FinanceFlowDB();
