Workflow: A wholesale buyer/purchase manager (Karthik) manually collects supplier price quotes and delivery updates over WhatsApp as PDFs, photos of handwritten slips, and Hindi/Hinglish voice notes, retyping them into Excel/accounting software before issuing Purchase Orders or approving payouts.
Input: Multi-modal, multi-lingual WhatsApp inputs across 4 formats (English PDF quotes, mobile photos of handwritten rate slips, Hindi/Hinglish voice notes, and Hinglish text messages) in 2+ languages (English and Hindi/Hinglish).
Action: Extracts typed pricing/delivery fields, normalizes Indian wholesale units (`katta`, `bag`, `quintal`), matches slang product names to canonical SKUs with confidence scores, ranks suppliers by true landed cost, enforces budget/clarity/damage rules, sends guardrailed Hinglish replies, and generates a structured JSON Purchase Order / GRN ledger upon human sign-off.
Proof: Side-by-side comparison matrix with confidence scores, deterministic rule audit flags (`READY_FOR_APPROVAL`, `NEEDS_CLARIFICATION`, `ON_HOLD`), guardrailed message logs, and verified JSON records committed to MongoDB after explicit human approval across 5 live demo cases.

Superlinked has permission to republish this project as an example.

# MSME Supplier Quote Comparator & Voice GRN Agent

Built for **Infer-a-Thon (Track 1 — Agentic Businesses in India)** using **Next.js (App Router + TypeScript)**, **Superlinked Inference Engine (`@superlinked/sie-sdk`)**, **NextAuth v5**, **Cloudinary**, and **MongoDB**.

## Getting Started

1. Copy `.env.example` to `.env.local` and fill in your credentials.
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
