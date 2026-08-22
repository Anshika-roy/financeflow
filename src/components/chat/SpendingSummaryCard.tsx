import { Sparkles } from 'lucide-react';
import type { ChatSpendingSummaryMessage } from '@/types';
import { AiAvatar } from './ChatBubble';

function SummaryRow({
  label,
  value,
  valueClassName = 'text-text-secondary',
  emphasize = false
}: {
  label: string;
  value: string;
  valueClassName?: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-text-tertiary">{label}</span>
      <span className={`${emphasize ? 'text-base font-bold' : 'text-sm font-medium'} ${valueClassName}`}>
        {value}
      </span>
    </div>
  );
}

export function SpendingSummaryCard({ message }: { message: ChatSpendingSummaryMessage }) {
  return (
    <div className="flex w-full animate-fade-in-up justify-start">
      <div className="mr-2 shrink-0">
        <AiAvatar />
      </div>
      <div className="w-full max-w-[320px] rounded-2xl border border-border-subtle bg-bg-elevated-1 p-4">
        <p className="text-[15px] font-semibold text-text-primary">{message.rangeLabel}</p>
        <p className="text-xs text-text-tertiary">{message.dateRange}</p>

        <div className="mt-3.5 flex flex-col gap-2.5">
          <SummaryRow label="Total Spent" value={message.totalSpent} valueClassName="text-text-primary" emphasize />
          <SummaryRow label="Daily Average" value={message.dailyAverage} />
          <SummaryRow label="Highest Spend" value={message.highestSpend} valueClassName="text-negative" />
        </div>

        <div className="my-3.5 h-px w-full bg-border-subtle" />

        <div className="flex items-start gap-1.5">
          <Sparkles size={14} className="mt-0.5 shrink-0 text-brand-mint" />
          <p className="whitespace-pre-line text-xs leading-relaxed text-text-secondary">{message.insight}</p>
        </div>
      </div>
    </div>
  );
}
