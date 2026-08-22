import { RefreshCw } from 'lucide-react';

interface Props {
  onApply: () => void;
}

export function UpdateBanner({ onApply }: Props) {
  return (
    <div className="flex items-center gap-3 border-b border-border-subtle bg-brand-primary/15 px-4 py-2.5">
      <RefreshCw size={15} className="shrink-0 text-brand-cyan" />
      <p className="flex-1 text-xs text-text-secondary">A new version of MoneyAI is ready.</p>
      <button
        onClick={onApply}
        className="rounded-full bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
      >
        Refresh
      </button>
    </div>
  );
}
