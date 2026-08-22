import type { CalendarDay } from '@/types';
import { WEEKDAY_LABELS } from '@/data/seed';

interface Props {
  days: CalendarDay[];
  onDaySelect: (day: CalendarDay) => void;
}

function DayCell({ day, onSelect }: { day: CalendarDay; onSelect: () => void }) {
  if (!day.isCurrentMonth) return <div className="aspect-square" />;

  const bg = day.isSelected
    ? 'bg-brand-primary'
    : day.isToday
      ? 'bg-bg-elevated-2'
      : 'bg-transparent hover:bg-bg-elevated-2';
  const ring = day.isToday && !day.isSelected ? 'ring-1 ring-inset ring-brand-cyan' : '';

  return (
    <div className="aspect-square p-0.5 sm:p-1">
      <button
        onClick={onSelect}
        className={`flex h-full w-full flex-col items-center justify-center gap-0.5 rounded-full transition-colors ${bg} ${ring}`}
      >
        <span
          className={`text-sm ${
            day.isSelected ? 'font-semibold text-text-primary' : day.isToday ? 'font-semibold text-text-secondary' : 'text-text-secondary'
          }`}
        >
          {day.dayOfMonth}
        </span>
        <span className="flex gap-0.5">
          {(day.marker === 'income' || day.marker === 'both') && (
            <span className="h-1 w-1 rounded-full bg-positive" />
          )}
          {(day.marker === 'expense' || day.marker === 'both') && (
            <span className="h-1 w-1 rounded-full bg-negative" />
          )}
        </span>
      </button>
    </div>
  );
}

export function CalendarGrid({ days, onDaySelect }: Props) {
  return (
    <div>
      <div className="grid grid-cols-7">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="py-1 text-center text-xs font-medium text-text-tertiary">
            {label}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day, i) => (
          <DayCell key={i} day={day} onSelect={() => onDaySelect(day)} />
        ))}
      </div>
    </div>
  );
}
