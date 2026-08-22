import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function MonthNavigator({ currentDate, onPrevMonth, onNextMonth }: Props) {
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();

  return (
    <div className="flex items-center justify-between rounded-2xl border border-border-subtle bg-bg-elevated-1 px-2 py-1">
      <button
        aria-label="Previous month"
        onClick={onPrevMonth}
        className="rounded-full p-2 text-text-secondary transition-colors hover:bg-bg-elevated-2"
      >
        <ChevronLeft size={20} />
      </button>
      <span className="text-sm font-semibold text-text-primary">{monthName} {year}</span>
      <button
        aria-label="Next month"
        onClick={onNextMonth}
        className="rounded-full p-2 text-text-secondary transition-colors hover:bg-bg-elevated-2"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
