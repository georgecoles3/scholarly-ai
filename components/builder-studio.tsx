"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

type GeneratedQuestion = {
  id: string;
  order: number;
  prompt: string;
  theme: string;
  archetype: string;
  indicativeMarks: number;
  rubricPoints: string[];
};

type GeneratedSection = {
  id: string;
  title: string;
  instructions: string;
  order: number;
  estimatedMinutes: number;
  questions: GeneratedQuestion[];
};

type BuilderPayload = {
  blueprint: {
    title: string;
    summary: string;
    rationale: string;
    sections: Array<{
      title: string;
      order: number;
      estimatedMinutes: number;
      questions: Array<{
        order: number;
        topic: string;
        archetype: string;
        commandVerb: string;
        indicativeMarks: number;
      }>;
    }>;
  };
  exam: {
    id: string;
    title: string;
    instructions: string;
    rationale: string;
    sections: GeneratedSection[];
    markingGuide: {
      overview: string;
      generalNotes: string;
    } | null;
  };
};

export function BuilderStudio({
  subjects
}: {
  subjects: Array<{ slug: string; name: string; shortStatus: string }>;
}) {
  const [subjectSlug, setSubjectSlug] = useState("geography");
  const [difficulty, setDifficulty] = useState("SCHOLARSHIP");
  const [examLengthMinutes, setExamLengthMinutes] = useState(180);
  const [questionCount, setQuestionCount] = useState(3);
  const [topicCoverage, setTopicCoverage] = useState("urban change and decision making,natural hazards and resilience");
  const [strengths, setStrengths] = useState("concept integration,resource interpretation");
  const [weaknesses, setWeaknesses] = useState("evaluative conclusions");
  const [teacherNotes, setTeacherNotes] = useState(
    "Keep the tone polished and ensure every prompt invites judgement."
  );
  const [structureSimilarity, setStructureSimilarity] = useState("Balanced three-question Scholarship paper");
  const [result, setResult] = useState<BuilderPayload | null>(null);
  const [error, setError] = useState("");
  const [isGenerating, startGenerating] = useTransition();
  const [isSaving, startSaving] = useTransition();

  const activeQuestions = useMemo(
    () => result?.exam.sections.flatMap((section) => section.questions) ?? [],
    [result]
  );

  async function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startGenerating(async () => {
      const response = await fetch("/api/builder/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          subjectSlug,
          difficulty,
          examLengthMinutes,
          questionCount,
          topicCoverage,
          strengths,
          weaknesses,
          teacherNotes,
          structureSimilarity
        })
      });

      const payload = (await response.json().catch(() => null)) as
        | BuilderPayload
        | { error?: string }
        | null;

      if (!response.ok || !payload || "error" in payload) {
        const message = payload && "error" in payload ? payload.error : undefined;
        setError(message ?? "Unable to generate exam draft.");
        return;
      }

      setResult(payload as BuilderPayload);
    });
  }

  async function handleSaveEdits() {
    if (!result?.exam.markingGuide) {
      return;
    }

    startSaving(async () => {
      const response = await fetch(`/api/exams/${result.exam.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: result.exam.title,
          instructions: result.exam.instructions,
          rationale: result.exam.rationale,
          questions: activeQuestions.map((question) => ({
            id: question.id,
            prompt: question.prompt
          })),
          overview: result.exam.markingGuide?.overview ?? "",
          generalNotes: result.exam.markingGuide?.generalNotes ?? ""
        })
      });

      const payload = (await response.json().catch(() => null)) as BuilderPayload | { error?: string } | null;

      if (!response.ok || !payload || "error" in payload) {
        const message = payload && "error" in payload ? payload.error : undefined;
        setError(message ?? "Unable to save exam edits.");
        return;
      }

      setResult(payload as BuilderPayload);
    });
  }

  function updateQuestion(id: string, prompt: string) {
    setResult((current) =>
      current
        ? {
            ...current,
            exam: {
              ...current.exam,
              sections: current.exam.sections.map((section) => ({
                ...section,
                questions: section.questions.map((question) =>
                  question.id === id ? { ...question, prompt } : question
                )
              }))
            }
          }
        : current
    );
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
      <form onSubmit={handleGenerate} className="panel p-6">
        <p className="eyebrow">Teacher configuration</p>
        <h2 className="mt-2 font-display text-3xl text-ink">Build a Scholarship mock</h2>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-ink/80">
            Subject
            <select className="input mt-2" value={subjectSlug} onChange={(event) => setSubjectSlug(event.target.value)}>
              {subjects.map((subject) => (
                <option key={subject.slug} value={subject.slug}>
                  {subject.name} ({subject.shortStatus})
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink/80">
              Difficulty
              <select className="input mt-2" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                <option value="FOUNDATION">Foundation</option>
                <option value="DEVELOPING">Developing</option>
                <option value="SCHOLARSHIP">Scholarship</option>
                <option value="STRETCH">Stretch</option>
              </select>
            </label>
            <label className="block text-sm font-medium text-ink/80">
              Question count
              <input
                className="input mt-2"
                max={6}
                min={1}
                onChange={(event) => setQuestionCount(Number(event.target.value))}
                type="number"
                value={questionCount}
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-ink/80">
            Exam length (minutes)
            <input
              className="input mt-2"
              max={240}
              min={60}
              onChange={(event) => setExamLengthMinutes(Number(event.target.value))}
              type="number"
              value={examLengthMinutes}
            />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Topic coverage
            <input
              className="input mt-2"
              onChange={(event) => setTopicCoverage(event.target.value)}
              value={topicCoverage}
            />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Strengths
            <input className="input mt-2" onChange={(event) => setStrengths(event.target.value)} value={strengths} />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Weaknesses / gaps
            <input
              className="input mt-2"
              onChange={(event) => setWeaknesses(event.target.value)}
              value={weaknesses}
            />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Structure similarity
            <input
              className="input mt-2"
              onChange={(event) => setStructureSimilarity(event.target.value)}
              value={structureSimilarity}
            />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Teacher notes
            <textarea
              className="textarea mt-2"
              onChange={(event) => setTeacherNotes(event.target.value)}
              value={teacherNotes}
            />
          </label>
        </div>
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        <button className="button-primary mt-6 w-full" disabled={isGenerating} type="submit">
          {isGenerating ? "Generating..." : "Generate exam draft"}
        </button>
      </form>

      <div className="space-y-6">
        <section className="panel p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Blueprint preview</p>
              <h2 className="mt-2 font-display text-3xl text-ink">
                {result?.blueprint.title ?? "Awaiting teacher configuration"}
              </h2>
            </div>
            {result ? (
              <Link className="button-secondary" href={`/exports/${result.exam.id}?teacher=1`}>
                Printable export
              </Link>
            ) : null}
          </div>
          <p className="mt-4 text-sm leading-6 text-ink/70">
            {result?.blueprint.summary ??
              "The generator will produce a structured blueprint, then turn it into an editable exam and draft schedule."}
          </p>
          {result ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {result.blueprint.sections.map((section) => (
                <div key={section.order} className="rounded-3xl border border-ink/10 bg-mist/50 p-5">
                  <h3 className="font-semibold text-ink">{section.title}</h3>
                  <p className="mt-2 text-sm text-ink/60">{section.estimatedMinutes} minutes</p>
                  <ul className="mt-4 space-y-3 text-sm text-ink/70">
                    {section.questions.map((question) => (
                      <li key={question.order}>
                        Q{question.order}: {question.commandVerb} {question.topic} ({question.archetype})
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : null}
          {result ? (
            <div className="mt-6 rounded-3xl border border-teal/15 bg-teal/5 p-5">
              <p className="text-sm font-semibold text-teal">Generation rationale</p>
              <p className="mt-2 text-sm leading-6 text-ink/70">{result.blueprint.rationale}</p>
            </div>
          ) : null}
        </section>

        <section className="panel p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Editable output</p>
              <h2 className="mt-2 font-display text-3xl text-ink">Teacher review and edit</h2>
            </div>
            {result ? (
              <button className="button-primary" disabled={isSaving} onClick={handleSaveEdits} type="button">
                {isSaving ? "Saving..." : "Save edits"}
              </button>
            ) : null}
          </div>
          {result ? (
            <div className="mt-6 space-y-6">
              <label className="block text-sm font-medium text-ink/80">
                Exam title
                <input
                  className="input mt-2"
                  onChange={(event) =>
                    setResult((current) =>
                      current ? { ...current, exam: { ...current.exam, title: event.target.value } } : current
                    )
                  }
                  value={result.exam.title}
                />
              </label>
              <label className="block text-sm font-medium text-ink/80">
                Instructions
                <textarea
                  className="textarea mt-2"
                  onChange={(event) =>
                    setResult((current) =>
                      current
                        ? {
                            ...current,
                            exam: { ...current.exam, instructions: event.target.value }
                          }
                        : current
                    )
                  }
                  value={result.exam.instructions}
                />
              </label>
              {result.exam.sections.map((section) => (
                <div key={section.id} className="rounded-3xl border border-ink/10 bg-white p-5">
                  <h3 className="font-semibold text-ink">{section.title}</h3>
                  <p className="mt-2 text-sm text-ink/60">{section.instructions}</p>
                  <div className="mt-4 space-y-4">
                    {section.questions.map((question) => (
                      <label key={question.id} className="block text-sm font-medium text-ink/80">
                        Question {question.order}
                        <textarea
                          className="textarea mt-2"
                          onChange={(event) => updateQuestion(question.id, event.target.value)}
                          value={question.prompt}
                        />
                        <span className="mt-2 block text-xs uppercase tracking-[0.16em] text-ink/45">
                          {question.theme} · {question.archetype} · {question.indicativeMarks} marks
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              {result.exam.markingGuide ? (
                <div className="rounded-3xl border border-ink/10 bg-mist/50 p-5">
                  <h3 className="font-semibold text-ink">Marking guide preview</h3>
                  <label className="mt-4 block text-sm font-medium text-ink/80">
                    Overview
                    <textarea
                      className="textarea mt-2"
                      onChange={(event) =>
                        setResult((current) =>
                          current && current.exam.markingGuide
                            ? {
                                ...current,
                                exam: {
                                  ...current.exam,
                                  markingGuide: {
                                    ...current.exam.markingGuide,
                                    overview: event.target.value
                                  }
                                }
                              }
                            : current
                        )
                      }
                      value={result.exam.markingGuide.overview}
                    />
                  </label>
                  <label className="mt-4 block text-sm font-medium text-ink/80">
                    General notes
                    <textarea
                      className="textarea mt-2"
                      onChange={(event) =>
                        setResult((current) =>
                          current && current.exam.markingGuide
                            ? {
                                ...current,
                                exam: {
                                  ...current.exam,
                                  markingGuide: {
                                    ...current.exam.markingGuide,
                                    generalNotes: event.target.value
                                  }
                                }
                              }
                            : current
                        )
                      }
                      value={result.exam.markingGuide.generalNotes}
                    />
                  </label>
                </div>
              ) : null}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-ink/70">
              Once a draft is generated, this panel becomes the teacher editing surface for finalising
              wording before printing or sharing.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
