import type { CategoryKey } from '@/types';

export const CATEGORY_MAPPINGS: Record<string, CategoryKey> = {
  // Food
  'lunch': 'food',
  'dinner': 'food',
  'breakfast': 'food',
  'food': 'food',
  'restaurant': 'food',
  'zomato': 'food',
  'swiggy': 'food',
  'pizza': 'food',
  'groceries': 'food',
  'grocery': 'food',
  'coffee': 'food',
  'starbucks': 'food',

  // Travel
  'uber': 'travel',
  'ola': 'travel',
  'cab': 'travel',
  'taxi': 'travel',
  'train': 'travel',
  'flight': 'travel',
  'bus': 'travel',
  'petrol': 'travel',
  'fuel': 'travel',
  'gas': 'travel',
  'travel': 'travel',

  // Fun
  'movie': 'fun',
  'cinema': 'fun',
  'netflix': 'fun',
  'game': 'fun',
  'fun': 'fun',
  'entertainment': 'fun',
  'party': 'fun',

  // Shopping
  'shopping': 'shopping',
  'amazon': 'shopping',
  'flipkart': 'shopping',
  'clothes': 'shopping',
  'shoes': 'shopping',
  'mall': 'shopping',

  // Bills
  'bill': 'bills',
  'electricity': 'bills',
  'water': 'bills',
  'wifi': 'bills',
  'internet': 'bills',
  'phone': 'bills',
  'recharge': 'bills',
  'rent': 'bills',
  'subscription': 'bills'
};

export function mapCategory(input: string | null | undefined): CategoryKey | null {
  if (!input) return null;
  const lower = input.toLowerCase().trim();
  
  // Exact match
  if (CATEGORY_MAPPINGS[lower]) return CATEGORY_MAPPINGS[lower];

  // Fuzzy match
  for (const [key, category] of Object.entries(CATEGORY_MAPPINGS)) {
    if (lower.includes(key)) return category;
  }

  return null;
}
