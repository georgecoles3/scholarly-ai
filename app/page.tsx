import Link from "next/link";

import { StatCard } from "@/components/stat-card";
import { DEMO_USER_EMAIL, DEMO_USER_PASSWORD } from "@/lib/demo-user";
import { prisma } from "@/server/db";

export default async function HomePage() {
  const [documentCount, examCount, planCount] = await Promise.all([
    prisma.document.count(),
    prisma.generatedExam.count(),
    prisma.curriculumPlan.count()
  ]);

  return (
    <div className="shell py-16 sm:py-20">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="panel overflow-hidden p-8 sm:p-12">
          <p className="eyebrow">Scholarly</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-tight text-ink sm:text-6xl">
            Scholarship preparation built for teachers, not black boxes.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/72">
            Scholarly helps New Zealand schools build polished Scholarship mock exams, marking guides,
            draft feedback, and prep programmes while keeping the teacher in full control of every final
            decision.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/login" className="button-primary">
              Enter demo app
            </Link>
            <Link href="/subjects/geography" className="button-secondary">
              Explore Geography MVP
            </Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-ink/10 bg-mist/40 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Knowledge base</p>
              <p className="mt-3 text-sm leading-6 text-ink/70">
                Structured records with metadata, extracted summaries, and future-ready ingestion fields.
              </p>
            </div>
            <div className="rounded-3xl border border-ink/10 bg-mist/40 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Generation studio</p>
              <p className="mt-3 text-sm leading-6 text-ink/70">
                Deterministic local generation for mock exams, marking guides, and curriculum sequences.
              </p>
            </div>
            <div className="rounded-3xl border border-ink/10 bg-mist/40 p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Teacher authority</p>
              <p className="mt-3 text-sm leading-6 text-ink/70">
                Review, edit, override, and export every output before it leaves the platform.
              </p>
            </div>
          </div>
        </div>

        <aside className="panel p-8">
          <p className="eyebrow">Seeded demo login</p>
          <div className="mt-5 space-y-4 rounded-3xl border border-ink/10 bg-white p-5">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Email</p>
              <p className="mt-1 font-medium text-ink">{DEMO_USER_EMAIL}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Password</p>
              <p className="mt-1 font-medium text-ink">{DEMO_USER_PASSWORD}</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-ink/70">
            Built for local demo use with SQLite and a seeded teacher account, while keeping the
            architecture ready for real authentication and future AI providers.
          </p>
        </aside>
      </section>

      <section className="mt-10 grid gap-4 md:grid-cols-3">
        <StatCard
          detail="Metadata-rich knowledge base records spanning live Geography plus placeholder subject scaffolds."
          label="Seeded documents"
          value={String(documentCount)}
        />
        <StatCard
          detail="Generated mock exams stored with sections, questions, and draft marking guides."
          label="Generated exams"
          value={String(examCount)}
        />
        <StatCard
          detail="Curriculum programmes with weekly sequencing, checkpoints, and technique focus."
          label="Curriculum plans"
          value={String(planCount)}
        />
      </section>
    </div>
  );
}
