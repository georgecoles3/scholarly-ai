import type { PrismaClient } from "@prisma/client";

import type { BuilderInput, ExamGenerationResult } from "@/lib/types";
import { createExamBlueprint } from "@/server/blueprint-service";
import { LocalHeuristicProvider } from "@/server/ai/heuristic-provider";

const provider = new LocalHeuristicProvider();

export function generateExamContent(input: BuilderInput): ExamGenerationResult {
  const blueprint = createExamBlueprint(input);
  const exam = provider.generateExamDraft(input, blueprint);
  const markingGuide = provider.generateMarkingGuide(input, blueprint, exam);

  return { blueprint, exam, markingGuide };
}

export async function persistGeneratedExam(
  prisma: PrismaClient,
  input: BuilderInput,
  userId: string,
  result: ExamGenerationResult
) {
  const subject = await prisma.subject.findUniqueOrThrow({
    where: { slug: input.subjectSlug }
  });

  const blueprintRecord = await prisma.examBlueprint.create({
    data: {
      title: result.blueprint.title,
      subjectId: subject.id,
      difficulty: input.difficulty,
      examLengthMinutes: input.examLengthMinutes,
      questionCount: input.questionCount,
      topicCoverage: input.topicCoverage,
      strengths: input.strengths,
      weaknesses: input.weaknesses,
      teacherNotes: input.teacherNotes,
      structureSimilarity: input.structureSimilarity,
      rationale: result.blueprint.rationale,
      blueprintJson: result.blueprint
    }
  });

  return prisma.generatedExam.create({
    data: {
      title: result.exam.title,
      subjectId: subject.id,
      blueprintId: blueprintRecord.id,
      userId,
      difficulty: input.difficulty,
      examLengthMinutes: input.examLengthMinutes,
      questionCount: input.questionCount,
      instructions: result.exam.instructions,
      rationale: result.exam.rationale,
      status: "draft",
      sections: {
        create: result.exam.sections.map((section) => ({
          title: section.title,
          instructions: section.instructions,
          order: section.order,
          estimatedMinutes: section.estimatedMinutes,
          questions: {
            create: section.questions.map((question) => ({
              order: question.order,
              prompt: question.prompt,
              theme: question.theme,
              archetype: question.archetype,
              indicativeMarks: question.indicativeMarks,
              rubricPoints: question.rubricPoints
            }))
          }
        }))
      },
      markingGuide: {
        create: {
          overview: result.markingGuide.overview,
          generalNotes: result.markingGuide.generalNotes,
          criteria: result.markingGuide.criteria,
          teacherOnlyNotes: result.markingGuide.teacherOnlyNotes
        }
      }
    },
    include: {
      subject: true,
      blueprint: true,
      sections: {
        include: {
          questions: {
            orderBy: { order: "asc" }
          }
        },
        orderBy: { order: "asc" }
      },
      markingGuide: true
    }
  });
}
