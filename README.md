<div align="center">

# 📄 DocuAnalyze
### Document Processing & Analytics Platform

[![Vue 3](https://img.shields.io/badge/Vue-3.x-4FC08D?style=flat-square&logo=vue.js)](https://vuejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-E0234E?style=flat-square&logo=nestjs)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vuetify](https://img.shields.io/badge/Vuetify-3.x-1867C0?style=flat-square&logo=vuetify)](https://vuetifyjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql)](https://www.postgresql.org/)

A modern, full-stack SaaS platform that **extracts, maps, and analyzes data from PDF documents** automatically. Built with premium UI/UX in mind — full dark mode, internationalization (ES/EN), responsive design from mobile to desktop.

[✨ Features](#features) • [🚀 Quick Start](#quick-start) • [🏗 Architecture](#architecture) • [📸 Screenshots](#screenshots) • [⚙️ Configuration](#configuration)

</div>

---

## ✨ Features

### 📊 Analytics Dashboard
- **4 real-time KPIs**: Total records, total monetary amount, active %, and pending count
- **3 interactive charts** powered by Chart.js:
  - 📈 Bar chart — records trend by month (last 12 months)
  - 🍩 Doughnut chart — distribution by status
  - 📊 Horizontal bar — top categories by volume
- Skeleton loading states, error handling with retry, live refresh

### 📁 Records Management
- Full **CRUD** operations with inline editing dialog
- **Sortable columns** (click to sort by date or amount, toggle asc/desc)
- **Smart search** with debounce across all fields
- **Status filters** — Active / Pending / Cancelled with color-coded chips
- **Configurable table** — visible columns, rows per page, default sort, initial filter
- Date formatting (DD/MM/YYYY · MM/DD/YYYY · YYYY-MM-DD) and currency symbols
- Mobile card view auto-switches on small screens

### 📤 PDF Upload & Processing
- Drag-and-drop PDF upload zone
- Real-time processing progress tracking
- ETL pipeline integration with status updates

### ⚙️ Settings
- **Appearance**: Dark/light mode toggle, primary color picker, interface language (ES/EN)
- **Record preferences**: rows per page, visible columns, sort order, date format, currency symbol
- **Account**: profile update, password change
- **Security**: session management

### 🌍 Internationalization
- Full ES/EN support — **200+ translation keys** covering every UI text string
- Language toggle applies instantly across all pages

### 📱 Fully Responsive
- Mobile-first breakpoints across every view
- Sidebar collapses to a temporary drawer with hamburger button on mobile
- Login page stacks vertically on small screens
- Tables gain horizontal scroll, charts resize, forms go single-column

---

## 📸 Screenshots

### Dark Mode — Analytics
![Analytics Dark Mode](docs/screenshots/analytics_dark.png)

> Premium dark KPI cards with gradient backgrounds, colored icon wrappers, and reactive chart axes

### Dark Mode — Records
![Records Dark Mode](docs/screenshots/records_dark.png)

> Color-coded filter chips preserve their identity in dark mode with semi-transparent colored backgrounds

### Dark Mode — Dashboard
![Dashboard Dark Mode](docs/screenshots/dashboard_dark.png)

> Drop zone and processing section fully adapted to dark navy theme

### Light Mode — Login
![Login Page](docs/screenshots/login_light.png)

> Split-panel login with animated brand section and feature highlights

---

## 🏗 Architecture

```
document-processing-platform/
├── frontend/                  # Vue 3 + Vuetify 3 + Pinia
│   └── src/
│       ├── views/             # RecordsView, AnalyticsView, UploadView, SettingsView, LoginView
│       ├── components/        # AppLayout (sidebar + responsive header)
│       ├── stores/            # settings.ts (i18n, theme, prefs), auth.ts
│       └── services/          # api.ts (Axios)
└── backend/                   # NestJS + TypeORM + PostgreSQL
    └── src/
        ├── records/           # CRUD + filtering + pagination
        ├── analytics/         # Aggregation queries (KPIs, trends, categories)
        ├── users/             # Profile management
        └── auth/              # JWT authentication
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 15
- npm ≥ 9

### 1. Clone & install

```bash
git clone https://github.com/your-username/document-processing-platform.git
cd document-processing-platform

# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure environment

```bash
# backend/.env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=your-password
DATABASE_NAME=document_platform
JWT_SECRET=your-jwt-secret
PORT=3000
```

### 3. Run

```bash
# Terminal 1 — Backend
cd backend && npm run start:dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## ⚙️ Configuration

All user preferences are persisted in `localStorage` via Pinia and applied reactively:

| Setting | Options |
|---------|---------|
| **Language** | Español / English |
| **Theme** | Light / Dark |
| **Primary color** | 8 presets (blue, indigo, violet, rose, amber, emerald, teal, slate) |
| **Rows per page** | 10 / 25 / 50 / 100 |
| **Visible columns** | ID, Source ID, Date, Category, Amount, Status, Description (toggle each) |
| **Default sort** | Any column + Asc/Desc direction |
| **Initial filter** | None / Active / Pending / Cancelled |
| **Date format** | DD/MM/YYYY · MM/DD/YYYY · YYYY-MM-DD |
| **Currency symbol** | $ · € · £ · ¥ |

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend framework | Vue 3 (Composition API) |
| UI library | Vuetify 3 |
| State management | Pinia |
| Charts | Chart.js + vue-chartjs |
| Routing | Vue Router 4 |
| HTTP client | Axios |
| Backend framework | NestJS 10 |
| ORM | TypeORM |
| Database | PostgreSQL |
| Auth | JWT (passport-jwt) |
| Language | TypeScript (strict) |

---

## 🛡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/login` | Authenticate and receive JWT |
| `GET` | `/records` | List records with filtering/sorting/pagination |
| `POST` | `/records` | Create record |
| `PATCH` | `/records/:id` | Update record |
| `DELETE` | `/records/:id` | Delete record |
| `GET` | `/analytics/kpis` | KPI summary (totals, counts) |
| `GET` | `/analytics/monthly` | Monthly record trend |
| `GET` | `/analytics/status` | Distribution by status |
| `GET` | `/analytics/categories` | Top categories by amount |
| `GET` | `/users/me` | Current user profile |
| `PATCH` | `/users/me` | Update profile |

---

## 📄 License

MIT © 2026 DocuAnalyze
