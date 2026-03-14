"use client";

import { useState, useTransition } from "react";

type CurriculumPayload = {
  plan: {
    id: string;
    title: string;
    rationale: string;
    weeks: Array<{
      id: string;
      weekNumber: number;
      focusTheme: string;
      objectives: string[];
      activities: string[];
      homework: string;
      techniqueFocus: string;
      checkpoint: string | null;
    }>;
  };
};

export function CurriculumStudio() {
  const [assessmentDate, setAssessmentDate] = useState("2026-09-18");
  const [durationWeeks, setDurationWeeks] = useState(6);
  const [sessionsPerWeek, setSessionsPerWeek] = useState(3);
  const [topicPriorities, setTopicPriorities] = useState(
    "urban change and decision making,natural hazards and resilience,tourism systems and sustainability"
  );
  const [studentGaps, setStudentGaps] = useState("evaluative judgement,time management");
  const [result, setResult] = useState<CurriculumPayload | null>(null);
  const [error, setError] = useState("");
  const [isGenerating, startGenerating] = useTransition();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startGenerating(async () => {
      const response = await fetch("/api/curriculum/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          subjectSlug: "geography",
          assessmentDate,
          durationWeeks,
          sessionsPerWeek,
          topicPriorities,
          studentGaps
        })
      });

      const payload = (await response.json().catch(() => null)) as CurriculumPayload | { error?: string } | null;

      if (!response.ok || !payload || "error" in payload) {
        const message = payload && "error" in payload ? payload.error : undefined;
        setError(message ?? "Unable to generate plan.");
        return;
      }

      setResult(payload as CurriculumPayload);
    });
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
      <form onSubmit={handleSubmit} className="panel p-6">
        <p className="eyebrow">Teacher-led sequencing</p>
        <h2 className="mt-2 font-display text-3xl text-ink">Curriculum builder</h2>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-ink/80">
            Assessment date
            <input
              className="input mt-2"
              onChange={(event) => setAssessmentDate(event.target.value)}
              type="date"
              value={assessmentDate}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink/80">
              Duration (weeks)
              <input
                className="input mt-2"
                max={16}
                min={2}
                onChange={(event) => setDurationWeeks(Number(event.target.value))}
                type="number"
                value={durationWeeks}
              />
            </label>
            <label className="block text-sm font-medium text-ink/80">
              Sessions per week
              <input
                className="input mt-2"
                max={6}
                min={1}
                onChange={(event) => setSessionsPerWeek(Number(event.target.value))}
                type="number"
                value={sessionsPerWeek}
              />
            </label>
          </div>
          <label className="block text-sm font-medium text-ink/80">
            Topic priorities
            <input
              className="input mt-2"
              onChange={(event) => setTopicPriorities(event.target.value)}
              value={topicPriorities}
            />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Student gaps
            <input className="input mt-2" onChange={(event) => setStudentGaps(event.target.value)} value={studentGaps} />
          </label>
        </div>
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        <button className="button-primary mt-6 w-full" disabled={isGenerating} type="submit">
          {isGenerating ? "Generating..." : "Generate prep programme"}
        </button>
      </form>

      <div className="space-y-6">
        <section className="panel p-6">
          <p className="eyebrow">Programme output</p>
          <h2 className="mt-2 font-display text-3xl text-ink">
            {result?.plan.title ?? "Awaiting teacher inputs"}
          </h2>
          <p className="mt-4 text-sm leading-6 text-ink/70">
            {result?.plan.rationale ??
              "The planner will create a multi-week Scholarship prep sequence with lesson objectives, activities, homework, technique focus, and mock checkpoints."}
          </p>
        </section>

        {result ? (
          <section className="grid gap-4">
            {result.plan.weeks.map((week) => (
              <article key={week.id} className="panel p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow">Week {week.weekNumber}</p>
                    <h3 className="mt-2 font-display text-2xl text-ink">{week.focusTheme}</h3>
                  </div>
                  <span className="pill">{week.techniqueFocus}</span>
                </div>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-[0.16em] text-ink/55">Objectives</h4>
                    <ul className="mt-3 space-y-3 text-sm leading-6 text-ink/70">
                      {week.objectives.map((objective) => (
                        <li key={objective}>{objective}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-[0.16em] text-ink/55">Activities</h4>
                    <ul className="mt-3 space-y-3 text-sm leading-6 text-ink/70">
                      {week.activities.map((activity) => (
                        <li key={activity}>{activity}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="mt-6 rounded-3xl border border-ink/10 bg-mist/50 p-5">
                  <p className="text-sm text-ink/70">
                    <span className="font-semibold text-ink">Homework:</span> {week.homework}
                  </p>
                  {week.checkpoint ? (
                    <p className="mt-3 text-sm text-teal">
                      <span className="font-semibold">Checkpoint:</span> {week.checkpoint}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  );
}
