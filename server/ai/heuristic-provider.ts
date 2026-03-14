import { getSubjectBySlug, getTopicBankForSubject } from "@/lib/subject-data";
import type {
  BuilderInput,
  CurriculumInput,
  CurriculumPlanDraft,
  ExamBlueprintDraft,
  GeneratedExamDraft,
  MarkingGuideDraft,
  MarkingInput,
  MarkingResult
} from "@/lib/types";
import { slugToTitle } from "@/lib/utils";
import type { ScholarshipProvider } from "@/server/ai/provider";

function buildPrompt(
  commandVerb: string,
  topic: string,
  archetype: string,
  teacherNotes: string,
  hints: string[]
) {
  const noteSuffix = teacherNotes ? ` Teacher steer: ${teacherNotes}` : "";

  return `${commandVerb} the geographic significance of ${topic} through a ${archetype} response. In your answer, integrate concepts, support claims with place-specific evidence, and evaluate the implications of different decisions or processes.${noteSuffix}\n\nYou may draw on examples such as ${hints.slice(0, 2).join(" and ")}.`;
}

export class LocalHeuristicProvider implements ScholarshipProvider {
  generateExamDraft(input: BuilderInput, blueprint: ExamBlueprintDraft): GeneratedExamDraft {
    const subject = getSubjectBySlug(input.subjectSlug);
    const displayName = subject?.name ?? slugToTitle(input.subjectSlug);
    const bank = getTopicBankForSubject(input.subjectSlug);

    return {
      title: `${displayName} Scholarship Mock Exam`,
      instructions:
        "Teachers remain the final authority over wording, case-study selection, and assessment decisions. Students should write sustained, evidence-rich responses with explicit evaluation and concept use.",
      rationale:
        "Generated with a deterministic local provider so the workflow can be demoed without external APIs, while preserving a clean interface for future AI augmentation.",
      sections: blueprint.sections.map((section) => ({
        title: section.title,
        order: section.order,
        instructions:
          "Select the most suitable evidence, define concepts clearly, and maintain a decisive line of argument throughout each response.",
        estimatedMinutes: section.estimatedMinutes,
        questions: section.questions.map((question) => {
          const bankItem = bank.find((item) => item.topic === question.topic) ?? bank[0];

          return {
            order: question.order,
            theme: question.topic,
            archetype: question.archetype,
            prompt: buildPrompt(
              question.commandVerb,
              question.topic,
              question.archetype,
              input.teacherNotes,
              bankItem.caseStudyHints
            ),
            indicativeMarks: question.indicativeMarks,
            rubricPoints: [
              `Accurate use of ${displayName.toLowerCase()} concepts linked to ${question.topic}.`,
              `Evidence is specific, current, and supports the argument rather than listing facts.`,
              "Evaluation weighs trade-offs, scale, and implications before reaching a judgement."
            ]
          };
        })
      }))
    };
  }

  generateMarkingGuide(
    input: BuilderInput,
    blueprint: ExamBlueprintDraft,
    exam: GeneratedExamDraft
  ): MarkingGuideDraft {
    return {
      overview:
        "This draft schedule gives teachers a moderated starting point. Final interpretation, weighting, and exemplification stay with the teacher.",
      generalNotes:
        "Reward conceptual precision, case-study specificity, and decisive evaluation. Do not over-reward description without analytical purpose.",
      criteria: exam.sections.flatMap((section) =>
        section.questions.map((question) => ({
          questionNumber: question.order,
          title: `${question.theme} (${question.archetype})`,
          indicators: [
            `Responds directly to the ${question.archetype} demand with a sustained line of reasoning.`,
            "Integrates evidence and concepts rather than presenting them as separate parts.",
            `Shows judgement appropriate to ${input.difficulty.toLowerCase()} level expectations.`
          ]
        }))
      ),
      teacherOnlyNotes: `Blueprint rationale: ${blueprint.rationale}`
    };
  }

  evaluateSubmission(input: MarkingInput): MarkingResult {
    const bank = getTopicBankForSubject(input.subjectSlug);
    const response = input.responseText.toLowerCase();
    const wordCount = response.split(/\s+/).filter(Boolean).length;
    const promptKeywords = bank.flatMap((entry) => entry.keywords);
    const matchedKeywords = promptKeywords.filter((keyword) => response.includes(keyword.toLowerCase()));
    const conceptDensity = new Set(matchedKeywords).size;
    const hasJudgementLanguage = /(however|therefore|overall|although|consequently|ultimately)/.test(response);
    const hasEvidenceLanguage = /(for example|for instance|case study|evidence|data)/.test(response);

    let score = 8;
    score += Math.min(6, Math.floor(wordCount / 140));
    score += Math.min(6, conceptDensity);
    if (hasJudgementLanguage) {
      score += 2;
    }
    if (hasEvidenceLanguage) {
      score += 2;
    }
    score = Math.max(0, Math.min(24, score));

    const performanceBand =
      score >= 21 ? "Outstanding" : score >= 16 ? "Scholarship Ready" : score >= 10 ? "Developing" : "Emerging";

    return {
      scoreSuggestion: score,
      performanceBand,
      strengths: [
        conceptDensity >= 4
          ? "Uses relevant subject vocabulary with enough frequency to signal conceptual control."
          : "Shows a workable understanding of the core topic and can build from there.",
        hasEvidenceLanguage
          ? "Attempts to support claims with exemplification and place-based evidence."
          : "There is a recognisable line of thought that can be sharpened with stronger evidence.",
        hasJudgementLanguage
          ? "Includes judgement language that begins to move the response beyond description."
          : "The response has raw material for analysis once clearer judgement is added."
      ],
      improvementAreas: [
        "Add more precise case-study evidence and explain why it matters rather than naming examples alone.",
        "Link each paragraph back to a clear argument so the answer feels evaluative, not descriptive.",
        "Use scale, stakeholders, and implications more explicitly when reaching conclusions."
      ],
      rubricComments: [
        "Concept use is the clearest indicator for moving into Scholarship-ready territory.",
        "The response would benefit from a stronger concluding judgement that weighs competing factors.",
        "Evidence should be selected and unpacked, not simply inserted."
      ],
      teacherNotes:
        "Draft feedback only. Teacher moderation should confirm fit against the intended rubric and school exemplars."
    };
  }

  generateCurriculumPlan(input: CurriculumInput): CurriculumPlanDraft {
    const subject = getSubjectBySlug(input.subjectSlug);
    const displayName = subject?.name ?? slugToTitle(input.subjectSlug);
    const bank = getTopicBankForSubject(input.subjectSlug);
    const priorities = input.topicPriorities.length > 0 ? input.topicPriorities : bank.map((entry) => entry.topic);

    return {
      title: `${displayName} Scholarship Prep Programme`,
      rationale:
        "Built as a teacher-led preparation sequence that cycles concept instruction, modelling, feedback, and timed practice toward a Scholarship mock checkpoint.",
      weeks: Array.from({ length: input.durationWeeks }, (_, index) => {
        const focus = priorities[index % priorities.length];
        const bankItem = bank.find((entry) => entry.topic === focus) ?? bank[index % bank.length];
        const checkpoint =
          (index + 1) % 3 === 0 ? `Checkpoint mock on ${bankItem.topic} under timed conditions.` : null;

        return {
          weekNumber: index + 1,
          focusTheme: bankItem.topic,
          objectives: [
            `Clarify the core Scholarship concepts for ${bankItem.topic}.`,
            "Model what a high-judgement paragraph looks like with evidence and evaluation.",
            input.studentGaps.length
              ? `Target the gap in ${input.studentGaps[index % input.studentGaps.length]}.`
              : "Strengthen paragraph structure and evidence selection."
          ],
          activities: [
            "Teacher-led unpacking of an exam question and annotated response plan.",
            `Small-group evidence sorting using ${bankItem.caseStudyHints[0]}.`,
            `${input.sessionsPerWeek > 2 ? "Extended" : "Focused"} timed writing followed by moderation discussion.`
          ],
          homework: `Complete a refined paragraph or mini-essay on ${bankItem.topic} and self-check against the rubric.`,
          techniqueFocus: index < 2 ? "Planning quickly under time pressure" : "Turning evidence into evaluation",
          checkpoint
        };
      })
    };
  }
}
