import { notFound } from "next/navigation";

import { PrintButton } from "@/components/print-button";
import { buildPrintableExam } from "@/server/export-service";
import { prisma } from "@/server/db";

export default async function ExportPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const filters = await searchParams;
  const includeGuide = filters.teacher === "1";
  const exam = await prisma.generatedExam.findUnique({
    where: { id },
    include: {
      sections: {
        include: {
          questions: {
            orderBy: { order: "asc" }
          }
        },
        orderBy: { order: "asc" }
      },
      markingGuide: true,
      subject: true
    }
  });

  if (!exam) {
    notFound();
  }

  const printable = buildPrintableExam({
    exam,
    includeGuide
  });

  return (
    <div className="shell py-10">
      <article className="print-page panel mx-auto max-w-4xl p-8 sm:p-12">
        <div className="no-print mb-8 flex justify-end">
          <PrintButton />
        </div>
        <p className="eyebrow">{exam.subject.name}</p>
        <h1 className="mt-3 font-display text-5xl text-ink">{printable.title}</h1>
        <p className="mt-6 text-sm leading-7 text-ink/70">{printable.instructions}</p>
        <div className="mt-10 space-y-10">
          {printable.sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-3xl text-ink">{section.title}</h2>
              <p className="mt-3 text-sm text-ink/65">{section.instructions}</p>
              <div className="mt-6 space-y-8">
                {section.questions.map((question) => (
                  <article key={question.order}>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-lg font-semibold text-ink">Question {question.order}</h3>
                      <span className="text-sm text-ink/55">{question.indicativeMarks} marks</span>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink/80">{question.prompt}</p>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        {printable.markingGuide ? (
          <section className="page-break mt-16 border-t border-dashed border-ink/15 pt-12">
            <p className="eyebrow">Teacher-only marking guide</p>
            <h2 className="mt-3 font-display text-4xl text-ink">Draft schedule</h2>
            <p className="mt-4 text-sm leading-7 text-ink/70">{printable.markingGuide.overview}</p>
            <p className="mt-4 text-sm leading-7 text-ink/70">{printable.markingGuide.generalNotes}</p>
            <div className="mt-8 space-y-5">
              {(printable.markingGuide.criteria as Array<{ questionNumber: number; title: string; indicators: string[] }>).map(
                (criterion) => (
                  <article key={criterion.questionNumber} className="rounded-3xl border border-ink/10 bg-white p-5">
                    <h3 className="font-semibold text-ink">
                      Question {criterion.questionNumber}: {criterion.title}
                    </h3>
                    <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
                      {criterion.indicators.map((indicator) => (
                        <li key={indicator}>{indicator}</li>
                      ))}
                    </ul>
                  </article>
                )
              )}
            </div>
          </section>
        ) : null}
      </article>
    </div>
  );
}
