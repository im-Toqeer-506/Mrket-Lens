import { z } from "zod";
export * from "./evidence";

export const STANDARD_RUN_CREDIT_LIMIT = 50;
export const DEVELOPMENT_CREDIT_LIMIT = 500;

export const ideaInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  targetCustomer: z.string().trim().max(500).optional(),
  geography: z.string().trim().max(120).optional(),
}).strict();

export const researchInputSchema = z.object({
  ideaId: z.string().uuid(),
  budget: z.number().int().positive().max(STANDARD_RUN_CREDIT_LIMIT).default(STANDARD_RUN_CREDIT_LIMIT),
}).strict();

export type IdeaInput = z.infer<typeof ideaInputSchema>;
export type ResearchInput = z.infer<typeof researchInputSchema>;

/** Future graph state; collected page text is untrusted input. */
export interface ResearchState {
  idea: IdeaInput;
  queries: string[];
  competitors: string[];
  sourceIds: string[];
  evidenceIds: string[];
  customerPainPoints: string[];
  marketGaps: string[];
  errors: string[];
  remainingCredits: number;
  finalReport: string | null;
}
