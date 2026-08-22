import { CalendarDay, Transaction } from '@/types';

export function buildCalendarDays(year: number, month: number, selectedDay: number, transactions: Transaction[]): CalendarDay[] {
  // month is 0-indexed in JS Date
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const daysInMonth = lastDay.getDate();
  const leading = firstDay.getDay(); // 0 (Sun) to 6 (Sat)
  
  const days: CalendarDay[] = [];
  
  // Leading empty days
  for (let i = 0; i < leading; i++) {
    days.push({ dayOfMonth: 0, isCurrentMonth: false, isSelected: false, isToday: false, marker: 'none' });
  }
  
  // Real days
  const today = new Date();
  
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
    const isSelected = day === selectedDay;
    
    // Check if there are transactions for this day to add a marker
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTxs = transactions.filter(t => t.day === dateStr);
    
    let marker: 'none' | 'expense' | 'income' | 'both' = 'none';
    if (dayTxs.length > 0) {
      const hasExpense = dayTxs.some(t => t.isExpense);
      const hasIncome = dayTxs.some(t => !t.isExpense);
      if (hasExpense && hasIncome) marker = 'both';
      else if (hasExpense) marker = 'expense';
      else if (hasIncome) marker = 'income';
    }

    days.push({
      dayOfMonth: day,
      isCurrentMonth: true,
      isSelected,
      isToday,
      marker
    });
  }
  
  return days;
}
