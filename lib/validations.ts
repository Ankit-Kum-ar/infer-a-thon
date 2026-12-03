import { z } from "zod";

export const UserRoleSchema = z.enum(["OWNER", "CLERK"]);

export const SourceFormatSchema = z.enum(["PDF", "IMAGE", "AUDIO", "TEXT"]);

export const SourceLanguageSchema = z.enum(["en", "hi", "hi-en"]);

export const NormalizedUnitSchema = z.enum(["bag", "kg"]);

export const AgentDecisionStatusSchema = z.enum([
  "READY_FOR_APPROVAL",
  "NEEDS_CLARIFICATION",
  "ON_HOLD",
  "APPROVED_BY_HUMAN",
]);

export const MatchedSkuSchema = z.object({
  skuCode: z.string().min(1),
  canonicalName: z.string().min(1),
  confidence: z.number().min(0).max(1),
});

export const ExtractedQuoteSchema = z.object({
  quoteId: z.string().min(1),
  vendorName: z.string().min(1),
  sourceFormat: SourceFormatSchema,
  sourceLanguage: SourceLanguageSchema,
  rawTranscriptOrText: z.string(),
  ocrOrAsrConfidence: z.number().min(0).max(1),
  rawItemName: z.string(),
  matchedSku: MatchedSkuSchema.nullable(),
  quantity: z.number().nonnegative().nullable(),
  rawUnit: z.string(),
  normalizedUnit: NormalizedUnitSchema,
  unitPrice: z.number().nonnegative().nullable(),
  deliveryCharge: z.number().nonnegative(),
  landedCost: z.number().nonnegative().nullable(),
  damagedQty: z.number().int().nonnegative().optional(),
  mediaUrl: z.string().optional(),
  rank: z.number().int().positive().optional(),
});

export const RuleAuditEntrySchema = z.object({
  ruleName: z.string().min(1),
  passed: z.boolean(),
  reason: z.string().min(1),
});

export const GrnAdjustmentSchema = z.object({
  deliveredGoodQty: z.number().int().nonnegative(),
  damagedQty: z.number().int().nonnegative(),
  deductionAmount: z.number().nonnegative(),
  netPayableAmount: z.number().nonnegative(),
});

export const OutboundMessageSchema = z.object({
  language: z.enum(["hi-en", "en"]),
  draftedReply: z.string().min(1),
  guardrailStatus: z.enum(["SAFE", "BLOCKED"]),
  guardrailModel: z.literal("Qwen/Qwen3Guard-Gen-4B"),
});

export const HumanApprovalSchema = z.object({
  approved: z.boolean(),
  approvedBy: z.string().optional(),
  approverEmail: z.string().email().optional(),
  approvedAt: z.string().optional(),
});

export const ReconciliationResultSchema = z.object({
  runId: z.string().min(1),
  rfqTitle: z.string().min(1),
  budgetCap: z.number().positive(),
  status: AgentDecisionStatusSchema,
  winningQuote: ExtractedQuoteSchema.nullable(),
  allQuotes: z.array(ExtractedQuoteSchema),
  ruleAuditLog: z.array(RuleAuditEntrySchema),
  grnAdjustment: GrnAdjustmentSchema.optional(),
  outboundMessage: OutboundMessageSchema,
  humanApproval: HumanApprovalSchema,
});

export const SkuCatalogItemSchema = z.object({
  skuCode: z.string().min(1),
  canonicalName: z.string().min(1),
  category: z.string().min(1),
  baseUnit: NormalizedUnitSchema,
  unitWeightKg: z.number().positive(),
  hsnCode: z.string().min(1),
  defaultBudgetCap: z.number().positive(),
  aliases: z.array(z.string().min(1)),
});
