# MarketLens product requirements

## Problem and product position

Early-stage founders need to decide what to investigate next, but current work is fragmented across search, competitor sites, review/community pages, spreadsheets, and opinionated AI summaries. MarketLens turns a scoped startup idea into a traceable **research decision brief**: verified observations, clearly labeled hypotheses/estimates, gaps, and an MVP validation plan. It must never say that an idea is “validated” merely because a model generated a positive report.

## Target customers

Primary: solo founders and 2–10 person pre-seed teams deciding whether to spend the next one to eight weeks validating a B2B SaaS or workflow-product concept. Secondary: venture studios, accelerators, and product consultants who need repeatable, auditable briefs. Exclude high-stakes investment underwriting and regulated advice from the MVP.

## MVP user journey

1. A user enters idea, ICP, geography, business model, known competitors/URLs, and optional research priorities.
2. MarketLens proposes a bounded plan and projected credit use; the user runs it.
3. The system researches the official product/pricing pages, discovery results, and permitted public discussion/review sources.
4. The user sees live stage status, source failures, and spend—not fabricated progress.
5. The report separates Verified facts, Inferences/Hypotheses, Assumptions, and Estimates; every factual claim has visible evidence.
6. The user can inspect evidence, exclude a dubious competitor, export Markdown/JSON, and turn recommended validation tasks into a roadmap.

## Functional requirements

| ID | Requirement | MVP acceptance criterion |
|---|---|---|
| FR-1 | Intake | Validated idea brief includes ICP, geography, problem, constraints, and explicit unknowns. |
| FR-2 | Research plan | Plan lists queries, source classes, stage budgets, and skip/fallback policy before collection. |
| FR-3 | Competitors | Return named competitors only with at least one successfully stored source; label similarity/relevance and confidence. |
| FR-4 | Pricing/features | Extract only observed plan/feature statements; show “not publicly found” rather than infer a price. |
| FR-5 | Voice of customer | Cluster public complaints/requests with quotes/snippets, URLs, dates where available, source type, and caveats. No sentiment score alone qualifies as demand. |
| FR-6 | Market gaps | Produce evidence-backed gap hypotheses and state contradictory evidence. No gap is a fact unless directly observed. |
| FR-7 | Feasibility/MVP | Produce technical constraints, build-vs-buy questions, riskiest assumptions, experiment backlog, and a 2–6 week MVP roadmap. |
| FR-8 | Evidence review | Claim detail links to stored evidence span; users can mark source/claim “excluded” with a reason. |
| FR-9 | Reporting | Render a decision brief plus machine-readable JSON; report shows source coverage, failures, and credit spend. |
| FR-10 | Run history | Persist runs, evidence, report versions, and user feedback; allow safe rerun with cache policy selected. |

## Non-functional requirements

- **Honesty:** facts, inferences, assumptions, and estimates are visually and structurally distinct. No invented citations, statistics, prices, or complaints.
- **Budget:** standard run reserves at most 50 Olostep credits and stops before exceeding its reservation. The 500-credit initial MVP envelope supports at least ten standard runs before re-planning.
- **Reliability:** partial reports are delivered when a non-critical source fails; no stage silently converts a provider failure into “no demand.”
- **Traceability:** immutable source snapshot metadata, retrieval time, extractor version, content hash, and claim links are retained.
- **Latency:** fast run target <5 min; standard target <12 min, with stage-level progress. These are targets to measure, not guarantees.
- **Security/privacy:** tenant isolation, encrypted credentials, no client-side provider secrets, least privilege, and prompt-injection safeguards.
- **Accessibility:** keyboard-accessible evidence drawer, meaningful source labels, text alternatives, and non-colour confidence labels.

## Competitive landscape and differentiation

General deep-research assistants optimize broad cited reports; company/competitive-intelligence databases optimize proprietary company data; SEO/monitoring tools optimize ongoing competitive tracking; and small open-source validators often optimize demos. Crunchbase, for example, describes ranked competitors and landscape maps based on proprietary company data and AI analysis, while generic deep-research products optimize broad web research. [Crunchbase documentation](https://support.crunchbase.com/hc/en-us/articles/47256022462611-Competitors-and-Competitive-Landscape-Maps) [Perplexity research plans](https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you)

MarketLens should not compete on “an AI writes a report.” Its defensible wedge is a founder-specific evidence system:

- claim-to-source-span provenance and a visible evidence-quality ledger;
- explicit negative/contradictory evidence and research coverage, not optimistic summaries;
- strict spend control, cache reuse, and source selection fit for a small validation budget;
- comparison of real public pricing/features/complaints alongside a concrete experiment roadmap;
- human review controls and an outcome-feedback loop that improves the research rubric without pretending to predict success.

## Scope decisions

**In MVP:** English-first public-web evidence; B2B SaaS/workflow ideas; one geography per run; up to 8 competitors; official pages plus allowed public discourse; Markdown/JSON export; one workspace role.

**Out of MVP:** paid/private-data licensing, social-network login scraping, automatic outreach, continuous monitoring, investor-grade TAM claims, full financial modelling, multilingual extraction, and autonomous publication/communication.

## Research validation methodology

The product must validate its own utility with a small design-partner study, not its own generated market conclusions. Recruit 8–12 target founders, run a controlled brief on their active idea, and ask them to rate evidence accuracy, source usefulness, time saved, and whether the report changed their next experiment. Manually audit a stratified sample of factual claims for entailment and source accessibility. Success gate: ≥90% of audited factual claims are supported by their cited stored span, no critical fabricated competitor/price/quote, and at least 60% of participants report a concrete next action. These are product hypotheses, not achieved results.

## Business-model hypotheses

- Free/low-cost single “quick scan” as activation; paid credit-metered standard/deep research and exports for founders.
- Team workspace and reusable evidence repository for studios/accelerators.
- Optional research concierge/review service only after repeatable quality is proven.
- Avoid pricing based on a synthetic “validation score”; price for evidence collection, analysis workflow, and collaboration.
