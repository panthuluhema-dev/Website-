# ⚖️ NPA Recovery & Legal Case Management System (NPAR-LMS)

Enterprise-grade, audit-ready full-stack NPA Recovery and Judicial Legal Case Management Web Application built for Debt Recovery Tribunals (DRT), National Company Law Tribunal (NCLT / IBC), DRT Securitisation Applications (SA), and statutory SARFAESI recovery proceedings across 32 accounts.

---

## 🌟 Key Functional Modules (25 Systems)

1. **Secure Login & Role-Based Access Control (RBAC):**
   - Super Admin (Director / GM)
   - Recovery Officer (SAMB / Stressed Assets Management)
   - Legal Officer (DRT / NCLT Counsel)
   - Auditor / Inspection Viewer
2. **Executive Recovery Dashboard:**
   - 18 dynamically computed real-time KPIs
   - Total debt, principal, interest, realized cash recovery, and recovery rate (%)
   - Priority distribution, urgent follow-up queue, upcoming tribunal docket
3. **Master Case Registers:**
   - Central All Cases Register (32 Preloaded Accounts)
   - Dedicated DRT Original Applications (OA) Module
   - Dedicated NCLT Insolvency (IBC) CIRP & CoC Module
   - Dedicated DRT Securitisation Application (SA Sec. 17) Module
   - Pre-Litigation & Pending Review Module
4. **Comprehensive Case Dossier (9 Specialized Tabs):**
   - Overview & Loan Exposure Details
   - Legal, Bench & Tribunal Jurisdiction
   - Financial Ledger & OTS Compromise Settlement
   - Follow-up Logs & Officer Communications
   - Judicial Hearings & Orders Docket
   - Enforcement Tasks & Valuation Assignments
   - Document Vault (Encrypted Pleadings & Proofs)
   - Statutory SARFAESI Notices (13(2), 13(4), Sec 14 DM)
   - Audit Trail & Activity Timeline
5. **Recovery Operations Suite:**
   - Follow-up Management with Overdue Escalation
   - Judicial Hearing & Multi-Tribunal Calendar (Month Grid & Docket List)
   - Recovery Task Board (Kanban & Dense Table)
   - Borrower Master & Multi-Facility Aggregator
   - Financial Recovery Ledger with CSV Export
   - Empanelled Legal Counsel Directory
   - Statutory Notice Tracking
   - MIS Reporting & Analytics (Print-Ready Statements)

---

## 🚀 Instant Vercel Zero-Config Deployment

This bundle is pre-configured for **100% zero-config deployment on Vercel**:

### Option 1: Drag & Drop / Git Import on Vercel
1. Unzip `npar-lms-vercel-bundle.zip` (or push the repository to GitHub).
2. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
3. Import this repository / directory.
4. **Framework Preset:** Vite (detected automatically).
5. **Build Command:** `npm run build`
6. **Output Directory:** `dist`
7. Click **Deploy**!
8. Vercel automatically applies `vercel.json` SPA rewrites so direct navigation to any subpath works cleanly.

### Option 2: Local Development
```bash
npm install
npm run dev
# Opens at http://localhost:3000
```

### Option 3: Production Build & Preview
```bash
npm run build
npm run preview
```

---

## 📁 Repository Structure
```text
├── vercel.json                 # Vercel SPA routing configuration
├── package.json                # Project dependencies and Vite build scripts
├── vite.config.ts              # Vite + Tailwind v4 setup
├── index.html                  # HTML5 Entry Point with typography
├── public/                     # Static assets and downloadable bundles
└── src/
    ├── App.tsx                 # Root layout and view switcher
    ├── index.css               # Tailwind v4 institutional light tokens
    ├── types/                  # Strict TypeScript data models
    ├── context/                # NPAContext state management and localStorage sync
    ├── data/                   # 32 Preloaded Fictional NPA accounts & fixtures
    ├── utils/                  # Indian numbering formatters (INR) & calculations
    └── components/
        ├── layout/             # Sidebar, Header with Search & Role Switcher
        ├── pages/              # 13 Dedicated full-feature view modules
        └── modals/             # Action dialogs (New Case, Recovery, Hearing, etc.)
```

---

© 2026 Stressed Assets Management & Legal Recovery Division. All rights reserved.
