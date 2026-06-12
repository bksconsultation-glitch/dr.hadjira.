# نظام إدارة المرضى — عيادة الدكتورة هني هجرية
## Dr. Hadj Henni — Chirurgie et Proctolaser — CRM

CRM طبي بسيط مصمم خصيصاً لسكرتيرات العيادات في الجزائر. واجهة عربية (RTL) وفرنسية، إدارة المواعيد، لوحة معلومات، مسار المرضى (Kanban)، تقارير، وتصدير جمهور لإعادة التهديف على فيسبوك/إنستغرام.

A simple medical CRM built for Algerian clinic secretaries with no technical background. Bilingual Arabic (RTL) / French — dashboard, appointment calendar, patient pipeline (Kanban), reports, and retargeting audience export for Facebook/Instagram.

This version is built as a **static site** (`next export`) so it can be hosted for free on **GitHub Pages**.

---

## 🚀 Quick Start (local, demo mode)

The app runs out of the box with demo data — no setup required to explore the UI:

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll see a demo banner indicating sample data is being used.

To build the static site locally:

```bash
npm run build
```

The output goes to the `out/` folder — open `out/index.html` or serve that folder with any static file server.

---

## 🌐 Deploy to GitHub Pages

This repo includes a ready-made GitHub Actions workflow (`.github/workflows/deploy.yml`) that builds and publishes the site automatically on every push to `main`.

### Steps

1. **Create a new GitHub repository** and push this project to it:
   ```bash
   git init
   git add .
   git commit -m "Initial commit — Dr. Hadj Henni Clinic CRM"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**:
   - Go to your repo → **Settings → Pages**
   - Under "Build and deployment", set **Source** to **GitHub Actions**

3. **Set the base path** (only if your repo is *not* named `<your-username>.github.io`):
   - Go to **Settings → Secrets and variables → Actions → Variables** tab
   - Add a repository variable:
     - Name: `NEXT_PUBLIC_BASE_PATH`
     - Value: `/<your-repo-name>` (e.g. `/clinic-crm`)
   - If your repo *is* named `<your-username>.github.io`, skip this — leave it empty.

4. Push again (or re-run the workflow from the **Actions** tab). After a minute or two, your site will be live at:
   - `https://<your-username>.github.io/` (if repo is `<username>.github.io`), or
   - `https://<your-username>.github.io/<your-repo-name>/`

That's it — no server, no database setup required to see the working CRM with demo data.

---

## 📱 Features

| Module | Description |
|---|---|
| **Dashboard** | Today's appointments, new patients, confirmed/missed, attendance rate, reminders sent |
| **Patients** | Full CRUD with search, filters by status, WhatsApp/call buttons |
| **Calendar** | Day / Week / Month views of all appointments |
| **Pipeline** | Kanban board: New Lead → Contacted → Booked → Confirmed → Visited |
| **Reports** | Leads, appointments, visits, conversion rate, no-show rate, best source |
| **Audience Export** | Retargeting segments for Facebook/Instagram, CSV/Excel/Meta-ready exports |

---

## 🔌 Connecting Real Data (optional, for production use)

By default the app runs entirely in **demo mode** with sample patients stored in memory (`lib/demo-data.ts`) — perfect for a live preview on GitHub Pages, but data resets on every page reload.

To connect a real database (Supabase), set these as repository variables/secrets and wire them into the build:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Run `supabase/schema.sql` in your Supabase project's SQL editor to create the `patients` table with the correct structure (statuses, sources, retargeting flags, etc.).

**Note:** GitHub Pages only serves static files — it cannot run server-side code (API routes, cron jobs, WhatsApp sending, Google Sheets sync). For those features, the app would need to be deployed on a platform that runs a Node.js server (e.g. Vercel, Render, or a VPS). This static version is intended as a free, shareable preview/demo of the interface and core CRM logic.

---

## 🎨 Branding

Colors are defined in `tailwind.config.js` under `clinic.*`:
- `clinic-blue` (#0B5FA8) — primary medical blue
- `clinic-gray` (#F4F6F8) — background
- White cards throughout

To adjust to match the exact logo, update the hex values in `tailwind.config.js`.

---

## 🌐 Languages

Arabic (RTL, default) and French. Switch via the toggle in the top bar — preference is saved per device. All UI strings live in `lib/i18n.tsx` for easy editing by non-developers (just edit the text between quotes).

---

## 📂 Project Structure

```
app/
  dashboard/      → Dashboard page
  patients/       → Patient management (CRUD)
  calendar/       → Day/Week/Month appointment calendar
  pipeline/       → Kanban pipeline
  reports/        → Conversion & source reports
  audience/       → Retargeting audience export
components/       → Shared UI (forms, badges, contact buttons, shell)
lib/              → Supabase client, i18n, stats, audience export helpers, demo data
types/            → Shared TypeScript types
supabase/schema.sql → Full database schema (for optional real-data setup)
.github/workflows/deploy.yml → GitHub Pages deploy workflow
```
