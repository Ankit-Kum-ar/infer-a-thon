import type { SkuCatalogItem } from "@/types/procurement";

export const SKU_CATALOG: SkuCatalogItem[] = [
  {
    skuCode: "SKU-CEM-UT-50KG",
    canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
    category: "Cement",
    baseUnit: "bag",
    unitWeightKg: 50,
    hsnCode: "2523",
    defaultBudgetCap: 38500,
    aliases: [
      "UT 50kg katta",
      "UltraTech 50kg wala",
      "UltraTech 50kg wala katta",
      "OPC 53 Cement",
      "UltraTech Cement 50kg",
    ],
  },
  {
    skuCode: "SKU-STL-TMT-12MM",
    canonicalName: "Tata Tiscon 12mm TMT Bar",
    category: "Steel",
    baseUnit: "kg",
    unitWeightKg: 1,
    hsnCode: "7214",
    defaultBudgetCap: 65000,
    aliases: ["12mm saria", "Tata saria 12mm", "Tiscon 12mm", "TMT 12mm"],
  },
  {
    skuCode: "SKU-PNT-AP-20L",
    canonicalName: "Asian Paints Apex 20L Bucket",
    category: "Paints",
    baseUnit: "bag",
    unitWeightKg: 20,
    hsnCode: "3209",
    defaultBudgetCap: 24000,
    aliases: ["Apex 20L balti", "Asian Paints 20 litre", "Apex exterior 20L"],
  },
];
