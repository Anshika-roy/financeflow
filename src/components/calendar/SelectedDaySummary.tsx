interface Props {
  label: string;
  total: number;
}

export function SelectedDaySummary({ label, total }: Props) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-base font-semibold text-text-primary">{label}</span>
      <span className={`text-base font-bold ${total > 0 ? 'text-negative' : 'text-text-secondary'}`}>
        {`Total: \u20B9${total.toLocaleString('en-IN')}`}
      </span>
    </div>
  );
}
