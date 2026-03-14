import { DocumentType, Difficulty } from "@prisma/client";

import { formatList } from "@/lib/utils";
import { prisma } from "@/server/db";

export type KnowledgeBaseFilters = {
  query?: string;
  subject?: string;
  type?: string;
  difficulty?: string;
  year?: string;
  tag?: string;
};

export async function listDocuments(filters: KnowledgeBaseFilters = {}) {
  const documents = await prisma.document.findMany({
    include: {
      subject: true
    },
    orderBy: [
      { subject: { name: "asc" } },
      { year: "desc" },
      { updatedAt: "desc" }
    ]
  });

  return documents.filter((document) => {
    const query = (filters.query ?? "").toLowerCase().trim();
    const tags = formatList(document.tags);
    const subjectMatch = !filters.subject || document.subject.slug === filters.subject;
    const typeMatch = !filters.type || document.type === (filters.type as DocumentType);
    const difficultyMatch =
      !filters.difficulty || document.difficulty === (filters.difficulty as Difficulty);
    const yearMatch = !filters.year || String(document.year ?? "") === filters.year;
    const tagMatch = !filters.tag || tags.some((tag) => tag.toLowerCase() === filters.tag?.toLowerCase());
    const queryMatch =
      !query ||
      document.title.toLowerCase().includes(query) ||
      document.summary.toLowerCase().includes(query) ||
      tags.some((tag) => tag.toLowerCase().includes(query));

    return subjectMatch && typeMatch && difficultyMatch && yearMatch && tagMatch && queryMatch;
  });
}

export async function getDocumentById(id: string) {
  return prisma.document.findUnique({
    where: { id },
    include: {
      subject: true
    }
  });
}
