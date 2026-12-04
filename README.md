# FitCoach AI — Personalized Fitness & Multimodal Nutrition PWA

A mobile-first Progressive Web App (PWA) built with **Vue 3**, **TypeScript**, **TanStack Query**, **Supabase**, and **Google Gemini AI** to deliver adaptive workout programming, progressive overload tracking, and resilient multimodal meal calorie estimation.

🔗 **Live Demo:** [https://fit-tracker-pwa.vercel.app](https://fit-tracker-pwa.vercel.app)

---

## ✨ Key Engineering & Product Highlights

- **Multi-User Cloud Sync with Row Level Security (RLS):** Powered by Supabase Auth & PostgreSQL, isolating user profiles, daily workout checklists, body weight logs, and meal records per authenticated account.
- **Dynamic TDEE & Macro Calculation:** Automatically computes Basal Metabolic Rate (Mifflin-St Jeor), Total Daily Energy Expenditure, and goal-specific calorie/protein targets (`muscle_sixpack`, `fat_loss`, `toning`).
- **Resilient Multimodal Meal Analyzer (3-Layer Fallback):**
  1. **Client-Side Canvas Compression:** Resizes and compresses mobile camera uploads prior to base64 encoding for fast mobile payload delivery.
  2. **Multi-Model Auto-Fallback:** Automatically cascades across `gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-2.0-flash` when encountering HTTP `429` or `503` high-demand spikes.
  3. **Offline Indonesian Food Dictionary & Manual Entry:** Ensures zero downtime logging even without network or API availability.
- **Interactive Workout Guidance & Weekly Programming:** Dynamic 7-day schedules (`Monday–Sunday`) with phase switching (Phase 1 vs. Phase 2 progressive overload), custom SVG exercise demonstrations, step-by-step form cues, and built-in rest timers.
- **Feature-Sliced Modular Architecture:** Clean separation of concerns across `app`, `features`, `services`, and `shared` layers with TanStack Vue Query cache invalidation.

---

## 🛠️ Tech Stack

- **Frontend:** Vue 3 (`<script setup>`), TypeScript, Vue Router 4, Tailwind CSS v4
- **Server State & Caching:** TanStack Vue Query v5
- **Backend & Database:** Supabase (PostgreSQL, Auth, Row Level Security)
- **AI Integration:** Google Gemini Generative Language API (Multimodal Vision & Structured JSON Output)
- **Deployment:** Vercel + PWA Web App Manifest

---

## 📂 Project Architecture

```text
src/
├── app/            # App shell, Vue Router configuration, and plugin bootstrap
├── features/       # Domain-driven feature modules (auth, workout, nutrition, progress, profile)
├── services/       # Supabase client & TanStack Query hooks/mutations
└── shared/         # Reusable UI primitives, composables, and TypeScript interfaces
supabase/
└── schema.sql      # PostgreSQL table definitions, RLS policies, and workout template seeds