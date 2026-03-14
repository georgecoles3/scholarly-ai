import { notFound } from "next/navigation";

import { formatList } from "@/lib/utils";
import { getDocumentById } from "@/server/document-service";

export default async function DocumentDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const document = await getDocumentById(id);

  if (!document) {
    notFound();
  }

  return (
    <div className="shell py-14">
      <section className="panel p-8">
        <p className="eyebrow">{document.subject.name}</p>
        <h1 className="mt-3 font-display text-5xl text-ink">{document.title}</h1>
        <p className="mt-4 max-w-4xl text-lg leading-8 text-ink/72">{document.summary}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          {formatList(document.tags).map((tag) => (
            <span key={tag} className="rounded-full bg-mist px-3 py-1 text-xs text-ink/70">
              {tag}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <article className="panel p-6">
          <p className="eyebrow">Extracted text</p>
          <div className="mt-4 rounded-3xl border border-ink/10 bg-white p-5 text-sm leading-7 text-ink/70">
            {document.extractedText}
          </div>
        </article>
        <article className="panel p-6">
          <p className="eyebrow">Metadata</p>
          <div className="mt-4 space-y-4 text-sm text-ink/70">
            <div>
              <p className="font-semibold text-ink">Themes</p>
              <p className="mt-1">{formatList(document.themes).join(", ")}</p>
            </div>
            <div>
              <p className="font-semibold text-ink">Question archetypes</p>
              <p className="mt-1">{formatList(document.questionArchetypes).join(", ")}</p>
            </div>
            <div>
              <p className="font-semibold text-ink">Metadata JSON</p>
              <pre className="mt-2 overflow-x-auto rounded-3xl border border-ink/10 bg-ink p-4 text-xs text-white">
                {JSON.stringify(document.metadataJson, null, 2)}
              </pre>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
