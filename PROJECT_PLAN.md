# VotePulse — Secure Event Voting Platform

> **Version:** 1.0 Approved  
> **Last Updated:** 2026-07-23  
> **Status:** ✅ Approved — Development Started

---

## 1. Project Overview

### Problem Statement
ကျောင်း Fresher Welcome ပွဲတွေ၊ Competition တွေ၊ Company Event တွေမှာ **စက္ကူနဲ့ Vote ပေးပြီး လက်နဲ့ ရေတွက်ရတာ** — နှေးကွေးတယ်၊ မှားယွင်းနိုင်တယ်၊ Fraud ဖြစ်နိုင်တယ်။

### Solution
QR Code Scan → Browser ပွင့် → Code ထည့် → Vote ပေး → ပြီး။ **App Download မလို၊ Account ဖွင့်စရာမလို၊ AI က Fraud ကာကွယ်ပေး။**

### Key Decisions

| Decision | Choice | Rationale |
|:---|:---|:---|
| **Result Display** | Vote ပိတ်ပြီးမှ ကြေငြာ (Suspense Mode) | Bandwagon voting ကာကွယ်။ Admin ကတော့ Live ကြည့်နိုင်။ |
| **Mobile App** | Phase 1 = Web PWA, Phase 2 = React Native | Download မလိုတဲ့ Web က Event အတွက် ပိုကောင်း။ |
| **Voting Templates** | Phase 1 = Competition/Contest | Fresher Use Case အရင်ပြီးအောင်လုပ်ပြီး ကျန်တာ Phase 2 မှာ ထပ်ထည့်။ |
| **AI Provider** | Google Gemini API (Free Tier) | 15 RPM, 1M tokens/min — Production-ready quality |
| **Auth Strategy** | Admin = Supabase Auth, Voter = One-time Code | Voter Account ဖွင့်စရာမလိုတာ UX အကောင်းဆုံး |
| **i18n** | Myanmar + English (Bilingual) | Page တိုင်း ၂ ဘာသာ Switch လုပ်နိုင် |

---

## 2. Tech Stack

| Layer | Technology |
|:---|:---|
| **Frontend** | Next.js 15 (App Router, TypeScript) |
| **Styling** | Tailwind CSS v4 + Framer Motion |
| **Backend** | Next.js API Routes |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth |
| **AI** | Vercel AI SDK + Google Gemini API |
| **Storage** | Supabase Storage |
| **Deployment** | Vercel |
| **Real-time** | Supabase Realtime (WebSocket) |
| **i18n** | next-intl (Myanmar + English) |
| **Mobile (Phase 2)** | React Native (Expo) |

---

## 3. Architecture

```
┌──────────────────────────────────────────────────────┐
│                    VERCEL (Cloud)                     │
│  ┌────────────────────────────────────────────────┐   │
│  │            Next.js Application                 │   │
│  │  ┌──────────────┐  ┌───────────────────────┐   │   │
│  │  │  Frontend     │  │  API Routes (/api)    │   │   │
│  │  │  - Voter UI   │  │  - Vote submission    │   │   │
│  │  │  - Admin UI   │  │  - Code validation    │   │   │
│  │  │  - Landing    │  │  - Event CRUD         │   │   │
│  │  │  - Results    │  │  - AI Agent endpoints │   │   │
│  │  └──────────────┘  └───────────────────────┘   │   │
│  └────────────────────────────────────────────────┘   │
└──────────────┬───────────────────┬────────────────────┘
               │                   │
    ┌──────────▼──────────┐  ┌─────▼──────────────┐
    │   Supabase Cloud    │  │  Google Gemini API  │
    │  - PostgreSQL DB    │  │  - AI Chat/Agent    │
    │  - Auth             │  │  - Fraud Detection  │
    │  - Realtime WS      │  │  - Smart Analysis   │
    │  - Storage (Images) │  └────────────────────┘
    │  - Row Level Sec.   │
    └─────────────────────┘
```

---

## 4. User Roles

| Role | Description |
|:---|:---|
| **Super Admin** | Platform-wide management |
| **Event Organizer** | Event CRUD, Candidate management, Code generation, Vote controls, AI chat |
| **Voter** | Code-based voting, No account needed |

---

## 5. Features (Phase 1 — MVP)

### 5.1 Landing Page
- Features showcase, Demo section, Create Event CTA

### 5.2 Auth (Admin Only)
- Email/Password, Google OAuth, Magic Link, Password reset

### 5.3 Event Management
- Event CRUD with banner image
- Customizable categories & titles (King/Queen/Prince/Princess or custom)
- Candidate management (name, photo, number, bio)
- Voting code generation (6-char, single-use, PDF/QR export)

### 5.4 Voting Flow
```
QR Scan / URL → Enter Code → Select Candidates → Confirm → Done (Code expires)
```

### 5.5 Admin Live Dashboard
- Real-time vote tracking (Admin only)
- Vote controls (Start/Stop/Reveal)
- AI fraud alerts

### 5.6 Result Reveal
- Animated reveal (countdown, card flip, confetti)
- Shareable result cards

### 5.7 AI Features
- Event Setup Assistant (chat-based)
- Fraud Detection (real-time alerts)
- Result Analysis
- Voter Help Chatbot

### 5.8 UI/UX
- Dark mode + vibrant gradients (Purple → Blue → Cyan)
- Glassmorphism cards
- Skeleton loading on all data-fetching pages
- Micro-animations (Framer Motion)
- Mobile-first, 30-second voting rule
- Myanmar + English bilingual (every page)
- Inter + Outfit typography (Google Fonts)

---

## 6. Database Schema

```sql
organizations (id, name, slug, logo_url, created_by, created_at)
events (id, org_id, name, slug, description, banner_url, event_date, voting_status, settings, results_public, created_by, created_at)
categories (id, event_id, name, display_order, votes_allowed, titles, created_at)
candidates (id, event_id, category_id, name, candidate_number, photo_url, bio, display_order, created_at)
voting_codes (id, event_id, code, code_hash, status, used_at, voter_fingerprint, ip_address, batch_id, created_at)
votes (id, event_id, category_id, candidate_id, voting_code_id, submitted_at, ip_address, user_agent, integrity_hash)
fraud_alerts (id, event_id, alert_type, severity, description, metadata, is_dismissed, created_at)
ai_conversations (id, event_id, user_id, role, content, metadata, created_at)
event_analytics (id, event_id, total_codes, total_votes, turnout_pct, peak_vote_time, updated_at)
```

---

## 7. Security

- One-time voting codes (bcrypt hashed, 2.18B combinations)
- SHA-256 vote integrity hashes (tamper detection)
- Immutable votes (no UPDATE/DELETE)
- Supabase Row Level Security
- Rate limiting (5 attempts/min)
- AI fraud detection
- HTTPS enforced (Vercel)
- Zod input validation
- CSRF/XSS protection

---

## 8. Page Routes

```
/                                    Landing Page
/login                               Admin Login
/register                            Admin Register
/dashboard                           Dashboard Home
/dashboard/events                    My Events
/dashboard/events/new                Create Event
/dashboard/events/[id]               Manage Event
/dashboard/events/[id]/candidates    Manage Candidates
/dashboard/events/[id]/codes         Voting Codes
/dashboard/events/[id]/live          Live Dashboard
/dashboard/events/[id]/results       Results
/dashboard/events/[id]/ai            AI Assistant
/vote/[eventSlug]                    Vote Entry
/vote/[eventSlug]/ballot             Ballot
/vote/[eventSlug]/thankyou           Thank You
/results/[eventSlug]                 Public Results
```

---

## 9. Deployment

- **Hosting:** Vercel (auto-deploy from GitHub)
- **Database:** Supabase (Singapore region)
- **Domain:** votepulse.vercel.app (custom domain optional)

---

## 10. Development Phases

### Phase 1 — MVP (~4 weeks)
- Week 1: Foundation (Next.js, DB, Auth, Landing, i18n)
- Week 2: Core (Event CRUD, Categories, Candidates, Codes)
- Week 3: Voting (Voter flow, Live dashboard, Results)
- Week 4: AI + Polish + Deploy

### Phase 2 — Enhancement
- Additional voting templates
- React Native mobile app
- Advanced AI analytics
- Multi-language expansion

### Phase 3 — Scale
- Premium features
- Custom branding
- API access
- ML fraud detection
