import type { CategoryKey } from '@/types';

interface CategoryClasses {
  bg: string;
  text: string;
  chipBg: string;
}

// Every class below is a literal string (not template-built) so Tailwind's
// content scanner includes it in the production build.
const MAP: Record<CategoryKey, CategoryClasses> = {
  food: { bg: 'bg-cat-food', text: 'text-cat-food', chipBg: 'bg-cat-food/15' },
  travel: { bg: 'bg-cat-travel', text: 'text-cat-travel', chipBg: 'bg-cat-travel/15' },
  fun: { bg: 'bg-cat-fun', text: 'text-cat-fun', chipBg: 'bg-cat-fun/15' },
  shopping: { bg: 'bg-cat-shopping', text: 'text-cat-shopping', chipBg: 'bg-cat-shopping/15' },
  bills: { bg: 'bg-cat-bills', text: 'text-cat-bills', chipBg: 'bg-cat-bills/15' }
};

export function categoryClasses(key: CategoryKey): CategoryClasses {
  return MAP[key];
}

export const CATEGORY_OPTIONS: { key: CategoryKey; label: string }[] = [
  { key: 'food', label: 'Food' },
  { key: 'travel', label: 'Travel' },
  { key: 'fun', label: 'Fun' },
  { key: 'shopping', label: 'Shopping' },
  { key: 'bills', label: 'Bills' }
];
