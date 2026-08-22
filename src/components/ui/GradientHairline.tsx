export function GradientHairline({ width = 36 }: { width?: number }) {
  return (
    <div
      className="h-[3px] rounded-full bg-gradient-to-r from-brand-cyan to-brand-mint"
      style={{ width }}
    />
  );
}
