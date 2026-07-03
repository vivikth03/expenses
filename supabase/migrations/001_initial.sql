-- ============================================================
-- FinFlow — Initial Schema
-- Run this in Supabase SQL Editor → Run
-- ============================================================

create extension if not exists "uuid-ossp";

-- ── Profiles ────────────────────────────────────────────────
create table public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  email         text unique not null,
  full_name     text,
  avatar_url    text,
  currency      text default 'INR',
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ── Transactions ─────────────────────────────────────────────
create table public.transactions (
  id            uuid default uuid_generate_v4() primary key,
  user_id       uuid references public.profiles(id) on delete cascade not null,
  type          text check (type in ('income','expense','savings','investment')) not null,
  amount        numeric(14,2) not null,
  category      text not null,
  description   text,
  date          date not null default current_date,
  tags          text[],
  is_recurring  boolean default false,
  recurring_id  uuid,
  created_at    timestamptz default now()
);

-- ── Budgets ──────────────────────────────────────────────────
create table public.budgets (
  id            uuid default uuid_generate_v4() primary key,
  user_id       uuid references public.profiles(id) on delete cascade not null,
  category      text not null,
  amount        numeric(14,2) not null,
  month         int check (month between 1 and 12) not null,
  year          int not null,
  created_at    timestamptz default now(),
  unique (user_id, category, month, year)
);

-- ── Recurring Bills ──────────────────────────────────────────
create table public.recurring_bills (
  id            uuid default uuid_generate_v4() primary key,
  user_id       uuid references public.profiles(id) on delete cascade not null,
  name          text not null,
  amount        numeric(14,2) not null,
  category      text not null,
  bill_type     text check (bill_type in ('expense','income')) default 'expense',
  due_day       int check (due_day between 1 and 31) not null,
  interval      text check (interval in ('monthly','weekly','yearly')) default 'monthly',
  last_processed date,
  next_due      date,
  is_active     boolean default true,
  notes         text,
  created_at    timestamptz default now()
);

-- ── Groups ───────────────────────────────────────────────────
create table public.groups (
  id            uuid default uuid_generate_v4() primary key,
  name          text not null,
  type          text check (type in ('family','friends','trip','office','housemates')) not null,
  description   text,
  created_by    uuid references public.profiles(id) on delete cascade not null,
  currency      text default 'INR',
  created_at    timestamptz default now()
);

-- ── Group Members ────────────────────────────────────────────
create table public.group_members (
  id            uuid default uuid_generate_v4() primary key,
  group_id      uuid references public.groups(id) on delete cascade not null,
  user_id       uuid references public.profiles(id) on delete set null,
  name          text not null,
  email         text,
  is_external   boolean default false,
  joined_at     timestamptz default now(),
  unique (group_id, email)
);

-- ── Group Expenses ───────────────────────────────────────────
create table public.group_expenses (
  id            uuid default uuid_generate_v4() primary key,
  group_id      uuid references public.groups(id) on delete cascade not null,
  paid_by       uuid references public.group_members(id) not null,
  amount        numeric(14,2) not null,
  description   text not null,
  category      text not null,
  date          date not null default current_date,
  split_type    text check (split_type in ('equal','custom')) default 'equal',
  notes         text,
  created_at    timestamptz default now()
);

-- ── Group Expense Splits ─────────────────────────────────────
create table public.group_expense_splits (
  id            uuid default uuid_generate_v4() primary key,
  expense_id    uuid references public.group_expenses(id) on delete cascade not null,
  member_id     uuid references public.group_members(id) on delete cascade not null,
  amount        numeric(14,2) not null,
  is_settled    boolean default false,
  settled_at    timestamptz,
  unique (expense_id, member_id)
);

-- ── Group Earnings (for housemates equal-split) ───────────────
create table public.group_earnings (
  id            uuid default uuid_generate_v4() primary key,
  group_id      uuid references public.groups(id) on delete cascade not null,
  member_id     uuid references public.group_members(id) on delete cascade not null,
  amount        numeric(14,2) not null,
  description   text not null,
  date          date not null default current_date,
  created_at    timestamptz default now()
);

-- ════════════════════════════════════════════════════════════
-- Row Level Security
-- ════════════════════════════════════════════════════════════

alter table public.profiles           enable row level security;
alter table public.transactions       enable row level security;
alter table public.budgets            enable row level security;
alter table public.recurring_bills    enable row level security;
alter table public.groups             enable row level security;
alter table public.group_members      enable row level security;
alter table public.group_expenses     enable row level security;
alter table public.group_expense_splits enable row level security;
alter table public.group_earnings     enable row level security;

-- Profiles
create policy "own profile" on public.profiles for all using (auth.uid() = id);

-- Transactions
create policy "own transactions" on public.transactions for all using (auth.uid() = user_id);

-- Budgets
create policy "own budgets" on public.budgets for all using (auth.uid() = user_id);

-- Recurring bills
create policy "own recurring" on public.recurring_bills for all using (auth.uid() = user_id);

-- Groups — visible to members or creator
create policy "group select" on public.groups for select using (
  created_by = auth.uid() or
  exists (select 1 from public.group_members gm where gm.group_id = id and gm.user_id = auth.uid())
);
create policy "group insert" on public.groups for insert with check (auth.uid() = created_by);
create policy "group update" on public.groups for update using (auth.uid() = created_by);
create policy "group delete" on public.groups for delete using (auth.uid() = created_by);

-- Group members
create policy "gm select" on public.group_members for select using (
  exists (select 1 from public.group_members gm2 where gm2.group_id = group_id and gm2.user_id = auth.uid())
  or exists (select 1 from public.groups g where g.id = group_id and g.created_by = auth.uid())
);
create policy "gm insert" on public.group_members for insert with check (
  exists (select 1 from public.groups g where g.id = group_id and g.created_by = auth.uid())
);
create policy "gm delete" on public.group_members for delete using (
  exists (select 1 from public.groups g where g.id = group_id and g.created_by = auth.uid())
);

-- Group expenses
create policy "ge select" on public.group_expenses for select using (
  exists (select 1 from public.group_members gm where gm.group_id = group_id and gm.user_id = auth.uid())
);
create policy "ge insert" on public.group_expenses for insert with check (
  exists (select 1 from public.group_members gm where gm.group_id = group_id and gm.user_id = auth.uid())
);
create policy "ge update" on public.group_expenses for update using (
  exists (select 1 from public.group_members gm where gm.id = paid_by and gm.user_id = auth.uid())
);
create policy "ge delete" on public.group_expenses for delete using (
  exists (select 1 from public.group_members gm where gm.id = paid_by and gm.user_id = auth.uid())
);

-- Group splits
create policy "ges all" on public.group_expense_splits for all using (
  exists (
    select 1 from public.group_expenses ge
    join public.group_members gm on gm.group_id = ge.group_id
    where ge.id = expense_id and gm.user_id = auth.uid()
  )
);

-- Group earnings
create policy "gea all" on public.group_earnings for all using (
  exists (select 1 from public.group_members gm where gm.group_id = group_id and gm.user_id = auth.uid())
);

-- ════════════════════════════════════════════════════════════
-- Trigger: auto-create profile on signup
-- ════════════════════════════════════════════════════════════

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ════════════════════════════════════════════════════════════
-- Useful views
-- ════════════════════════════════════════════════════════════

create or replace view public.monthly_summary as
select
  user_id,
  extract(year  from date)::int as year,
  extract(month from date)::int as month,
  type,
  sum(amount) as total
from public.transactions
group by user_id, year, month, type;

grant select on public.monthly_summary to authenticated;
