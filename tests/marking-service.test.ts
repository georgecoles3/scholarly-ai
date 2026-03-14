import { describe, expect, it } from "vitest";

import { evaluateSubmission } from "@/server/marking-service";

describe("evaluateSubmission", () => {
  it("scores evidence-rich responses higher than weak responses", () => {
    const strong = evaluateSubmission({
      subjectSlug: "geography",
      responseText:
        "Accessibility and liveability change when zoning and intensification reshape Auckland. For example, rapid transit improves accessibility, but there are stakeholder tensions around equity and displacement. Overall, the evidence suggests intensification succeeds when infrastructure, planning, and liveability are considered together."
    });

    const weak = evaluateSubmission({
      subjectSlug: "geography",
      responseText:
        "Cities change. This can be good and bad. Things happen in different places and people have opinions."
    });

    expect(strong.scoreSuggestion).toBeGreaterThan(weak.scoreSuggestion);
    expect(strong.performanceBand).not.toBe("Emerging");
  });
});
