import { CurriculumStudio } from "@/components/curriculum-studio";
import { prisma } from "@/server/db";

export default async function CurriculumPage() {
  const plans = await prisma.curriculumPlan.findMany({
    include: {
      subject: true
    },
    orderBy: { createdAt: "desc" },
    take: 3
  });

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <p className="eyebrow">Curriculum builder</p>
        <h1 className="mt-3 font-display text-5xl text-ink">Plan the teacher-led prep sequence</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-ink/72">
          Generate a multi-week Scholarship programme with lesson objectives, activities, homework, exam
          technique focus, and recurring checkpoints.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          {plans.map((plan) => (
            <span key={plan.id} className="pill">
              {plan.title}
            </span>
          ))}
        </div>
      </section>
      <section className="mt-8">
        <CurriculumStudio />
      </section>
    </div>
  );
}
