export type BuilderDifficulty =
  | "FOUNDATION"
  | "DEVELOPING"
  | "SCHOLARSHIP"
  | "STRETCH";

export type BuilderInput = {
  subjectSlug: string;
  difficulty: BuilderDifficulty;
  examLengthMinutes: number;
  questionCount: number;
  topicCoverage: string[];
  strengths: string[];
  weaknesses: string[];
  teacherNotes: string;
  structureSimilarity: string;
};

export type BlueprintQuestionDraft = {
  order: number;
  topic: string;
  archetype: string;
  commandVerb: string;
  indicativeMarks: number;
  focusSkills: string[];
  brief: string;
};

export type ExamBlueprintDraft = {
  title: string;
  subjectSlug: string;
  difficulty: BuilderDifficulty;
  summary: string;
  sections: Array<{
    title: string;
    order: number;
    estimatedMinutes: number;
    questions: BlueprintQuestionDraft[];
  }>;
  rationale: string;
};

export type GeneratedQuestionDraft = {
  order: number;
  theme: string;
  archetype: string;
  prompt: string;
  indicativeMarks: number;
  rubricPoints: string[];
};

export type GeneratedExamDraft = {
  title: string;
  instructions: string;
  rationale: string;
  sections: Array<{
    title: string;
    order: number;
    instructions: string;
    estimatedMinutes: number;
    questions: GeneratedQuestionDraft[];
  }>;
};

export type MarkingGuideDraft = {
  overview: string;
  generalNotes: string;
  criteria: Array<{
    questionNumber: number;
    title: string;
    indicators: string[];
  }>;
  teacherOnlyNotes: string;
};

export type ExamGenerationResult = {
  blueprint: ExamBlueprintDraft;
  exam: GeneratedExamDraft;
  markingGuide: MarkingGuideDraft;
};

export type MarkingInput = {
  subjectSlug: string;
  responseText: string;
  examTitle?: string;
  prompts?: string[];
};

export type MarkingResult = {
  scoreSuggestion: number;
  performanceBand: string;
  strengths: string[];
  improvementAreas: string[];
  rubricComments: string[];
  teacherNotes: string;
};

export type CurriculumInput = {
  subjectSlug: string;
  assessmentDate: string;
  durationWeeks: number;
  sessionsPerWeek: number;
  topicPriorities: string[];
  studentGaps: string[];
};

export type CurriculumPlanDraft = {
  title: string;
  rationale: string;
  weeks: Array<{
    weekNumber: number;
    focusTheme: string;
    objectives: string[];
    activities: string[];
    homework: string;
    techniqueFocus: string;
    checkpoint: string | null;
  }>;
};
