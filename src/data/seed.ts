import type {
  ChatMessage,
  SuggestionChip,
  SpendingCategory,
  Transaction,
  CalendarDay,
  BalanceSummary,
  BudgetSummary
} from '@/types';

export function newId(): string {
  return crypto.randomUUID();
}

export function seedMessages(): ChatMessage[] {
  return [
    { id: newId(), type: 'text', fromUser: false, content: "Hi! \u{1F44B}\nHow can I help you today?" },
    { id: newId(), type: 'text', fromUser: true, content: 'I spent \u20B9350 on Zomato' },
    {
      id: newId(),
      type: 'text',
      fromUser: false,
      content: "Added \u20B9350 to Food \u{1F354}\n\nYou're 12% above your weekly average.\nWould you like to see more details?"
    },
    { id: newId(), type: 'text', fromUser: true, content: 'Show my spending this week' },
    {
      id: newId(),
      type: 'summary',
      fromUser: false,
      rangeLabel: 'This Week',
      dateRange: '5 Aug \u2013 11 Aug',
      totalSpent: '\u20B94,620',
      dailyAverage: '\u20B9660',
      highestSpend: '\u20B91,350',
      insight: 'You spent most on Food.\nTry to reduce it by 10% this week.'
    }
  ];
}

export const suggestionChips: SuggestionChip[] = [
  { label: 'How much did I spend?' },
  { label: 'Can I afford new shoes?' },
  { label: 'Where did my money go?' }
];

export const balanceSummary: BalanceSummary = {
  totalBalance: 18250,
  income: 28500,
  expenses: 10250
};

export const budgetSummary: BudgetSummary = {
  spent: 11500,
  limit: 20000,
  daysLeft: 8
};

export const categories: SpendingCategory[] = [
  { key: 'food', name: 'Food', amount: '\u20B93,200', percent: 31, colorVar: 'cat-food' },
  { key: 'travel', name: 'Travel', amount: '\u20B91,100', percent: 11, colorVar: 'cat-travel' },
  { key: 'fun', name: 'Fun', amount: '\u20B9900', percent: 9, colorVar: 'cat-fun' },
  { key: 'shopping', name: 'Shopping', amount: '\u20B92,200', percent: 21, colorVar: 'cat-shopping' },
  { key: 'bills', name: 'Bills', amount: '\u20B91,800', percent: 18, colorVar: 'cat-bills' }
];

export const aiInsight = 'Your Food spending is 12% higher than last month.';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export { WEEKDAY_LABELS };

// August 2026 starts on a Saturday — 5 leading blanks to align a Mon-start grid.
const MARKERS: Record<number, CalendarDay['marker']> = {
  3: 'expense',
  5: 'income',
  7: 'expense',
  9: 'expense',
  12: 'both',
  15: 'expense',
  18: 'income',
  21: 'expense',
  24: 'expense',
  28: 'both'
};

export function buildAugust2026(selectedDay: number): CalendarDay[] {
  const leading = 5;
  const daysInMonth = 31;
  const days: CalendarDay[] = [];
  for (let i = 0; i < leading; i++) {
    days.push({ dayOfMonth: 0, isCurrentMonth: false, isSelected: false, isToday: false, marker: 'none' });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    days.push({
      dayOfMonth: day,
      isCurrentMonth: true,
      isSelected: day === selectedDay,
      isToday: day === 8,
      marker: MARKERS[day] ?? 'none'
    });
  }
  return days;
}

export function seedTransactions(): Transaction[] {
  return [
    { id: 't1', title: 'Zomato', category: 'Food', categoryKey: 'food', amount: '-\u20B9350', isExpense: true, time: '1:30 PM', day: '2026-08-07' },
    { id: 't2', title: 'Bus Pass', category: 'Travel', categoryKey: 'travel', amount: '-\u20B940', isExpense: true, time: '8:15 AM', day: '2026-08-07' },
    { id: 't3', title: 'Coffee', category: 'Fun', categoryKey: 'fun', amount: '-\u20B9120', isExpense: true, time: '7:45 AM', day: '2026-08-07' }
  ];
}
