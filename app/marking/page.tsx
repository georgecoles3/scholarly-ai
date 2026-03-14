import { MarkingStudio } from "@/components/marking-studio";
import { prisma } from "@/server/db";

export default async function MarkingPage() {
  const exams = await prisma.generatedExam.findMany({
    include: {
      subject: true
    },
    orderBy: { createdAt: "desc" },
    take: 6
  });

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <p className="eyebrow">Marking studio</p>
        <h1 className="mt-3 font-display text-5xl text-ink">Draft feedback with teacher override built in</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">
          Paste a student response, review rubric-aligned comments, then moderate the final score and notes
          before saving a report.
        </p>
      </section>
      <section className="mt-8">
        <MarkingStudio exams={exams.map((exam) => ({ id: exam.id, title: exam.title, subject: exam.subject }))} />
      </section>
    </div>
  );
}
