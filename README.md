# SpendWise 💸

A clean, fast personal expense tracker built with Next.js (App Router) and React.

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **UI**: React 18 (client components)
- **Styling**: Inline styles + Google Fonts (Syne, DM Mono)
- **Storage**: localStorage (browser-side persistence)
- **Deployment**: Vercel (recommended)

---

## Project Structure

```
spendwise/
├── app/
│   ├── globals.css       ← Global reset styles
│   ├── layout.js         ← Root layout (metadata lives here)
│   └── page.js           ← Entry page (renders SpendWise)
├── components/
│   └── SpendWise.js      ← Full app (dashboard, transactions, insights)
├── .gitignore
├── jsconfig.json
├── next.config.js
├── package.json
└── README.md
```

---

## Quick Start

### 1. Prerequisites
Make sure you have installed:
- **Node.js** v18 or higher → https://nodejs.org
- **npm** (comes with Node) or **yarn**

Check your versions:
```bash
node -v   # should be 18+
npm -v    # should be 9+
```

### 2. Clone or create the project
If you copied these files manually, navigate into the folder:
```bash
cd spendwise
```

### 3. Install dependencies
```bash
npm install
```

### 4. Run the development server
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## Build for Production

```bash
npm run build
npm run start
```

---

## Deploy to Vercel (Free)

Vercel is the easiest way to deploy a Next.js app.

### Option A — Vercel CLI
```bash
npm install -g vercel
vercel
```
Follow the prompts. Your app will be live at a `*.vercel.app` URL.

### Option B — GitHub + Vercel Dashboard
1. Push your code to GitHub
2. Go to https://vercel.com and sign in
3. Click "Add New Project" → import your GitHub repo
4. Leave all settings as default → click "Deploy"
5. Done — live URL in ~60 seconds

---

## Features
- ✅ Add / edit / delete income and expense transactions
- ✅ Dashboard with balance, income, expense summary cards
- ✅ Transaction list with search and filter (All / Income / Expense)
- ✅ Insights tab with category spending bars and savings rate
- ✅ Data persists across page refreshes (localStorage)
- ✅ Smooth animations and dark UI

---

## Interview Talking Points
- **State management**: Single `useState` at root, lifted as props — easy to migrate to Context or Zustand
- **Derived values**: `useMemo` for balance/income/expense — no redundant re-computation
- **Persistence**: `localStorage` abstracted in one `useEffect` — swap-out point for a database or API route
- **"use client"**: Correctly isolated at the component boundary so `page.js` stays a Server Component
- **App Router**: Layout → Page → Component hierarchy follows Next.js 14 conventions
