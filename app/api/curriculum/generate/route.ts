import { NextResponse } from "next/server";

import { curriculumSchema } from "@/lib/validators";
import { requireSessionUser } from "@/server/auth";
import { prisma } from "@/server/db";
import { persistCurriculumPlan } from "@/server/curriculum-service";

export async function POST(request: Request) {
  try {
    const user = await requireSessionUser();
    const payload = await request.json().catch(() => null);
    const parsed = curriculumSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: "Curriculum input was invalid." }, { status: 400 });
    }

    const plan = await persistCurriculumPlan(prisma, parsed.data, user.id);

    return NextResponse.json({
      plan
    });
  } catch (error) {
    const status = error instanceof Error && error.message === "Unauthenticated" ? 401 : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate curriculum." },
      { status }
    );
  }
}
