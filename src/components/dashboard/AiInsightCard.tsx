import { Sparkles } from 'lucide-react';

interface Props {
  insight: string;
  onViewDetails: () => void;
}

export function AiInsightCard({ insight, onViewDetails }: Props) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-elevated-1 p-[18px]">
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-brand-primary to-brand-cyan">
          <Sparkles size={14} className="text-text-primary" />
        </div>
        <span className="text-xs font-medium tracking-wide text-text-tertiary">AI INSIGHT</span>
      </div>
      <p className="mt-3 text-base text-text-primary">{insight}</p>
      <button
        onClick={onViewDetails}
        className="mt-3.5 text-sm font-semibold text-brand-cyan transition-opacity hover:opacity-80"
      >
        View Details &rarr;
      </button>
    </div>
  );
}
