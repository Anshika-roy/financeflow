import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus } from 'lucide-react';
import type { CalendarDay } from '@/types';
import { buildCalendarDays } from '@/utils/calendar';
import { loadTransactions, transactionsForDay, addTransaction } from '@/services/transactionService';
import { CATEGORY_OPTIONS } from '@/utils/categoryColors';
import { CalendarHeader } from '@/components/calendar/CalendarHeader';
import { MonthNavigator } from '@/components/calendar/MonthNavigator';
import { CalendarGrid } from '@/components/calendar/CalendarGrid';
import { SelectedDaySummary } from '@/components/calendar/SelectedDaySummary';
import { TransactionRow } from '@/components/calendar/TransactionRow';
import { EmptyDayState } from '@/components/calendar/EmptyDayState';
import { AddTransactionModal } from '@/components/calendar/AddTransactionModal';
import { useToast } from '@/contexts/ToastContext';

function isoDay(year: number, month: number, dayOfMonth: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(dayOfMonth).padStart(2, '0')}`;
}

function parseAmount(amount: string): number {
  return Number(amount.replace(/[^0-9]/g, '')) || 0;
}

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(currentDate.getDate());
  
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  // useLiveQuery will re-render the component whenever transactions change in Dexie
  const transactions = useLiveQuery(() => loadTransactions()) || [];

  const days: CalendarDay[] = useMemo(
    () => buildCalendarDays(currentDate.getFullYear(), currentDate.getMonth(), selectedDay, transactions),
    [currentDate, selectedDay, transactions]
  );
  
  const dayTransactions = useMemo(
    () => transactionsForDay(transactions, isoDay(currentDate.getFullYear(), currentDate.getMonth(), selectedDay)),
    [transactions, currentDate, selectedDay]
  );
  
  const dayTotal = dayTransactions
    .filter((t) => t.isExpense)
    .reduce((sum, t) => sum + parseAmount(t.amount), 0);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setSelectedDay(1);
  };
  
  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  return (
    <div className="relative mx-auto max-w-3xl px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-4">
        <CalendarHeader />
        <MonthNavigator 
          currentDate={currentDate} 
          onPrevMonth={handlePrevMonth} 
          onNextMonth={handleNextMonth} 
        />
        <CalendarGrid days={days} onDaySelect={(day) => day.isCurrentMonth && setSelectedDay(day.dayOfMonth)} />
        <SelectedDaySummary label={`${selectedDay} ${monthName} ${currentDate.getFullYear()}`} total={dayTotal} />

        <div className="flex flex-col gap-2.5 pb-20 md:pb-4">
          {dayTransactions.length > 0
            ? dayTransactions.map((t) => <TransactionRow key={t.id} transaction={t} />)
            : <EmptyDayState />}
        </div>
      </div>

      <button
        onClick={() => setModalOpen(true)}
        aria-label="Add transaction"
        className="fixed bottom-24 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary text-white shadow-lg transition-transform hover:scale-105 md:bottom-8 md:right-8"
      >
        <Plus size={24} />
      </button>

      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async ({ title, categoryKey, amount, isExpense }) => {
          const categoryLabel = CATEGORY_OPTIONS.find((c) => c.key === categoryKey)?.label ?? 'Other';
          await addTransaction({
            title,
            categoryKey,
            category: categoryLabel,
            amount,
            isExpense,
            day: isoDay(currentDate.getFullYear(), currentDate.getMonth(), selectedDay)
          });
          showToast('Transaction added locally (Offline-first)');
        }}
      />
    </div>
  );
}
