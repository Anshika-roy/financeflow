import { Sparkles } from 'lucide-react';
import { OnDeviceBadge } from '@/components/ui/OnDeviceBadge';

export function ChatTopBar() {
  return (
    <header className="flex items-center justify-between border-b border-border-subtle bg-bg-base px-4 py-3.5 md:px-6">
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-bold text-text-primary">MoneyAI</h1>
        <div className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gradient-to-br from-brand-primary to-brand-cyan">
          <Sparkles size={11} className="text-text-primary" />
        </div>
        <span className="ml-1 hidden text-sm text-text-tertiary sm:inline">Your AI Money Assistant</span>
      </div>
      <OnDeviceBadge className="md:hidden" />
    </header>
  );
}
