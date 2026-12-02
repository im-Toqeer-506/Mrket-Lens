# Database design

> Phase 2 update: Prisma and the requested initial models supersede the Python-oriented implementation assumptions below. See [Phase 2 foundation](docs/PHASE_2_FOUNDATION.md); this remains a proposal rather than a deployed schema.

PostgreSQL is the system of record; pgvector supports semantic retrieval over evidence passages but never replaces exact citation links. Use UUID primary keys, UTC `timestamptz`, JSONB only for provider-specific payloads, and SQL migrations. All tenant-owned tables include `workspace_id` and are protected by row-level security.

## Core entity model

```text
workspace ─< member
workspace ─< idea ─< research_run ─< report_version
                              ├─< run_stage
                              ├─< credit_ledger_entry
                              ├─< source ─< evidence_item ─< evidence_passage
                              │                                  └─< passage_embedding
                              ├─< competitor ─< competitor_observation
                              ├─< claim >─< claim_evidence_link >─ evidence_passage
                              └─< user_review
```

## Tables

| Table | Key columns | Notes |
|---|---|---|
| `workspaces` | `id`, `name`, `plan`, `created_at` | tenant boundary |
| `members` | `workspace_id`, `user_id`, `role` | roles: owner/editor/viewer |
| `ideas` | `id`, `workspace_id`, `title`, `raw_input`, `brief_json`, `created_by` | input is versioned; redact unnecessary personal data |
| `research_runs` | `id`, `idea_id`, `status`, `mode`, `budget_cap`, `reserved_credits`, `spent_credits`, `plan_json`, `started_at`, `completed_at` | one immutable execution attempt |
| `run_stages` | `run_id`, `name`, `status`, `attempt`, `started_at`, `ended_at`, `error_code`, `metrics_json` | durable LangGraph/status timeline |
| `credit_ledger_entries` | `run_id`, `provider`, `operation`, `amount`, `kind`, `estimate_state`, `provider_request_id`, `created_at` | append-only; `kind`: reserve/actual/release/adjustment |
| `sources` | `id`, `canonical_url`, `original_url`, `domain`, `source_type`, `tier`, `access_status`, `first_seen_at` | deduplicated shared source identity; no tenant secrets |
| `evidence_items` | `id`, `run_id`, `source_id`, `retrieved_at`, `content_hash`, `content_uri`, `mime_type`, `extractor_version`, `cache_status`, `provider_metadata` | immutable snapshot pointer; encrypted object storage for large bodies |
| `evidence_passages` | `id`, `evidence_item_id`, `ordinal`, `text`, `char_start`, `char_end`, `token_count`, `is_prompt_sanitized` | exact support target |
| `passage_embeddings` | `passage_id`, `embedding vector(n)`, `model`, `created_at` | embedding is retrieval aid only |
| `competitors` | `id`, `run_id`, `name`, `website`, `relation`, `status`, `confidence_label` | `status`: proposed/verified/excluded |
| `competitor_observations` | `competitor_id`, `field`, `value_json`, `claim_id` | fields such as feature/pricing/segment; evidence routes through claim |
| `claims` | `id`, `run_id`, `kind`, `statement`, `status`, `confidence_label`, `rationale`, `created_by_stage` | `kind`: fact/inference/assumption/estimate; `status`: pass/flag/excluded |
| `claim_evidence_links` | `claim_id`, `passage_id`, `relation`, `support_score`, `review_status` | `relation`: supports/contradicts/context; no unlinked factual claims |
| `reports` / `report_versions` | `run_id`, `version`, `body_markdown`, `render_model`, `generated_at` | immutable once issued; regenerate creates version |
| `user_reviews` | `run_id`, `target_type`, `target_id`, `decision`, `reason`, `member_id` | audit human overrides |

## Key constraints and indexes

- unique `members(workspace_id, user_id)`; unique `sources(canonical_url)`; unique `evidence_passages(evidence_item_id, ordinal)`.
- `claims.kind = 'fact'` requires at least one approved `claim_evidence_link`; enforce in service transaction/evidence-gate query rather than fragile cross-row CHECK.
- partial unique active run index on `(idea_id)` where status is queued/running to prevent accidental duplicate starts.
- indexes: `research_runs(idea_id, created_at desc)`, `evidence_items(run_id)`, `claims(run_id, status)`, `competitors(run_id, status)`, `credit_ledger_entries(run_id, created_at)`, GIN on allowed JSONB query fields, HNSW/IVFFlat vector index only after enough passages justify it.

## Retention and privacy

Store minimal public content needed for traceability, set configurable evidence retention (e.g. 90 days on MVP), and preserve a hash/metadata tombstone after content deletion where audit policy requires it. Delete workspace data through an asynchronous verified job. Do not store raw provider keys, browser cookies, or authenticated-page content. Apply a separate retention policy to prompts/logs and redact secrets/PII before persistence.

## Transactional invariants

1. Budget reservation and run creation happen in one transaction.
2. Every provider call appends a ledger entry before/with persisted evidence outcome; a failed call has an error stage but no successful evidence item.
3. A report version can be issued only after evidence gate result is stored.
4. User exclusions never delete original evidence; they change review/status fields with an audit record.
