import { describe, expect, it } from "vitest";

import { createExamBlueprint } from "@/server/blueprint-service";

describe("createExamBlueprint", () => {
  it("creates a geography blueprint with the expected question count", () => {
    const blueprint = createExamBlueprint({
      subjectSlug: "geography",
      difficulty: "SCHOLARSHIP",
      examLengthMinutes: 180,
      questionCount: 4,
      topicCoverage: [],
      strengths: ["concept integration"],
      weaknesses: ["evaluation"],
      teacherNotes: "Keep the language precise.",
      structureSimilarity: "Balanced Scholarship paper"
    });

    expect(blueprint.sections).toHaveLength(2);
    expect(blueprint.sections.flatMap((section) => section.questions)).toHaveLength(4);
    expect(blueprint.rationale).toContain("Structure reference");
  });
});
