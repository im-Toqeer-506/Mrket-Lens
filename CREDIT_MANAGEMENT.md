# Credit management

> Phase 2 correction: failed or timed-out requests can have uncertain billing and must retain a conservative reservation until reconciled. See [Phase 2 foundation](docs/PHASE_2_FOUNDATION.md); the statement below that errors never incur a charge is superseded.

## Objectives

The initial 2,500 Olostep credits are an experiment budget, not an entitlement to crawl broadly. The MVP build/research envelope is 500 credits. A standard user run must never spend more than 50 credits, including retries, and must make its spend legible before and during collection.

## Allocation hypothesis

| Envelope | Credits | Use | Control |
|---|---:|---|---|
| Product integration and fixtures | 100 | confirm response normalization, error paths, cache behavior | test only against owned/permitted URLs |
| Research calibration | 150 | 3–5 manually audited representative ideas | audit evidence, adjust planner caps |
| Design-partner pilot | 200 | up to 4 standard runs plus focused follow-ups | written consent; outcome feedback |
| Contingency | 50 | provider changes/incident retest | owner approval |
| **Initial MVP total** | **500** |  | no automatic overage |

The remaining 2,000 credits stay unallocated until the pilot evidence meets quality gates. This preserves room for later iteration rather than silently spending the full balance on unvalidated product behavior.

## Ledger model

Use an append-only database ledger rather than a mutable `credits_used` counter.

| Entry kind | When written | Amount |
|---|---|---:|
| `reserve` | run created | positive maximum allocatable amount |
| `actual` | provider operation completes or provider reports usage | positive actual/estimated cost |
| `release` | run ends/cancels | negative unused reservation |
| `adjustment` | delayed provider accounting reconciliation | signed, reason required |

`research_runs.spent_credits` is a materialized convenience derived from actual/adjustment entries. Include provider, operation, provider request ID, cache hit/miss, estimator version, and `cost_confidence` (`actual`, `estimated`, `unknown`). The UI must never portray estimated cost as exact.

## Reservation and enforcement

1. Planner constructs a stage budget whose sum is ≤ run cap.
2. In one database transaction, lock workspace allowance, create run, and reserve the cap.
3. Immediately before each paid provider call, atomically check `spent + estimated_next_cost <= reserved` and stage remaining balance.
4. On success, append actual use; on provider error append stage error only. Never charge a guessed successful scrape.
5. If actual cost is returned above estimate, record it and terminate further paid collection once the cap is hit. Alert internally if this exposes an estimator defect.
6. On terminal status, release unused credits. Cancellation is cooperative: in-flight call result is reconciled first.

No LLM prompt may override a budget. The executor—not the agent—owns this check.

## Standard-run policy

| Category | Cap | Notes |
|---|---:|---|
| discovery | 8 | rank candidates before fetching pages |
| official product/pricing/feature evidence | 18 | selected pages only; prefer homepage + pricing + docs over site crawl |
| public customer voice | 12 | only permitted public sources; use official/free APIs where available |
| contradiction/feasibility follow-up | 6 | one material question at a time |
| reserve/retry | 6 | retry transient failures or target a top evidence gap |
| **total** | **50** | hard maximum |

Free/official APIs may reduce paid collection but still get request limits, provenance, and failure tracking. They do not authorize broad scraping or bypass their terms.

## Cost-saving controls

- Canonical-URL and representation cache; no duplicate fetch in a run.
- Search once, then fetch only candidates that improve coverage/authority diversity.
- Reuse fresh evidence with clear retrieval date; user chooses live refresh when freshness matters.
- Batch only where documented pricing and response semantics make it safer/cheaper; benchmark before enabling.
- Bound concurrency so retries do not fan out a credit overspend.
- Deep crawl/map is disabled in standard MVP runs; make it a separately reviewed mode after real pricing benchmarks.

## Alerts and operational reporting

Warn at 50%, 80%, and 95% of a run cap; stop at 100%. Alert operators when: provider actual exceeds estimate by >20%, cache miss rate unexpectedly spikes, a source class consumes >40% of a run, reservation cleanup fails, or remaining pilot credits fall below 100. Produce weekly aggregate reports by operation, source type, cache rate, partial-run rate, and successful evidence-bearing claims per credit.

## Acceptance tests

- Concurrent attempts cannot reserve the same remaining workspace credits.
- A call whose upper-bound cost would cross the cap is not issued.
- Retried failures do not make evidence look successful.
- Cancellation releases unused reservation once in-flight accounting settles.
- Delayed actual usage is recorded as an adjustment and remains auditable.
- Cache hits cost zero provider credits but retain original freshness metadata.
