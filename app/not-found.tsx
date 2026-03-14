import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-20">
      <div className="panel p-10 text-center">
        <p className="eyebrow">Not found</p>
        <h1 className="mt-3 font-display text-5xl text-ink">This page is not part of the Scholarly demo.</h1>
        <p className="mt-4 text-lg text-ink/70">Try returning to the dashboard or the Geography subject page.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/dashboard" className="button-primary">
            Dashboard
          </Link>
          <Link href="/subjects/geography" className="button-secondary">
            Geography
          </Link>
        </div>
      </div>
    </div>
  );
}
