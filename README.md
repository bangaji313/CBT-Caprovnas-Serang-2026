<div align="center">

# CBT Caprovnas Serang 2026

### Computer-Based Test Platform for Paskibraka 2026 Candidate Selection  
**Kota Serang, Banten — Indonesia**

[![Firebase](https://img.shields.io/badge/Firebase-v10.12.2-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vanilla JS](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
[![Firestore](https://img.shields.io/badge/Firestore-NoSQL_Realtime-FF6F00?style=for-the-badge&logo=firebase&logoColor=white)](https://firebase.google.com/products/firestore)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-All_Rights_Reserved-red?style=for-the-badge)](./LICENSE)
[![Status](https://img.shields.io/badge/Status-Production_Ready-28a745?style=for-the-badge)]()

</div>

---

## Table of Contents

1. [Overview](#overview)
2. [Non-Technical Summary](#non-technical-summary)
3. [Key Features](#key-features)
4. [System Architecture](#system-architecture)
5. [Architecture Explained](#architecture-explained)
6. [Technical Stack](#technical-stack)
7. [Design Decisions](#design-decisions)
8. [Scoring System](#scoring-system)
9. [Project Structure](#project-structure)
10. [Getting Started](#getting-started)
11. [Security Considerations](#security-considerations)
12. [License](#license)

---

## Overview

**CBT Caprovnas Serang 2026** is a fully serverless, real-time Computer-Based Test (CBT) platform purpose-built for the **Caprovnas (Calon Paskibraka Nasional)** candidate selection process held by the Committee of Paskibraka Kota Serang in 2026.

The platform digitizes the entire examination workflow — from secure candidate authentication and timed multi-subject testing, to automated scoring, real-time leaderboard monitoring, and one-click PDF report generation — all without requiring any backend infrastructure or server-side code.

---

## Non-Technical Summary

> For committee members, supervisors, and training coordinators.

Traditionally, the Paskibraka candidate selection process has relied on printed question sheets, manual answer sheets, and hours of manual score tabulation — a process prone to human error, transcription mistakes, and delays.

This platform replaces that process entirely with a **digital-first examination experience**:

- **For candidates:** A clean, timed, mobile-friendly interface that presents 40 multiple-choice questions across two subject areas. Questions are navigable in any order, can be flagged for review, and are submitted with a single confirmation. Results are shown immediately after submission — no waiting required.

- **For trainers and coordinators:** A PIN-protected leaderboard that updates in real-time as candidates submit their exams. The full ranking table, including scores per subject and time taken, can be downloaded as a formatted A4 PDF report in one click — ready for official documentation.

- **For the institution:** All data is stored securely in Google's Cloud Firestore, accessible at any time, with no physical storage or manual transcription involved. The platform runs entirely on free-tier cloud infrastructure, with zero ongoing operational cost.

This platform represents a commitment to a **fair, transparent, and modern selection process** — one that reflects the standards expected of the future Paskibraka generation of Kota Serang.

---

## Key Features

| Feature | Description |
|---|---|
| 📱 **Mobile-First Design** | Fully responsive across phones, tablets, and desktops. The exam navigation panel collapses gracefully on small screens. |
| 🔐 **Firebase Authentication** | Secure email/password login with session persistence. All pages enforce an authentication guard via `onAuthStateChanged`. |
| ⏱️ **Timed Examination** | A 60-minute countdown timer with visual warnings. Exam auto-submits on timeout to prevent over-time submissions. |
| 🚩 **Question Flagging** | Candidates can flag uncertain questions for later review before final submission. |
| ⚡ **Real-Time Leaderboard** | Trainer dashboard receives live score updates via Firestore `onSnapshot` — no page reload required. |
| 🔑 **PIN-Gated Trainer Access** | The leaderboard is protected by a 6-digit PIN with `sessionStorage` persistence, preventing repetitive re-entry. |
| 📄 **One-Click PDF Export** | Trainers can export the full leaderboard as a landscape A4 PDF via `html2pdf.js`, entirely client-side. |
| 🌙 **Dark / Light Theme** | Persisted in `localStorage` and applied before first paint, eliminating flash-of-wrong-theme on every page. |
| ✅ **Automated Pass/Fail** | Instant pass/fail determination based on a configurable passing grade threshold (currently **185 / 200**). |
| 🔁 **Answer Review** | After submission, candidates can review all 40 questions with color-coded correct/incorrect answer highlights. |
| 🖼️ **SVG-Compatible Rendering** | Questions and answer options support inline SVG content, rendered sharply at any resolution with automatic theme-aware inversion. |

---

## System Architecture

```mermaid
flowchart TD
    subgraph CLIENT ["🌐 Client Browser (Static SPA)"]
        direction TB
        A1[index.html\nLogin Page]
        A2[instruksi.html\nPre-Exam Instructions]
        A3[dashboard.html\n60-Minute CBT Exam]
        A4[hasil.html\nResults & Score Page]
        A5[review.html\nAnswer Review]
        A6[rekap-nilai.html\nTrainer Leaderboard]
    end

    subgraph STORAGE ["💾 Client-Side Storage"]
        direction TB
        LS[(localStorage\nAnswers · Results · Theme)]
        SS[(sessionStorage\nTrainer Auth State)]
    end

    subgraph FIREBASE ["☁️ Firebase Platform (Google Cloud)"]
        direction TB
        AUTH[Firebase Authentication\nEmail / Password]
        FS[(Cloud Firestore\nhasilUjian Collection)]
    end

    subgraph OUTPUT ["📤 Output Layer"]
        PDF[📄 PDF Report\nLandscape A4]
    end

    U([👤 User]) --> A1
    A1 -->|signInWithEmailAndPassword| AUTH
    AUTH -->|onAuthStateChanged callback| A2
    A2 --> A3
    A3 -->|Persists answers on selection| LS
    A3 -->|On submit: scores written| LS
    LS -->|Reads result data| A4
    A4 -->|addDoc: score record| FS
    A4 --> A5
    A5 -->|Reads answers from| LS

    T([🎓 Trainer]) -->|6-digit PIN| A6
    A6 -->|onSnapshot listener| FS
    A6 -->|Session persisted in| SS
    A6 -->|html2pdf.js| PDF

    style A3 fill:#E3000F,color:#fff,stroke:#c00
    style A6 fill:#1a7a4a,color:#fff,stroke:#145e38
    style FS fill:#f4b400,color:#000,stroke:#c89300
    style AUTH fill:#4285F4,color:#fff,stroke:#2d6fd9
    style PDF fill:#6c757d,color:#fff,stroke:#5a6268
```

---

## Architecture Explained

The architecture follows a **static serverless SPA (Single-Page Application)** pattern, where all application logic runs entirely in the client browser. There is no dedicated backend server, API layer, or server-rendered HTML. The system is composed of four logical layers:

### 1. Client Browser — Static SPA

The entire frontend is a collection of six standalone HTML pages, each responsible for a distinct step in the examination flow:

| Page | Role |
|---|---|
| `index.html` | Entry point. Handles Firebase Authentication login. |
| `instruksi.html` | Authentication-gated landing page displaying exam rules before the candidate begins. |
| `dashboard.html` | Core examination interface. 60-minute countdown, 40-question navigation, flagging, progress bar, and submission confirmation. |
| `hasil.html` | Reads results from `localStorage`, renders the score breakdown by subject, determines pass/fail, and writes the final record to Firestore. |
| `review.html` | Post-submission answer review with correct/incorrect visual highlights across all 40 questions. |
| `rekap-nilai.html` | PIN-gated trainer leaderboard. Subscribes to Firestore in real-time and supports PDF export. |

Each page imports only the JavaScript module it requires, keeping the initial load minimal. There is no bundler — the native ES Module system (`type="module"`) handles dependency resolution.

### 2. Client-Side Storage

Two browser storage mechanisms serve distinct roles:

- **`localStorage`** acts as the exam session cache. Candidate answers are written on every option selection, ensuring resilience against accidental page refreshes. On exam submission, the computed scores (TIU, TWK, total, time elapsed) are stored here and read by `hasil.html`. The active UI theme (`light`/`dark`) is also persisted here across all sessions.

- **`sessionStorage`** manages the trainer authentication state on the leaderboard. Once the correct PIN is entered, a flag is written to `sessionStorage`, allowing the trainer to refresh the page without re-entering the PIN — but automatically requiring re-authentication on browser close.

### 3. Firebase Platform

Two Firebase services power the backend:

- **Firebase Authentication** provides email/password login with a full session lifecycle. The `onAuthStateChanged` listener is used as an authentication guard on every page — any unauthenticated request is immediately redirected to `index.html`, preventing unauthorized access to the exam or results.

- **Cloud Firestore** is the persistent data store. When a candidate submits their exam, `hasil.js` writes a document to the `hasilUjian` collection containing the candidate's name, school, subject scores, total score, and time elapsed. The trainer leaderboard subscribes to this collection using `onSnapshot`, which maintains a persistent WebSocket connection and pushes incremental updates to the UI the moment any new document is written — with zero polling overhead.

### 4. Output Layer

The PDF export is handled entirely on the client side by `html2pdf.js`. When the trainer clicks the export button, the library captures the rendered leaderboard DOM, processes it through `html2canvas` for rasterization, and encodes the result as a JPEG-compressed PDF via `jsPDF`. The output is a landscape A4 document delivered as a direct browser download — no server round-trip, no upload, no storage cost.

---

## Technical Stack

| Layer | Technology | Version | Rationale |
|---|---|---|---|
| Frontend | Vanilla JavaScript (ES Modules) + HTML5 | Native | Zero build-tool complexity, instant browser execution, no framework overhead |
| Styling | Pure CSS3 with Custom Properties | Native | Single stylesheet for both themes; CSS variables enable instant theme switching |
| Typography | Google Fonts — Montserrat + Inter | CDN | Montserrat for headings (authoritative), Inter for body (readable at small sizes) |
| Authentication | Firebase Authentication | v10.12.2 | Managed auth lifecycle, secure token handling, built-in session persistence |
| Database | Cloud Firestore | v10.12.2 | Real-time listeners, scalable NoSQL, serverless, generous free tier |
| Hosting | Vercel | — | Global CDN edge network, zero-config static deploy, automatic HTTPS |
| PDF Export | html2pdf.js | v0.10.1 | Client-side DOM-to-PDF conversion with `html2canvas` + `jsPDF` under the hood |
| UI Dialogs | SweetAlert2 | v11 | Accessible, themeable modals — replaces native `alert()`/`confirm()` uniformly |

---

## Design Decisions

### Why Vanilla JS instead of a framework?

The application serves a finite, well-defined set of pages with no shared component state across routes. Introducing React, Vue, or any SPA framework would add bundle complexity, a build pipeline, and hydration overhead — none of which provide tangible benefit here. Native ES Modules offer clean module boundaries without any tooling.

### Why Cloud Firestore instead of Realtime Database?

Firestore's `onSnapshot` with structured collection queries gives the leaderboard precisely what it needs: an ordered, filtered, live-updating result set. The document model also maps naturally to the per-candidate score record. Realtime Database would require manual ordering logic client-side.

### Why localStorage for exam answers instead of Firestore?

Writing to Firestore on every option selection would generate hundreds of write operations per candidate — unnecessary cost and latency. `localStorage` is synchronous, instantaneous, and sufficient for the single-device use case of a supervised examination. Only the final computed score record is written to Firestore.

### Why no build tool?

This project is intentionally deployment-simple. Any static file host — Vercel, Netlify, GitHub Pages, or a bare nginx server — can serve it without a CI/CD pipeline. The absence of a build step means the source files are exactly what the browser executes, which simplifies debugging and auditing.

---

## Scoring System

The examination is divided into two subject categories:

| Category | Questions | Correct Answer Points | Maximum Score |
|---|---|---|---|
| **TIU** — Tes Intelegensi Umum | 20 (index 0–19) | +5 pts | 100 pts |
| **TWK** — Tes Wawasan Kebangsaan | 20 (index 20–39) | +5 pts | 100 pts |
| **Total** | 40 | — | **200 pts** |

**Passing Grade: 185 / 200**

Wrong answers carry no penalty (no negative marking). Unanswered questions score 0. The pass/fail status is determined and displayed immediately on the results page upon submission.

---

## Project Structure

```
CBT-Caprovnas-Serang-2026/
│
├── index.html              # Login — Firebase Auth entry point
├── instruksi.html          # Pre-exam instructions (auth-gated)
├── dashboard.html          # 60-minute CBT exam interface
├── hasil.html              # Score results + Firestore write
├── review.html             # Post-submission answer review
├── rekap-nilai.html        # Trainer leaderboard (PIN-gated, real-time)
│
├── src/
│   ├── css/
│   │   └── style.css       # Global stylesheet: Light/Dark themes, animations, components
│   ├── js/
│   │   ├── firebase-config.js  # Firebase app initialization & exports
│   │   ├── auth.js             # Login logic, display name prompt, auth redirect
│   │   ├── instruksi.js        # Auth guard + pre-exam page logic
│   │   ├── exam.js             # Full exam engine: timer, navigation, submit, scoring
│   │   ├── hasil.js            # Score rendering, pass/fail, Firestore write
│   │   ├── review.js           # Answer review renderer
│   │   └── rekap.js            # Leaderboard: PIN gate, onSnapshot, PDF export
│   └── data/
│       └── soal.js             # 40-question bank (TIU × 20 + TWK × 20)
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- A Firebase project with **Authentication** (Email/Password) and **Firestore** enabled.
- A static hosting platform (Vercel recommended).

### Local Development

No installation or build step is required. Simply open the project root in a local static file server:

```bash
# Using the VS Code Live Server extension, or:
npx serve .
```

> Direct `file://` protocol will not work due to ES Module CORS restrictions. A local HTTP server is required.

### Deployment to Vercel

```bash
# Install Vercel CLI (optional, can also use Vercel dashboard)
npm i -g vercel

# Deploy from project root
vercel --prod
```

### Firebase Configuration

Update `src/js/firebase-config.js` with your own Firebase project credentials before deployment:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

---

## Security Considerations

- **Authentication Guard** — Every page other than `index.html` uses `onAuthStateChanged` to enforce login. Unauthenticated users are immediately redirected.
- **Trainer PIN** — The leaderboard PIN (`rekap.js`) provides a lightweight second layer of access control for trainer-only functionality. For production deployments, consider using a Firebase custom claim or a separate admin auth flow for stronger enforcement.
- **XSS Mitigation** — The leaderboard renders candidate-submitted data (names, school) via a dedicated `escHtml()` sanitizer function in `rekap.js`, preventing script injection through Firestore documents.
- **Firebase API Key** — The Firebase client-side API key is intentionally public (it is a project identifier, not a secret). Access control is enforced through Firebase Security Rules on the Firestore collection and Authentication configuration.
- **No Sensitive Data in localStorage** — Only scores, answers, and UI preferences are stored client-side. No authentication tokens or credentials are ever written to `localStorage`.

---

## License

&copy; 2026 Pelatih Paskibraka Kota Serang. All rights reserved.

This repository and its contents are developed exclusively for the official Paskibraka 2026 candidate selection process in Kota Serang, Banten, Indonesia. Unauthorized reproduction, distribution, or use of this codebase outside of its intended institutional context is prohibited without express written permission.
