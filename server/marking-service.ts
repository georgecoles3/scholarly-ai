import type { PrismaClient } from "@prisma/client";

import type { MarkingInput } from "@/lib/types";
import { LocalHeuristicProvider } from "@/server/ai/heuristic-provider";

const provider = new LocalHeuristicProvider();

export function evaluateSubmission(input: MarkingInput) {
  return provider.evaluateSubmission(input);
}

export async function persistSubmissionEvaluation(
  prisma: PrismaClient,
  input: MarkingInput & {
    generatedExamId?: string;
    studentAlias: string;
    teacherId: string;
    teacherNotes: string;
  }
) {
  const subject = await prisma.subject.findUniqueOrThrow({
    where: { slug: input.subjectSlug }
  });
  const evaluation = provider.evaluateSubmission(input);

  const submission = await prisma.submission.create({
    data: {
      subjectId: subject.id,
      generatedExamId: input.generatedExamId,
      userId: input.teacherId,
      studentAlias: input.studentAlias,
      responseText: input.responseText,
      scoreSuggestion: evaluation.scoreSuggestion
    }
  });

  const feedback = await prisma.feedbackReport.create({
    data: {
      submissionId: submission.id,
      userId: input.teacherId,
      suggestedScore: evaluation.scoreSuggestion,
      performanceBand: evaluation.performanceBand,
      strengths: evaluation.strengths,
      improvementAreas: evaluation.improvementAreas,
      rubricComments: evaluation.rubricComments,
      teacherNotes: input.teacherNotes || evaluation.teacherNotes
    }
  });

  return {
    submission,
    feedback,
    evaluation
  };
}
