import { useEffect, useState } from 'react';
import type { SpendingCategory } from '@/types';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { ThinProgressBar } from '@/components/ui/ThinProgressBar';
import { categoryClasses } from '@/utils/categoryColors';
import { CATEGORY_ICONS } from '@/utils/categoryIcons';

function CategoryRow({ category }: { category: SpendingCategory }) {
  const [progress, setProgress] = useState(0);
  const classes = categoryClasses(category.key);
  const Icon = CATEGORY_ICONS[category.key];

  useEffect(() => {
    const id = requestAnimationFrame(() => setProgress(category.percent / 100));
    return () => cancelAnimationFrame(id);
  }, [category.percent]);

  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${classes.chipBg}`}>
        <Icon size={18} className={classes.text} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-text-primary">{category.name}</span>
          <span className="flex shrink-0 items-baseline gap-1.5">
            <span className="text-sm font-semibold text-text-primary">{category.amount}</span>
            <span className="text-xs text-text-tertiary">{category.percent}%</span>
          </span>
        </div>
        <div className="mt-1.5">
          <ThinProgressBar progress={progress} colorClassName={classes.bg} />
        </div>
      </div>
    </div>
  );
}

export function CategoriesCard({ categories }: { categories: SpendingCategory[] }) {
  return (
    <div className="rounded-2xl border border-border-subtle bg-bg-elevated-1 p-[18px]">
      <SectionLabel>Spending Categories</SectionLabel>
      <div className="mt-4 flex flex-col gap-4">
        {categories.map((category) => (
          <CategoryRow key={category.key} category={category} />
        ))}
      </div>
    </div>
  );
}
