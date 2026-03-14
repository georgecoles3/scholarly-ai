import Link from "next/link";

export function SubjectCard({
  href,
  name,
  description,
  status,
  metrics
}: {
  href: string;
  name: string;
  description: string;
  status: string;
  metrics: string;
}) {
  return (
    <Link href={href} className="panel group flex h-full flex-col justify-between p-6 transition hover:-translate-y-1">
      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-2xl text-ink">{name}</h3>
          <span className="pill">{status}</span>
        </div>
        <p className="mt-4 text-sm leading-6 text-ink/70">{description}</p>
      </div>
      <div className="mt-8 flex items-center justify-between text-sm text-ink/60">
        <span>{metrics}</span>
        <span className="font-semibold text-teal transition group-hover:translate-x-1">Open</span>
      </div>
    </Link>
  );
}
