import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { OfflineBanner } from './OfflineBanner';
import { InstallBanner } from './InstallBanner';
import { UpdateBanner } from './UpdateBanner';
import { useServiceWorker } from '@/hooks/useServiceWorker';

export function AppShell() {
  const { updateAvailable, applyUpdate } = useServiceWorker();

  return (
    <div className="flex min-h-dvh bg-bg-base text-text-primary">
      <Sidebar />
      <div className="flex min-h-dvh flex-1 flex-col">
        {updateAvailable && <UpdateBanner onApply={applyUpdate} />}
        <OfflineBanner />
        <InstallBanner />
        <main className="flex-1 pb-20 md:pb-0">
          <Outlet />
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
