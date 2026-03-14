import { getSubjectBySlug, getTopicBankForSubject } from "@/lib/subject-data";
import type { BlueprintQuestionDraft, BuilderInput, ExamBlueprintDraft } from "@/lib/types";
import { slugToTitle } from "@/lib/utils";

const commandVerbs = {
  FOUNDATION: ["Explain", "Describe", "Outline"],
  DEVELOPING: ["Analyse", "Explain", "Discuss"],
  SCHOLARSHIP: ["Evaluate", "Analyse", "Critique"],
  STRETCH: ["Critically evaluate", "Justify", "Synthesize"]
} as const;

function buildQuestionDrafts(input: BuilderInput): BlueprintQuestionDraft[] {
  const bank = getTopicBankForSubject(input.subjectSlug);
  const selectedTopics =
    input.topicCoverage.length > 0
      ? input.topicCoverage
      : bank.slice(0, Math.max(2, Math.min(input.questionCount, bank.length))).map((item) => item.topic);

  return Array.from({ length: input.questionCount }, (_, index) => {
    const topic = selectedTopics[index % selectedTopics.length];
    const topicRecord = bank.find((entry) => entry.topic === topic) ?? bank[index % bank.length];
    const verbSet = commandVerbs[input.difficulty];
    const commandVerb = verbSet[index % verbSet.length];
    const archetype =
      topicRecord.archetypes[index % topicRecord.archetypes.length] ?? "extended response";
    const indicativeMarks = Math.max(6, Math.round(input.examLengthMinutes / input.questionCount / 4));

    return {
      order: index + 1,
      topic: topicRecord.topic,
      archetype,
      commandVerb,
      indicativeMarks,
      focusSkills: [
        "Use geographic concepts precisely",
        "Support claims with current evidence",
        "Sustain a clear line of argument"
      ],
      brief: `${commandVerb} how ${topicRecord.topic} can be explored through Scholarship-level evidence and evaluation.`
    };
  });
}

export function createExamBlueprint(input: BuilderInput): ExamBlueprintDraft {
  const subject = getSubjectBySlug(input.subjectSlug);
  const displayName = subject?.name ?? slugToTitle(input.subjectSlug);
  const questions = buildQuestionDrafts(input);
  const sectionCount = input.questionCount > 3 ? 2 : 1;
  const questionsPerSection = Math.ceil(questions.length / sectionCount);
  const sections = Array.from({ length: sectionCount }, (_, index) => {
    const chunk = questions.slice(index * questionsPerSection, (index + 1) * questionsPerSection);

    return {
      title: `Section ${String.fromCharCode(65 + index)}: ${index === 0 ? "Core Analysis" : "Strategic Evaluation"}`,
      order: index + 1,
      estimatedMinutes: Math.round(input.examLengthMinutes / sectionCount),
      questions: chunk
    };
  });

  const rationaleParts = [
    `${displayName} blueprint tuned for ${input.difficulty.toLowerCase()} expectations.`,
    input.structureSimilarity ? `Structure reference: ${input.structureSimilarity}.` : null,
    input.strengths.length ? `Leans into class strengths in ${input.strengths.join(", ")}.` : null,
    input.weaknesses.length ? `Builds extra practice around ${input.weaknesses.join(", ")}.` : null,
    input.teacherNotes ? `Teacher note honoured: ${input.teacherNotes}.` : null
  ].filter(Boolean);

  return {
    title: `${displayName} Scholarship Mock Blueprint`,
    subjectSlug: input.subjectSlug,
    difficulty: input.difficulty,
    summary:
      "Balanced Scholarship-style extended response blueprint with explicit teacher controls over topic coverage, structure, and challenge.",
    sections,
    rationale: rationaleParts.join(" ")
  };
}
