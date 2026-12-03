import { Schema, model, models, Document } from "mongoose";
import type { ExtractedQuote, GrnAdjustment } from "@/types/procurement";

export interface IPurchaseOrder extends Document {
  poNumber: string;
  runId: string;
  rfqTitle: string;
  vendorName: string;
  winningQuote: ExtractedQuote;
  grnAdjustment?: GrnAdjustment;
  finalPayableAmount: number;
  approvedBy: string;
  approverEmail: string;
  approvedAt: string;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseOrderSchema = new Schema<IPurchaseOrder>(
  {
    poNumber: { type: String, required: true, unique: true },
    runId: { type: String, required: true },
    rfqTitle: { type: String, required: true },
    vendorName: { type: String, required: true },
    winningQuote: { type: Schema.Types.Mixed, required: true },
    grnAdjustment: { type: Schema.Types.Mixed, required: false },
    finalPayableAmount: { type: Number, required: true },
    approvedBy: { type: String, required: true },
    approverEmail: { type: String, required: true },
    approvedAt: { type: String, required: true },
  },
  { timestamps: true }
);

const PurchaseOrder =
  models?.PurchaseOrder || model<IPurchaseOrder>("PurchaseOrder", PurchaseOrderSchema);

export default PurchaseOrder;
