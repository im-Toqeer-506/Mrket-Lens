# Implementation roadmap

> Phase 2 update: use the TypeScript implementation sequence in [Phase 2 foundation](docs/PHASE_2_FOUNDATION.md). Python/FastAPI milestones below are historical.

## Guiding principle

Build the evidence and budget foundation before sophisticated agents or polished scoring. Each milestone produces a reviewable artifact and a go/no-go decision; none requires automatically publishing, contacting parties, or modifying external systems.

## Milestone 0 — design lock (1–2 days)

Finalize the nine planning documents, provider access terms, allowed source policy, standard-run budget estimator, initial Pydantic schemas, and 10 fixture sources owned/permitted for testing. Choose one authentication approach and migration tool. **Exit:** architecture review approves strict evidence taxonomy and 50-credit control.

## Milestone 1 — evidence substrate (3–5 days)

Create FastAPI project structure, Postgres migrations/RLS, workspace/idea/run tables, source/evidence/passage/claim tables, run status model, and fixture-backed provider interface. Implement URL canonicalization, SSRF/access policy, cache metadata, immutable audit log, and unit tests. No LLM workflow yet. **Exit:** a manually inserted claim renders against a stored evidence span and RLS tests pass.

## Milestone 2 — Olostep adapter and credit governor (3–5 days)

Implement Search and Scrape only, normalized provider responses, record/replay fixtures, credit reservation/ledger, stage caps, retries, cancellation, and usage endpoint. Test race conditions and hard cap behavior. Spend only the planned integration calibration allocation. **Exit:** 20 test runs cannot exceed reserved amount and provider failures remain visible.

## Milestone 3 — bounded research graph (5–7 days)

Implement intake, plan, discovery, collection, normalization, competition, customer voice, feasibility, evidence gate, and report nodes with Pydantic schemas/checkpoint persistence. Start with small fixed fan-out and no recursive supervisor. Implement SSE progress. **Exit:** fixture end-to-end run produces a partial or complete report without any unlinked factual claim.

## Milestone 4 — founder report and frontend (4–6 days)

Build Next.js pages for idea input, plan/budget confirmation, live run, evidence drawer, competitor comparison, claim classifications, exclusions, and Markdown/JSON export. Prioritize source readability and failure states over dashboards. **Exit:** user can trace every verified fact to an excerpt and remove one competitor/claim with audit reason.

## Milestone 5 — evaluation and hardening (5–7 days)

Build golden fixtures, deterministic gates, adversarial content tests, accessibility pass, logging/redaction, rate limits, error taxonomy, and documentation. Run manual citation-entailment audit. **Exit:** meets the gates in `EVALUATION_PLAN.md`; otherwise iterate, not pilot.

## Milestone 6 — controlled pilot (2–3 weeks, constrained)

Run 8–12 consenting founders with 4–10 carefully budgeted research runs. Review credit/evidence dashboards weekly and capture outcome feedback. **Decision:** continue only if quality gates and product-usefulness hypothesis show credible evidence; otherwise narrow source scope or ICP before adding features.

## Explicit non-goals before pilot

- No market-size score, success prediction, or “validated” badge.
- No broad crawling, paid-data integrations, social-login collection, continuous monitoring, auto-outreach, team collaboration, or fine-tuning.
- No adoption of third-party repository code without license and security review.

## Suggested repository layout when implementation is authorized

```text
apps/web/                 # Next.js TypeScript UI
services/api/             # FastAPI routes, auth, schemas
services/worker/          # LangGraph graph/nodes/providers
packages/contracts/       # generated OpenAPI/TypeScript contracts or shared schemas
infra/migrations/         # SQL/Alembic migrations and RLS policy tests
tests/fixtures/           # provider/evidence fixture snapshots
tests/evals/              # golden set, rubric, regressions
docs/                     # this planning set and operational policy
```

Keep provider adapters, graph nodes, persistence repositories, and report rendering separate. Do not introduce a queue, microservices, or vector search dependency until the single-worker/Postgres deployment is measured to be insufficient.
