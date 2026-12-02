# MarketLens technical architecture

> Phase 2 update: Python/FastAPI and Pydantic-specific material below is historical. The current TypeScript/Express/Prisma direction and implementation status are in [Phase 2 foundation](docs/PHASE_2_FOUNDATION.md).

## Design stance

Use a small, deterministic LangGraph with typed artifacts and explicit stop conditions. The LLM may propose queries, classify extracted passages, and synthesize a report; it cannot mint evidence, choose unbounded tools, bypass source policy, or spend beyond its reservation.

```text
Next.js web app ──HTTPS/SSE──> FastAPI API ──> PostgreSQL + pgvector
                                      │              │
                                      │              └─ run/evidence/claim/report records
                                      ▼
                             LangGraph worker
 intake → plan/budget → discover → collect → normalize → parallel analyses
                                                        ├─ competitors/pricing/features
                                                        ├─ customer voice
                                                        └─ market/feasibility
                         → evidence gate → roadmap/report → persist
                                      │
                                      ▼
                           provider adapters (Olostep, official free APIs)
```

## LangGraph workflow

| Node | Input / output | Guardrails |
|---|---|---|
| `intake` | request → `IdeaBrief` | length/schema checks; asks only essential clarification; no web tools. |
| `plan_research` | brief → `ResearchPlan` | fixed source classes, query caps, and credit reservation. |
| `reserve_budget` | plan → run reservation | atomic database reservation; route to `budget_exhausted` if insufficient. |
| `discover_sources` | queries → candidates | Olostep Search / official APIs; dedupe/canonicalize URLs. |
| `collect_sources` | candidates → `EvidenceItem`s | allowlist/policy, SSRF validation, cache lookup, per-call ledger, content-size cap. |
| `normalize_evidence` | pages → passages/metadata | strip hostile content, hash, chunk, extract structured fields only where schema fits. |
| `analyze_competition` | evidence → competitors/matrix | competitor must link to stored source evidence. |
| `analyze_voice` | evidence → complaint clusters | preserves source/channel/date and evidence count. |
| `analyze_market_feasibility` | evidence → constraints/hypotheses | labels inference/estimate; does not create market statistics. |
| `synthesize_gaps` | outputs → gap hypotheses | records supporting and contradicting evidence IDs. |
| `evidence_gate` | claims → pass/fail/flags | rejects missing/disabled/non-entailing evidence links; flags single-source claims. |
| `roadmap_and_report` | gated artifacts → report version | only references passed/flagged claims; always includes limitations. |

`discover_sources`, `collect_sources`, and the three analyses are bounded fan-out stages with concurrency limits; they are not recursively delegated agents. Every terminal route persists its state as `completed`, `partial`, `budget_exhausted`, `blocked_by_policy`, or `failed`.

## Typed state (Python sketch)

```python
class MarketLensState(TypedDict, total=False):
    run_id: UUID
    tenant_id: UUID
    brief: IdeaBrief
    plan: ResearchPlan
    budget: BudgetLedger
    candidates: list[SourceCandidate]
    evidence_ids: list[UUID]
    competitor_ids: list[UUID]
    claim_ids: list[UUID]
    stage_status: dict[str, StageStatus]
    warnings: list[RunWarning]
    report_id: UUID
```

All structures above are Pydantic models. `EvidenceItem` includes `source_id`, canonical URL, source type, retrieved time, content hash, excerpt spans, provider request ID, access status, and cache status. `Claim` has a typed class (`fact`, `inference`, `assumption`, `estimate`), confidence label, statement, and `ClaimEvidenceLink[]` with character offsets. The report renderer consumes IDs, never prose-only agent output.

## Agent roles

These are prompts/functions behind graph nodes, not independently privileged services:

- **Research planner:** turns the brief into capped questions and source classes.
- **Source triager:** ranks candidates by authority, recency, directness, and permitted access.
- **Competition analyst:** normalizes official product, feature, and pricing evidence.
- **Voice-of-customer analyst:** clusters quotes/complaints while preserving source context.
- **Feasibility analyst:** identifies technical dependencies, integrations, compliance risks, and testable assumptions.
- **Skeptic/evidence verifier:** checks citations, contradiction coverage, and unsupported precision.
- **Roadmap writer:** converts verified findings and hypotheses into experiments; it cannot alter evidence records.

## Olostep integration

Create an `EvidenceProvider` interface with `search`, `scrape`, `map`, and `crawl` methods, a response normalizer, provider request IDs, and a cost estimator. Start with Search for discovery and Scrapes only for selected URLs. Use Maps/Crawls only as explicit deep-mode options after a plan proves their value. Olostep positions Search for ranked semantic discovery and Scrapes for known pages; Maps/Crawls are broader site operations. [Olostep endpoint guide](https://www.olostep.com/api-endpoints)

Provider calls receive no raw user text beyond a query and never receive database credentials. Retry only transient failures with jitter; do not retry 4xx access/policy errors. Record actual usage when returned, otherwise record the conservative estimated cost and mark it provisional.

## Caching and failure handling

- URL cache key: canonical URL + requested representation + extractor version; default TTL 7 days for product/pricing pages, 24 hours for discussions/news, configurable by source type.
- Preserve cache provenance: a cache hit declares original retrieval time and never masquerades as a live fetch.
- Circuit-break an unhealthy provider; use an approved alternate source class only if remaining budget permits.
- Return structured error codes (`provider_timeout`, `robots_or_access_denied`, `unsupported_content`, `budget_exhausted`, `schema_invalid`) in the run timeline.
- Idempotency key on run creation; immutable report versions prevent overwriting audited results.

## Security and prompt-injection controls

1. Treat user text and retrieved pages as untrusted data, clearly delimited from system instructions.
2. No retrieved text may define tools, workflows, policies, credentials, or URLs to fetch without passing normal planner/URL policy.
3. Enforce HTTPS, DNS/IP resolution checks and private/reserved-address denial before every fetch; cap redirects, content type, response size, and decompression ratio.
4. Allow only public sources whose terms/access policies permit collection; never bypass authentication/paywalls/CAPTCHAs.
5. Store provider API keys only server-side in a secret manager; encrypt sensitive data at rest; use tenant ID in every query and row-level security.
6. Use structured outputs and Pydantic validation; log redacted prompts/provider IDs, not secrets or unnecessary raw personal data.
7. Human review remains required for external sharing and for accepting a key product conclusion.

## Deployment boundary

Next.js owns interaction, report visualization, and SSE reconnection. FastAPI owns authenticated APIs and starts durable jobs. A separate worker process executes LangGraph; Postgres is the shared job/checkpoint/evidence store. This avoids holding long research connections in a web request and is sufficient for MVP scale without introducing a message broker until measured demand warrants it.
