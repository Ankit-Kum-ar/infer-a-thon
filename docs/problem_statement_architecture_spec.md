# Infer-a-Thon Problem Statement & Architecture: MSME Supplier Quote Comparator & Voice GRN Agent

* **Track:** Track 1 — Agentic Businesses in India
* **Workflow:** Whose job is this, and how is it done today? A wholesale buyer/purchase manager (Karthik) manually collects supplier price quotes and delivery updates over WhatsApp as PDFs, photos of handwritten slips, and Hindi/Hinglish voice notes, retyping them into Excel/accounting software before issuing Purchase Orders or approving payouts.
* **Input:** What comes in, and in what form? Multi-modal, multi-lingual WhatsApp inputs across 4 formats (English PDF quotes, mobile photos of handwritten rate slips, Hindi/Hinglish voice notes, and Hinglish text messages) in 2+ languages (English and Hindi/Hinglish).
* **Action:** What does your agent produce or change? Extracts typed pricing/delivery fields, normalizes Indian wholesale units (`katta`, `bag`, `quintal`), matches slang product names to canonical SKUs with confidence scores, ranks suppliers by true landed cost, enforces budget/clarity/damage rules, sends guardrailed Hinglish replies, and generates a structured JSON Purchase Order / GRN ledger upon human sign-off.
* **Proof:** How do you show it got it right? Side-by-side comparison matrix with confidence scores, deterministic rule audit flags (`READY_FOR_APPROVAL`, `NEEDS_CLARIFICATION`, `ON_HOLD`), guardrailed message logs, and verified JSON records committed to MongoDB after explicit human approval across 5 live demo cases.

---

## 1. The Real-World Problem (Karthik's Business Story)

### Context
**Karthik** runs a medium-sized wholesale construction and hardware supply business in **Delhi** (an Indian MSME). Every week, Karthik procures bulk materials—such as **Cement bags, Steel TMT bars, Paint buckets, and Electrical wires**—from wholesale suppliers to fulfill local contractor and retail orders.

### Step 1: Request for Quotation (RFQ)
Today, Karthik needs **100 bags of UltraTech 50kg Cement** with a strict maximum budget of **₹38,500**. He messages three regular wholesale suppliers on WhatsApp:
> *"Bhaiya, 100 bag UltraTech 50kg cement ka best rate bhejo."*

### Step 2: Messy Multi-Modal Supplier Replies
In Indian wholesale trade, suppliers rarely fill out structured portals. Within 30 minutes, Karthik's WhatsApp receives three completely different formats:
1. **Supplier A (Sharma Traders — English PDF Quotation):**
   * Clean typed PDF table: `UltraTech OPC 53 Cement (50kg Bag) — 100 Bags @ ₹370/bag + ₹2,500 transport = ₹39,500 total`.
2. **Supplier B (Gupta Building Materials — Photo of Handwritten Rate Slip):**
   * Tilted smartphone photo of a counter notebook written with a pen: `UT 50kg katta - 100 pcs @ 382/- (delivery free)`.
3. **Supplier C (Verma Hardware — 12-Second Hindi/Hinglish Voice Note):**
   * Spoken audio with background shop noise: *"Karthik bhaiya, UltraTech 50kg wala 100 katta ₹375 per bag laga dunga, delivery free hai."*

### Step 3: All Real-World Edge Cases & Failure Modes
When Karthik or his clerk manually checks these quotes and subsequent deliveries, five costly errors occur:

1. **Edge Case 1 — Hidden Transport Fees & Unit Mismatches:**
   * Supplier A appears cheapest at `₹370/bag`, tempting a hurried clerk to award the order—missing the `₹2,500` transport fee (`₹39,500` actual landed cost), whereas Supplier C's voice quote at `₹375/bag` with free delivery (`₹37,500`) saves **₹2,000**.
   * Suppliers also mix Indian wholesale units (`per bag`, `per katta`, `per quintal = 100 kg`, `per ton = 1,000 kg`), causing manual calculation errors.
2. **Edge Case 2 — Colloquial Slang & Unstructured SKU References:**
   * Suppliers never write ERP codes (`SKU-CEM-UT-50KG`). They write *"UT 50kg katta"*, *"UltraTech 50kg wala"*, or *"OPC 53 Cement"*.
3. **Edge Case 3 — Unreadable / Ambiguous Inputs (Hallucination Risk):**
   * Suppliers send low-light, blurry photos of handwritten slips where the rate digit is smudged or delivery terms are omitted. Guessing the rate leads to disputed Purchase Orders.
4. **Edge Case 4 — Budget Cap Violations:**
   * When market cement rates spike, even the lowest quote may hit `₹41,800` against Karthik's `₹38,500` budget ceiling. Without automated rule enforcement, a junior clerk might release an over-budget PO without approval.
5. **Edge Case 5 — Short / Damaged Delivery (Voice GRN Mismatch):**
   * When the winning supplier's truck unloads at Karthik's godown, the warehouse helper sends a Hindi voice note: *"96 bag sahi utre, 4 bag fate hue hain"* (96 bags unloaded intact, 4 bags are torn). If accounts misses this audio note, Karthik overpays for 100 bags instead of 96 (`₹1,500` direct loss).

---

## 2. Diagram 1: Real-World Problem & Edge Cases Flow

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#ffffff', 'primaryTextColor': '#0f172a', 'primaryBorderColor': '#475569', 'lineColor': '#94a3b8', 'fontFamily': 'Inter, system-ui, sans-serif' }}}%%
flowchart TD
    subgraph S1["Stage 1: Procurement Request & Messy WhatsApp Replies"]
        RFQ["<b>Karthik's RFQ (Delhi MSME)</b><br/>Need: 100 Bags UltraTech 50kg Cement<br/>Strict Budget Ceiling: <b>₹38,500</b>"]
        SA["<b>Supplier A (English PDF)</b><br/>₹370/bag + ₹2,500 transport<br/>Actual Total: ₹39,500"]
        SB["<b>Supplier B (Handwritten Photo)</b><br/>'UT 50kg katta @ 382/- free del'<br/>Actual Total: ₹38,200"]
        SC["<b>Supplier C (Hindi Voice Note)</b><br/>'UltraTech 50kg 100 katta 375 free'<br/>Actual Total: ₹37,500"]
        RFQ --> SA & SB & SC
    end

    subgraph S2["Stage 2: Five Real-World Edge Cases"]
        SA & SB & SC --> EC1["<b>Edge Case 1: Hidden Fee / Unit Trap</b><br/>₹370/bag looks cheapest until ₹2,500<br/>transport is added; katta vs quintal mix-up"]
        SA & SB & SC --> EC2["<b>Edge Case 2: Slang Item Names</b><br/>'UT 50kg katta' instead of<br/>canonical SKU-CEM-UT-50KG"]
        SA & SB & SC --> EC3["<b>Edge Case 3: Blurry Photo / Missing Rate</b><br/>Dark, smudged slip where rate is illegible"]
        SA & SB & SC --> EC4["<b>Edge Case 4: Budget Breach</b><br/>All vendor quotes exceed ₹38,500 cap"]
        SA & SB & SC --> EC5["<b>Edge Case 5: Damaged Goods at Delivery</b><br/>Godown voice note: '4 bag fate hue hain'"]
    end

    subgraph S3["Stage 3: Manual Clerk Bottleneck (Current Failure Modes)"]
        EC1 & EC2 & EC3 & EC4 & EC5 --> CLERK["<b>Manual Clerk Processing</b><br/>Listens to voice notes, zooms into photos,<br/>retypes into Excel / Tally manually"]
        CLERK --> F1["<b>Loss 1: Overpayment</b><br/>Picks ₹370+₹2.5k over ₹375 free (-₹2,000)"]
        CLERK --> F2["<b>Loss 2: Guessing Blurred Digits</b><br/>Creates disputed Purchase Orders"]
        CLERK --> F3["<b>Loss 3: Unapproved Spend</b><br/>Over-budget POs issued without sign-off"]
        CLERK --> F4["<b>Loss 4: Paying for Torn Bags</b><br/>Misses delivery voice note (-₹1,500)"]
    end

    classDef rfqNode fill:#ffffff,stroke:#0284c7,stroke-width:1.5px,color:#0f172a
    classDef edgeNode fill:#ffffff,stroke:#d97706,stroke-width:1.5px,color:#0f172a
    classDef clerkNode fill:#ffffff,stroke:#475569,stroke-width:1.5px,color:#0f172a
    classDef lossNode fill:#fee2e2,stroke:#b91c1c,stroke-width:1.5px,color:#7f1d1d

    class RFQ,SA,SB,SC rfqNode
    class EC1,EC2,EC3,EC4,EC5 edgeNode
    class CLERK clerkNode
    class F1,F2,F3,F4 lossNode

    style S1 fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0f172a
    style S2 fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#78350f
    style S3 fill:#fee2e2,stroke:#dc2626,stroke-width:2px,color:#7f1d1d
```

---

## 3. Our Solution: Next.js + Superlinked Inference Engine (SIE)

We build a single-repository **Next.js (App Router + TypeScript)** application powered by **Superlinked Inference Engine (`@superlinked/sie-sdk`)** and **MongoDB** that automates perception, normalization, rule enforcement, bilingual replies, and human sign-off.

### Core Architectural Principles
1. **Specialist SIE Models for Perception & Guardrails (Never a Thin Chatbot):**
   * **PDF Parsing:** `lightonai/LightOnOCR-3` (or `docling`) converts structured PDF tables into clean Markdown.
   * **Handwriting OCR:** `zai-org/GLM-OCR` extracts text and token-level confidence from tilted smartphone photos.
   * **Hindi/Hinglish Speech-to-Text:** `openai/whisper-large-v3-turbo` transcribes code-mixed driver and vendor voice notes.
   * **Structured Entity Extraction:** `fastino/gliner2-large-v1` pulls typed JSON fields (`vendorName`, `rawItemName`, `quantity`, `unit`, `unitPrice`, `deliveryCharge`, `damagedQty`).
   * **Semantic SKU Matching:** `BAAI/bge-m3` + `Qwen/Qwen3-Reranker-4B` matches messy colloquial references to canonical MongoDB SKUs with calibrated confidence scores.
   * **Bilingual Reply + Safety Guardrail:** `Qwen/Qwen3.8-27B-FP8` drafts natural Hinglish/Hindi messages, and `Qwen/Qwen3Guard-Gen-4B` audits every message before output.
2. **Deterministic TypeScript Rule Engine for Financial Math & Compliance:**
   * LLMs never perform financial arithmetic or approve payouts. Pure TypeScript functions enforce clarity thresholds, unit conversion, landed-cost sorting, budget ceilings, and damage deductions.
3. **Mandatory Human-in-the-Loop Sign-Off:**
   * No Purchase Order is issued and no payout is authorized until **Karthik** reviews the ranked comparison table and clicks **[Approve Winning Quote]**.

---

## 4. Diagram 2: Complete Next.js + SIE Solution Architecture

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#ffffff', 'primaryTextColor': '#0f172a', 'primaryBorderColor': '#475569', 'lineColor': '#94a3b8', 'fontFamily': 'Inter, system-ui, sans-serif' }}}%%
flowchart TD
    subgraph FE["1. Next.js Split-Screen UI (src/app/page.tsx)"]
        UI_L["<b>Left Pane: WhatsApp Vendor Thread</b><br/>• 5 One-Click Demo Cases + Custom File Upload<br/>• Displays PDFs, Handwritten Photos, Voice Notes<br/>• Shows Guardrailed Hinglish Agent Replies"]
        UI_R["<b>Right Pane: Karthik's Procurement Console</b><br/>• Ranked Landed-Cost Comparison Table<br/>• SKU Confidence Badges + Rule Status Banner<br/>• Raw JSON Inspector + <b>[Approve Winning Quote]</b>"]
    end

    subgraph SIE["2. SIE Serverless Pipeline (@superlinked/sie-sdk)"]
        P1["<b>Step A: Multi-Modal Perception (Parallel)</b><br/>• PDF → <b>LightOnOCR-3</b><br/>• Photo → <b>GLM-OCR</b> (Text + Confidence)<br/>• Voice → <b>whisper-large-v3-turbo</b> (Hindi STT)"]
        P2["<b>Step B: Typed JSON Extraction</b><br/>• <b>fastino/gliner2-large-v1</b> pulls:<br/>{vendor, rawItem, qty, unit, rate, delivery, damagedQty}"]
        P3["<b>Step C: Catalog Matching & Confidence</b><br/>• <b>BAAI/bge-m3</b> + <b>Qwen3-Reranker-4B</b><br/>• 'UT 50kg katta' → <b>SKU-CEM-UT-50KG (96.4%)</b>"]
        P1 --> P2 --> P3
    end

    subgraph RULES["3. Deterministic TypeScript Rule Engine (src/lib/rules/quoteEngine.ts)"]
        G1{"<b>Gate 1: Clarity & Confidence</b><br/>OCR Confidence < 70% OR<br/>Rate Missing OR SKU < 0.75?"}
        G2["<b>Gate 2: Unit & Landed Cost Math</b><br/>Normalize katta/bag/quintal;<br/>Total = (Qty × Rate) + Delivery;<br/>Sort Ascending for Winner #1"]
        G3{"<b>Gate 3: Budget Cap Check</b><br/>Winner Landed Cost ><br/>Karthik's ₹38,500 Budget?"}
        G4{"<b>Gate 4: Voice GRN Check</b><br/>Delivery Voice Note Reports<br/>Damaged Bags > 0?"}

        G1 -->|Yes: Blurry / Missing| OUT_ASK["<b>Status: NEEDS_CLARIFICATION</b><br/>Never guesses! Asks vendor in<br/>Hinglish for clear photo/rate"]
        G1 -->|No: Clear| G2 --> G3
        G3 -->|Yes: Over Budget| OUT_HOLD1["<b>Status: ON_HOLD (Budget Exceeded)</b><br/>Blocks auto-PO; flags excess amount"]
        G3 -->|No: Within Budget| G4
        G4 -->|Yes: 4 Torn Bags| OUT_HOLD2["<b>Status: ON_HOLD (GRN Shortfall)</b><br/>Deducts 4 × ₹375 = ₹1,500;<br/>Adjusted Payable = ₹36,000"]
        G4 -->|No: Intact| OUT_OK["<b>Status: READY_FOR_APPROVAL</b><br/>Winner #1 (₹37,500) Ready for PO"]
    end

    subgraph SAFE["4. Guardrailed Reply, Persistence & Human Approval"]
        LLM["<b>Hinglish Composer (Qwen3.8-27B-FP8)</b><br/>Drafts contextual reply in sender's language"]
        GRD["<b>Safety Guardrail (Qwen3Guard-Gen-4B)</b><br/>Blocks unapproved payment promises & unsafe text"]
        DB[("<b>MongoDB Atlas (M0 Free)</b><br/>Stores SKU Catalog, Quote Runs,<br/>Rule Audit Trail & Final PO JSON")]
        HUMAN["<b>Mandatory Human Sign-Off</b><br/>Karthik clicks <b>[Approve Winning Quote]</b><br/>to commit PO / Payout JSON"]

        LLM --> GRD --> DB
        DB --> UI_R
        GRD --> UI_L
        UI_R --> HUMAN --> DB
    end

    UI_L -->|POST /api/reconcile| P1
    P3 --> G1
    OUT_ASK & OUT_HOLD1 & OUT_HOLD2 & OUT_OK --> LLM

    classDef uiNode fill:#ffffff,stroke:#16a34a,stroke-width:1.5px,color:#0f172a
    classDef sieNode fill:#ffffff,stroke:#2563eb,stroke-width:1.5px,color:#0f172a
    classDef gateNode fill:#ffffff,stroke:#d97706,stroke-width:1.5px,color:#0f172a
    classDef askNode fill:#ffedd5,stroke:#ea580c,stroke-width:2px,color:#7c2d12
    classDef holdNode fill:#fee2e2,stroke:#dc2626,stroke-width:2px,color:#7f1d1d
    classDef okNode fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
    classDef safeNode fill:#ffffff,stroke:#7e22ce,stroke-width:1.5px,color:#0f172a

    class UI_L,UI_R uiNode
    class P1,P2,P3 sieNode
    class G1,G2,G3,G4 gateNode
    class OUT_ASK askNode
    class OUT_HOLD1,OUT_HOLD2 holdNode
    class OUT_OK okNode
    class LLM,GRD,DB,HUMAN safeNode

    style FE fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
    style SIE fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e3a8a
    style RULES fill:#fef3c7,stroke:#d97706,stroke-width:2px,color:#78350f
    style SAFE fill:#f3e8ff,stroke:#7e22ce,stroke-width:2px,color:#581c87
```

---

## 5. Five Mandatory Demo Scenarios (Rubric Verification Matrix)

| Case # | Scenario Name | Input Formats & Languages | Agent Behavior & Rule Triggered | Output Status & JSON Proof |
| :--- | :--- | :--- | :--- | :--- |
| **Case 1** | **Multi-Format Quote Comparison** | English PDF (`₹370 + ₹2,500`), Handwritten Photo (`₹382` free), Hindi Voice Note (`₹375` free) | Extracts all 3 quotes, computes true landed cost, ranks Supplier C #1 (`₹37,500`), saving `₹2,000` over PDF quote | `READY_FOR_APPROVAL` + ranked JSON comparison |
| **Case 2** | **Messy Reference Match** | Hinglish WhatsApp text: *"UltraTech 50kg wala 100 katta ka rate final hai"* | `BAAI/bge-m3` + `Qwen3-Reranker-4B` resolves slang to `SKU-CEM-UT-50KG` with **96.4% confidence** | Displays confidence badge & maps unit weight (`50 kg`) |
| **Case 3** | **Unclear Input (Ask, Don't Guess)** | Dark, blurry photo of handwritten slip (`GLM-OCR` confidence = `48%`) | Gate 1 triggers (`< 70%` threshold); stops pipeline without hallucinating price | `NEEDS_CLARIFICATION` + guardrailed Hinglish request for clear photo |
| **Case 4** | **Rule Hold (Budget Exceeded)** | All 3 supplier quotes exceed Karthik's `₹38,500` budget (lowest = `₹41,800`) | Gate 3 blocks automatic PO generation and flags `₹3,300` budget overrun | `ON_HOLD` + audit flag explaining budget rule violation |
| **Case 5** | **Voice GRN & Human Sign-Off** | Godown Hindi voice note: *"96 bag sahi utre, 4 bag fate hue hain"* + Karthik clicks **[Approve]** | Gate 4 deducts 4 damaged bags (`4 × ₹375 = ₹1,500`), sets net payable `₹36,000`, commits PO upon click | `APPROVED_ADJUSTED` + final verified JSON saved in MongoDB |

---

## 6. Closest Global Competitor & Differentiation

* **Closest Existing Products:** **Zoho Books / Coupa / SAP Ariba** (B2B procurement and RFQ comparison tools) and **Nanonets** (document OCR).
* **What Our Agent Handles That They Do Not:** Existing procurement platforms require suppliers to log into web portals or email structured English PDFs. None ingest **multi-lingual Hindi/Hinglish WhatsApp voice notes alongside tilted handwritten rate photos**, normalize Indian wholesale units (`katta`, `quintal`), enforce deterministic budget/GRN rules, and run outbound messages through a safety guardrail before human sign-off.