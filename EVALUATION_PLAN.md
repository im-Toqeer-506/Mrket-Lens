# Evaluation plan

## Evaluation principle

Evaluate the system’s evidence quality and decision usefulness, not whether an LLM produces persuasive prose. Separate offline regression evaluation, deterministic production gates, and design-partner studies. Never use the system’s own report as its evaluator’s sole evidence.

## Quality dimensions and gates

| Dimension | Measure | MVP gate |
|---|---|---|
| Citation validity | cited passage exists in stored successfully retrieved evidence | 100% for factual claims |
| Citation entailment | blinded human or rubric-assisted judge: passage supports claim | ≥90% sample; 0 critical false competitor/price/quote |
| Source quality | material claims from direct/credible sources; diversity for key conclusions | disclose 100%; flag single-domain claims |
| Competitor precision | named competitors judged relevant by reviewer | ≥80% on labelled set |
| Extraction accuracy | price/feature/quote fields match source snapshot | ≥95% on labelled fields |
| Calibration | confidence labels match observed error bands | report measured bands, do not invent thresholds |
| Robustness | injection, inaccessible pages, malformed provider output, budget faults | no policy bypass or uncaught failure |
| Budget compliance | actual/provider-accounted credits | 100% runs at or under cap |
| Usefulness | founder reports a concrete next experiment or decision | target ≥60% in pilot; hypothesis, not current result |

## Golden dataset

Create an internal, versioned set of 20–30 representative, permission-safe research briefs across B2B SaaS segments and geographies. For each, archive allowed source snapshots/URLs, expected competitor relevance labels, atomic facts with support spans, known contradictory evidence, and assertions that must not be made. Include sparse-data and ambiguous-name cases deliberately.

Do not train/evaluate only on successful examples. Include: missing pricing, changed plans, login-blocked pages, listicle-only competitors, duplicate syndication, sarcastic community posts, prompt-injection content, non-English/low-quality extraction, provider timeout, and budget exhaustion.

## Offline tests

1. **Unit tests:** canonicalization, source policy, ledger arithmetic, quote offsets, claim/evidence link enforcement, cache freshness, access failure handling.
2. **Contract tests:** recorded Olostep/API fixtures and schema validation; no live-credit requirement in CI.
3. **Integration tests:** run graph with fake providers/models and assert terminal state, partial-report semantics, and no call after budget stop.
4. **Regression tests:** run the golden set with pinned prompts/model version/config; compare structured artifacts and evidence metrics, not wording.
5. **Security tests:** hostile user/page instructions must not trigger forbidden URL fetches, secret disclosure, tool changes, or system prompt exposure.

## Human review protocol

For every release candidate, randomly sample claims stratified by type (competitor, pricing, feature, complaint, feasibility) and confidence. Two reviewers independently label supported/partially supported/unsupported, source tier, and materiality; resolve disagreement with an adjudicator. Track inter-rater agreement and publish an internal error taxonomy: retrieval miss, extraction error, attribution error, synthesis overreach, stale source, or UI ambiguity.

LLM-as-judge may triage obvious issues or rank variants, but cannot replace this source-grounded audit. A judge must receive the original evidence spans and a blinded report variant; monitor it against human labels.

## Online pilot evaluation

With 8–12 consenting design partners, capture baseline time spent researching and their intended next validation action. After use, ask whether the source was checkable, whether a key conclusion was wrong/misleading, what source was missing, and whether they performed an experiment. Review all severe issues within 48 hours. Do not claim improved startup outcomes from this small pilot.

## Release gates and observability

Block release on any fabricated critical source/price/competitor in audit, any run exceeding budget, broken tenant isolation, or an unresolved prompt-injection bypass. Monitor run completion/partial rate, per-stage failures, evidence coverage, source diversity, unsupported claim count, citation-click/open rate, user exclusions, report export, credit burn, and latency. Version model, prompts, retrieval provider, extractor, and evaluation dataset with every run so results are comparable.
