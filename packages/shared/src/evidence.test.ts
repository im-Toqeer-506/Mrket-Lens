import { describe, expect, it } from "vitest";
import { evidenceSchema, hasValidProvenance, type Evidence } from "./evidence";

const run = "11111111-1111-4111-8111-111111111111";
const id = "22222222-2222-4222-8222-222222222222";
const evidence: Evidence = {
  id, runId: run, sourceId: "33333333-3333-4333-8333-333333333333",
  sourceUrl: "https://example.com", sourceTitle: "Fixture", excerpt: "Example text",
  collectedAt: "2026-01-01T00:00:00Z", publicationDate: null,
  category: "feature", verificationStatus: "supported",
};

describe("evidence provenance", () => {
  it("accepts an existing same-run supported record", () => {
    expect(hasValidProvenance({ statement: "Example", status: "supported", evidenceIds: [id] }, [evidence], run)).toBe(true);
  });
  it("rejects invented, cross-run, and missing references", () => {
    const claim = { statement: "Example", status: "supported" as const, evidenceIds: [id] };
    expect(hasValidProvenance(claim, [], run)).toBe(false);
    expect(hasValidProvenance(claim, [evidence], "another-run")).toBe(false);
    expect(hasValidProvenance({ ...claim, evidenceIds: [] }, [evidence], run)).toBe(false);
  });
  it("does not treat a supported record as contradictory evidence", () => {
    expect(hasValidProvenance({ statement: "Example", status: "contradicted", evidenceIds: [id] }, [evidence], run)).toBe(false);
  });
  it("rejects malformed evidence", () => {
    expect(evidenceSchema.safeParse({ ...evidence, sourceUrl: "not a url" }).success).toBe(false);
  });
});
