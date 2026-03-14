export function StatCard({
  label,
  value,
  detail
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="panel p-6">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 font-display text-4xl text-ink">{value}</p>
      <p className="mt-3 text-sm leading-6 text-ink/70">{detail}</p>
    </div>
  );
}
