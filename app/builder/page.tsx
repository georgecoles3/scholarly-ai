import { BuilderStudio } from "@/components/builder-studio";
import { prisma } from "@/server/db";

export default async function BuilderPage() {
  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    select: {
      slug: true,
      name: true,
      shortStatus: true
    }
  });

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <p className="eyebrow">Exam builder</p>
        <h1 className="mt-3 font-display text-5xl text-ink">Generate, review, and edit a Scholarship mock</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">
          The builder uses a deterministic local provider for the MVP, but the service boundary is already
          prepared for future LLM or RAG-backed generation without rewriting the interface.
        </p>
      </section>
      <section className="mt-8">
        <BuilderStudio subjects={subjects} />
      </section>
    </div>
  );
}
