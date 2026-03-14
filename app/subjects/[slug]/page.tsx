import Link from "next/link";
import { notFound } from "next/navigation";

import { geographyBlueprintSummary, geographyResourceInventory, placeholderSubjectStructure } from "@/lib/subject-data";
import { formatList } from "@/lib/utils";
import { prisma } from "@/server/db";

export default async function SubjectDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const subject = await prisma.subject.findUnique({
    where: { slug },
    include: {
      documents: {
        orderBy: { updatedAt: "desc" },
        take: 6
      },
      generatedExams: {
        orderBy: { createdAt: "desc" },
        take: 3
      },
      curriculumPlans: {
        orderBy: { createdAt: "desc" },
        take: 2
      }
    }
  });

  if (!subject) {
    notFound();
  }

  const isGeography = slug === "geography";

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">{subject.shortStatus}</p>
            <h1 className="mt-3 font-display text-5xl text-ink">{subject.name}</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">{subject.description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/builder" className="button-primary">
              Build exam
            </Link>
            <Link href="/marking" className="button-secondary">
              Mark response
            </Link>
            <Link href="/curriculum" className="button-secondary">
              Generate curriculum
            </Link>
          </div>
        </div>
      </section>

      {isGeography ? (
        <>
          <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="panel p-6">
              <p className="eyebrow">Geography blueprint summary</p>
              <div className="mt-6 grid gap-5 md:grid-cols-3">
                <div>
                  <h2 className="font-semibold text-ink">Focus areas</h2>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
                    {geographyBlueprintSummary.focusAreas.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="font-semibold text-ink">Question style</h2>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
                    {geographyBlueprintSummary.questionStyle.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="font-semibold text-ink">Teacher controls</h2>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
                    {geographyBlueprintSummary.teacherControls.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div className="panel p-6">
              <p className="eyebrow">Resource inventory</p>
              <div className="mt-6 space-y-4">
                {geographyResourceInventory.map((item) => (
                  <article key={item.label} className="rounded-3xl border border-ink/10 bg-white p-4">
                    <h3 className="font-semibold text-ink">{item.label}</h3>
                    <p className="mt-2 text-sm text-ink/65">{item.value}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-6 xl:grid-cols-2">
            <div className="panel p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Sample resource inventory</p>
                  <h2 className="mt-2 font-display text-3xl text-ink">Knowledge records</h2>
                </div>
                <Link href="/knowledge-base" className="text-sm font-semibold text-teal">
                  Open knowledge base
                </Link>
              </div>
              <div className="mt-6 space-y-4">
                {subject.documents.map((document) => (
                  <article key={document.id} className="rounded-3xl border border-ink/10 bg-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-semibold text-ink">{document.title}</h3>
                      <span className="pill">{document.type.replaceAll("_", " ")}</span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-ink/70">{document.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {formatList(document.tags).map((tag) => (
                        <span key={tag} className="rounded-full bg-mist px-3 py-1 text-xs text-ink/70">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="panel p-6">
                <p className="eyebrow">Recent Geography exams</p>
                <div className="mt-4 space-y-4">
                  {subject.generatedExams.map((exam) => (
                    <article key={exam.id} className="rounded-3xl border border-ink/10 bg-white p-4">
                      <h3 className="font-semibold text-ink">{exam.title}</h3>
                      <p className="mt-2 text-sm text-ink/65">
                        {exam.questionCount} questions · {exam.examLengthMinutes} minutes
                      </p>
                    </article>
                  ))}
                </div>
              </div>
              <div className="panel p-6">
                <p className="eyebrow">Recent curriculum plans</p>
                <div className="mt-4 space-y-4">
                  {subject.curriculumPlans.map((plan) => (
                    <article key={plan.id} className="rounded-3xl border border-ink/10 bg-white p-4">
                      <h3 className="font-semibold text-ink">{plan.title}</h3>
                      <p className="mt-2 text-sm text-ink/65">{plan.durationWeeks} weeks</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="mt-8 panel p-8">
          <p className="eyebrow">Coming soon</p>
          <h2 className="mt-3 font-display text-4xl text-ink">Planned structure for {subject.name}</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/70">
            This subject route is intentionally scaffolded now so the same teacher-first workflows can
            be extended without redesigning the product architecture.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {placeholderSubjectStructure.map((item) => (
              <article key={item} className="rounded-3xl border border-ink/10 bg-white p-5">
                <h3 className="font-semibold text-ink">{item}</h3>
                <p className="mt-2 text-sm text-ink/65">
                  Planned for the future {subject.name} Scholarship workflow.
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
