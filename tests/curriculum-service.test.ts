import { describe, expect, it } from "vitest";

import { generateCurriculumDraft } from "@/server/curriculum-service";

describe("generateCurriculumDraft", () => {
  it("creates the requested number of curriculum weeks", () => {
    const plan = generateCurriculumDraft({
      subjectSlug: "geography",
      assessmentDate: "2026-09-01",
      durationWeeks: 5,
      sessionsPerWeek: 3,
      topicPriorities: ["tourism systems and sustainability"],
      studentGaps: ["conclusions"]
    });

    expect(plan.weeks).toHaveLength(5);
    expect(plan.weeks[2]?.checkpoint).toContain("Checkpoint mock");
    expect(plan.title).toContain("Geography");
  });
});
