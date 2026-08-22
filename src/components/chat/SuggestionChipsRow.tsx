import type { SuggestionChip } from '@/types';

interface Props {
  chips: SuggestionChip[];
  onChipClick: (label: string) => void;
}

export function SuggestionChipsRow({ chips, onChipClick }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      {chips.map((chip) => (
        <button
          key={chip.label}
          onClick={() => onChipClick(chip.label)}
          className="shrink-0 rounded-full border border-border-subtle bg-bg-elevated-2 px-3.5 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-elevated-3 hover:text-text-primary"
        >
          {chip.label}
        </button>
      ))}
    </div>
  );
}
