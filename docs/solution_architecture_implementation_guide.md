# Infer-a-Thon Solution Specification: MSME Supplier Quote Comparator & Voice GRN Agent

* **Track:** Track 1 — Agentic Businesses in India
* **Architecture Stack:** Next.js 14+ (App Router, TypeScript), Tailwind CSS, `lucide-react`, `@superlinked/sie-sdk` (SIE Serverless), MongoDB Atlas (M0 Free Tier)
* **Design Philosophy:** **Hybrid Specialist-AI + Deterministic Rule Engine** — Small specialist SIE models handle multi-modal perception, entity extraction, semantic catalog matching, and safety guardrails, while pure TypeScript code executes financial math, unit conversions, and compliance gates.

---

## 1. End-to-End Solution Overview (How Karthik's Workflow Is Automated)

Instead of Karthik or his accounts clerk manually reading English PDFs, zooming into tilted photos of handwritten rate slips, and listening to Hindi WhatsApp voice notes, our Next.js agent processes every incoming supplier message and warehouse delivery update in **five deterministic stages**:

1. **Multi-Modal Ingestion (`WhatsApp Simulator & File Dropzone`):**
   * Accepts **4 input formats** (English PDF quotes, mobile photos of handwritten slips, Hindi/Hinglish voice notes, and Hinglish text messages) across **2+ languages** (English and Hindi/Hinglish).
2. **Parallel SIE Perception & Extraction (`@superlinked/sie-sdk`):**
   * Converts every format into clean text, extracts typed JSON fields (`vendorName`, `rawItemName`, `quantity`, `unit`, `unitPrice`, `deliveryCharge`, `damagedQty`), and maps colloquial slang (`"UT 50kg katta"`) to canonical MongoDB SKUs (`SKU-CEM-UT-50KG`) with calibrated confidence scores.
3. **Deterministic TypeScript Rule Engine (`src/lib/rules/quoteEngine.ts`):**
   * **Clarity Gate:** Halts immediately if OCR confidence `< 70%` or price is missing—never guessing numbers.
   * **Unit Normalization & Landed Cost Math:** Standardizes Indian wholesale units (`katta`, `bag`, `quintal`, `ton`), adds transport/GST charges, and ranks vendors from lowest to highest true landed cost.
   * **Budget & GRN Guardrails:** Freezes (`ON_HOLD`) any quote exceeding Karthik's `₹38,500` budget ceiling or any delivery where a godown voice note reports torn/short bags.
4. **Bilingual Guardrailed Communication (`Qwen3.8-27B-FP8` + `Qwen3Guard-Gen-4B`):**
   * Drafts polite replies in the sender's language (Hindi/Hinglish/English) and passes every outgoing message through `Qwen3Guard-Gen-4B` to block unapproved payment promises or hallucinations.
5. **Mandatory Human-in-the-Loop Sign-Off (`[Approve Winning Quote]`):**
   * No Purchase Order is issued and no payout is authorized until Karthik reviews the ranked comparison matrix, rule audit flags, and structured JSON output and explicitly clicks **Approve**.

---

## 2. Diagram: Complete Solution Architecture & Execution Pipeline

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#ffffff', 'primaryTextColor': '#0f172a', 'primaryBorderColor': '#475569', 'lineColor': '#94a3b8', 'fontFamily': 'Inter, system-ui, sans-serif' }}}%%
flowchart TD
    subgraph UI["1. Next.js Split-Screen Frontend (src/app/page.tsx)"]
        L_PANE["<b>Left Pane: WhatsApp Vendor & Godown Simulator</b><br/>• 5 One-Click Demo Scenario Buttons<br/>• Custom Drag-and-Drop (PDF, JPG/PNG, MP3/OGG, Text)<br/>• Live Bilingual Chat Thread + Guardrailed Replies"]
        R_PANE["<b>Right Pane: Karthik's Procurement & AP Console</b><br/>• Ranked Landed-Cost Comparison Table (#1, #2, #3)<br/>• SKU Match Confidence Badges + Rule Audit Flags<br/>• Structured JSON Inspector + <b>[Approve Winning Quote]</b>"]
    end

    subgraph API["2. Next.js API Layer (src/app/api/)"]
        EP_REC["<b>POST /api/reconcile</b><br/>Orchestrates SIE Serverless calls + Rule Engine"]
        EP_APP["<b>POST /api/approve</b><br/>Records Karthik's sign-off & commits final PO JSON"]
    end

    subgraph SIE["3. Superlinked Inference Engine (@superlinked/sie-sdk — SIE Serverless)"]
        direction TB
        M1["<b>PDF Parser: lightonai/LightOnOCR-3</b><br/>Converts Supplier A's English PDF quote into Markdown tables"]
        M2["<b>Handwriting OCR: zai-org/GLM-OCR</b><br/>Reads Supplier B's tilted rate photo + returns OCR confidence %"]
        M3["<b>Hindi/Hinglish STT: openai/whisper-large-v3-turbo</b><br/>Transcribes Supplier C & Godown voice notes accurately"]
        M4["<b>Entity Extractor: fastino/gliner2-large-v1</b><br/>Pulls typed JSON: {vendor, item, qty, unit, rate, delivery, damagedQty}"]
        M5["<b>Catalog Matcher: BAAI/bge-m3 + Qwen/Qwen3-Reranker-4B</b><br/>Maps 'UT 50kg katta' → SKU-CEM-UT-50KG (96.4% confidence)"]
        M6["<b>Bilingual Composer: Qwen/Qwen3.8-27B-FP8</b><br/>Writes natural Hinglish/Hindi WhatsApp response"]
        M7["<b>Safety Guardrail: Qwen/Qwen3Guard-Gen-4B</b><br/>Audits outbound text (blocks unauthorized payment commitments)"]

        M1 & M2 & M3 --> M4 --> M5
    end

    subgraph ENGINE["4. Deterministic TypeScript Rule Engine (src/lib/rules/quoteEngine.ts)"]
        G1{"<b>Gate 1: Perception Clarity</b><br/>OCR Confidence < 70% OR<br/>Rate == null OR SKU < 0.75?"}
        G2["<b>Gate 2: Unit & Landed Cost</b><br/>Normalize katta/bag/quintal;<br/>Landed = (Qty × Rate) + Delivery;<br/>Sort Ascending for Rank #1"]
        G3{"<b>Gate 3: Budget Ceiling</b><br/>Winner Landed Cost ><br/>Karthik's ₹38,500 Cap?"}
        G4{"<b>Gate 4: Voice GRN Check</b><br/>Godown Voice Note Reports<br/>Damaged Bags > 0?"}

        G1 -->|Yes: Unclear| S_ASK["<b>Status: NEEDS_CLARIFICATION</b><br/>Never guesses; asks sender in Hinglish"]
        G1 -->|No: Clear| G2 --> G3
        G3 -->|Yes: Over Budget| S_HOLD1["<b>Status: ON_HOLD (Budget Exceeded)</b><br/>Blocks PO; flags excess amount"]
        G3 -->|No: Within Budget| G4
        G4 -->|Yes: 4 Torn Bags| S_HOLD2["<b>Status: ON_HOLD (GRN Shortfall)</b><br/>Deducts 4 × ₹375 = ₹1,500;<br/>Net Payable = ₹36,000"]
        G4 -->|No: Clean| S_READY["<b>Status: READY_FOR_APPROVAL</b><br/>Winner #1 Ready for Karthik's Sign-Off"]
    end

    subgraph DB["5. Persistence Layer — MongoDB Atlas (M0 Free Tier)"]
        COL_SKU[("<b>sku_catalog</b><br/>Canonical SKUs, base units,<br/>HSN codes, budget caps")]
        COL_RUN[("<b>reconciliation_runs</b><br/>Raw inputs, SIE outputs,<br/>rule flags, final PO JSON")]
    end

    L_PANE --> EP_REC --> M1 & M2 & M3
    COL_SKU -.->|Candidate SKUs| M5
    M5 --> G1
    S_ASK & S_HOLD1 & S_HOLD2 & S_READY --> M6 --> M7 --> COL_RUN
    COL_RUN --> R_PANE
    M7 --> L_PANE
    R_PANE --> EP_APP --> COL_RUN

    classDef uiNode fill:#ffffff,stroke:#16a34a,stroke-width:1.5px,color:#0f172a
    classDef apiNode fill:#ffffff,stroke:#475569,stroke-width:1.5px,color:#0f172a
    classDef sieNode fill:#ffffff,stroke:#2563eb,stroke-width:1.5px,color:#0f172a
    classDef ruleNode fill:#ffffff,stroke:#d97706,stroke-width:1.5px,color:#0f172a
    classDef askNode fill:#ffedd5,stroke:#ea580c,stroke-width:2px,color:#7c2d12
    classDef holdNode fill:#fee2e2,stroke:#dc2626,stroke-width:2px,color:#7f1d1d
    classDef readyNode fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
    classDef dbNode fill:#ffffff,stroke:#7e22ce,stroke-width:1.5px,color:#0f172a

    class L_PANE,R_PANE uiNode
    class EP_REC,EP_APP apiNode
    class M1,M2,M3,M4,M5,M6,M7 sieNode
    class G1,G2,G3,G4 ruleNode
    class S_ASK askNode
    class S_HOLD1,S_HOLD2 holdNode
    class S_READY readyNode
    class COL_SKU,COL_RUN dbNode

    style UI fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
    style API fill:#f1f5f9,stroke:#475569,stroke-width:2px,color:#0f172a
    style SIE fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e3a8a
    style ENGINE fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#78350f
    style DB fill:#f3e8ff,stroke:#7e22ce,stroke-width:2px,color:#581c87
```

---

## 3. Core Data Contracts (TypeScript Schemas)

Every stage in our Next.js backend passes strictly typed JSON structures validated with `zod` so judges can inspect the exact machine-readable output alongside the UI.

### A. Extracted Supplier Quote Schema (`ExtractedQuote`)
```typescript
export interface ExtractedQuote {
  quoteId: string;
  vendorName: string;              // e.g., "Verma Hardware"
  sourceFormat: "PDF" | "IMAGE" | "AUDIO" | "TEXT";
  sourceLanguage: "en" | "hi" | "hi-en";
  rawTranscriptOrText: string;     // Raw OCR or Whisper output
  ocrOrAsrConfidence: number;      // 0.0 to 1.0 (Gate 1 fails if < 0.70)
  rawItemName: string;             // e.g., "UltraTech 50kg wala katta"
  matchedSku: {
    skuCode: string;               // e.g., "SKU-CEM-UT-50KG"
    canonicalName: string;         // e.g., "UltraTech OPC 53 Cement (50kg Bag)"
    confidence: number;            // e.g., 0.964 (96.4% reranker score)
  } | null;
  quantity: number | null;         // e.g., 100
  rawUnit: string;                 // e.g., "katta" | "bag" | "quintal"
  normalizedUnit: "bag" | "kg";
  unitPrice: number | null;        // e.g., 375
  deliveryCharge: number;          // e.g., 0 (or 2500 for Supplier A)
  landedCost: number | null;       // (quantity * unitPrice) + deliveryCharge
  rank?: number;                   // 1 = Cheapest valid quote
}
```

### B. Final Reconciliation & Purchase Order Decision Schema (`ReconciliationResult`)
```typescript
export type AgentDecisionStatus =
  | "READY_FOR_APPROVAL"
  | "NEEDS_CLARIFICATION"
  | "ON_HOLD"
  | "APPROVED_BY_HUMAN";

export interface ReconciliationResult {
  runId: string;
  rfqTitle: string;                // "100 Bags UltraTech 50kg Cement"
  budgetCap: number;               // 38500
  status: AgentDecisionStatus;
  winningQuote: ExtractedQuote | null;
  allQuotes: ExtractedQuote[];
  ruleAuditLog: {
    ruleName: string;
    passed: boolean;
    reason: string;
  }[];
  grnAdjustment?: {
    deliveredGoodQty: number;      // e.g., 96
    damagedQty: number;            // e.g., 4
    deductionAmount: number;       // e.g., 1500
    netPayableAmount: number;      // e.g., 36000
  };
  outboundMessage: {
    language: "hi-en" | "en";
    draftedReply: string;
    guardrailStatus: "SAFE" | "BLOCKED";
    guardrailModel: "Qwen/Qwen3Guard-Gen-4B";
  };
  humanApproval: {
    approved: boolean;
    approvedBy?: string;           // "Karthik"
    approvedAt?: string;
  };
}
```

---

## 4. Detailed Module-by-Module Implementation Blueprint

### Module 1: SIE Serverless Client & Multi-Modal Pipeline (`src/lib/sie/pipeline.ts`)
* **SDK Setup:** Uses `@superlinked/sie-sdk` initialized with `process.env.SIE_API_KEY` (claimed free with $20 credits at `console.superlinked.com`).
* **Parallel Perception Execution:**
  * When a user triggers a demo case or uploads files, `Promise.all()` runs `lightonai/LightOnOCR-3` on PDFs, `zai-org/GLM-OCR` on handwritten images, and `openai/whisper-large-v3-turbo` on Hindi/Hinglish audio files simultaneously.
* **Zero-Shot Entity Extraction:**
  * Passes all raw transcripts/OCR outputs into `fastino/gliner2-large-v1` with target labels `["vendor_name", "item_name", "quantity", "unit", "unit_price", "delivery_charge", "damaged_quantity"]`.
* **Two-Stage Catalog Resolution:**
  * Embeds `rawItemName` via `BAAI/bge-m3` against your pre-seeded `SKU_CATALOG` (`SKU-CEM-UT-50KG`, `SKU-STL-TMT-12MM`, `SKU-PNT-AP-20L`, `SKU-WIR-POL-2.5MM`) and scores the top-3 candidates with `Qwen/Qwen3-Reranker-4B` to produce an exact confidence percentage.

### Module 2: Deterministic Rule Engine (`src/lib/rules/quoteEngine.ts`)
Executes four strict, auditable rules in order:
1. **Rule 1 — Perception Clarity Gate (`NEEDS_CLARIFICATION`):**
   * Checks `quote.ocrOrAsrConfidence < 0.70 || quote.unitPrice === null || (quote.matchedSku?.confidence ?? 0) < 0.75`.
   * If triggered (e.g., **Case 3** blurry photo), halts financial ranking and generates a clarification question in Hinglish: *"Gupta ji, aapki rate slip ki photo thodi blurry hai—kripaya UltraTech 50kg ka rate aur delivery charge clear photo mein bhej dein."*
2. **Rule 2 — Unit Normalization & True Landed Cost Ranking:**
   * Normalizes `katta` $\rightarrow$ `bag` (50kg) and `quintal` $\rightarrow$ `100 kg`.
   * Computes `landedCost = (quantity * unitPrice) + deliveryCharge`.
   * In **Case 1**, ranks Supplier C (`100 × ₹375 + ₹0 = ₹37,500`) at **Rank #1**, beating Supplier B (`₹38,200`, Rank #2) and Supplier A (`100 × ₹370 + ₹2,500 = ₹39,500`, Rank #3)—saving Karthik **₹2,000**.
3. **Rule 3 — Budget Cap Enforcement (`ON_HOLD`):**
   * Checks `winner.landedCost > budgetCap` (`₹38,500`).
   * In **Case 4**, when the lowest quote is `₹41,800`, sets status to `ON_HOLD` and logs: `"Lowest quote ₹41,800 exceeds Karthik's ₹38,500 budget cap by ₹3,300."`
4. **Rule 4 — Voice GRN Shortfall & Damage Deduction (`ON_HOLD` / Adjusted Payout):**
   * Parses godown delivery voice notes for `damagedQty`.
   * In **Case 5**, when audio reports `"96 bag sahi utre, 4 bag fate hue hain"`, computes `deductionAmount = 4 × ₹375 = ₹1,500` and sets `netPayableAmount = ₹36,000`, holding full payout until Karthik approves the adjusted amount.

### Module 3: Guardrailed Bilingual Responder (`src/lib/sie/responder.ts`)
* Calls `Qwen/Qwen3.8-27B-FP8` with the rule engine's structured outcome to draft a concise Hinglish reply tailored to the vendor's language.
* Immediately passes the drafted reply through `Qwen/Qwen3Guard-Gen-4B` to verify safety and policy compliance (guaranteeing the agent never promises payment before Karthik's human approval).

### Module 4: Split-Screen Dashboard UI (`src/app/page.tsx`)
* **Top Bar:** Displays Karthik's active RFQ (`100 Bags UltraTech 50kg Cement • Budget: ₹38,500`) and 5 one-click demo scenario tabs (`Case 1: Multi-Quote Win`, `Case 2: Slang SKU Match`, `Case 3: Blurry Photo Ask`, `Case 4: Budget Hold`, `Case 5: Voice GRN & Sign-Off`).
* **Left Panel (WhatsApp Simulator):** Shows incoming message cards with format badges (`PDF`, `PHOTO`, `AUDIO`, `TEXT`), playable audio transcripts, and the agent's `Qwen3Guard`-verified Hinglish reply bubble.
* **Right Panel (Karthik's AP Console):**
  * **Status Banner:** Color-coded badge (`READY_FOR_APPROVAL` in green, `NEEDS_CLARIFICATION` in amber, `ON_HOLD` in red).
  * **Ranked Vendor Table:** Displays Rank, Vendor, Format, Matched SKU + Confidence %, Unit Rate, Delivery Fee, and **True Landed Cost**.
  * **Rule Audit Trail & JSON Drawer:** Expandable inspector showing the exact structured JSON output required by the hackathon rubric.
  * **Human Sign-Off Button:** Prominent **[Approve Winning Quote & Issue PO]** (or **[Approve Adjusted Payout ₹36,000]**) button that calls `POST /api/approve` and persists the final audit record to MongoDB.

---

## 5. Repository Setup & Submission Checklist (Due December 7)

1. **Repository & License:**
   * Public GitHub repository with an **MIT** `LICENSE` file in the root directory.
2. **Mandatory `README.md` Header:**
   * Begin `README.md` with the exact four lines (`Workflow:`, `Input:`, `Action:`, `Proof:`) and include the exact permission sentence:
     `"Superlinked has permission to republish this project as an example."`
3. **Environment Variables (`.env.local`):**
   * `SIE_API_KEY` — Claimed free ($20 credits) from `console.superlinked.com`.
   * `MONGODB_URI` — Free M0 cluster from MongoDB Atlas (with an automatic in-memory fallback if offline).
4. **Kiro IDE Credits Reminder:**
   * Push working SIE integration commits to your public GitHub repository before **December 4** so your team qualifies for the **$20 Kiro IDE credits** RSVP form (open December 3–5).