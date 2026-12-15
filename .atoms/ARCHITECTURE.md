# Architecture Design

## System Overview
A full-stack CRM (Customer Relationship Management) system with React frontend and Atoms Cloud backend. Features include customer management, company tracking, lead pipeline, task management, meeting scheduling, activity logging, reports/analytics, and AI-powered note summarization.

## Tech Stack
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- Backend: Atoms Cloud (PostgreSQL database, Auth, Edge Functions)
- AI: Atoms Cloud AI Hub (text summarization via deepseek-v4-pro)
- State: React Query + local state

## Module Design
| Module | Responsibility | Key Files |
|--------|---------------|-----------|
| Auth | User login/session via Atoms Cloud | contexts/AuthContext.tsx, pages/Login.tsx |
| Layout | App shell with sidebar navigation | components/AppLayout.tsx |
| Dashboard | Overview stats and recent activities | pages/Dashboard.tsx |
| Customers | CRUD, search, pagination, AI notes | pages/Customers.tsx |
| Companies | CRUD for company records | pages/Companies.tsx |
| Leads | Lead pipeline with status/priority | pages/Leads.tsx |
| Tasks | Todo/completed task management | pages/Tasks.tsx |
| Meetings | Schedule and manage meetings | pages/Meetings.tsx |
| Reports | Analytics charts and metrics | pages/Reports.tsx |
| AI Summary | Backend endpoint for note summarization | backend/routers/ai_summary.py |

## Tech Decisions
| Decision | Choice | Rationale |
|----------|--------|-----------|
| UI Framework | shadcn/ui + Tailwind | Consistent, accessible components with full customization |
| Backend | Atoms Cloud | Integrated auth, database, and AI capabilities |
| AI Model | deepseek-v4-pro | Cost-effective text summarization |
| Routing | React Router v6 | Standard SPA routing |

## File Tree Plan
```
app/frontend/src/
├── App.tsx
├── index.css
├── components/
│   └── AppLayout.tsx
├── contexts/
│   └── AuthContext.tsx
├── lib/
│   └── api.ts
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Customers.tsx
│   ├── Companies.tsx
│   ├── Leads.tsx
│   ├── Tasks.tsx
│   ├── Meetings.tsx
│   ├── Reports.tsx
│   ├── AuthCallback.tsx
│   └── AuthError.tsx
app/backend/
├── routers/
│   └── ai_summary.py
```

## Implementation Guide
1. Backend tables created via BackendManager for all 6 entities
2. AI summarization endpoint at /api/v1/ai/summarize-notes
3. Frontend uses client.entities.* for CRUD operations
4. Auth handled by Atoms Cloud built-in auth system
5. All pages are protected routes requiring authentication