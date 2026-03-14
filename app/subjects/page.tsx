import { SubjectCard } from "@/components/subject-card";
import { prisma } from "@/server/db";

export default async function SubjectsPage() {
  const subjects = await prisma.subject.findMany({
    include: {
      _count: {
        select: {
          documents: true,
          generatedExams: true,
          curriculumPlans: true
        }
      }
    },
    orderBy: { name: "asc" }
  });

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <p className="eyebrow">Subject library</p>
        <h1 className="mt-3 font-display text-5xl text-ink">Scholarship subject overview</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">
          Geography is fully wired for the MVP. The remaining subjects already have route structure,
          placeholder seed data, and a clean upgrade path into the same service architecture.
        </p>
      </section>
      <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            description={subject.description}
            href={`/subjects/${subject.slug}`}
            metrics={`${subject._count.documents} docs · ${subject._count.generatedExams} exams · ${subject._count.curriculumPlans} plans`}
            name={subject.name}
            status={subject.shortStatus}
          />
        ))}
      </section>
    </div>
  );
}
