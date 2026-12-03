import { Schema, model, models, Document } from "mongoose";
import type { ReconciliationResult } from "@/types/procurement";

export interface IRfqCase extends Document {
  runId: string;
  rfqTitle: string;
  budgetCap: number;
  status: ReconciliationResult["status"];
  winningQuote: ReconciliationResult["winningQuote"];
  allQuotes: ReconciliationResult["allQuotes"];
  ruleAuditLog: ReconciliationResult["ruleAuditLog"];
  grnAdjustment?: ReconciliationResult["grnAdjustment"];
  outboundMessage: ReconciliationResult["outboundMessage"];
  humanApproval: ReconciliationResult["humanApproval"];
  createdAt: Date;
  updatedAt: Date;
}

const RfqCaseSchema = new Schema<IRfqCase>(
  {
    runId: { type: String, required: true, unique: true },
    rfqTitle: { type: String, required: true },
    budgetCap: { type: Number, required: true },
    status: {
      type: String,
      enum: ["READY_FOR_APPROVAL", "NEEDS_CLARIFICATION", "ON_HOLD", "APPROVED_BY_HUMAN"],
      required: true,
    },
    winningQuote: { type: Schema.Types.Mixed, default: null },
    allQuotes: { type: Schema.Types.Mixed, default: [] },
    ruleAuditLog: { type: Schema.Types.Mixed, default: [] },
    grnAdjustment: { type: Schema.Types.Mixed, required: false },
    outboundMessage: { type: Schema.Types.Mixed, required: true },
    humanApproval: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const RfqCase = models?.RfqCase || model<IRfqCase>("RfqCase", RfqCaseSchema);

export default RfqCase;
