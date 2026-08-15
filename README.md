# OmniAcademia — India's Smart Coaching Management Portal

> NCERT Syllabus Tracker · AI Worksheets · Fee Management + UPI · Parent Portal · Offline-First

A production-grade, multi-role educational SaaS platform built for Indian coaching institutes (Classes 1–8 NCERT curriculum). Designed mobile-first for 360px Android screens, works on 2G/3G, and supports offline operation via SQLite sync.

## What's New in This Fork (India Market UI/UX Optimizations)

This repository is a UI/UX-optimized fork of the original OmniAcademia codebase with targeted improvements for the Indian market:

| Change | Rationale |
|---|---|
| Rewritten hero — "Run Your Coaching Class Smarter" | Benefit-led headline vs generic feature list |
| Hindi tagline — आपके कोचिंग सेंटर के लिए स्मार्ट मैनेजमेंट | Tier 2/3 city relatability |
| Amber/saffron CTA gradient | Saffron-adjacent warm palette outperforms cold teal in India market |
| Social proof trust strip (500+ institutes, 10,000+ students) | Herd validation — highest-ROI conversion lever for Indian B2B |
| Feature grid with "UPI fee collection" | Feature visibility reduces sales cycle for institute owners |
| ₹ INR pricing with EMI + UPI logos | No pricing = no conversion; EMI 2x conversion for Indian B2B SaaS |
| Mobile hamburger nav for 360px | 75%+ Indian traffic is mobile; 4-button nav overflowed on 360px |
| Tap targets ≥ 48px (py-3) | Thumb-friendly for budget Android devices |
| Form labels: `text-[11px]` → `text-sm` | Readable on mid-range Redmi/Realme screens |
| "Delete Account" moved to footer only | Primary nav placement was alarming first-time visitors |
| Security badge near register CTA | Reduces form abandonment — India users are data-privacy conscious |
| "Made in India 🇮🇳" footer signal | Increases trust and relatability |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript |
| Build | Vite 6 + Tailwind CSS 4 |
| Backend | Express.js + TypeScript (tsx) |
| Database | Firebase Firestore (cloud) + SQLite (offline) |
| AI | Google Gemini API (worksheet generation) |
| Email | Nodemailer / Gmail SMTP |
| Mobile | Capacitor (iOS/Android wrapper) |
| PWA | manifest.json + offline-first |

## Features

- **NCERT Syllabus Tracker** — Full Classes 1–8 curriculum pre-loaded, topic-level completion tracking
- **AI Worksheet Generator** — Gemini-powered revision sheets in seconds
- **Fee Management** — Track fees, scholarships, outstanding dues; UPI/Razorpay ready
- **Parent Progress Portal** — Children's syllabus completion, attendance, teacher notes
- **Offline-First** — SQLite local cache with automatic Firebase sync when back online
- **Multi-Role Access** — Teacher, Admin, and Parent dashboards with role-based permissions
- **Email OTP Auth** — 6-digit OTP verification, 10-minute expiry
- **Data Privacy** — Self-service account deletion (Google Play Store compliant)

## Setup

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Fill in: GEMINI_API_KEY, SMTP_USER, SMTP_PASS / GMAIL_APP_PASSWORD

# Development (starts both Vite frontend + Express backend)
npm run dev

# Production build
npm run build
npm start
```

## Environment Variables

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=https://your-deployment-url.com
SMTP_USER=your@gmail.com
GMAIL_APP_PASSWORD=your_app_password
```

## Demo Access

The app ships with pre-seeded demo accounts. After starting the dev server, click any demo button on the landing page or use:

| Role | Email | Password |
|---|---|---|
| Teacher | teacher@omni.edu | Pass@123 |
| Parent | parent@omni.edu | Pass@123 |
| Admin | admin@omni.edu | Pass@123 |

## Project Structure

```
src/
├── App.tsx                      # Main orchestrator, Firebase sync, role routing
├── types.ts                     # TypeScript interfaces
├── mockData.ts                  # Pre-seeded demo data
├── components/
│   ├── LandingPage.tsx          # ★ India-optimized landing (this fork's key change)
│   ├── TeacherDashboard.tsx     # Syllabus tracking, attendance, AI worksheets
│   ├── AdminDashboard.tsx       # Financial ledger, student management
│   ├── ParentDashboard.tsx      # Progress tracking, parent-teacher comms
│   ├── AccountSettingsModal.tsx # Data privacy, account deletion
│   ├── Logo.tsx
│   ├── NetworkStatusBanner.tsx
│   └── MPHolidayCalendar.tsx
└── utils/
    ├── firebase.ts              # Firestore CRUD + seeding
    ├── ncertSeeder.ts           # NCERT Classes 1–8 curriculum data
    └── androidDataWrapper.ts   # SQLite offline cache wrapper
```

## Pricing (UI implemented — backend integration required)

| Plan | Price | Notes |
|---|---|---|
| Starter | Free | 1 teacher, 30 students |
| Pro | ₹499/माह | Unlimited, AI worksheets, UPI fees |
| School | ₹1,499/माह | Multi-branch, custom branding |

> Razorpay Subscriptions API integration required for paid plan activation.

## License

Private — SAP internal use. Based on OmniAcademia by shreyax987-glitch.
