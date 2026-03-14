import { PrismaClient } from "@prisma/client";

import { DEMO_USER_EMAIL, DEMO_USER_NAME, DEMO_USER_PASSWORD } from "@/lib/demo-user";
import {
  geographyBlueprintSummary,
  geographyTopicBank,
  subjectCatalog
} from "@/lib/subject-data";
import { generateCurriculumDraft } from "@/server/curriculum-service";
import { generateExamContent } from "@/server/exam-generator-service";
import { evaluateSubmission } from "@/server/marking-service";

const prisma = new PrismaClient();

async function main() {
  await prisma.feedbackReport.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.markingGuide.deleteMany();
  await prisma.question.deleteMany();
  await prisma.examSection.deleteMany();
  await prisma.generatedExam.deleteMany();
  await prisma.examBlueprint.deleteMany();
  await prisma.curriculumWeek.deleteMany();
  await prisma.curriculumPlan.deleteMany();
  await prisma.document.deleteMany();
  await prisma.appConfig.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  const teacher = await prisma.user.create({
    data: {
      email: DEMO_USER_EMAIL,
      name: DEMO_USER_NAME,
      role: "teacher-admin",
      demoPassword: DEMO_USER_PASSWORD
    }
  });

  const subjects = await Promise.all(
    subjectCatalog.map((subject) =>
      prisma.subject.create({
        data: subject
      })
    )
  );

  const subjectMap = Object.fromEntries(subjects.map((subject) => [subject.slug, subject]));
  const geographySubject = subjectMap.geography;

  const geographyDocuments = [
    {
      title: "Scholarship Geography Assessment Specification Snapshot",
      year: 2025,
      type: "ASSESSMENT_SPECIFICATION" as const,
      tags: ["overview", "assessment conditions", "teacher planning"],
      themes: ["concept integration", "evaluation"],
      questionArchetypes: ["extended response", "critical analysis"],
      difficulty: "SCHOLARSHIP" as const,
      summary:
        "Structured metadata summary of likely Scholarship Geography expectations, command verbs, and moderation considerations.",
      extractedText:
        "Placeholder extracted text outlining assessment conditions, high-value skills, and judgement-heavy response expectations.",
      metadataJson: {
        source: "Seeded metadata",
        reliability: "demo",
        intendedUse: "teacher planning"
      }
    },
    {
      title: "Scholarship Geography Performance Pattern Notes",
      year: 2024,
      type: "PERFORMANCE_STANDARD" as const,
      tags: ["performance", "rubric", "teacher note"],
      themes: ["judgement", "concept precision"],
      questionArchetypes: ["essay", "evaluation"],
      difficulty: "SCHOLARSHIP" as const,
      summary:
        "Teacher note highlighting what separates a descriptive answer from a Scholarship-ready evaluative response.",
      extractedText:
        "Placeholder extracted summary noting conceptual control, evidence selection, and coherent judgement as differentiators.",
      metadataJson: {
        source: "Teacher-authored synthesis",
        emphasis: ["evaluation", "evidence"]
      }
    },
    {
      title: "Urban Change Case Study Pack",
      year: 2025,
      type: "TEACHER_NOTE" as const,
      tags: ["urban change", "Auckland", "decision making"],
      themes: ["urban patterns", "stakeholders", "planning"],
      questionArchetypes: ["decision report", "resource interpretation"],
      difficulty: "DEVELOPING" as const,
      summary:
        "Curated case-study note set for rapid urban intensification, transport, and competing stakeholder priorities.",
      extractedText:
        "Placeholder extracted notes on rapid transit, zoning tensions, liveability, and accessibility.",
      metadataJson: {
        caseStudies: ["Auckland rapid transit", "Christchurch intensification"],
        readiness: "class use"
      }
    },
    {
      title: "Natural Hazards Scholarship Practice Paper",
      year: 2023,
      type: "EXAM_PAPER" as const,
      tags: ["natural hazards", "practice paper", "resilience"],
      themes: ["risk", "resilience", "community response"],
      questionArchetypes: ["case study analysis", "multi-scale explanation"],
      difficulty: "SCHOLARSHIP" as const,
      summary:
        "Seeded mock paper metadata for hazard response, vulnerability, and resilience evaluation.",
      extractedText:
        "Placeholder extracted text on risk, preparedness, mitigation, and place-based examples.",
      metadataJson: {
        questionCount: 3,
        duration: 180
      }
    },
    {
      title: "Tourism Sustainability Marking Schedule Snapshot",
      year: 2024,
      type: "MARKING_SCHEDULE" as const,
      tags: ["tourism", "schedule", "sustainability"],
      themes: ["flows", "pressure", "management"],
      questionArchetypes: ["systems essay", "stakeholder comparison"],
      difficulty: "SCHOLARSHIP" as const,
      summary:
        "Moderation-style indicators for tourism systems responses with strong evaluation and evidence selection.",
      extractedText:
        "Placeholder extracted schedule notes rewarding systems understanding, concept use, and justified conclusions.",
      metadataJson: {
        indicators: ["carrying capacity", "trade-offs", "infrastructure"]
      }
    },
    {
      title: "Development Disparities Exemplar Commentary",
      year: 2022,
      type: "EXEMPLAR" as const,
      tags: ["development", "exemplar", "commentary"],
      themes: ["equity", "globalisation", "interdependence"],
      questionArchetypes: ["critical analysis", "evidence-led essay"],
      difficulty: "STRETCH" as const,
      summary:
        "Annotated exemplar commentary showing how strong responses sustain argument and challenge assumptions.",
      extractedText:
        "Placeholder extracted commentary connecting development evidence to argument quality and conceptual precision.",
      metadataJson: {
        scoreBand: "high Scholarship",
        origin: "seed"
      }
    },
    {
      title: "Coastal Systems Review Report",
      year: 2025,
      type: "REPORT" as const,
      tags: ["coastal", "systems", "management"],
      themes: ["change", "conflict", "adaptation"],
      questionArchetypes: ["management evaluation", "process explanation"],
      difficulty: "DEVELOPING" as const,
      summary:
        "Short report-style synthesis to support teacher planning around coastal management debates and process understanding.",
      extractedText:
        "Placeholder extracted report text on erosion, adaptation, sediment flows, and competing place values.",
      metadataJson: {
        suggestedUse: "knowledge base"
      }
    },
    {
      title: "Geography Mock Programme Draft",
      year: 2025,
      type: "GENERATED_CURRICULUM_PLAN" as const,
      tags: ["generated", "programme", "teacher planning"],
      themes: ["sequencing", "retrieval", "practice"],
      questionArchetypes: ["curriculum plan"],
      difficulty: "DEVELOPING" as const,
      summary:
        "Seeded generated curriculum metadata demonstrating how long-term planning records will be stored.",
      extractedText:
        "Placeholder extracted overview of weekly objectives, exam technique focus, and checkpoint planning.",
      metadataJson: {
        source: "local heuristic provider"
      }
    }
  ];

  for (const document of geographyDocuments) {
    await prisma.document.create({
      data: {
        ...document,
        subjectId: geographySubject.id
      }
    });
  }

  for (const subject of subjects.filter((item) => item.slug !== "geography")) {
    await prisma.document.create({
      data: {
        title: `${subject.name} Placeholder Knowledge Record`,
        subjectId: subject.id,
        year: 2025,
        type: "TEACHER_NOTE",
        tags: ["placeholder", "roadmap"],
        themes: ["coming soon"],
        questionArchetypes: ["future workflow"],
        difficulty: "DEVELOPING",
        summary: `Placeholder record for the future ${subject.name} Scholarship workflow.`,
        extractedText:
          "This placeholder entry signals future ingestion, blueprinting, and feedback support for the subject.",
        metadataJson: {
          status: "coming soon"
        }
      }
    });
  }

  const seededExamInputs = [
    {
      subjectSlug: "geography",
      difficulty: "SCHOLARSHIP" as const,
      examLengthMinutes: 180,
      questionCount: 3,
      topicCoverage: [
        geographyTopicBank[0].topic,
        geographyTopicBank[1].topic,
        geographyTopicBank[2].topic
      ],
      strengths: ["concept knowledge", "resource interpretation"],
      weaknesses: ["evaluative conclusions"],
      teacherNotes: "Keep language school-facing and prompt trade-off analysis.",
      structureSimilarity: "Balanced three-question Scholarship paper"
    },
    {
      subjectSlug: "geography",
      difficulty: "STRETCH" as const,
      examLengthMinutes: 150,
      questionCount: 4,
      topicCoverage: [
        geographyTopicBank[3].topic,
        geographyTopicBank[4].topic,
        geographyTopicBank[1].topic
      ],
      strengths: ["case-study recall"],
      weaknesses: ["planning under time pressure"],
      teacherNotes: "Push for stronger synthesis across scales.",
      structureSimilarity: "Integrated concepts with decision-focused prompts"
    }
  ];

  const generatedExams = [];

  for (const input of seededExamInputs) {
    const result = generateExamContent(input);
    const blueprint = await prisma.examBlueprint.create({
      data: {
        title: result.blueprint.title,
        subjectId: geographySubject.id,
        difficulty: input.difficulty,
        examLengthMinutes: input.examLengthMinutes,
        questionCount: input.questionCount,
        topicCoverage: input.topicCoverage,
        strengths: input.strengths,
        weaknesses: input.weaknesses,
        teacherNotes: input.teacherNotes,
        structureSimilarity: input.structureSimilarity,
        rationale: result.blueprint.rationale,
        blueprintJson: result.blueprint
      }
    });

    const exam = await prisma.generatedExam.create({
      data: {
        title: result.exam.title,
        subjectId: geographySubject.id,
        blueprintId: blueprint.id,
        userId: teacher.id,
        difficulty: input.difficulty,
        examLengthMinutes: input.examLengthMinutes,
        questionCount: input.questionCount,
        instructions: result.exam.instructions,
        rationale: result.exam.rationale,
        status: "seeded",
        sections: {
          create: result.exam.sections.map((section) => ({
            title: section.title,
            instructions: section.instructions,
            order: section.order,
            estimatedMinutes: section.estimatedMinutes,
            questions: {
              create: section.questions.map((question) => ({
                order: question.order,
                prompt: question.prompt,
                theme: question.theme,
                archetype: question.archetype,
                indicativeMarks: question.indicativeMarks,
                rubricPoints: question.rubricPoints
              }))
            }
          }))
        },
        markingGuide: {
          create: {
            overview: result.markingGuide.overview,
            generalNotes: result.markingGuide.generalNotes,
            criteria: result.markingGuide.criteria,
            teacherOnlyNotes: result.markingGuide.teacherOnlyNotes
          }
        }
      },
      include: {
        sections: {
          include: {
            questions: true
          }
        }
      }
    });

    generatedExams.push(exam);
  }

  const seededCurricula = [
    {
      subjectSlug: "geography",
      assessmentDate: "2026-09-18",
      durationWeeks: 6,
      sessionsPerWeek: 3,
      topicPriorities: geographyTopicBank.slice(0, 3).map((item) => item.topic),
      studentGaps: ["evaluative judgement", "case-study specificity"]
    },
    {
      subjectSlug: "geography",
      assessmentDate: "2026-08-28",
      durationWeeks: 4,
      sessionsPerWeek: 2,
      topicPriorities: geographyTopicBank.slice(2, 5).map((item) => item.topic),
      studentGaps: ["time management", "concept explanation"]
    }
  ];

  for (const input of seededCurricula) {
    const plan = generateCurriculumDraft(input);

    await prisma.curriculumPlan.create({
      data: {
        title: plan.title,
        subjectId: geographySubject.id,
        userId: teacher.id,
        assessmentDate: new Date(input.assessmentDate),
        durationWeeks: input.durationWeeks,
        sessionsPerWeek: input.sessionsPerWeek,
        topicPriorities: input.topicPriorities,
        studentGaps: input.studentGaps,
        rationale: plan.rationale,
        weeks: {
          create: plan.weeks.map((week) => ({
            weekNumber: week.weekNumber,
            focusTheme: week.focusTheme,
            objectives: week.objectives,
            activities: week.activities,
            homework: week.homework,
            techniqueFocus: week.techniqueFocus,
            checkpoint: week.checkpoint
          }))
        }
      }
    });
  }

  const sampleResponses = [
    {
      studentAlias: "Student A",
      generatedExamId: generatedExams[0].id,
      responseText:
        "Urban intensification changes accessibility and liveability because zoning and transit decisions reshape how people move through Auckland. For example, rapid transit corridors improve accessibility, but they can also create tensions around displacement and stakeholder priorities. Overall, the evidence suggests that intensification works best when planning balances infrastructure, amenity, and equity.",
      teacherNotes: "Moderate for clarity and evidence precision."
    },
    {
      studentAlias: "Student B",
      generatedExamId: generatedExams[1].id,
      responseText:
        "Resilience depends on mitigation and preparedness because communities have different vulnerability levels before a hazard occurs. The Kaikoura earthquake is a useful case study because infrastructure damage, isolation, and recovery decisions all operated at different scales. However, resilience is stronger when the response considers stakeholders, long-term adaptation, and the wider hazardscape rather than just immediate repair.",
      teacherNotes: "Teacher would like a stronger judgement in the conclusion."
    }
  ];

  for (const response of sampleResponses) {
    const evaluation = evaluateSubmission({
      subjectSlug: "geography",
      responseText: response.responseText,
      examTitle: "Seeded Geography Exam"
    });

    const submission = await prisma.submission.create({
      data: {
        subjectId: geographySubject.id,
        generatedExamId: response.generatedExamId,
        userId: teacher.id,
        studentAlias: response.studentAlias,
        responseText: response.responseText,
        scoreSuggestion: evaluation.scoreSuggestion
      }
    });

    await prisma.feedbackReport.create({
      data: {
        submissionId: submission.id,
        userId: teacher.id,
        suggestedScore: evaluation.scoreSuggestion,
        overrideScore: null,
        performanceBand: evaluation.performanceBand,
        strengths: evaluation.strengths,
        improvementAreas: evaluation.improvementAreas,
        rubricComments: evaluation.rubricComments,
        teacherNotes: response.teacherNotes
      }
    });
  }

  await prisma.appConfig.createMany({
    data: [
      {
        key: "generationSettings",
        value: {
          provider: "local-heuristic",
          futureUpgradePath: "LLM or RAG-backed provider",
          guardrails: ["teacher authority", "local deterministic fallback"]
        }
      },
      {
        key: "geographyBlueprintSummary",
        value: geographyBlueprintSummary
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
