import { useEffect, useState } from 'react';
import type { BudgetSummary } from '@/types';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ThinProgressBar } from '@/components/ui/ThinProgressBar';

export function BudgetCard({ summary }: { summary: BudgetSummary }) {
  const targetProgress = summary.spent / summary.limit;
  const [progress, setProgress] = useState(0);
  const percent = Math.round(targetProgress * 100);

  useEffect(() => {
    const id = requestAnimationFrame(() => setProgress(targetProgress));
    return () => cancelAnimationFrame(id);
  }, [targetProgress]);

  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-elevated-1 p-[18px]">
      <div className="flex items-center justify-between">
        <SectionLabel>Monthly Budget</SectionLabel>
        <span className="text-xs font-medium text-text-tertiary">{summary.daysLeft} days left</span>
      </div>
      <div className="mt-3.5 flex items-end gap-2.5">
        <span className="text-3xl font-bold text-text-primary sm:text-4xl">{percent}%</span>
        <span className="pb-1 text-sm text-text-secondary">
          {`\u20B9${summary.spent.toLocaleString('en-IN')} / \u20B9${summary.limit.toLocaleString('en-IN')}`}
        </span>
      </div>
      <div className="mt-3">
        <ThinProgressBar progress={progress} colorClassName="bg-brand-cyan" heightPx={10} />
      </div>
    </div>
  );
}
