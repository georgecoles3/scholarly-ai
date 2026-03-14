import { prisma } from "@/server/db";

export default async function AdminPage() {
  const [subjects, blueprints, configs, counts] = await Promise.all([
    prisma.subject.findMany({
      include: {
        _count: {
          select: {
            documents: true,
            generatedExams: true,
            curriculumPlans: true,
            submissions: true
          }
        }
      },
      orderBy: { name: "asc" }
    }),
    prisma.examBlueprint.findMany({
      include: {
        subject: true
      },
      orderBy: { createdAt: "desc" },
      take: 6
    }),
    prisma.appConfig.findMany({
      orderBy: { key: "asc" }
    }),
    Promise.all([
      prisma.document.count(),
      prisma.generatedExam.count(),
      prisma.feedbackReport.count(),
      prisma.curriculumPlan.count()
    ])
  ]);

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <p className="eyebrow">Admin</p>
        <h1 className="mt-3 font-display text-5xl text-ink">Seeded data and generation settings</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">
          This page exposes the local demo state so the MVP can be inspected without external tooling.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <span className="pill">{counts[0]} documents</span>
          <span className="pill">{counts[1]} exams</span>
          <span className="pill">{counts[2]} feedback reports</span>
          <span className="pill">{counts[3]} curriculum plans</span>
        </div>
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="panel p-6">
          <p className="eyebrow">Subjects</p>
          <div className="mt-4 space-y-4">
            {subjects.map((subject) => (
              <article key={subject.id} className="rounded-3xl border border-ink/10 bg-white p-4">
                <h2 className="font-semibold text-ink">{subject.name}</h2>
                <p className="mt-2 text-sm text-ink/65">
                  {subject._count.documents} docs · {subject._count.generatedExams} exams ·{" "}
                  {subject._count.curriculumPlans} plans · {subject._count.submissions} submissions
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <p className="eyebrow">Blueprints</p>
          <div className="mt-4 space-y-4">
            {blueprints.map((blueprint) => (
              <article key={blueprint.id} className="rounded-3xl border border-ink/10 bg-white p-4">
                <h2 className="font-semibold text-ink">{blueprint.title}</h2>
                <p className="mt-2 text-sm text-ink/65">
                  {blueprint.subject.name} · {blueprint.questionCount} questions · {blueprint.examLengthMinutes} minutes
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-8 panel p-6">
        <p className="eyebrow">App config</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {configs.map((config) => (
            <article key={config.id} className="rounded-3xl border border-ink/10 bg-ink p-5 text-white">
              <h2 className="font-semibold">{config.key}</h2>
              <pre className="mt-3 overflow-x-auto text-xs leading-6 text-white/80">
                {JSON.stringify(config.value, null, 2)}
              </pre>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
