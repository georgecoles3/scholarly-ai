"use client";

import { useState, useTransition } from "react";

type FeedbackPayload = {
  feedback: {
    id: string;
    suggestedScore: number;
    overrideScore: number | null;
    performanceBand: string;
    strengths: string[];
    improvementAreas: string[];
    rubricComments: string[];
    teacherNotes: string;
  };
};

export function MarkingStudio({
  exams
}: {
  exams: Array<{ id: string; title: string; subject: { name: string } }>;
}) {
  const [generatedExamId, setGeneratedExamId] = useState(exams[0]?.id ?? "");
  const [studentAlias, setStudentAlias] = useState("Student C");
  const [responseText, setResponseText] = useState(
    "Urban intensification affects accessibility and liveability because planning decisions change who can access housing and transport. For example, Auckland's rapid transit corridors improve accessibility, yet they can also intensify displacement pressures. Overall, the most effective response balances infrastructure investment, stakeholder needs, and long-term liveability."
  );
  const [teacherNotes, setTeacherNotes] = useState("Teacher will moderate any final score.");
  const [result, setResult] = useState<FeedbackPayload | null>(null);
  const [overrideScore, setOverrideScore] = useState("18");
  const [overrideNotes, setOverrideNotes] = useState("Teacher moderated score after checking depth of evidence.");
  const [error, setError] = useState("");
  const [isEvaluating, startEvaluating] = useTransition();
  const [isSaving, startSaving] = useTransition();

  async function handleEvaluate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startEvaluating(async () => {
      const response = await fetch("/api/marking/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          subjectSlug: "geography",
          generatedExamId,
          studentAlias,
          responseText,
          teacherNotes
        })
      });

      const payload = (await response.json().catch(() => null)) as FeedbackPayload | { error?: string } | null;

      if (!response.ok || !payload || "error" in payload) {
        const message = payload && "error" in payload ? payload.error : undefined;
        setError(message ?? "Unable to evaluate submission.");
        return;
      }

      const nextPayload = payload as FeedbackPayload;
      setResult(nextPayload);
      setOverrideScore(String(nextPayload.feedback.overrideScore ?? nextPayload.feedback.suggestedScore));
      setOverrideNotes(nextPayload.feedback.teacherNotes);
    });
  }

  async function handleSaveOverride() {
    if (!result) {
      return;
    }

    startSaving(async () => {
      const response = await fetch(`/api/feedback/${result.feedback.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          overrideScore,
          teacherNotes: overrideNotes
        })
      });

      const payload = (await response.json().catch(() => null)) as FeedbackPayload | { error?: string } | null;

      if (!response.ok || !payload || "error" in payload) {
        const message = payload && "error" in payload ? payload.error : undefined;
        setError(message ?? "Unable to save teacher override.");
        return;
      }

      setResult(payload as FeedbackPayload);
    });
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
      <form onSubmit={handleEvaluate} className="panel p-6">
        <p className="eyebrow">Teacher-led marking</p>
        <h2 className="mt-2 font-display text-3xl text-ink">Marking studio</h2>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-ink/80">
            Exam reference
            <select className="input mt-2" value={generatedExamId} onChange={(event) => setGeneratedExamId(event.target.value)}>
              {exams.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Student alias
            <input className="input mt-2" onChange={(event) => setStudentAlias(event.target.value)} value={studentAlias} />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Student response
            <textarea
              className="textarea mt-2 min-h-[260px]"
              onChange={(event) => setResponseText(event.target.value)}
              value={responseText}
            />
          </label>
          <label className="block text-sm font-medium text-ink/80">
            Teacher framing note
            <textarea
              className="textarea mt-2"
              onChange={(event) => setTeacherNotes(event.target.value)}
              value={teacherNotes}
            />
          </label>
        </div>
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        <button className="button-primary mt-6 w-full" disabled={isEvaluating} type="submit">
          {isEvaluating ? "Evaluating..." : "Generate draft feedback"}
        </button>
      </form>

      <div className="space-y-6">
        <section className="panel p-6">
          <p className="eyebrow">Draft feedback</p>
          <h2 className="mt-2 font-display text-3xl text-ink">Rubric-aligned evaluation</h2>
          {result ? (
            <div className="mt-6 space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-3xl border border-ink/10 bg-mist/50 p-5">
                  <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Suggested score</p>
                  <p className="mt-3 font-display text-5xl text-ink">{result.feedback.suggestedScore}/24</p>
                </div>
                <div className="rounded-3xl border border-ink/10 bg-mist/50 p-5">
                  <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Teacher override</p>
                  <p className="mt-3 font-display text-5xl text-ink">
                    {(result.feedback.overrideScore ?? result.feedback.suggestedScore)}/24
                  </p>
                </div>
                <div className="rounded-3xl border border-ink/10 bg-mist/50 p-5">
                  <p className="text-xs uppercase tracking-[0.16em] text-ink/50">Performance band</p>
                  <p className="mt-3 font-display text-3xl text-ink">{result.feedback.performanceBand}</p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-3xl border border-ink/10 bg-white p-5">
                  <h3 className="font-semibold text-ink">Strengths</h3>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
                    {result.feedback.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl border border-ink/10 bg-white p-5">
                  <h3 className="font-semibold text-ink">Improvement areas</h3>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
                    {result.feedback.improvementAreas.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl border border-ink/10 bg-white p-5">
                  <h3 className="font-semibold text-ink">Rubric comments</h3>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
                    {result.feedback.rubricComments.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-ink/70">
              Paste a student response to generate a draft score suggestion, performance band, and
              teacher-editable feedback report.
            </p>
          )}
        </section>

        {result ? (
          <section className="panel p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Teacher override</p>
                <h2 className="mt-2 font-display text-3xl text-ink">Final moderation control</h2>
              </div>
              <button className="button-primary" disabled={isSaving} onClick={handleSaveOverride} type="button">
                {isSaving ? "Saving..." : "Save feedback report"}
              </button>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-[160px_minmax(0,1fr)]">
              <label className="block text-sm font-medium text-ink/80">
                Override score
                <input
                  className="input mt-2"
                  max={24}
                  min={0}
                  onChange={(event) => setOverrideScore(event.target.value)}
                  type="number"
                  value={overrideScore}
                />
              </label>
              <label className="block text-sm font-medium text-ink/80">
                Teacher notes
                <textarea
                  className="textarea mt-2"
                  onChange={(event) => setOverrideNotes(event.target.value)}
                  value={overrideNotes}
                />
              </label>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
