import { UtensilsCrossed, Bus, Gamepad2, ShoppingBag, Receipt, Coffee, type LucideIcon } from 'lucide-react';
import type { CategoryKey } from '@/types';

export const CATEGORY_ICONS: Record<CategoryKey, LucideIcon> = {
  food: UtensilsCrossed,
  travel: Bus,
  fun: Gamepad2,
  shopping: ShoppingBag,
  bills: Receipt
};

// Extra icon used for the "Coffee" sample transaction on Calendar, tagged as 'fun' in the source data.
export const CoffeeIcon = Coffee;
