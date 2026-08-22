export function SectionLabel({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span className={`text-xs font-medium tracking-wide text-text-tertiary uppercase ${className}`}>
      {children}
    </span>
  );
}
