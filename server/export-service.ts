import { formatList } from "@/lib/utils";

export function buildPrintableExam({
  exam,
  includeGuide
}: {
  exam: {
    title: string;
    instructions: string;
    sections: Array<{
      title: string;
      instructions: string;
      questions: Array<{
        order: number;
        prompt: string;
        indicativeMarks: number;
        rubricPoints: unknown;
      }>;
    }>;
    markingGuide?: {
      overview: string;
      generalNotes: string;
      criteria: unknown;
    } | null;
  };
  includeGuide: boolean;
}) {
  return {
    title: exam.title,
    instructions: exam.instructions,
    sections: exam.sections.map((section) => ({
      ...section,
      questions: section.questions.map((question) => ({
        ...question,
        rubricPoints: formatList(question.rubricPoints)
      }))
    })),
    markingGuide:
      includeGuide && exam.markingGuide
        ? {
            ...exam.markingGuide,
            criteria: Array.isArray(exam.markingGuide.criteria) ? exam.markingGuide.criteria : []
          }
        : null
  };
}
