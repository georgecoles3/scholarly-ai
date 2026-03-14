import { NextResponse } from "next/server";

import { examUpdateSchema } from "@/lib/validators";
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
    const parsed = examUpdateSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: "Exam update payload was invalid." }, { status: 400 });
    }

    const exam = await prisma.generatedExam.findUnique({
      where: { id },
      include: {
        markingGuide: true
      }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found." }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.generatedExam.update({
        where: { id },
        data: {
          title: parsed.data.title,
          instructions: parsed.data.instructions,
          rationale: parsed.data.rationale
        }
      }),
      ...parsed.data.questions.map((question) =>
        prisma.question.update({
          where: { id: question.id },
          data: {
            prompt: question.prompt
          }
        })
      ),
      exam.markingGuide
        ? prisma.markingGuide.update({
            where: { generatedExamId: id },
            data: {
              overview: parsed.data.overview,
              generalNotes: parsed.data.generalNotes
            }
          })
        : prisma.markingGuide.create({
            data: {
              generatedExamId: id,
              overview: parsed.data.overview,
              generalNotes: parsed.data.generalNotes,
              criteria: [],
              teacherOnlyNotes: "Created during teacher review."
            }
          })
    ]);

    const updated = await prisma.generatedExam.findUniqueOrThrow({
      where: { id },
      include: {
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

    return NextResponse.json({
      blueprint: updated.blueprint?.blueprintJson ?? null,
      exam: {
        ...updated,
        markingGuide: updated.markingGuide
      }
    });
  } catch (error) {
    const status = error instanceof Error && error.message === "Unauthenticated" ? 401 : 500;
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update exam." },
      { status }
    );
  }
}
