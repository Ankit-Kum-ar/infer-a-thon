import type { ReconciliationResult } from "@/types/procurement";

export interface DemoCaseFixture {
  id: string;
  label: string;
  description: string;
  result: ReconciliationResult;
}

export const DEMO_CASES: DemoCaseFixture[] = [
  {
    id: "multi-quote-win",
    label: "Case 1: Multi-Quote Win",
    description:
      "Compares English PDF (₹370 + ₹2,500 transport), Handwritten Photo (₹382 free), and Hindi Voice Note (₹375 free).",
    result: {
      runId: "run-case-1-multi-quote",
      rfqTitle: "100 Bags UltraTech 50kg Cement",
      budgetCap: 38500,
      status: "READY_FOR_APPROVAL",
      winningQuote: {
        quoteId: "q-verma-voice",
        vendorName: "Verma Hardware",
        sourceFormat: "AUDIO",
        sourceLanguage: "hi-en",
        rawTranscriptOrText:
          "Karthik bhaiya, UltraTech 50kg wala 100 katta 375 per bag laga dunga, delivery free hai.",
        ocrOrAsrConfidence: 0.94,
        rawItemName: "UltraTech 50kg wala katta",
        matchedSku: {
          skuCode: "SKU-CEM-UT-50KG",
          canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
          confidence: 0.964,
        },
        quantity: 100,
        rawUnit: "katta",
        normalizedUnit: "bag",
        unitPrice: 375,
        deliveryCharge: 0,
        landedCost: 37500,
        rank: 1,
      },
      allQuotes: [
        {
          quoteId: "q-verma-voice",
          vendorName: "Verma Hardware",
          sourceFormat: "AUDIO",
          sourceLanguage: "hi-en",
          rawTranscriptOrText:
            "Karthik bhaiya, UltraTech 50kg wala 100 katta 375 per bag laga dunga, delivery free hai.",
          ocrOrAsrConfidence: 0.94,
          rawItemName: "UltraTech 50kg wala katta",
          matchedSku: {
            skuCode: "SKU-CEM-UT-50KG",
            canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
            confidence: 0.964,
          },
          quantity: 100,
          rawUnit: "katta",
          normalizedUnit: "bag",
          unitPrice: 375,
          deliveryCharge: 0,
          landedCost: 37500,
          rank: 1,
        },
        {
          quoteId: "q-gupta-photo",
          vendorName: "Gupta Building Materials",
          sourceFormat: "IMAGE",
          sourceLanguage: "en",
          rawTranscriptOrText: "UT 50kg katta - 100 pcs @ 382/- (delivery free)",
          ocrOrAsrConfidence: 0.89,
          rawItemName: "UT 50kg katta",
          matchedSku: {
            skuCode: "SKU-CEM-UT-50KG",
            canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
            confidence: 0.95,
          },
          quantity: 100,
          rawUnit: "katta",
          normalizedUnit: "bag",
          unitPrice: 382,
          deliveryCharge: 0,
          landedCost: 38200,
          rank: 2,
        },
        {
          quoteId: "q-sharma-pdf",
          vendorName: "Sharma Traders",
          sourceFormat: "PDF",
          sourceLanguage: "en",
          rawTranscriptOrText:
            "UltraTech OPC 53 Cement (50kg Bag) — 100 Bags @ ₹370/bag + ₹2,500 transport = ₹39,500 total",
          ocrOrAsrConfidence: 0.99,
          rawItemName: "UltraTech OPC 53 Cement (50kg Bag)",
          matchedSku: {
            skuCode: "SKU-CEM-UT-50KG",
            canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
            confidence: 0.99,
          },
          quantity: 100,
          rawUnit: "bag",
          normalizedUnit: "bag",
          unitPrice: 370,
          deliveryCharge: 2500,
          landedCost: 39500,
          rank: 3,
        },
      ],
      ruleAuditLog: [
        {
          ruleName: "Gate 1: Perception Clarity",
          passed: true,
          reason: "All 3 quotes have OCR/ASR confidence >= 0.70 and valid unit prices.",
        },
        {
          ruleName: "Gate 2: Unit & Landed Cost",
          passed: true,
          reason:
            "Normalized katta -> bag. Verma Hardware ranked #1 at ₹37,500 (saves ₹2,000 over Sharma Traders).",
        },
        {
          ruleName: "Gate 3: Budget Ceiling",
          passed: true,
          reason: "Winning landed cost ₹37,500 is within ₹38,500 budget cap.",
        },
      ],
      outboundMessage: {
        language: "hi-en",
        draftedReply:
          "Verma ji, aapka ₹375/bag (free delivery) ka rate sabse best hai. Karthik ji ke approval ke baad hum PO bhej denge.",
        guardrailStatus: "SAFE",
        guardrailModel: "Qwen/Qwen3Guard-Gen-4B",
      },
      humanApproval: { approved: false },
    },
  },
  {
    id: "slang-sku-match",
    label: "Case 2: Slang SKU Match",
    description:
      "Resolves colloquial Hinglish reference 'UltraTech 50kg wala 100 katta' to SKU-CEM-UT-50KG (96.4%).",
    result: {
      runId: "run-case-2-slang-sku",
      rfqTitle: "100 Bags UltraTech 50kg Cement",
      budgetCap: 38500,
      status: "READY_FOR_APPROVAL",
      winningQuote: {
        quoteId: "q-slang-text",
        vendorName: "Verma Hardware",
        sourceFormat: "TEXT",
        sourceLanguage: "hi-en",
        rawTranscriptOrText: "UltraTech 50kg wala 100 katta ka rate ₹375 final hai",
        ocrOrAsrConfidence: 1.0,
        rawItemName: "UltraTech 50kg wala katta",
        matchedSku: {
          skuCode: "SKU-CEM-UT-50KG",
          canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
          confidence: 0.964,
        },
        quantity: 100,
        rawUnit: "katta",
        normalizedUnit: "bag",
        unitPrice: 375,
        deliveryCharge: 0,
        landedCost: 37500,
        rank: 1,
      },
      allQuotes: [
        {
          quoteId: "q-slang-text",
          vendorName: "Verma Hardware",
          sourceFormat: "TEXT",
          sourceLanguage: "hi-en",
          rawTranscriptOrText: "UltraTech 50kg wala 100 katta ka rate ₹375 final hai",
          ocrOrAsrConfidence: 1.0,
          rawItemName: "UltraTech 50kg wala katta",
          matchedSku: {
            skuCode: "SKU-CEM-UT-50KG",
            canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
            confidence: 0.964,
          },
          quantity: 100,
          rawUnit: "katta",
          normalizedUnit: "bag",
          unitPrice: 375,
          deliveryCharge: 0,
          landedCost: 37500,
          rank: 1,
        },
      ],
      ruleAuditLog: [
        {
          ruleName: "Gate 1: Perception Clarity",
          passed: true,
          reason: "SKU matched to SKU-CEM-UT-50KG with 96.4% confidence (>= 75%).",
        },
        {
          ruleName: "Gate 3: Budget Ceiling",
          passed: true,
          reason: "Total ₹37,500 is within ₹38,500 budget cap.",
        },
      ],
      outboundMessage: {
        language: "hi-en",
        draftedReply:
          "Verma ji, UltraTech OPC 53 Cement (100 bags @ ₹375) note kar liya hai. Approval ke baad confirm karte hain.",
        guardrailStatus: "SAFE",
        guardrailModel: "Qwen/Qwen3Guard-Gen-4B",
      },
      humanApproval: { approved: false },
    },
  },
  {
    id: "blurry-photo-clarify",
    label: "Case 3: Blurry Photo Ask",
    description:
      "Low-confidence handwritten slip (48% OCR) triggers Gate 1 NEEDS_CLARIFICATION without guessing.",
    result: {
      runId: "run-case-3-blurry-photo",
      rfqTitle: "100 Bags UltraTech 50kg Cement",
      budgetCap: 38500,
      status: "NEEDS_CLARIFICATION",
      winningQuote: null,
      allQuotes: [
        {
          quoteId: "q-blurry-gupta",
          vendorName: "Gupta Building Materials",
          sourceFormat: "IMAGE",
          sourceLanguage: "en",
          rawTranscriptOrText: "UT 50kg ... 100 ... [illegible smudged rate]",
          ocrOrAsrConfidence: 0.48,
          rawItemName: "UT 50kg",
          matchedSku: {
            skuCode: "SKU-CEM-UT-50KG",
            canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
            confidence: 0.88,
          },
          quantity: 100,
          rawUnit: "bag",
          normalizedUnit: "bag",
          unitPrice: null,
          deliveryCharge: 0,
          landedCost: null,
        },
      ],
      ruleAuditLog: [
        {
          ruleName: "Gate 1: Perception Clarity",
          passed: false,
          reason:
            "OCR confidence 48% (< 70% threshold) and unitPrice is missing. Halted without guessing.",
        },
      ],
      outboundMessage: {
        language: "hi-en",
        draftedReply:
          "Gupta ji, aapki rate slip ki photo thodi blurry hai—kripaya UltraTech 50kg ka rate aur delivery charge clear photo mein bhej dein.",
        guardrailStatus: "SAFE",
        guardrailModel: "Qwen/Qwen3Guard-Gen-4B",
      },
      humanApproval: { approved: false },
    },
  },
  {
    id: "budget-cap-hold",
    label: "Case 4: Budget Hold",
    description:
      "Lowest quote ₹41,800 exceeds Karthik's ₹38,500 budget cap -> ON_HOLD.",
    result: {
      runId: "run-case-4-budget-hold",
      rfqTitle: "100 Bags UltraTech 50kg Cement",
      budgetCap: 38500,
      status: "ON_HOLD",
      winningQuote: {
        quoteId: "q-high-rate",
        vendorName: "Sharma Traders",
        sourceFormat: "PDF",
        sourceLanguage: "en",
        rawTranscriptOrText: "UltraTech OPC 53 Cement — 100 Bags @ ₹418/bag = ₹41,800",
        ocrOrAsrConfidence: 0.98,
        rawItemName: "UltraTech OPC 53 Cement",
        matchedSku: {
          skuCode: "SKU-CEM-UT-50KG",
          canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
          confidence: 0.99,
        },
        quantity: 100,
        rawUnit: "bag",
        normalizedUnit: "bag",
        unitPrice: 418,
        deliveryCharge: 0,
        landedCost: 41800,
        rank: 1,
      },
      allQuotes: [
        {
          quoteId: "q-high-rate",
          vendorName: "Sharma Traders",
          sourceFormat: "PDF",
          sourceLanguage: "en",
          rawTranscriptOrText: "UltraTech OPC 53 Cement — 100 Bags @ ₹418/bag = ₹41,800",
          ocrOrAsrConfidence: 0.98,
          rawItemName: "UltraTech OPC 53 Cement",
          matchedSku: {
            skuCode: "SKU-CEM-UT-50KG",
            canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
            confidence: 0.99,
          },
          quantity: 100,
          rawUnit: "bag",
          normalizedUnit: "bag",
          unitPrice: 418,
          deliveryCharge: 0,
          landedCost: 41800,
          rank: 1,
        },
      ],
      ruleAuditLog: [
        {
          ruleName: "Gate 1: Perception Clarity",
          passed: true,
          reason: "Quote parsed cleanly (98% confidence).",
        },
        {
          ruleName: "Gate 3: Budget Ceiling",
          passed: false,
          reason:
            "Lowest quote ₹41,800 exceeds Karthik's ₹38,500 budget cap by ₹3,300. PO blocked.",
        },
      ],
      outboundMessage: {
        language: "hi-en",
        draftedReply:
          "Sharma ji, ₹41,800 hamare budget se ₹3,300 zyada hai. Karthik ji ke review ke liye hold par rakha hai.",
        guardrailStatus: "SAFE",
        guardrailModel: "Qwen/Qwen3Guard-Gen-4B",
      },
      humanApproval: { approved: false },
    },
  },
  {
    id: "voice-grn-signoff",
    label: "Case 5: Voice GRN & Sign-Off",
    description:
      "Godown Hindi voice note reports 4 torn bags; deducts ₹1,500 -> ₹36,000 net payable.",
    result: {
      runId: "run-case-5-voice-grn",
      rfqTitle: "100 Bags UltraTech 50kg Cement (GRN)",
      budgetCap: 38500,
      status: "ON_HOLD",
      winningQuote: {
        quoteId: "q-verma-grn",
        vendorName: "Verma Hardware",
        sourceFormat: "AUDIO",
        sourceLanguage: "hi-en",
        rawTranscriptOrText: "96 bag sahi utre, 4 bag fate hue hain.",
        ocrOrAsrConfidence: 0.93,
        rawItemName: "UltraTech 50kg wala katta",
        matchedSku: {
          skuCode: "SKU-CEM-UT-50KG",
          canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
          confidence: 0.964,
        },
        quantity: 100,
        rawUnit: "bag",
        normalizedUnit: "bag",
        unitPrice: 375,
        deliveryCharge: 0,
        landedCost: 37500,
        damagedQty: 4,
        rank: 1,
      },
      allQuotes: [
        {
          quoteId: "q-verma-grn",
          vendorName: "Verma Hardware",
          sourceFormat: "AUDIO",
          sourceLanguage: "hi-en",
          rawTranscriptOrText: "96 bag sahi utre, 4 bag fate hue hain.",
          ocrOrAsrConfidence: 0.93,
          rawItemName: "UltraTech 50kg wala katta",
          matchedSku: {
            skuCode: "SKU-CEM-UT-50KG",
            canonicalName: "UltraTech OPC 53 Cement (50kg Bag)",
            confidence: 0.964,
          },
          quantity: 100,
          rawUnit: "bag",
          normalizedUnit: "bag",
          unitPrice: 375,
          deliveryCharge: 0,
          landedCost: 37500,
          damagedQty: 4,
          rank: 1,
        },
      ],
      ruleAuditLog: [
        {
          ruleName: "Gate 1: Perception Clarity",
          passed: true,
          reason: "Godown voice note transcribed cleanly (93% confidence).",
        },
        {
          ruleName: "Gate 4: Voice GRN Shortfall",
          passed: false,
          reason:
            "4 torn bags reported. Deducted 4 × ₹375 = ₹1,500. Net payable adjusted to ₹36,000.",
        },
      ],
      grnAdjustment: {
        deliveredGoodQty: 96,
        damagedQty: 4,
        deductionAmount: 1500,
        netPayableAmount: 36000,
      },
      outboundMessage: {
        language: "hi-en",
        draftedReply:
          "Verma ji, godown mein 96 bag sahi utre aur 4 bag fate hue mile. ₹1,500 kaat kar ₹36,000 payout approval ke liye bheja hai.",
        guardrailStatus: "SAFE",
        guardrailModel: "Qwen/Qwen3Guard-Gen-4B",
      },
      humanApproval: { approved: false },
    },
  },
];
