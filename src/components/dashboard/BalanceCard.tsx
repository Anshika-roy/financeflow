import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { BalanceSummary } from '@/types';

function formatINR(amount: number): string {
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

function BalancePill({
  label,
  value,
  dotClassName
}: {
  label: string;
  value: string;
  dotClassName: string;
}) {
  return (
    <div className="flex-1 rounded-2xl bg-white/10 px-3.5 py-2.5">
      <div className="flex items-center gap-1.5">
        <span className={`h-1.5 w-1.5 rounded-full ${dotClassName}`} />
        <span className="text-xs text-white/75">{label}</span>
      </div>
      <p className="mt-0.5 text-base font-semibold text-white">{value}</p>
    </div>
  );
}

export function BalanceCard({ summary }: { summary: BalanceSummary }) {
  const [visible, setVisible] = useState(true);
  const mask = (v: string) => (visible ? v : '\u2022'.repeat(Math.min(v.length, 6)));

  return (
    <div className="rounded-3xl bg-gradient-to-br from-brand-primary to-brand-secondary p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-white/80">Total Balance</span>
        <button
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide balance' : 'Show balance'}
          className="text-white/85 transition-opacity hover:opacity-70"
        >
          {visible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
      <p className="mt-1.5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
        {mask(formatINR(summary.totalBalance))}
      </p>
      <div className="mt-[18px] flex gap-3">
        <BalancePill label="Income" value={mask(formatINR(summary.income))} dotClassName="bg-brand-mint" />
        <BalancePill label="Expenses" value={mask(formatINR(summary.expenses))} dotClassName="bg-negative" />
      </div>
    </div>
  );
}
