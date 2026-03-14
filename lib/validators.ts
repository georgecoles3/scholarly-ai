import { z } from "zod";

const csvToArray = z
  .string()
  .optional()
  .transform((value) =>
    (value ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
  );

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4)
});

export const builderSchema = z.object({
  subjectSlug: z.string().min(1),
  difficulty: z.enum(["FOUNDATION", "DEVELOPING", "SCHOLARSHIP", "STRETCH"]),
  examLengthMinutes: z.coerce.number().int().min(60).max(240),
  questionCount: z.coerce.number().int().min(1).max(6),
  topicCoverage: csvToArray,
  strengths: csvToArray,
  weaknesses: csvToArray,
  teacherNotes: z.string().max(1200).optional().default(""),
  structureSimilarity: z.string().min(1)
});

export const examUpdateSchema = z.object({
  title: z.string().min(3),
  instructions: z.string().min(10),
  rationale: z.string().min(10),
  questions: z.array(
    z.object({
      id: z.string().min(1),
      prompt: z.string().min(10)
    })
  ),
  overview: z.string().min(10),
  generalNotes: z.string().min(10)
});

export const markingSchema = z.object({
  subjectSlug: z.string().min(1),
  generatedExamId: z.string().optional(),
  studentAlias: z.string().min(2),
  responseText: z.string().min(120),
  teacherNotes: z.string().max(1200).optional().default("")
});

export const feedbackOverrideSchema = z.object({
  overrideScore: z.coerce.number().int().min(0).max(24),
  teacherNotes: z.string().min(2).max(1200)
});

export const curriculumSchema = z.object({
  subjectSlug: z.string().min(1),
  assessmentDate: z.string().min(1),
  durationWeeks: z.coerce.number().int().min(2).max(16),
  sessionsPerWeek: z.coerce.number().int().min(1).max(6),
  topicPriorities: csvToArray,
  studentGaps: csvToArray
});
