interface Props {
  compact?: boolean;
  className?: string;
}

export function OnDeviceBadge({ compact = false, className = '' }: Props) {
  return (
    <div
      className={`flex items-center gap-1.5 rounded-full border border-border-subtle bg-bg-elevated-2 ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      } ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-brand-mint animate-pulse-dot" />
      <span className="whitespace-nowrap text-[11px] font-medium tracking-wide text-text-secondary">
        Private &bull; On-device
      </span>
    </div>
  );
}
