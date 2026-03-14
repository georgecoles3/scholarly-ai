import { NextResponse } from "next/server";

import { feedbackOverrideSchema } from "@/lib/validators";
import { requireSessionUser } from "@/server/auth";
import { prisma } from "@/server/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSessionUser();
    const { id } = await params;
    const payload = await request.json().catch(() => null);
    const parsed = feedbackOverrideSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: "Override payload was invalid." }, { status: 400 });
    }

    const feedback = await prisma.feedbackReport.update({
      where: { id },
      data: {
        overrideScore: parsed.data.overrideScore,
        teacherNotes: parsed.data.teacherNotes
      }
    });

    return NextResponse.json({
      feedback
    });
  } catch (error) {
    const status = error instanceof Error && error.message === "Unauthenticated" ? 401 : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save feedback report." },
      { status }
    );
  }
}
