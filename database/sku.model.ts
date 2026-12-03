import { Schema, model, models, Document } from "mongoose";
import type { NormalizedUnit } from "@/types/procurement";

export interface ISku extends Document {
  skuCode: string;
  canonicalName: string;
  category: string;
  baseUnit: NormalizedUnit;
  unitWeightKg: number;
  hsnCode: string;
  defaultBudgetCap: number;
  aliases: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SkuSchema = new Schema<ISku>(
  {
    skuCode: { type: String, required: true, unique: true },
    canonicalName: { type: String, required: true },
    category: { type: String, required: true },
    baseUnit: { type: String, enum: ["bag", "kg"], required: true },
    unitWeightKg: { type: Number, required: true },
    hsnCode: { type: String, required: true },
    defaultBudgetCap: { type: Number, required: true },
    aliases: { type: [String], default: [] },
  },
  { timestamps: true }
);

const Sku = models?.Sku || model<ISku>("Sku", SkuSchema);

export default Sku;
