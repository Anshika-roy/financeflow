export function EmptyDayState() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-border-subtle bg-bg-elevated-1 px-6 py-8 text-center">
      <p className="text-sm text-text-secondary">No transactions</p>
      <p className="mt-1 text-xs text-text-tertiary">Tap + to add one for this day</p>
    </div>
  );
}
