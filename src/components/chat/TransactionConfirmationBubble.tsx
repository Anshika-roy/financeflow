import { useState } from 'react';
import type { ChatTransactionConfirmationMessage } from '@/types';
import { addTransaction } from '@/services/transactionService';

interface Props {
  message: ChatTransactionConfirmationMessage;
}

export function TransactionConfirmationBubble({ message }: Props) {
  const [status, setStatus] = useState<'pending' | 'confirmed' | 'cancelled'>(
    message.isConfirmed ? 'confirmed' : message.isCancelled ? 'cancelled' : 'pending'
  );

  const tx = message.transaction;

  const handleConfirm = async () => {
    setStatus('confirmed');
    message.isConfirmed = true;
    
    // Map string category to CategoryKey
    let categoryKey = 'other';
    const desc = tx.category.toLowerCase();
    if (desc.includes('food')) categoryKey = 'food';
    else if (desc.includes('travel')) categoryKey = 'travel';
    else if (desc.includes('fun')) categoryKey = 'fun';
    else if (desc.includes('bill')) categoryKey = 'bills';
    else if (desc.includes('shop')) categoryKey = 'shopping';

    await addTransaction({
      title: tx.description || 'Unknown',
      categoryKey: categoryKey as any,
      category: tx.category || 'Other',
      amount: tx.amount,
      isExpense: tx.type === 'expense',
      day: tx.date || new Date().toISOString().split('T')[0]
    });
  };

  const handleCancel = () => {
    setStatus('cancelled');
    message.isCancelled = true;
  };

  return (
    <div className="flex animate-scale-in flex-col items-start gap-1">
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-bg-elevated-2 px-4 py-3 text-sm text-text-primary">
        <p className="mb-3">{message.content}</p>
        
        <div className="rounded-xl border border-border-subtle bg-bg-elevated-1 p-3">
          <div className="mb-1 text-xs text-text-tertiary">Transaction Details</div>
          <div className="flex justify-between">
            <span className="font-medium text-text-primary">{tx.description}</span>
            <span className={`font-semibold ${tx.type === 'expense' ? 'text-negative' : 'text-positive'}`}>
              {tx.type === 'expense' ? '-' : '+'}₹{tx.amount}
            </span>
          </div>
          <div className="mt-1 flex justify-between text-xs text-text-secondary">
            <span>{tx.category}</span>
            <span>{tx.date}</span>
          </div>
        </div>

        {status === 'pending' && (
          <div className="mt-3 flex gap-2">
            <button 
              onClick={handleConfirm}
              className="flex-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              Add Transaction
            </button>
            <button 
              onClick={handleCancel}
              className="flex-1 rounded-lg border border-border-subtle bg-transparent px-3 py-1.5 text-xs font-semibold text-text-primary transition-colors hover:bg-bg-elevated-1"
            >
              Cancel
            </button>
          </div>
        )}

        {status === 'confirmed' && (
          <div className="mt-2 text-xs text-positive">✓ Transaction added successfully</div>
        )}
        
        {status === 'cancelled' && (
          <div className="mt-2 text-xs text-text-tertiary">✕ Transaction cancelled</div>
        )}
      </div>
    </div>
  );
}
