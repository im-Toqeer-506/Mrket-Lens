# API design

> Phase 2 update: the requested Express endpoint set and ownership boundary are in [Phase 2 foundation](docs/PHASE_2_FOUNDATION.md). The paths below describe the earlier proposal and are not implemented contracts.

Base path: `/api/v1`. JSON uses snake_case. Auth is assumed via a session/JWT resolved server-side to a workspace; provider keys never appear in responses. Mutating endpoints require an idempotency key. Errors use RFC-7807-shaped JSON with a stable `code`, safe message, request ID, and optional retry guidance.

## Primary endpoints

| Method / path | Purpose | Key response |
|---|---|---|
| `POST /ideas` | create an idea brief draft | `idea` |
| `GET /ideas/{idea_id}` | get draft and runs | `idea`, `runs` |
| `PATCH /ideas/{idea_id}` | update before research | `idea` |
| `POST /ideas/{idea_id}/research-runs` | plan/reserve/start a run | `run_id`, `status`, `budget` |
| `GET /research-runs/{run_id}` | status, stage timeline, spend, warnings | `run` |
| `GET /research-runs/{run_id}/events` | SSE stage/progress events | event stream |
| `POST /research-runs/{run_id}/cancel` | cooperative cancellation | updated run |
| `GET /research-runs/{run_id}/evidence` | paged sources/passages | evidence list |
| `GET /research-runs/{run_id}/claims` | claims plus evidence IDs/status | claim list |
| `POST /research-runs/{run_id}/reviews` | exclude/flag/approve target | audit record |
| `GET /research-runs/{run_id}/report` | current structured report | report JSON |
| `GET /research-runs/{run_id}/report.md` | Markdown export | text/markdown |
| `GET /usage` | workspace and run-level credit usage | ledger summary |

## Create a research run

```json
POST /api/v1/ideas/{idea_id}/research-runs
Idempotency-Key: 7d9d...

{
  "mode": "standard",
  "credit_cap": 50,
  "priorities": ["competitors", "customer_voice", "pricing"],
  "known_urls": ["https://example.com"],
  "use_cache": true
}
```

```json
201 Created
{
  "id": "run_uuid",
  "status": "queued",
  "budget": {"cap": 50, "reserved": 50, "spent": 0, "remaining": 50},
  "research_plan": {
    "questions": ["..."],
    "stage_caps": {"discovery": 8, "official_competitors": 18, "voice": 12, "follow_up": 6, "reserve": 6},
    "estimated_credits": 44
  }
}
```

The server rejects `credit_cap > 50` in standard mode, insufficient workspace allowance, unsupported URL schemes, or a run already active for the idea. Deep mode is not exposed in the initial MVP.

## Report shape

```json
{
  "report_version": 1,
  "decision_status": "validate_further",
  "summary": "...",
  "verified_facts": [{"claim_id": "...", "statement": "...", "evidence": ["passage_uuid"]}],
  "inferences": [{"claim_id": "...", "statement": "...", "supporting_claim_ids": ["..."]}],
  "assumptions": [{"claim_id": "...", "test": "..."}],
  "estimates": [],
  "competitors": [],
  "customer_voice": [],
  "mvp_roadmap": [],
  "limitations": ["..."]
}
```

`decision_status` is deliberately limited to `evidence_incomplete`, `validate_further`, `narrow_wedge`, `proceed_to_experiments`, or `high_risk`. It is not “validated” or investment advice.

## SSE event contract

Events use `event: stage|usage|warning|completed|failed` and a monotonically increasing sequence number. `stage` contains only safe progress data; detailed source content is retrieved through authenticated REST endpoints. The UI reconnects with `Last-Event-ID` and rehydrates from `GET /research-runs/{id}`.

## API controls

- Rate limit create/run endpoints per workspace and user; cap concurrent runs initially at one per workspace.
- Cursor pagination and response size caps on evidence/claims.
- Schema validation on all input; enum allowlists, max lengths, URL normalization.
- Audit logs for run start/cancel/export/review; no automated external writes.
