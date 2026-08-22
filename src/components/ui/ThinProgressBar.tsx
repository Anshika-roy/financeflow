interface Props {
  progress: number; // 0..1
  colorClassName: string; // e.g. 'bg-cat-food' — must be a literal Tailwind class, not built dynamically
  heightPx?: number;
}

export function ThinProgressBar({ progress, colorClassName, heightPx = 6 }: Props) {
  const clamped = Math.min(1, Math.max(0, progress));
  return (
    <div
      className="w-full overflow-hidden rounded-full bg-border-subtle"
      style={{ height: heightPx }}
      role="progressbar"
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-700 ease-out ${colorClassName}`}
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  );
}
