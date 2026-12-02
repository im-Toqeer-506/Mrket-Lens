# Research methodology and evidence policy

## Purpose

MarketLens investigates a startup idea; it does not certify its business viability. Outputs answer: “What did public evidence indicate, what remains uncertain, and what should be tested next?” Every report must make this boundary unmistakable.

## Evidence hierarchy

| Tier | Examples | Permitted use |
|---|---|---|
| 1: primary, direct | competitor official product/pricing/docs, public API documentation, public review/post itself | facts about that source’s claims, offer, price, feature, or author’s experience |
| 2: credible secondary | reputable publication, analyst report accessible under terms, app-store aggregate | context, triangulation, discovery; identify as secondary |
| 3: community | public Reddit/HN/forum/review discussion | customer-language, pains, requests, objections; never market-wide prevalence alone |
| 4: discovery-only | listicles, SEO pages, unverified aggregators, model-generated results | candidate discovery only unless independently confirmed |

Sources behind logins, paywalls, disallowed robots/access policies, or prohibited terms are not collected. Absence from a source is never evidence of absence in a market.

## Standard research run: method and credit allocation

The planner begins with a 50-credit ceiling and an atomic reservation. It may reallocate unused credit but may not exceed the ceiling.

| Stage | Default cap | Method | Stop condition |
|---|---:|---|---|
| Discovery | 8 | 4–6 focused semantic searches; free official APIs first | enough candidates per question or cap reached |
| Official competitors | 18 | scrape selected homepage/product/pricing/docs pages | 3–8 verified competitors or cap reached |
| Customer voice | 12 | public community/review candidates; prefer documented APIs | 12–30 relevant excerpts across at least two source classes, where available |
| Gap/feasibility follow-up | 6 | resolve material contradictions or verify top hypothesis | top claims have enough evidence or cap reached |
| Reserve | 6 | retries/one targeted URL | never used for speculative browsing |

The numbers are control limits, not statements of Olostep’s billing. The runtime uses the provider’s current returned usage/cost where available and a conservative preflight estimator otherwise. If costs cannot be estimated, the paid operation is not run in standard mode.

## Research protocol

1. **Frame.** Convert the idea into ICP, job/problem, alternatives, geography, business model, must-answer questions, and exclusions. Mark unknowns.
2. **Plan.** Generate a small query set mapped to evidence needs: competitor identity, offer/pricing, customer pain, substitutes, technical feasibility, and constraints.
3. **Discover.** Use semantic search plus official free APIs where appropriate. Canonicalize/deduplicate candidates and assign source tier.
4. **Collect.** Fetch only selected sources. Store raw normalized content, relevant excerpts, timestamp, hash, access result, and provider usage. Do not treat snippets as full-page proof when page extraction is available.
5. **Extract.** Extract atomic observations: a price, feature, customer quote, compatibility claim, or constraint. Each observation retains an exact stored span and cannot be created without a source.
6. **Analyze.** Build competitor profiles, normalized feature/pricing matrix, pain clusters, contradictions, feasibility constraints, and gap hypotheses. Demand is multi-signal: pain severity/frequency, workaround, urgency, buyer/user fit, and willingness-to-pay language—not sentiment polarity alone.
7. **Verify.** Reject or flag claims with missing evidence, failed source access, stale/ambiguous extraction, non-entailing excerpts, or insufficient source diversity. Independently re-check the most decision-material claims where budget permits.
8. **Recommend.** Write a calibrated roadmap. Required recommendations include at least one cheapest falsification experiment for each high-impact assumption.

## Claim classification

- **Verified fact:** an observable claim directly supported by a source span (for example, a listed monthly plan price as retrieved on a date).
- **Inference:** a reasoned interpretation of one or more facts; it names supporting and conflicting evidence.
- **Assumption:** missing information that must be tested; it is never formatted as a finding.
- **Estimate:** a model/user-supplied approximation with method, input sources, range, and uncertainty. Market size or CAGR is omitted if the method cannot be disclosed and audited.

No claim may use a precise numerical value without the exact supporting span and a retrieval timestamp. A competitor is “identified” only after its own site or another directly relevant source has been successfully accessed; listicles do not qualify.

## Citation rules

Each citation resolves to an internal immutable `evidence_id`, an original/canonical URL, title, publisher/domain, retrieval timestamp, source tier, content hash, and quoted/extracted span. The UI shows the original page link and the saved excerpt. A citation list at the end of a report is supplementary; the authoritative link is at the claim.

The evidence gate must report, per run: sourced-claim rate, unsupported-claim count, single-domain material claims, source access failures, stale cache hits, and contradiction count. Claims marked excluded by a user or verifier remain auditable but do not feed recommendations.

## Customer complaint analysis safeguards

Public posts/reviews are examples, not a survey. Preserve channel, date, engagement if available, and quoted wording; deduplicate reposts; avoid retaining handles or personal data beyond what is needed to evidence the claim. Never make demographic, prevalence, or clinical/financial conclusions from community language. “No relevant public complaints found” means only that the bounded search did not find them.

## Human review and feedback

Users can remove evidence, competitors, or claims and record a reason. They can label a claim accurate/inaccurate/useful and optionally record a later outcome (interview completed, experiment result). Feedback is review metadata, not ground truth; it is used to improve retrieval/evaluation datasets only after de-identification and consent.

## Prohibited behaviours

- Fabricating facts, source links, quotes, competitor pricing/features, complaints, market data, or engagement.
- Circumventing access controls, paywalls, CAPTCHAs, robots policies, or source terms.
- Turning an LLM score into a “validated startup” decision.
- Treating a lack of web evidence as a negative market result.
- Automatically contacting, publishing about, or taking action toward any company/person.
