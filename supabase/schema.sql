-- =========================================================
-- FAIRS DATABASE SCHEMA
-- =========================================================

-- ---------------------------------------------------------
-- 1. EXPENSE GROUPS
-- ---------------------------------------------------------

create table if not exists public.expense_groups (
  id uuid primary key default gen_random_uuid(),

  owner_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,

  name text not null
    check (char_length(trim(name)) between 1 and 100),

  currency text not null default 'USD'
    check (currency ~ '^[A-Z]{3}$'),

  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- 2. GROUP MEMBERS
-- ---------------------------------------------------------

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),

  group_id uuid not null
    references public.expense_groups(id) on delete cascade,

  name text not null
    check (char_length(trim(name)) between 1 and 100),

  created_at timestamptz not null default now(),

  unique (id, group_id)
);

-- ---------------------------------------------------------
-- 3. EXPENSES
-- One member pays for an expense.
-- ---------------------------------------------------------

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),

  group_id uuid not null
    references public.expense_groups(id) on delete cascade,

  description text not null
    check (char_length(trim(description)) between 1 and 200),

  amount numeric(12, 2) not null
    check (amount > 0),

  paid_by uuid not null,

  category text not null default 'Other',

  expense_date date not null default current_date,

  created_at timestamptz not null default now(),

  unique (id, group_id),

  foreign key (paid_by, group_id)
    references public.members(id, group_id)
);

-- ---------------------------------------------------------
-- 4. EXPENSE PARTICIPANTS
-- Stores how much each member owes for an expense.
-- ---------------------------------------------------------

create table if not exists public.expense_participants (
  id uuid primary key default gen_random_uuid(),

  expense_id uuid not null,

  group_id uuid not null,

  member_id uuid not null,

  amount_owed numeric(12, 2) not null
    check (amount_owed >= 0),

  created_at timestamptz not null default now(),

  foreign key (expense_id, group_id)
    references public.expenses(id, group_id) on delete cascade,

  foreign key (member_id, group_id)
    references public.members(id, group_id),

  unique (expense_id, member_id)
);

-- ---------------------------------------------------------
-- 5. SETTLEMENTS
-- Records one member paying another member.
-- ---------------------------------------------------------

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),

  group_id uuid not null
    references public.expense_groups(id) on delete cascade,

  from_member uuid not null,

  to_member uuid not null,

  amount numeric(12, 2) not null
    check (amount > 0),

  note text,

  settled_at timestamptz not null default now(),

  created_at timestamptz not null default now(),

  foreign key (from_member, group_id)
    references public.members(id, group_id),

  foreign key (to_member, group_id)
    references public.members(id, group_id),

  check (from_member <> to_member)
);

-- =========================================================
-- INDEXES
-- Improve group, expense, and ownership lookups.
-- =========================================================

create index if not exists expense_groups_owner_id_idx
  on public.expense_groups(owner_id);

create index if not exists members_group_id_idx
  on public.members(group_id);

create index if not exists expenses_group_id_idx
  on public.expenses(group_id);

create index if not exists expenses_paid_by_idx
  on public.expenses(paid_by);

create index if not exists expense_participants_expense_id_idx
  on public.expense_participants(expense_id);

create index if not exists expense_participants_group_id_idx
  on public.expense_participants(group_id);

create index if not exists expense_participants_member_id_idx
  on public.expense_participants(member_id);

create index if not exists settlements_group_id_idx
  on public.settlements(group_id);

create index if not exists settlements_from_member_idx
  on public.settlements(from_member);

create index if not exists settlements_to_member_idx
  on public.settlements(to_member);

-- =========================================================
-- ROW-LEVEL SECURITY
-- =========================================================

alter table public.expense_groups enable row level security;
alter table public.members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_participants enable row level security;
alter table public.settlements enable row level security;

-- Unauthenticated requests receive no table access.

revoke all on public.expense_groups from anon;
revoke all on public.members from anon;
revoke all on public.expenses from anon;
revoke all on public.expense_participants from anon;
revoke all on public.settlements from anon;

-- Signed-in users, including anonymous-auth users, receive
-- table privileges. RLS still controls which rows they access.

grant select, insert, update, delete
  on public.expense_groups,
     public.members,
     public.expenses,
     public.expense_participants,
     public.settlements
  to authenticated;

