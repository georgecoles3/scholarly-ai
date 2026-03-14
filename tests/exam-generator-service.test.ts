import { describe, expect, it } from "vitest";

import { generateExamContent } from "@/server/exam-generator-service";

describe("generateExamContent", () => {
  it("returns a complete exam draft and marking guide", () => {
    const result = generateExamContent({
      subjectSlug: "geography",
      difficulty: "SCHOLARSHIP",
      examLengthMinutes: 180,
      questionCount: 3,
      topicCoverage: ["natural hazards and resilience"],
      strengths: ["evidence recall"],
      weaknesses: [],
      teacherNotes: "Encourage trade-off analysis.",
      structureSimilarity: "Three-question Scholarship mock"
    });

    expect(result.exam.sections[0]?.questions[0]?.prompt).toContain("trade-off analysis");
    expect(result.markingGuide.criteria).toHaveLength(3);
    expect(result.blueprint.title).toContain("Geography");
  });
});
