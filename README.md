<div align="center">
  <br />
  <h1>✨ EduShare Pro</h1>
  <p>
    <strong>Enterprise-Grade Study Material Management & Distribution Platform</strong>
  </p>
  <p>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" /></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" /></a>
  </p>
  <p><i>Frictionless delivery of past papers, e-books, and lectures with a highly polished, metallic dark-mode UI.</i></p>
</div>

---

## 📖 Table of Contents
- [Executive Summary](#-executive-summary)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Local Development](#-local-development)
- [Engineering Decisions](#-engineering-decisions)
- [Deployment](#-deployment)

---

## 🎯 Executive Summary
**EduShare Pro** was built to solve the fragmentation of university and college resources. Designed with a **"Mobile-First, SaaS-Grade"** philosophy, it acts as a centralized repository where administrators can effortlessly upload academic documents, and students can discover, preview, and download them instantly.

By leveraging **Next.js App Router** for lightning-fast frontend delivery and **FastAPI** for asynchronous, heavily-typed backend operations, EduShare Pro achieves maximum performance while remaining **100% Free-Tier Deployable** via Supabase.

---

## 🚀 Key Features

### 💻 Client-Facing Hub
*   **WhatsApp-Style PDF Previews:** Native integration of `react-pdf` with disabled SSR generates immediate, high-fidelity first-page thumbnails of documents.
*   **Elite UI/UX:** A bespoke "Silver & Metallic" design system using `glassmorphism`, dynamic mesh gradients, and Shadcn UI components.
*   **Instant Discovery:** Real-time debounced searching (350ms) coupled with dynamic Subject/Category filters.
*   **Optimistic UI:** Download counters increment instantly on the client while silently reconciling with the server to ensure zero latency perception.

### 🛡️ Admin Workspace
*   **Stateless Authentication:** Iron-clad JWT-based route protection implemented via `python-jose` and `passlib`.
*   **Unified Blob Storage:** Direct `supabase-py` storage streaming ensures documents are correctly MIME-typed (`application/pdf`) and instantly accessible via Supabase CDN.
*   **Cascade Deletions:** Deleting a record scrubs the database row AND forcefully purges the associated Blob from the storage bucket to prevent memory leaks.

---

## 🏗 Architecture

```mermaid
graph LR
    Client([Client Browser]) -->|HTTPS / REST| NextJS[Next.js 16 Frontend]
    NextJS -->|Fetch API| FastAPI[FastAPI Backend]
    FastAPI -->|PostgreSQL DB| SupabaseDB[(Supabase DB)]
    FastAPI -->|Blob Uploads| SupabaseStorage[Supabase Storage]
    
    classDef client fill:#f9f9f9,stroke:#333,stroke-width:2px;
    classDef frontend fill:#000000,stroke:#fff,stroke-width:2px,color:#fff;
    classDef backend fill:#009688,stroke:#fff,stroke-width:2px,color:#fff;
    classDef db fill:#3ECF8E,stroke:#fff,stroke-width:2px,color:#111;
    
    class Client client;
    class NextJS frontend;
    class FastAPI backend;
    class SupabaseDB,SupabaseStorage db;
```

---

## 🧩 Tech Stack

| Domain | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | `Next.js 16` (Turbopack) | Core framework, routing, and SSR handling. |
| **Styling** | `Tailwind CSS` & `Shadcn` | Atomic CSS utility classes and unstyled accessible components. |
| **PDF Engine** | `react-pdf` | Extracting raw PDF streams and converting them to HTML5 Canvas thumbnails. |
| **Backend** | `FastAPI` (Python) | High-performance API routing and data validation via Pydantic. |
| **Database** | `Supabase` (Postgres) | Relational mapping of materials, categories, and download statistics. |
| **Auth** | `bcrypt` & `JWT` | One-way hashing of admin credentials and stateless session management. |

---

## 💻 Local Development

### 1. Backend Setup
The backend utilizes Python 3.10+ and standard `venv` isolation.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```
*Note: Run `python setup_storage.py` once to automatically configure the Supabase Public Storage Bucket.*

Create a `.env` file:
```env
SUPABASE_URL=your_project_url
SUPABASE_KEY=your_service_role_key
SECRET_KEY=generate_a_secure_random_string
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_password
```
Start the server: `uvicorn main:app --reload` (Runs on Port 8000).

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `localhost:3000` with Turbopack enabled.*

---

## 🧠 Engineering Decisions & Known Fixes

*   **Browser Extension Hydration Fix:** Browser extensions (like IDM or Grammarly) injecting DOM nodes caused Next.js Hydration Mismatches. Fixed by implementing `suppressHydrationWarning` at the `<html>` and `<body>` root level.
*   **DOMMatrix / SSR PDF Crash:** `react-pdf` utilizes browser-only APIs which fatally crash Node.js during Server-Side Rendering. Solved by decoupling the PDF renderer into a standalone component (`pdf-preview.tsx`) and invoking it via Next.js `dynamic` imports with `ssr: false`.
*   **Bcrypt Compatibility:** Locked `bcrypt==3.2.2` in `requirements.txt` to prevent runtime crashes caused by newer bcrypt versions dropping legacy functions required by `passlib`.

---

<div align="center">
  <sub>Built with precision. Engineered for scale.</sub>
</div>
