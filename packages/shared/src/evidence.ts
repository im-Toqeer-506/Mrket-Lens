import { z } from "zod";

export const evidenceSchema = z.object({
  id: z.string().uuid(),
  runId: z.string().uuid(),
  sourceId: z.string().uuid(),
  sourceUrl: z.string().url(),
  sourceTitle: z.string().min(1),
  excerpt: z.string().min(1),
  collectedAt: z.string().datetime(),
  publicationDate: z.string().datetime().nullable(),
  category: z.string().min(1),
  verificationStatus: z.enum(["supported", "contradicted", "unverified"]),
});

export const claimSchema = z.object({
  statement: z.string().min(1),
  status: z.enum(["supported", "contradicted", "unverified"]),
  evidenceIds: z.array(z.string().uuid()),
});

export type Evidence = z.infer<typeof evidenceSchema>;
export type Claim = z.infer<typeof claimSchema>;

/** Checks provenance only. Presence of a citation does not prove entailment. */
export function hasValidProvenance(claim: Claim, evidence: Evidence[], runId: string): boolean {
  if (claim.status === "unverified") return claim.evidenceIds.length === 0;
  if (claim.evidenceIds.length === 0) return false;
  const available = new Map(evidence.filter((item) => item.runId === runId).map((item) => [item.id, item]));
  return claim.evidenceIds.every((id) => available.get(id)?.verificationStatus === claim.status);
}
