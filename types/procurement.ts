export type UserRole = "OWNER" | "CLERK";

export type SourceFormat = "PDF" | "IMAGE" | "AUDIO" | "TEXT";

export type SourceLanguage = "en" | "hi" | "hi-en";

export type NormalizedUnit = "bag" | "kg";

export type AgentDecisionStatus =
  | "READY_FOR_APPROVAL"
  | "NEEDS_CLARIFICATION"
  | "ON_HOLD"
  | "APPROVED_BY_HUMAN";

export interface MatchedSku {
  skuCode: string;
  canonicalName: string;
  confidence: number;
}

export interface ExtractedQuote {
  quoteId: string;
  vendorName: string;
  sourceFormat: SourceFormat;
  sourceLanguage: SourceLanguage;
  rawTranscriptOrText: string;
  ocrOrAsrConfidence: number;
  rawItemName: string;
  matchedSku: MatchedSku | null;
  quantity: number | null;
  rawUnit: string;
  normalizedUnit: NormalizedUnit;
  unitPrice: number | null;
  deliveryCharge: number;
  landedCost: number | null;
  damagedQty?: number;
  mediaUrl?: string;
  rank?: number;
}

export interface RuleAuditEntry {
  ruleName: string;
  passed: boolean;
  reason: string;
}

export interface GrnAdjustment {
  deliveredGoodQty: number;
  damagedQty: number;
  deductionAmount: number;
  netPayableAmount: number;
}

export interface OutboundMessage {
  language: "hi-en" | "en";
  draftedReply: string;
  guardrailStatus: "SAFE" | "BLOCKED";
  guardrailModel: "Qwen/Qwen3Guard-Gen-4B";
}

export interface HumanApproval {
  approved: boolean;
  approvedBy?: string;
  approverEmail?: string;
  approvedAt?: string;
}

export interface ReconciliationResult {
  runId: string;
  rfqTitle: string;
  budgetCap: number;
  status: AgentDecisionStatus;
  winningQuote: ExtractedQuote | null;
  allQuotes: ExtractedQuote[];
  ruleAuditLog: RuleAuditEntry[];
  grnAdjustment?: GrnAdjustment;
  outboundMessage: OutboundMessage;
  humanApproval: HumanApproval;
}

export interface SkuCatalogItem {
  skuCode: string;
  canonicalName: string;
  category: string;
  baseUnit: NormalizedUnit;
  unitWeightKg: number;
  hsnCode: string;
  defaultBudgetCap: number;
  aliases: string[];
}
