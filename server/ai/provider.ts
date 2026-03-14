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

export interface ScholarshipProvider {
  generateExamDraft(input: BuilderInput, blueprint: ExamBlueprintDraft): GeneratedExamDraft;
  generateMarkingGuide(
    input: BuilderInput,
    blueprint: ExamBlueprintDraft,
    exam: GeneratedExamDraft
  ): MarkingGuideDraft;
  evaluateSubmission(input: MarkingInput): MarkingResult;
  generateCurriculumPlan(input: CurriculumInput): CurriculumPlanDraft;
}
