# Loan Agreement Risk Reader — Frontend (Phase 1)

This folder contains the **Phase 1 frontend UI** built with React, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts, and React Router.

> **Important Note:** All statistics, documents, clauses, and chatbot replies shown in Phase 1 are **clearly labelled UI demonstration data**. Backend API, PDF parsing, and GenAI integration will be added in Phase 2.

## Project Structure

```
frontend/
  index.html
  package.json
  tailwind.config.js
  postcss.config.js
  vite.config.js
  src/
    assets/             # Static assets (images, SVGs)
    components/         # Reusable UI pieces (Logo, StatCard, RiskBadge, Modal, etc.)
    hooks/              # Custom React hooks (sidebar state & demo store context)
    layouts/            # Page shells (PublicLayout for Landing, DashboardLayout with sidebar)
    pages/              # App pages (Landing, Dashboard, Upload, Analysis, Chatbot)
    services/           # Placeholder UI demo data (Phase 1 only)
    App.jsx             # React Router routes and page transitions
    main.jsx            # App entry point
    index.css           # Tailwind directives and reusable style classes
```

## How to Run Locally

```bash
cd frontend
npm install
npm run dev
```

Then open the local URL printed in your terminal (usually `http://localhost:5173`).

## Pages Included

1. **Landing Page** (`/`) — Hero section with animated document illustration, features, how it works, benefits, about section, and footer.
2. **Dashboard** (`/dashboard`) — Summary KPI cards, risk distribution donut chart, agreement comparison bar chart, recent documents table, and a toggle between **Demo Data** and **Empty State**.
3. **Document Upload** (`/upload`) — Drag-and-drop PDF selector, file validation, filename/size preview, remove file button, and simulated UI loading animation.
4. **Risk Analysis** (`/analysis`) — Overall risk score preview, interactive High/Medium/Low filter cards, searchable clause list, page numbers, original vs. simple-English comparison, and detail modal.
5. **AI Chatbot** (`/chatbot`) — "Ask About Your Loan Agreement" chat interface with chat history panel, suggested question pills, message bubbles, typing indicator, and UI-only placeholder replies.
