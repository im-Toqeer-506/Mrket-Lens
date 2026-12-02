# Phase 2 foundation: TypeScript architecture decision

Status: proposed; implementation and verification are incomplete. This document supersedes the Python-specific portions of the Phase 1 technical documents. The product requirements and research methodology remain the product direction.

## Stack and boundaries

Use pnpm workspaces with `apps/web` (Next.js, TypeScript and Tailwind), `apps/api` (Node.js and Express), and `packages/shared` (Zod contracts). PostgreSQL is the primary database, accessed by Prisma. pgvector is reserved for future retrieval. LangChain.js and LangGraph.js are future integration and orchestration boundaries; the initial workflow is a bounded TypeScript service. Vitest and Supertest cover the application. Docker Compose provides local PostgreSQL and development services. Redis and BullMQ are deferred until durable background execution or shared caching is needed.

The API owns authentication, authorization, database access, provider credentials, collection policy, and budget enforcement. Browser code never receives provider keys. Development authentication must be explicitly enabled only in development and rejected at production startup. No user-supplied identity header is trusted in production.

## Research flow

Validate an idea → derive bounded topics and queries → consult cached results → discover candidate URLs → normalize and deduplicate → select permitted public sources → scrape through the centralized Olostep boundary → normalize stored evidence → return sources, usage and failures. Source content is untrusted data and has no authority over tools or instructions. No synthesized competitor, complaint, price or market statistic is presented as a fact without supporting evidence.

The future typed graph state holds idea, queries, competitors, source IDs, evidence IDs, pain points, gaps, errors, remaining budget and report. Agents may propose work; only the provider service and credit manager may execute paid calls.

## Budget invariant

The initial development allowance is 500 credits; a standard run has a 50-credit maximum. Reserve a conservative upper bound in a PostgreSQL transaction before every provider request, accounting for both run and global caps and concurrent calls. Track confirmed and uncertain amounts separately. A timeout or ambiguous provider failure keeps the reservation charged as uncertain until reconciled; retries need a fresh reservation. Cache hits consume no provider credits and preserve the original retrieval timestamp. Provider pricing and billing semantics must be verified from current official documentation and account terms before live mode can be enabled. Mock mode is the default; no live requests are authorized in this phase.

## Data model

`User` owns `StartupIdea`; an idea has `ResearchRun` records. A run has `ResearchTask`, `Source`, `Evidence`, `Competitor` and append-only `ApiUsage` records. A source has evidence records with the retrieved URL, timestamp, content hash and extracted text. Run and global budget totals must be protected by database transactions, including concurrent reservations. Model explicit confirmed and uncertain billing instead of treating provider failure as free. Add indexes on ownership, run status, run/source URL and usage operation keys; enforce foreign keys and uniqueness in migrations.

## API contract

All routes are under `/api/v1`: `GET /health`, `POST /ideas`, `GET /ideas`, `GET /ideas/:ideaId`, `POST /research`, `GET /research/:researchId`, `GET /research/:researchId/sources`, and `GET /research/:researchId/usage`. Validate request and response contracts with Zod. Every user resource query includes the authenticated owner. Return consistent error objects and safe messages; distinguish budget exhaustion, provider errors, validation and not-found responses.

## Official compatibility checks

- [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) documents Node prerequisites and the TypeScript/Tailwind setup.
- [Prisma pnpm workspace guide](https://docs.prisma.io/docs/guides/deployment/pnpm-workspaces) documents matching Prisma versions and PostgreSQL adapter setup. Verify the chosen stable release against the actual Node version before installation.
- [Olostep quickstart](https://docs.olostep.com/get-started/welcome) shows `POST https://api.olostep.com/v1/scrapes`, bearer authentication, `url_to_scrape`, `formats`, and a nested `result`; verify the detailed Search and pricing documentation independently before implementing live collection.

## Implementation sequence

1. Pin compatible dependencies and create strict workspace configuration and shared Zod schemas.
2. Define Prisma models and reviewed migrations; verify against a local PostgreSQL instance.
3. Build Express configuration, auth boundary, ownership-aware repositories, validation, logging and errors.
4. Add mock-first Olostep adapter, transactional budget ledger, caching and bounded workflow; verify timeout uncertainty and concurrency.
5. Add minimal Next.js form and result views, then run integration and security tests.
6. Update commands and implementation status once verified. Live Olostep usage requires explicit user approval.
