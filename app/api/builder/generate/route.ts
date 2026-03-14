import { NextResponse } from "next/server";

import { builderSchema } from "@/lib/validators";
import { requireSessionUser } from "@/server/auth";
import { prisma } from "@/server/db";
import { generateExamContent, persistGeneratedExam } from "@/server/exam-generator-service";

function normalizeBuilderPayload(data: ReturnType<typeof builderSchema.parse>) {
  return {
    ...data,
    subjectSlug: data.subjectSlug,
    topicCoverage: data.topicCoverage,
    strengths: data.strengths,
    weaknesses: data.weaknesses
  };
}

export async function POST(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = await request.json().catch(() => null);
    const parsed = builderSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: "Builder input was invalid." }, { status: 400 });
    }

    const normalized = normalizeBuilderPayload(parsed.data);
    const result = generateExamContent(normalized);
    const exam = await persistGeneratedExam(prisma, normalized, user.id, result);

    return NextResponse.json({
      blueprint: result.blueprint,
      exam: {
        id: exam.id,
        title: exam.title,
        instructions: exam.instructions,
        rationale: exam.rationale,
        sections: exam.sections,
        markingGuide: exam.markingGuide
      }
    });
  } catch (error) {
    const status = error instanceof Error && error.message === "Unauthenticated" ? 401 : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate exam." },
      { status }
    );
  }
}
