import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { CategoryKey } from '@/types';
import { CATEGORY_OPTIONS, categoryClasses } from '@/utils/categoryColors';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: { title: string; categoryKey: CategoryKey; amount: number; isExpense: boolean }) => void;
}

export function AddTransactionModal({ isOpen, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState('');
  const [categoryKey, setCategoryKey] = useState<CategoryKey>('food');
  const [amount, setAmount] = useState('');
  const [isExpense, setIsExpense] = useState(true);

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !numericAmount || numericAmount <= 0) return;
    onSubmit({ title: title.trim(), categoryKey, amount: numericAmount, isExpense });
    setTitle('');
    setAmount('');
    setCategoryKey('food');
    setIsExpense(true);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-t-3xl border border-border-subtle bg-bg-elevated-1 p-5 pb-[calc(env(safe-area-inset-bottom)+20px)] md:rounded-3xl md:pb-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">Add Transaction</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-text-tertiary hover:bg-bg-elevated-2 hover:text-text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <div>
            <label htmlFor="tx-title" className="mb-1.5 block text-xs font-medium text-text-tertiary">
              Title
            </label>
            <input
              id="tx-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Zomato"
              required
              className="w-full rounded-xl border border-border-subtle bg-bg-elevated-2 px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tx-amount" className="mb-1.5 block text-xs font-medium text-text-tertiary">
              Amount (\u20B9)
            </label>
            <input
              id="tx-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              required
              className="w-full rounded-xl border border-border-subtle bg-bg-elevated-2 px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-text-tertiary">Category</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const classes = categoryClasses(opt.key);
                const active = categoryKey === opt.key;
                return (
                  <button
                    type="button"
                    key={opt.key}
                    onClick={() => setCategoryKey(opt.key)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? `border-transparent ${classes.chipBg} ${classes.text}`
                        : 'border-border-subtle text-text-secondary hover:bg-bg-elevated-2'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex rounded-xl border border-border-subtle bg-bg-elevated-2 p-1">
            <button
              type="button"
              onClick={() => setIsExpense(true)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                isExpense ? 'bg-negative-dim text-negative' : 'text-text-tertiary'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setIsExpense(false)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
                !isExpense ? 'bg-positive-dim text-positive' : 'text-text-tertiary'
              }`}
            >
              Income
            </button>
          </div>

          <button
            type="submit"
            className="mt-1 rounded-xl bg-gradient-to-r from-brand-primary to-brand-cyan py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            Add Transaction
          </button>
        </form>
      </div>
    </div>
  );
}
