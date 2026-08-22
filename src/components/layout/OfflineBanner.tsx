import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="flex items-center justify-center gap-2 border-b border-border-subtle bg-bg-elevated-2 px-4 py-2 text-xs font-medium text-text-secondary">
      <WifiOff size={14} className="text-negative" />
      No internet connection — showing cached data
    </div>
  );
}
