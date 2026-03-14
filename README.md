# Scholarly

Teacher-first NZQA Scholarship preparation platform for New Zealand schools.

Scholarly is a local-first MVP for building Scholarship mock exams, draft marking guides, teacher moderation feedback, and prep programmes while keeping the teacher in full control of every final decision.

## Product overview

The MVP includes:

- A premium landing page and seeded demo teacher login
- A searchable Scholarship knowledge base with structured metadata records
- A fully implemented Geography workflow from knowledge base to exam generation, marking, curriculum planning, and printable export
- Placeholder subject pages for English, History, Statistics, and Calculus
- A deterministic local generation layer with a clean interface for future AI or RAG providers
- SQLite + Prisma seed data for local demo use

## Tech stack

- Next.js 16 with App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite for local development
- Zod for request validation
- Vitest for core business-logic tests

## Local setup

Requirements:

- Node.js 22+
- npm

Install dependencies:

```bash
npm install
```

Create the database and Prisma client:

```bash
npm run db:push
npm run db:seed
```

Start the app locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo login:

- Email: `teacher@scholarly.local`
- Password: `scholarship-demo`

## Verification commands

Run the test suite:

```bash
npm test
```

Run a production build:

```bash
npm run build
```

## Database notes

- Local database file: `prisma/dev.db`
- Prisma schema: `prisma/schema.prisma`
- Seed script: `prisma/seed.ts`

If you need to reset the local database:

```bash
npm run db:reset
```

## Core routes

- `/` landing page
- `/login` demo teacher login
- `/dashboard` teacher dashboard
- `/subjects` subject overview
- `/subjects/geography` full Geography workflow hub
- `/subjects/english`
- `/subjects/history`
- `/subjects/statistics`
- `/subjects/calculus`
- `/knowledge-base` searchable repository
- `/builder` mock exam builder
- `/marking` marking studio
- `/curriculum` curriculum builder
- `/exports/[id]` print-ready exam export
- `/admin` seeded data and configuration view

## Project structure

```text
app/
  (auth)/login/
  admin/
  api/
  builder/
  curriculum/
  dashboard/
  exports/[id]/
  knowledge-base/
  marking/
  subjects/
components/
  builder-studio.tsx
  curriculum-studio.tsx
  login-form.tsx
  marking-studio.tsx
  site-shell.tsx
lib/
  demo-user.ts
  session.ts
  subject-data.ts
  types.ts
  validators.ts
server/
  ai/
  auth.ts
  blueprint-service.ts
  curriculum-service.ts
  db.ts
  document-service.ts
  exam-generator-service.ts
  export-service.ts
  marking-service.ts
prisma/
  schema.prisma
  seed.ts
tests/
  blueprint-service.test.ts
  curriculum-service.test.ts
  exam-generator-service.test.ts
  marking-service.test.ts
```

## Architecture and AI integration points

The app is split so future AI work can be added without rewriting the product surface:

- `server/ai/provider.ts` defines the provider interface
- `server/ai/heuristic-provider.ts` implements the current local deterministic provider
- `server/exam-generator-service.ts` orchestrates blueprint creation, exam generation, and persistence
- `server/marking-service.ts` handles heuristic evaluation and report persistence
- `server/curriculum-service.ts` handles prep programme generation and persistence

Future providers can replace or augment the local heuristic layer by implementing:

- `generateExamDraft()`
- `generateMarkingGuide()`
- `evaluateSubmission()`
- `generateCurriculumPlan()`

## Seeded demo data

Included in the seed:

- 5 subjects
- Richer Geography knowledge-base records
- 2 generated Geography exams
- 2 Geography curriculum plans
- 2 Geography student submissions with feedback reports
- App configuration records for generation settings and Geography blueprint guidance

## Recommended next steps

1. Replace the heuristic provider with a configurable LLM provider behind the existing provider interface.
2. Add a document-ingestion pipeline that turns uploaded files into reviewed knowledge-base records.
3. Introduce retrieval over structured Geography documents to ground question generation and marking comments.
4. Add real authentication and role-aware school accounts.
5. Move from SQLite to Postgres or Supabase using the existing Prisma models.
