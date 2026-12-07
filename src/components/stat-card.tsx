interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  tone?: "default" | "warning" | "good";
}

const TONES = {
  default: "text-ink-900",
  warning: "text-amber-700",
  good: "text-emerald-700",
};

export function StatCard({ label, value, unit, hint, tone = "default" }: StatCardProps) {
  return (
    <div className="rounded-xl border border-ink-200 bg-white p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-ink-500">{label}</p>
      <p className={`mt-2 whitespace-nowrap text-2xl font-semibold tracking-tight ${TONES[tone]}`}>
        {value}
        {unit ? <span className="ml-1.5 text-sm font-medium text-ink-500">{unit}</span> : null}
      </p>
      {hint ? <p className="mt-1 text-xs text-ink-500">{hint}</p> : null}
    </div>
  );
}
