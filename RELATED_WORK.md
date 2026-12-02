# Related work and design lessons

## Scope and review method

This review is a source-level snapshot taken on 2026-11-28. Each repository was shallow-cloned at the commit shown below and inspected for its tree, workflow code, dependency manifests, tests, and license file. A README statement is marked **documented** unless the corresponding code is present. This is technical due diligence, not permission to reuse code: retain notices and obtain legal review before copying even permissively licensed material. Repositories without a `LICENSE` file are treated as **all rights reserved by default**.

| Repository | Snapshot | Implemented core | License / maintenance signal |
|---|---:|---|---|
| [wasifrepo/multi-agent-market-research](https://github.com/wasifrepo/multi-agent-market-research) | `90254c1` | Python pipeline, OpenAI structured outputs, RSS/page fetch, Gradio | MIT; 6 focused tests; portfolio-scale |
| [Mintzs/valid8-ai](https://github.com/Mintzs/valid8-ai) | `e379765` | Agents SDK chat agent, Reddit/HN/app-store tools, SSE UI | No license; no tests; small prototype |
| [langchain-ai/open_deep_research](https://github.com/langchain-ai/open_deep_research) | `1b7d2e8` | LangGraph supervisor/researcher subgraphs and LangSmith evaluations | MIT; 12 evaluation files; repository is archived |
| [assafelovic/gpt-researcher](https://github.com/assafelovic/gpt-researcher) | `9d39a2f` | mature multi-provider research library and UI/API surfaces | Apache-2.0; 219 test files; large dependency surface |
| [exa-labs/company-researcher](https://github.com/exa-labs/company-researcher) | `8a59fbc` | Next.js company dossier backed by Exa and Claude | MIT; no tests; provider-demo shaped |
| [codechan-dev/ai-business-validator](https://github.com/codechan-dev/ai-business-validator) | `e6f8489` | sequential LangGraph validator and FastAPI/Streamlit variants | No license; merge markers in README; 1 test file |
| [nehamalbari/AI-Startup-Idea-Validator](https://github.com/nehamalbari/AI-Startup-Idea-Validator) | `b71adff` | sequential agent calls, DuckDuckGo, PDF/Streamlit assets | No license; 15 tests, mostly agent/pipeline scaffolding |
| [sravya520/competitor-research-agent](https://github.com/sravya520/competitor-research-agent) | `b96ebf3` | provenance ledger, independent verification, human review | MIT; 21 tests; strongest evidence discipline |

## Per-repository findings

### 1. Multi-Agent Market Research

**Implemented.** `core/orchestrator.py` runs intake and source planning, then three parallel branches (trends; competitor discovery then profiling; review mining), followed by gaps, opportunity design, heuristic feasibility, GTM, a deterministic skeptic pass, and report composition. `core/models.py` has Pydantic contracts for each artifact and citations (`url`, title, retrieval time, snippet); a URL-keyed registry deduplicates them. `core/web.py` discovers Google News RSS results, fetches public HTML with a user agent, retries, page cache, and best-effort `robots.txt` check. OpenAI strict JSON schema output is retried once. CLI/Gradio, saved JSON artifacts, timing, pytest, and Ruff are present.

**Documented but weaker in code.** The “evidence-first” claim is only partially enforced: citation fields can be produced by the model and the skeptic checks presence, not whether a specific claim is entailed by the retrieved text. Review mining searches RSS rather than actual review/community APIs. There is no source-quality ranking, retry taxonomy, budget, authentication, database, or adversarial-input boundary.

**Adopt / improve.** Adopt typed intermediate artifacts, parallel independent branches, saved run artifacts, and a deterministic evidence gate. Improve with immutable evidence IDs, claim-to-span links, source policy, per-stage cost caps, server-side persistence, and citations validated against stored extracted text.

### 2. Valid8

**Implemented.** A single `valid8.py` OpenAI Agents SDK agent has four callable tools: direct Reddit JSON search plus comments, Hacker News Algolia search plus comments, Product Hunt/App Store/Google Play competitor collection, and DuckDuckGo search. VADER plus phrase bonuses and capped engagement weights produce a 0–100 sentiment-derived demand score. `app.py` exposes `POST /chat` as server-sent events and uses a process-global `ConversationSummaryBufferMemory`.

**Documented but weaker in code.** The system prompt says Reddit and HN are always both used, but tool selection remains model-directed. It mentions X/Twitter although there is no X tool. Tool output is prose rather than a validated schema; citations are URLs embedded in text with no persisted source record, source retrieval time, or claim linkage. Reddit exceptions are silently skipped; one empty result returns demand score 0 and “Needs validation,” which conflates collection failure with a market signal. No tests or `LICENSE` are present.

**Adopt / improve.** The distinct pain/buy-intent concepts and HN/Reddit as optional evidence channels are useful. Do not reuse its score as a validation verdict: sentiment polarity is not willingness to pay. Use source-specific completeness labels, structured records, explicit failure states, and tenant-scoped conversation data.

### 3. Open Deep Research

**Implemented.** This is a LangGraph reference: clarify → structured brief → supervisor subgraph → parallel researcher subgraphs → compression → final report. The supervisor calls `ConductResearch`, `ResearchComplete`, and a reflection tool; researcher loops call configured search/MCP tools in parallel. Search supports Tavily, model-native web search, and MCP. Tavily results are deduplicated and LLM-summarized. Pydantic models define brief, delegation, clarification, and compression state. LangSmith evaluation scripts grade relevance, structure, correctness, groundedness, completeness, and overall quality.

**Limits.** It is broad, expensive by default (multiple agent loops and 50k-character pages), its output is report text rather than a domain schema, and citations are not a first-class claim/evidence graph. The checked code has `or True` in a supervisor error path, so any exception terminates research. The repository is archived even though its approach remains instructive.

**Adopt / improve.** Reuse the bounded supervisor/researcher pattern conceptually, configuration discipline, raw-notes retention, and evaluation categories. MarketLens should use fixed specialist stages and a strict 50-credit planner rather than open-ended delegation.

### 4. GPT Researcher

**Implemented.** A mature modular Python package: retriever adapters (Tavily, Exa, Bing, Brave, DuckDuckGo, scholarly and MCP), scraper adapters (browser, BeautifulSoup, PDF, Firecrawl, Tavily extract), context filters (Jev/lexical/embeddings), source curation, report writer, vector store, document loading, CLI, FastAPI/frontend, MCP and LangGraph/deep-agent examples. It supports detailed recursive research and appends a bibliography from visited URLs. It contains extensive unit/integration coverage and benchmarks.

**Limits.** It is a general-purpose research platform with a very large dependency and configuration surface; it is inappropriate to embed wholesale in a 500-credit MVP. A bibliography proves a page was visited, not that each synthesized statement is supported. Provider choices, scraping rights, and costs must be governed by the adopting product.

**Adopt / improve.** Learn from pluggable retrieval, context selection, source deduplication, URL security helpers, concurrency, observability, and tests. Build only a small provider interface and evidence ledger; avoid copying its architecture or dependency graph.

### 5. Exa Company Researcher

**Implemented.** Next.js App Router calls roughly 22 server routes. Routes use Exa search/content APIs to obtain website, subpages, competitors, news, social, funding/profile signals and provider-specific pages; Vercel AI SDK plus Anthropic `generateObject` creates a company summary and mind map. The UI fans out multiple requests after a company URL is supplied.

**Limits.** It is a company dossier, not idea validation. Most fields are UI-facing `any`/light interfaces, results are not stored, no test suite exists, and evidence is displayed as source items rather than supported claims. Parallel fan-out risks cost/rate-limit spikes and endpoint-specific duplicated logic.

**Adopt / improve.** Take the company URL anchoring, official-site/subpage collection, and progressive dossier interaction. MarketLens should centralize collection, normalize evidence, and make pricing/feature comparison source-backed.

### 6. AI Business Validator

**Implemented.** `graph/workflow.py` has a sequential LangGraph flow: parse → market research → competitor analysis → demand validation → risk → feasibility. The typed state is shallow dictionaries. Its “real data” module calls Google Trends/Wikipedia, caches 15 minutes, and falls back to curated brand lists and hard-coded “estimated” values. FastAPI and Streamlit surfaces exist.

**Limits.** The README contains unresolved Git merge conflict markers. “Market size” regexes the first monetary expression on a Wikipedia page and infers CAGR; competitor discovery is largely hard-coded category mappings; fallbacks manufacture generic trend signals and competitors. Outputs contain no source URLs/citations. Scores use opaque LLM output or fixed formulas. Treat the advertised real-time validation claims as unproven.

**Adopt / improve.** The simple graph and TTL cache are useful. MarketLens must never substitute estimates for facts without a visible estimate label, method, and confidence, and must not invent competitor placeholders.

### 7. AI Startup Idea Validator

**Implemented.** Eight modules are called sequentially: DDGS web search, market analysis, competitor analysis, SWOT/risk, MVP, GTM, report, and PDF. Each LangChain agent loads a prompt file and most can call the DDGS tool. It has Streamlit/PDF outputs, an optional Postgres memory module, local input/output/sensitive-data guards, and test files.

**Limits.** `pipeline/graph.py` is ordinary sequential Python, not LangGraph. A single text result flows between agents; the Pydantic market schema is not the integration contract. DDGS returns title/body/URL text without page extraction or persistent provenance. Regex prompt-injection filtering is bypassable and does not protect against hostile web content. No license is provided.

**Adopt / improve.** Separate prompts and the ordered founder workflow are understandable. Replace text hand-offs with typed evidence-bearing artifacts, add a real graph/checkpoint model, and put safety controls at every external-content-to-model boundary.

### 8. Competitor Research Agent

**Implemented.** This is the best evidence model in the set. A run-scoped ledger records only successfully fetched URLs. The model first identifies a company (and stops if ambiguous), researches candidates with bounded tool calls, and a fresh independent model call verifies candidates. Deterministic checks remove URLs never fetched, flag generic competitor names, check independent-domain corroboration, and flag precise claims on weak evidence. Rejected candidates remain visible; a human approves/removes candidates before a Markdown report. Retrieval providers have retries, throttling, cache controls, a thread-safe credit meter, and benchmark/test artifacts.

**Limits.** It is focused on existing-company competitor research, uses Gemini/Tavily/Firecrawl rather than the requested stack, and “consulted URL” is necessary but not enough to prove claim entailment. Its second opinion has no tools, so it cannot independently retrieve counter-evidence. Its strong application complexity is beyond an MVP if copied verbatim.

**Adopt / improve.** Adopt immutable run-scoped provenance, fail-closed citation filtering, separate verification, source-domain diversity, explicit ambiguity stops, human review, and tests that enforce those invariants.

## Synthesis: deliberate MarketLens choices

1. Use a **bounded, typed LangGraph**, not an autonomous open-ended general researcher.
2. Store source pages and extracted claims as first-class data. A URL alone is not proof.
3. Treat web pages as untrusted instructions; only the platform decides tools, budget, and workflow transitions.
4. Make “validate further” the default conclusion where evidence is sparse or contradictory. MarketLens produces a decision brief, not an investment-grade market-size assertion or automated validation.
5. Borrow ideas, not source code. The recommended implementation is original and compatible with the user’s Next.js, FastAPI, LangGraph, Postgres/pgvector, and Olostep stack.

## External references

- [Olostep endpoint guide](https://www.olostep.com/api-endpoints) — Search/Answers for discovery, Scrapes for known pages, Maps/Crawls/Batches for broader collection.
- [GPT Researcher repository](https://github.com/assafelovic/gpt-researcher) and [Open Deep Research repository](https://github.com/langchain-ai/open_deep_research) — source reviewed above.
- [Crunchbase competitor landscape documentation](https://support.crunchbase.com/hc/en-us/articles/47256022462611-Competitors-and-Competitive-Landscape-Maps) — an example of a proprietary-data competitor-intelligence category, not a source to scrape.
