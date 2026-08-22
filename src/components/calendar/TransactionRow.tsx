import type { Transaction } from '@/types';
import { categoryClasses } from '@/utils/categoryColors';
import { CATEGORY_ICONS } from '@/utils/categoryIcons';

export function TransactionRow({ transaction }: { transaction: Transaction }) {
  const classes = categoryClasses(transaction.categoryKey);
  const Icon = CATEGORY_ICONS[transaction.categoryKey];

  return (
    <div className="flex animate-scale-in items-center gap-3 rounded-2xl border border-border-subtle bg-bg-elevated-1 p-3.5">
      <div className={`flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl ${classes.chipBg}`}>
        <Icon size={18} className={classes.text} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text-primary">{transaction.title}</p>
        <p className="text-xs text-text-tertiary">{transaction.category}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className={`text-sm font-semibold ${transaction.isExpense ? 'text-negative' : 'text-positive'}`}>
          {transaction.amount}
        </p>
        <p className="text-xs text-text-tertiary">{transaction.time}</p>
      </div>
    </div>
  );
}
