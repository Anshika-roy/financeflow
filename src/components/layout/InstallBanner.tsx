import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { useInstallPrompt } from '@/hooks/useInstallPrompt';

export function InstallBanner() {
  const { canInstall, promptInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(false);

  if (!canInstall || dismissed) return null;

  return (
    <div className="flex items-center gap-3 border-b border-border-subtle bg-bg-elevated-2 px-4 py-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-primary to-brand-cyan">
        <Download size={15} className="text-text-primary" />
      </div>
      <p className="flex-1 text-xs text-text-secondary">
        Install MoneyAI for quick access and offline support.
      </p>
      <button
        onClick={() => promptInstall()}
        className="rounded-full bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
      >
        Install
      </button>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="rounded-full p-1 text-text-tertiary hover:bg-bg-elevated-3 hover:text-text-primary"
      >
        <X size={16} />
      </button>
    </div>
  );
}
