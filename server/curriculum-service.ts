import type { PrismaClient } from "@prisma/client";

import type { CurriculumInput } from "@/lib/types";
import { LocalHeuristicProvider } from "@/server/ai/heuristic-provider";

const provider = new LocalHeuristicProvider();

export function generateCurriculumDraft(input: CurriculumInput) {
  return provider.generateCurriculumPlan(input);
}

export async function persistCurriculumPlan(
  prisma: PrismaClient,
  input: CurriculumInput,
  teacherId: string
) {
  const subject = await prisma.subject.findUniqueOrThrow({
    where: { slug: input.subjectSlug }
  });
  const plan = provider.generateCurriculumPlan(input);

  return prisma.curriculumPlan.create({
    data: {
      title: plan.title,
      subjectId: subject.id,
      userId: teacherId,
      assessmentDate: new Date(input.assessmentDate),
      durationWeeks: input.durationWeeks,
      sessionsPerWeek: input.sessionsPerWeek,
      topicPriorities: input.topicPriorities,
      studentGaps: input.studentGaps,
      rationale: plan.rationale,
      weeks: {
        create: plan.weeks.map((week) => ({
          weekNumber: week.weekNumber,
          focusTheme: week.focusTheme,
          objectives: week.objectives,
          activities: week.activities,
          homework: week.homework,
          techniqueFocus: week.techniqueFocus,
          checkpoint: week.checkpoint
        }))
      }
    },
    include: {
      subject: true,
      weeks: {
        orderBy: { weekNumber: "asc" }
      }
    }
  });
}
