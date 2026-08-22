import { MessageCircle, LayoutDashboard, CalendarDays, type LucideIcon } from 'lucide-react';

export interface NavDestination {
  path: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_DESTINATIONS: NavDestination[] = [
  { path: '/chat', label: 'Chat', icon: MessageCircle },
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/calendar', label: 'Calendar', icon: CalendarDays }
];
