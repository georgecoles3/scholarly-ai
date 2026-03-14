export type SubjectSeed = {
  code: "GEOGRAPHY" | "ENGLISH" | "HISTORY" | "STATISTICS" | "CALCULUS";
  slug: string;
  name: string;
  description: string;
  shortStatus: string;
};

export type TopicBankEntry = {
  topic: string;
  themes: string[];
  archetypes: string[];
  keywords: string[];
  summary: string;
  caseStudyHints: string[];
};

export const subjectCatalog: SubjectSeed[] = [
  {
    code: "GEOGRAPHY",
    slug: "geography",
    name: "Geography",
    description:
      "Teacher-led Scholarship Geography planning, exam generation, and feedback workflows.",
    shortStatus: "Live MVP"
  },
  {
    code: "ENGLISH",
    slug: "english",
    name: "English",
    description:
      "Scholarship English preparation workflows, resource curation, and mock-building structure.",
    shortStatus: "Coming soon"
  },
  {
    code: "HISTORY",
    slug: "history",
    name: "History",
    description:
      "Source analysis, argument-building, and teacher-authored Scholarship history prep flows.",
    shortStatus: "Coming soon"
  },
  {
    code: "STATISTICS",
    slug: "statistics",
    name: "Statistics",
    description:
      "Inquiry-rich Scholarship Statistics planning with modelled investigations and critique.",
    shortStatus: "Coming soon"
  },
  {
    code: "CALCULUS",
    slug: "calculus",
    name: "Calculus",
    description:
      "Scholarship Calculus exam-building and reasoning practice structure for senior mathematics teams.",
    shortStatus: "Coming soon"
  }
];

export const geographyBlueprintSummary = {
  focusAreas: [
    "Integrates geographic concepts with current case-study evidence.",
    "Prioritises sustained argument, evaluation, and scale-aware analysis.",
    "Builds command-verb variety across explain, analyse, evaluate, and justify."
  ],
  questionStyle: [
    "Extended response with strong concept integration.",
    "Decision-making or critique prompts requiring competing perspectives.",
    "Case-study transfer tasks that reward precision and synthesis."
  ],
  teacherControls: [
    "Select topic coverage, difficulty, structure similarity, and teacher notes.",
    "Edit generated questions before exporting or using in class.",
    "Retain final authority over marks, comments, and curriculum sequencing."
  ]
};

export const geographyTopicBank: TopicBankEntry[] = [
  {
    topic: "urban change and decision making",
    themes: ["urban patterns", "inequality", "planning"],
    archetypes: ["resource interpretation", "decision report", "conceptual essay"],
    keywords: ["accessibility", "zoning", "intensification", "liveability", "stakeholders"],
    summary:
      "Examines how urban processes reshape land use, accessibility, and lived experience across places.",
    caseStudyHints: ["Auckland rapid transit", "Christchurch regeneration", "Wellington housing pressure"]
  },
  {
    topic: "natural hazards and resilience",
    themes: ["risk", "resilience", "community response"],
    archetypes: ["case study analysis", "evaluate strategies", "multi-scale explanation"],
    keywords: ["hazardscape", "vulnerability", "mitigation", "resilience", "preparedness"],
    summary:
      "Explores hazard processes, vulnerability patterns, and community responses at different scales.",
    caseStudyHints: ["Kaikoura earthquake", "Whakaari White Island", "Canterbury recovery"]
  },
  {
    topic: "tourism systems and sustainability",
    themes: ["flows", "place image", "sustainability"],
    archetypes: ["systems essay", "sustainability critique", "stakeholder comparison"],
    keywords: ["carrying capacity", "seasonality", "infrastructure", "authenticity", "management"],
    summary:
      "Analyses tourism flows, destination pressures, and long-term sustainability choices.",
    caseStudyHints: ["Queenstown visitor pressure", "Rotorua cultural tourism", "Mackenzie Basin growth"]
  },
  {
    topic: "global development and disparities",
    themes: ["development", "equity", "interdependence"],
    archetypes: ["compare perspectives", "critical analysis", "evidence-led essay"],
    keywords: ["HDI", "aid", "trade", "equity", "dependency"],
    summary:
      "Interrogates uneven development, spatial disparity, and the implications of policy choices.",
    caseStudyHints: ["Pacific resilience funding", "Bangladesh garment sector", "Samoa remittance networks"]
  },
  {
    topic: "coastal environments and sustainability",
    themes: ["systems", "conflict", "management"],
    archetypes: ["resource interpretation", "management evaluation", "process explanation"],
    keywords: ["erosion", "sediment", "retreat", "adaptation", "amenity"],
    summary:
      "Investigates interacting coastal processes and contested management responses over time.",
    caseStudyHints: ["Hawke's Bay coastline", "Kapiti coast retreat", "Tairawhiti storm impacts"]
  }
];

export const geographyResourceInventory = [
  {
    label: "Blueprint library",
    value: "3 deterministic Scholarship-style blueprint templates"
  },
  {
    label: "Seeded knowledge records",
    value: "8 Geography records with themes, archetypes, and extracted summaries"
  },
  {
    label: "Demo workflows",
    value: "Exam build, marking studio, curriculum planning, and export"
  }
];

export const placeholderSubjectStructure = [
  "Knowledge base overview",
  "Exam builder configuration",
  "Marking studio workflow",
  "Curriculum planning tools"
];

export function getSubjectBySlug(slug: string) {
  return subjectCatalog.find((subject) => subject.slug === slug);
}

export function getTopicBankForSubject(slug: string) {
  if (slug === "geography") {
    return geographyTopicBank;
  }

  return [
    {
      topic: `${slug} scholarship foundations`,
      themes: ["concept mastery", "extended response"],
      archetypes: ["essay", "application task"],
      keywords: ["analysis", "evidence", "precision", "synthesis", "justification"],
      summary: `Core Scholarship ${slug} preparation patterns for future provider integration.`,
      caseStudyHints: ["Teacher-authored exemplars", "Past-school mock tasks"]
    }
  ];
}
