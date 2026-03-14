import Link from "next/link";

import { listDocuments } from "@/server/document-service";
import { prisma } from "@/server/db";

export default async function KnowledgeBasePage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = {
    query: typeof params.query === "string" ? params.query : "",
    subject: typeof params.subject === "string" ? params.subject : "",
    type: typeof params.type === "string" ? params.type : "",
    difficulty: typeof params.difficulty === "string" ? params.difficulty : "",
    year: typeof params.year === "string" ? params.year : "",
    tag: typeof params.tag === "string" ? params.tag : ""
  };

  const [documents, subjects] = await Promise.all([
    listDocuments(filters),
    prisma.subject.findMany({ orderBy: { name: "asc" } })
  ]);

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Knowledge base</p>
            <h1 className="mt-3 font-display text-5xl text-ink">Structured Scholarship repository</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">
              Search across subject, year, document type, tags, and difficulty. Records are deliberately
              stored as metadata-rich knowledge objects so future ingestion and retrieval layers can plug in
              cleanly.
            </p>
          </div>
          <div className="rounded-3xl border border-dashed border-ink/15 bg-mist/40 p-5">
            <p className="text-sm font-semibold text-ink">Upload stub</p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-ink/65">
              Future document ingestion will land here with parsing, indexing, and teacher review before
              records enter the knowledge base.
            </p>
          </div>
        </div>

        <form className="mt-8 grid gap-4 md:grid-cols-5">
          <input className="input md:col-span-2" defaultValue={filters.query} name="query" placeholder="Search title, summary, or tags" />
          <select className="input" defaultValue={filters.subject} name="subject">
            <option value="">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.slug}>
                {subject.name}
              </option>
            ))}
          </select>
          <select className="input" defaultValue={filters.type} name="type">
            <option value="">All types</option>
            <option value="ASSESSMENT_SPECIFICATION">Assessment specification</option>
            <option value="PERFORMANCE_STANDARD">Performance standard</option>
            <option value="EXAM_PAPER">Exam paper</option>
            <option value="MARKING_SCHEDULE">Marking schedule</option>
            <option value="EXEMPLAR">Exemplar</option>
            <option value="REPORT">Report</option>
            <option value="TEACHER_NOTE">Teacher note</option>
            <option value="GENERATED_MOCK_EXAM">Generated mock exam</option>
            <option value="GENERATED_CURRICULUM_PLAN">Generated curriculum plan</option>
          </select>
          <select className="input" defaultValue={filters.difficulty} name="difficulty">
            <option value="">All difficulty</option>
            <option value="FOUNDATION">Foundation</option>
            <option value="DEVELOPING">Developing</option>
            <option value="SCHOLARSHIP">Scholarship</option>
            <option value="STRETCH">Stretch</option>
          </select>
          <input className="input" defaultValue={filters.year} name="year" placeholder="Year" />
          <input className="input" defaultValue={filters.tag} name="tag" placeholder="Tag" />
          <button className="button-primary md:col-span-5 md:justify-self-start" type="submit">
            Apply filters
          </button>
        </form>
      </section>

      <section className="mt-8 grid gap-4">
        {documents.map((document) => (
          <Link key={document.id} href={`/knowledge-base/${document.id}`} className="panel p-6 transition hover:-translate-y-0.5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow">{document.subject.name}</p>
                <h2 className="mt-2 font-display text-3xl text-ink">{document.title}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="pill">{document.type.replaceAll("_", " ")}</span>
                <span className="pill">{document.difficulty}</span>
                {document.year ? <span className="pill">{document.year}</span> : null}
              </div>
            </div>
            <p className="mt-4 max-w-4xl text-sm leading-6 text-ink/70">{document.summary}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
