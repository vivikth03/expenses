# FinFlow — Personal Finance OS

A full-stack personal finance app with dark glassmorphism UI. Track income, expenses, savings, investments, set budgets, manage recurring bills, and split costs with groups.

**Stack:** React 18 · Vite · MUI v5 · Framer Motion · Recharts · Supabase · Zustand · jsPDF · xlsx

---

## Quick Start

### 1. Clone and install
```bash
git clone https://github.com/your-username/finflow.git
cd finflow
npm install
```

### 2. Set up Supabase
1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration:
   - Copy the contents of `supabase/migrations/001_initial.sql`
   - Paste and click **Run**
3. Go to **Settings → API** and copy:
   - `Project URL`
   - `anon public` key

### 3. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_URL=http://localhost:5173
```

### 4. (Optional) Enable Google OAuth
In your Supabase dashboard:
- Go to **Authentication → Providers → Google**
- Enable it and add your Google OAuth credentials
- Add `http://localhost:5173/auth/callback` to allowed redirect URLs

### 5. Run
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

---

## Deploy to Vercel

```bash
npm run build          # verify build works locally
vercel                 # deploy
```

In Vercel dashboard, add the same environment variables from `.env`.

---

## Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | KPI cards, 6-month bar chart, spending pie, net worth trend, recent transactions |
| **Income** | Add/edit/delete income, source breakdown, CSV/Excel/PDF export |
| **Expenses** | Full CRUD with category filter and monthly trend |
| **Savings** | Goal tracking, savings rate gauge, breakdown by goal |
| **Investments** | Portfolio allocation, investment log |
| **Budget** | Set per-category budgets, track spend vs budget |
| **Reports** | Month/year selector, 12-month trend, full export |
| **Recurring Bills** | Auto-post due bills, toggle active/inactive, upcoming calendar |
| **Groups** | Family / Friends / Trip / Office / Housemates |
| **Group Expenses** | Add expenses with equal split, who-owes-whom settlement |
| **Earnings Stats** | Housemates equal-split leaderboard, contribution %, net position |

---

## Project Structure

```
src/
├── components/
│   ├── common/       # GlassCard, StatCard, ExportMenu, TransactionDialog
│   ├── charts/       # SpendingPieChart, MonthlyBarChart, NetWorthLineChart
│   └── layout/       # Sidebar, TopBar, Layout
├── lib/
│   ├── supabase.js   # Supabase client
│   ├── utils.js      # Formatting, categories, settlement algorithm
│   └── exportUtils.js # CSV / Excel / PDF export
├── pages/
│   ├── auth/         # Login, AuthCallback
│   ├── groups/       # Groups, GroupDetail, EarningsStats
│   └── ...           # Dashboard, Income, Expenses, Savings, Investments, Budget, Reports, RecurringBills
├── store/
│   ├── authStore.js    # Auth (Zustand)
│   ├── financeStore.js # Transactions, budgets, recurring (Zustand)
│   └── groupStore.js   # Groups, members, expenses, earnings (Zustand)
└── theme/
    └── theme.js        # MUI dark theme + design tokens
```

---

## Design System

| Token | Value | Use |
|-------|-------|-----|
| `bg` | `#080810` | Page background |
| `surface` | `#10101e` | Card/drawer surfaces |
| `primary` | `#7C6DFF` | Accent, buttons |
| `secondary` | `#00D4AA` | Income, positive |
| `expense` | `#FF4D6D` | Expenses, negative |
| `savings` | `#60EFFF` | Savings goals |
| `invest` | `#FFB340` | Investments |

Typography: Plus Jakarta Sans (display) · Inter (body) · JetBrains Mono (numbers)

---

## License

MIT
