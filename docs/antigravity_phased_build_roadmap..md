# BUILD.md — Complete Master Specification & Phased Roadmap for Antigravity IDE

> **Agent Execution Instructions:** Read **Sections 1–3** carefully to understand the full business context, technical architecture, and critical SDK rules before writing code. Then execute **Section 4 (Phases 0 to 7)** sequentially. After completing each phase, run `npx tsc --noEmit` to verify zero TypeScript errors before moving to the next phase.

---

## 1. Why We Are Building This Application (Business Context & Hackathon Goals)

### The Real-World Problem (Karthik's Delhi MSME)
* **Who is the user?** **Karthik Sharma** owns a wholesale construction and hardware supply business in Delhi. His purchase clerk, **Ramesh Kumar**, collects supplier quotes and godown delivery updates daily on WhatsApp.
* **What goes wrong today?** When Karthik requests quotes for **100 Bags of UltraTech 50kg Cement** (strict budget ceiling: **₹38,500**), suppliers reply in messy, incompatible formats:
  1. **Supplier A (English PDF):** `₹370/bag + ₹2,500 transport = ₹39,500` (looks cheapest per bag, but hidden transport makes it costlier).
  2. **Supplier B (Tilted Handwritten Photo):** `UT 50kg katta - 100 pcs @ 382/- (delivery free) = ₹38,200`.
  3. **Supplier C (Hindi Voice Note):** *"Karthik bhaiya, UltraTech 50kg wala 100 katta 375 per bag laga dunga, delivery free hai"* (`₹37,500` — true cheapest vendor!).
* **Operational Risks:** Clerks miss voice notes, miscalculate Indian wholesale units (`katta`, `bag`, `quintal`), guess digits on blurry handwritten photos, approve over-budget orders, or pay for torn bags reported in godown delivery voice notes (`"96 bag sahi utre, 4 bag fate hue hain"`).

### Our Solution & Infer-a-Thon Track 1 Compliance
We are building an **AI Procurement & Quote Comparison Agent** in **Next.js (App Router + TypeScript)** powered by **Superlinked Inference Engine (`@superlinked/sie-sdk`)**.
* **Mandatory Submission Files:**
  * Public GitHub repository with an **MIT** `LICENSE` file.
  * `README.md` starting with the exact four lines (`Workflow:`, `Input:`, `Action:`, `Proof:`) and containing the exact sentence:
    `Superlinked has permission to republish this project as an example.`

---

## 2. Complete Technical Architecture (6 Modules & 4 Screens)

### A. The 6 Technical Modules & Stack
1. **Module 1 — Role-Based Authentication (`next-auth` v5 / Auth.js + `bcryptjs`):**
   * Implements Credentials authentication backed by MongoDB (`users` collection) + JWT session cookies.
   * **Two Roles:**
     * `OWNER` (**Karthik Sharma** — `karthik@delhiwholesale.in`): Full access; can approve Purchase Orders (`[Approve Winning Quote]`), override budget holds, and edit SKU budget caps.
     * `CLERK` (**Ramesh Kumar** — `ramesh@delhiwholesale.in`): Can upload supplier quotes, trigger reconciliations, and view comparisons, but is blocked (`403 Forbidden`) from approving POs or committing money.
   * **Judge-Friendly UX:** `/login` includes **1-Click Demo Quick-Login buttons** for both roles so judges can test RBAC enforcement in 2 seconds without manual signup.
2. **Module 2 — Media Storage Pipeline (`cloudinary`):**
   * Handles multi-part uploads (`PDF`, `JPG/PNG`, `MP3/OGG/WAV`) via `/api/upload` using `cloudinary.uploader.upload_stream({ resource_type: "auto" })` so files get persistent public URLs for UI previews and audit trails.
3. **Module 3 — Multi-Modal AI & Guardrails (`@superlinked/sie-sdk` — SIE Serverless):**
   * **PDF Parser:** `lightonai/LightOnOCR-3` (or `docling`) $\rightarrow$ clean Markdown tables.
   * **Handwritten Photo OCR:** `zai-org/GLM-OCR` $\rightarrow$ extracted text + token confidence score (`0.0–1.0`).
   * **Hindi/Hinglish Voice STT:** `openai/whisper-large-v3-turbo` *(never use `parakeet` for Hindi)*.
   * **Typed Entity Extractor:** `fastino/gliner2-large-v1` $\rightarrow$ pulls `{ vendorName, rawItemName, quantity, unit, unitPrice, deliveryCharge, damagedQty }`.
   * **Semantic Catalog Matcher:** `BAAI/bge-m3` + `Qwen/Qwen3-Reranker-4B` $\rightarrow$ resolves slang (`"UT 50kg katta"`) to canonical SKUs (`SKU-CEM-UT-50KG`) with a calibrated confidence score (`0–100%`).
   * **Bilingual Composer & Safety Guardrail:** `Qwen/Qwen3.8-27B-FP8` drafts Hinglish replies, and `Qwen/Qwen3Guard-Gen-4B` audits every outbound message before display.
4. **Module 4 — Database Persistence (`mongoose` + `zod` on MongoDB Atlas M0):**
   * Collections: `users`, `sku_catalog`, `rfq_cases`, and `purchase_orders` (with an automatic in-memory `Map` fallback if `MONGODB_URI` is unset so demos never crash offline).
5. **Module 5 — Deterministic Rule & Math Engine (Pure TypeScript):**
   * LLMs never perform arithmetic or decide approvals. Pure TypeScript enforces 4 gates:
     1. **Gate 1 — Clarity Gate (`NEEDS_CLARIFICATION`):** If `ocrOrAsrConfidence < 0.70` OR `unitPrice === null` OR `(matchedSku?.confidence ?? 0) < 0.75`, halt immediately without guessing.
     2. **Gate 2 — Unit Normalization & Landed Cost:** Normalizes `katta`/`bag` $\rightarrow$ `bag` (50kg) and `quintal` $\rightarrow$ `100 kg`; computes `landedCost = (quantity * unitPrice) + deliveryCharge`; sorts ascending to rank Winner #1.
     3. **Gate 3 — Budget Cap Hold (`ON_HOLD`):** If `winner.landedCost > budgetCap` (`₹38,500`), freezes PO creation (`ON_HOLD`) unless Karthik (`OWNER`) explicitly overrides.
     4. **Gate 4 — Voice GRN Damage Deduction (`ON_HOLD`):** If delivery audio reports `damagedQty > 0` (e.g., 4 torn bags), deducts `damagedQty * unitPrice` from payable total and awaits Karthik's adjusted payout sign-off.
6. **Module 6 — Split-Screen Dashboard & 4-Screen Frontend (`Next.js` + `Tailwind` + `shadcn/ui` + `lucide-react`):**
   * **Screen 1 (`/login`):** Auth.js credentials form + 1-Click Role Login buttons (*Karthik [Owner]* vs. *Ramesh [Clerk]*).
   * **Screen 2 (`/dashboard`):** Main split-screen workspace. Left pane = WhatsApp Vendor Simulator + Cloudinary file dropzone + guardrailed Hinglish chat thread. Right pane = Ranked Landed-Cost Comparison Table, confidence badges, rule flags, raw JSON inspector, and role-gated **[Approve Winning Quote]** button.
   * **Screen 3 (`/catalog`):** Canonical SKU master & budget ceiling rules (`OWNER` can edit; `CLERK` sees read-only view).
   * **Screen 4 (`/orders`):** Immutable ledger of human-approved Purchase Orders with Cloudinary media links, audit logs, and downloadable GST-ready JSON records.

### B. Critical `@superlinked/sie-sdk` Engineering Rules (Must Follow)
1. **Server-Side Only (`Node.js >= 22`):** Import `SIEClient` **only** inside Next.js API routes (`src/app/api/**`) or server modules (`src/lib/sie/**`)—never in `"use client"` components.
2. **Pass File Bytes / `data:` URLs (Never Local File Paths):** Fetch binary bytes (`Uint8Array` / `ArrayBuffer`) from Cloudinary URLs or pass `data:` URL strings into SIE image/audio methods.
3. **Cold-Start Provisioning Tolerance:** Export `export const maxDuration = 60;` in `src/app/api/reconcile/route.ts` so serverless routes do not time out while SIE clusters scale from zero (`503 PROVISIONING`).
4. **Fail-Closed Safety Guardrail:** `Qwen/Qwen3Guard-Gen-4B` returns `"Yes"` (unsafe) or `"No"` (safe). Block any outbound message unless the verdict is strictly `"No"`.

---

## 3. Team Task Division (Parallel Developer Tracks)

| Developer Track | Owned Modules & Screens | Key Deliverables |
| :--- | :--- | :--- |
| **Developer 1: AI & Rule Engine Lead** | Module 3 (`src/lib/sie/*`), Module 5 (`src/lib/rules/*`), `src/data/*` | SIE Serverless client, parallel OCR/Whisper pipeline, GLiNER2 + Reranker catalog matching, Qwen3Guard wrapper, deterministic TypeScript rule engine, and 5 demo fixtures. |
| **Developer 2: Backend, Auth & Storage Lead** | Module 1 (`Auth.js`), Module 2 (`Cloudinary`), Module 4 (`MongoDB`), `src/app/api/*` | NextAuth v5 RBAC (`OWNER` vs `CLERK`), `/api/upload` Cloudinary stream, Mongoose schemas + seed script, `/api/reconcile`, `/api/approve` (403 guard for clerks), `/api/catalog`, and `/api/orders`. |
| **Developer 3: Frontend & UX Lead** | Module 6 (`src/app/*`, `src/components/*`) | `/login` (with 1-click role switcher), `/dashboard` (split-screen WhatsApp simulator + AP comparison console + JSON drawer), `/catalog`, and `/orders`. |

---

## 4. Phased Implementation Plan for Antigravity IDE

### Phase 0: Project Scaffolding, Dependencies & Hackathon Compliance
* **Tasks:**
  1. Ensure Next.js 14+ App Router (`TypeScript`, `Tailwind CSS`, `ESLint`, `src/` directory) is initialized.
  2. Install dependencies:
     ```bash
     npm install @superlinked/sie-sdk next-auth@beta bcryptjs cloudinary mongoose zod lucide-react
     npm install -D @types/bcryptjs
     ```
  3. Create `.env.example` and `.env.local`:
     ```env
     SIE_API_KEY=your_superlinked_sie_serverless_api_key
     MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/inferathon_quotes
     AUTH_SECRET=inferathon_2026_nextauth_secret_key
     CLOUDINARY_CLOUD_NAME=your_cloud_name
     CLOUDINARY_API_KEY=your_cloudinary_key
     CLOUDINARY_API_SECRET=your_cloudinary_secret
     ```
  4. Create root `LICENSE` (MIT License) and `README.md` starting with `Workflow:`, `Input:`, `Action:`, `Proof:` and including `"Superlinked has permission to republish this project as an example."`
* **Acceptance Criteria:** `package.json` includes all dependencies; `LICENSE` and `README.md` comply with Infer-a-Thon rules.

---

### Phase 1: Database Schemas, Seed Data & 5 Mandatory Demo Scenarios
* **Files to Create:**
  1. `src/types/procurement.ts`: Strict `zod` schemas and TypeScript types for `UserRole` (`"OWNER" | "CLERK"`), `ExtractedQuote`, `RuleAuditEntry`, `GrnAdjustment`, `OutboundMessage`, and `ReconciliationResult`.
  2. `src/lib/db/mongodb.ts`: Cached Mongoose connection (`connectToDatabase()`) + models (`UserModel`, `SkuCatalogModel`, `RfqCaseModel`, `PurchaseOrderModel`) with an automatic in-memory `Map` fallback if `MONGODB_URI` is missing.
  3. `src/data/skuCatalog.ts`: Canonical SKUs (`SKU-CEM-UT-50KG`, `SKU-STL-TMT-12MM`, `SKU-PNT-AP-20L`) with Indian wholesale aliases (`"UT 50kg katta"`, `"12mm saria"`), unit conversions, and budget ceilings (`₹38,500` for 100 bags UltraTech 50kg Cement).
  4. `src/data/demoCases.ts`: Complete pre-wired fixtures for the **5 mandatory demo cases**:
     * **Case 1 (`multi-quote-win`):** Supplier A (English PDF: `₹370/bag + ₹2,500 delivery = ₹39,500`), Supplier B (Handwritten Photo: `₹382/bag` free delivery = `₹38,200`), Supplier C (Hindi Voice Note: `"Karthik bhaiya, UltraTech 50kg wala 100 katta 375 per bag laga dunga, delivery free hai"` $\rightarrow$ `₹37,500` Winner #1).
     * **Case 2 (`slang-sku-match`):** Hinglish text `"UltraTech 50kg wala 100 katta ka rate final hai"` resolved to `SKU-CEM-UT-50KG` (`96.4%` confidence).
     * **Case 3 (`blurry-photo-clarify`):** Blurry handwritten photo (`ocrOrAsrConfidence: 0.48`, missing price) $\rightarrow$ `NEEDS_CLARIFICATION`.
     * **Case 4 (`budget-cap-hold`):** Lowest quote is `₹41,800` vs. Karthik's `₹38,500` budget cap $\rightarrow$ `ON_HOLD (Budget Exceeded by ₹3,300)`.
     * **Case 5 (`voice-grn-signoff`):** Winning quote (`₹37,500`) + godown Hindi audio `"96 bag sahi utre, 4 bag fate hue hain"` $\rightarrow$ deducts `4 × ₹375 = ₹1,500`, sets net payable `₹36,000`, awaits Karthik's approval click.
* **Acceptance Criteria:** `npx tsc --noEmit` passes; all 5 demo cases validate against `zod` schemas.

---

### Phase 2: Auth.js (NextAuth v5) RBAC & Cloudinary Media Upload
* **Files to Create:**
  1. `src/auth.ts` & `src/app/api/auth/[...nextauth]/route.ts`: Configure Auth.js v5 with `Credentials` provider supporting both standard email/password login and 1-click demo login (`karthik@delhiwholesale.in` as `OWNER` and `ramesh@delhiwholesale.in` as `CLERK`), embedding `role` into JWT and session callbacks.
  2. `src/middleware.ts`: Protect `/dashboard`, `/catalog`, `/orders`, and `/api/*` routes, redirecting unauthenticated visitors to `/login`.
  3. `src/lib/cloudinary.ts` & `src/app/api/upload/route.ts`: Configure Cloudinary SDK and expose `POST /api/upload` accepting `FormData` (`PDF`, `IMAGE`, `AUDIO`) and returning `{ secureUrl, resourceType, format, originalFilename }`.
* **Acceptance Criteria:** Auth.js issues sessions with `user.role` (`"OWNER"` or `"CLERK"`); `/api/upload` streams files to Cloudinary cleanly (with a graceful local base64 fallback if Cloudinary keys are unset).

---

### Phase 3: Superlinked Inference Engine (`@superlinked/sie-sdk`) Pipeline
* **Files to Create:**
  1. `src/lib/sie/client.ts`: Server-only singleton `SIEClient` initialized with `process.env.SIE_API_KEY` and helper `fetchMediaBytes(url)` to convert Cloudinary URLs into `Uint8Array` / `data:` URLs.
  2. `src/lib/sie/perception.ts`: Parallel multi-modal readers (`Promise.all`):
     * `lightonai/LightOnOCR-3` for PDFs.
     * `zai-org/GLM-OCR` for handwritten photos (returns text + confidence score).
     * `openai/whisper-large-v3-turbo` for Hindi/Hinglish voice notes.
  3. `src/lib/sie/extractionAndMatch.ts`:
     * Calls `fastino/gliner2-large-v1` to extract typed quote entities.
     * Calls `BAAI/bge-m3` + `Qwen/Qwen3-Reranker-4B` to match `rawItemName` against `SKU_CATALOG` and compute confidence percentage.
  4. `src/lib/sie/responder.ts`:
     * Calls `Qwen/Qwen3.8-27B-FP8` to compose contextual Hinglish/Hindi WhatsApp replies.
     * Calls `Qwen/Qwen3Guard-Gen-4B` to verify safety (`verdict === "No"` = safe; fail closed otherwise).
* **Acceptance Criteria:** All SIE imports stay strictly server-side; live SIE calls succeed when `SIE_API_KEY` is configured and fall back cleanly to demo fixtures when running offline.

---

### Phase 4: Deterministic TypeScript Rule Engine
* **Files to Create:**
  1. `src/lib/rules/quoteEngine.ts`: Implement pure TypeScript evaluation (`evaluateQuotes()`):
     * **Gate 1 (Clarity):** Checks `ocrOrAsrConfidence < 0.70 || unitPrice === null || skuConfidence < 0.75` $\rightarrow$ returns `NEEDS_CLARIFICATION`.
     * **Gate 2 (Unit & Landed Cost):** Normalizes `katta`/`bag` and `quintal` $\rightarrow$ `kg`; calculates `(quantity * unitPrice) + deliveryCharge`; ranks valid quotes ascending.
     * **Gate 3 (Budget Cap):** Checks `winner.landedCost > budgetCap` $\rightarrow$ sets `ON_HOLD` with exact excess rupees.
     * **Gate 4 (Voice GRN Shortfall):** If `damagedQty > 0`, deducts `damagedQty * unitPrice` from payable amount and flags for Karthik's sign-off.
* **Acceptance Criteria:** Zero LLM math; running all 5 demo cases through `evaluateQuotes()` produces exact expected statuses and audit logs.

---

### Phase 5: Core Backend API Routes
* **Files to Create:**
  1. `src/app/api/reconcile/route.ts` (`POST`, `export const maxDuration = 60`):
     * Verifies active Auth.js session (`OWNER` or `CLERK`).
     * Runs Phase 3 (SIE pipeline) $\rightarrow$ Phase 4 (Rule Engine) $\rightarrow$ Phase 3 (`responder.ts`) $\rightarrow$ saves `RfqCase` to MongoDB $\rightarrow$ returns `ReconciliationResult` JSON.
  2. `src/app/api/approve/route.ts` (`POST`):
     * Enforces `session.user.role === "OWNER"` (returns `403 Forbidden: Only Karthik (OWNER) can approve Purchase Orders` if `CLERK`).
     * Updates status to `APPROVED_BY_HUMAN`, creates an immutable `PurchaseOrder` record in MongoDB with `approvedBy`, `approverEmail`, and ISO timestamp.
  3. `src/app/api/catalog/route.ts` (`GET`, `POST`, `PATCH`) & `src/app/api/orders/route.ts` (`GET`):
     * `GET /api/catalog` accessible to both roles; `POST`/`PATCH` restricted to `OWNER`.
     * `GET /api/orders` returns all approved Purchase Orders for the `/orders` audit screen.
* **Acceptance Criteria:** Role enforcement verified (`CLERK` receives `403` on `/api/approve` and `/api/catalog` mutations; `OWNER` succeeds).

---

### Phase 6: 4-Screen Frontend UI & Role-Aware UX
* **Files to Create:**
  1. `src/components/Navbar.tsx`: Top navigation linking `/dashboard`, `/catalog`, and `/orders`, showing active user badge (`Karthik Sharma • OWNER` vs. `Ramesh Kumar • CLERK`), a 1-click role-switch shortcut, and `Sign Out`.
  2. `src/app/login/page.tsx`: Clean Auth.js sign-in page with credentials inputs + two prominent 1-click buttons: **"Login as Karthik (Owner / Approver)"** and **"Login as Ramesh (Purchase Clerk)"**.
  3. `src/app/dashboard/page.tsx`: Main split-screen workspace:
     * **Top Bar:** RFQ header (`100 Bags UltraTech 50kg Cement • Budget Cap: ₹38,500`) + 5 one-click demo scenario tabs.
     * **Left Pane (WhatsApp Simulator):** Displays incoming vendor/godown cards (`PDF`, `HANDWRITTEN PHOTO`, `HINDI VOICE NOTE`, `TEXT`), Cloudinary media previews, OCR/ASR confidence meters, custom file uploader, and `Qwen3Guard`-verified Hinglish replies.
     * **Right Pane (Manager AP Console):** Status banner (`READY_FOR_APPROVAL`, `NEEDS_CLARIFICATION`, `ON_HOLD`), Ranked Vendor Comparison Table, SKU confidence badges, Rule Audit Trail, expandable **Raw JSON Inspector**, and the role-gated **[Approve Winning Quote]** button (disabled with `"Owner Approval Required"` tooltip when logged in as `CLERK`).
  4. `src/app/catalog/page.tsx`: SKU Master & Budget Cap table with inline edit modal enabled only for `OWNER`.
  5. `src/app/orders/page.tsx`: Approved Purchase Orders ledger with Cloudinary proof links, approver timestamps, and JSON download button.
* **Acceptance Criteria:** Switching between Karthik (`OWNER`) and Ramesh (`CLERK`) dynamically updates UI permissions across `/dashboard` and `/catalog`.

---

### Phase 7: End-to-End Verification & Demo Polish
* **Tasks:**
  1. Run all 5 demo scenarios end-to-end on `/dashboard` as both `CLERK` and `OWNER`.
  2. Verify raw JSON output panel, confidence score badges, `Qwen3Guard` safety badges, and `/orders` audit ledger.
  3. Confirm `npm run build` succeeds with zero TypeScript or ESLint errors.