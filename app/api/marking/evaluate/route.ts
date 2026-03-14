import { NextResponse } from "next/server";

import { markingSchema } from "@/lib/validators";
import { requireSessionUser } from "@/server/auth";
import { prisma } from "@/server/db";
import { persistSubmissionEvaluation } from "@/server/marking-service";

export async function POST(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = await request.json().catch(() => null);
    const parsed = markingSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: "Marking input was invalid." }, { status: 400 });
    }

    const result = await persistSubmissionEvaluation(prisma, {
      ...parsed.data,
      teacherId: user.id,
      teacherNotes: parsed.data.teacherNotes
    });

    return NextResponse.json({
      feedback: result.feedback
    });
  } catch (error) {
    const status = error instanceof Error && error.message === "Unauthenticated" ? 401 : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to evaluate submission." },
      { status }
    );
  }
}
