import Link from "next/link";

import { StatCard } from "@/components/stat-card";
import { requireSessionUser } from "@/server/auth";
import { prisma } from "@/server/db";

export default async function DashboardPage() {
  const user = await requireSessionUser();
  const [recentExams, recentPlans, recentFeedback, subjectCount] = await Promise.all([
    prisma.generatedExam.findMany({
      include: {
        subject: true
      },
      orderBy: { createdAt: "desc" },
      take: 4
    }),
    prisma.curriculumPlan.findMany({
      include: {
        subject: true,
        weeks: {
          orderBy: { weekNumber: "asc" }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 3
    }),
    prisma.feedbackReport.findMany({
      include: {
        submission: true
      },
      orderBy: { createdAt: "desc" },
      take: 3
    }),
    prisma.subject.count()
  ]);

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <p className="eyebrow">Dashboard</p>
        <h1 className="mt-3 font-display text-5xl text-ink">Welcome back, {user.name}.</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">
          Scholarly keeps the workflow teacher-first: curate materials, generate mock exams, moderate
          draft marking, and sequence preparation programmes from one place.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="button-primary" href="/builder">
            Build a mock exam
          </Link>
          <Link className="button-secondary" href="/marking">
            Open marking studio
          </Link>
          <Link className="button-secondary" href="/curriculum">
            Plan a prep programme
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <StatCard label="Subjects" value={String(subjectCount)} detail="Geography is live, with four scaffolded subject tracks ready for expansion." />
        <StatCard label="Recent exams" value={String(recentExams.length)} detail="Stored with editable questions, rationale, and print-ready export pages." />
        <StatCard label="Curriculum plans" value={String(recentPlans.length)} detail="Weekly sequences with objectives, activities, homework, and checkpoints." />
        <StatCard label="Feedback reports" value={String(recentFeedback.length)} detail="Draft scores with teacher override preserved in the record." />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-3">
        <div className="panel p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Recent generated exams</p>
              <h2 className="mt-2 font-display text-3xl text-ink">Exam library</h2>
            </div>
            <Link href="/builder" className="text-sm font-semibold text-teal">
              Open builder
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {recentExams.map((exam) => (
              <article key={exam.id} className="rounded-3xl border border-ink/10 bg-white p-5">
                <p className="text-xs uppercase tracking-[0.16em] text-ink/50">{exam.subject.name}</p>
                <h3 className="mt-2 font-semibold text-ink">{exam.title}</h3>
                <p className="mt-3 text-sm text-ink/70">
                  {exam.questionCount} questions · {exam.examLengthMinutes} minutes · {exam.difficulty.toLowerCase()}
                </p>
                <div className="mt-5 flex gap-3">
                  <Link href={`/exports/${exam.id}`} className="button-secondary py-2">
                    Print view
                  </Link>
                  <Link href="/marking" className="button-secondary py-2">
                    Mark response
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="panel p-6">
            <p className="eyebrow">Recent curriculum plans</p>
            <div className="mt-4 space-y-4">
              {recentPlans.map((plan) => (
                <article key={plan.id} className="rounded-3xl border border-ink/10 bg-white p-4">
                  <h3 className="font-semibold text-ink">{plan.title}</h3>
                  <p className="mt-2 text-sm text-ink/65">
                    {plan.durationWeeks} weeks · {plan.subject.name}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <p className="eyebrow">Recent feedback reports</p>
            <div className="mt-4 space-y-4">
              {recentFeedback.map((report) => (
                <article key={report.id} className="rounded-3xl border border-ink/10 bg-white p-4">
                  <h3 className="font-semibold text-ink">{report.submission.studentAlias}</h3>
                  <p className="mt-2 text-sm text-ink/65">
                    Suggested {report.suggestedScore}/24 · {report.performanceBand}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
