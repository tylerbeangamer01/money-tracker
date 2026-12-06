-- People who pay for some of the user's expenses, and what the user pays them back.
--
-- A transaction with `paid_by` set is still the user's expense (it counts in report totals),
-- but it also adds `amount * share_percent / 100` to what the user owes that contact.
-- A repayment reduces that debt. The balance is never stored: it is always derived from
-- dates, so a period's closing balance (owed or overpaid) carries into the next period.

-- ---------------------------------------------------------------------------
-- contacts
-- ---------------------------------------------------------------------------
create table public.contacts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now(),

  unique (user_id, name),
  -- Target for the composite FKs below (same owner).
  unique (id, user_id)
);

alter table public.contacts enable row level security;

create policy "Users can read own contacts"
  on public.contacts for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own contacts"
  on public.contacts for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own contacts"
  on public.contacts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own contacts"
  on public.contacts for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.contacts to authenticated;

-- ---------------------------------------------------------------------------
-- transactions: who paid, and the user's share of it
-- ---------------------------------------------------------------------------
alter table public.transactions
  -- null = the user paid it themselves.
  add column paid_by uuid,
  -- The part of `amount` the user has to pay back, in percent. Only used when `paid_by` is set.
  add column share_percent numeric(5, 2) not null default 100
    check (share_percent > 0 and share_percent <= 100),
  -- Only someone else paying for an expense creates a debt.
  add constraint transactions_paid_by_expense_check
    check (paid_by is null or type = 'expense'),
  -- The contact must belong to the same user. Rows with `paid_by` null are not checked.
  add constraint transactions_paid_by_fkey
    foreign key (paid_by, user_id) references public.contacts (id, user_id)
    on delete restrict;

create index transactions_paid_by_date_idx
  on public.transactions (paid_by, date)
  where paid_by is not null;

-- ---------------------------------------------------------------------------
-- repayments: money the user paid back to a contact
-- ---------------------------------------------------------------------------
create table public.repayments (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  contact_id uuid not null,
  amount     numeric(15, 2) not null check (amount > 0),
  date       date not null default current_date,
  note       text,
  created_at timestamptz not null default now(),

  foreign key (contact_id, user_id) references public.contacts (id, user_id) on delete restrict
);

create index repayments_contact_date_idx on public.repayments (contact_id, date desc);
create index repayments_user_date_idx on public.repayments (user_id, date desc);

alter table public.repayments enable row level security;

create policy "Users can read own repayments"
  on public.repayments for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own repayments"
  on public.repayments for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own repayments"
  on public.repayments for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own repayments"
  on public.repayments for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.repayments to authenticated;

-- ---------------------------------------------------------------------------
-- report_summary: now optionally filtered by who paid.
--   p_filter_payer = false            → every transaction (as before)
--   p_filter_payer = true, p_paid_by null → only what the user paid themselves
--   p_filter_payer = true, p_paid_by id   → only what that contact paid
-- ---------------------------------------------------------------------------
drop function public.report_summary(date, date);

create function public.report_summary(
  p_start_date   date,
  p_end_date     date,
  p_filter_payer boolean default false,
  p_paid_by      uuid default null
)
returns table (
  category_id uuid,
  type        public.transaction_type,
  total       numeric,
  tx_count    bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select t.category_id, t.type, sum(t.amount) as total, count(*) as tx_count
  from public.transactions t
  where t.date between p_start_date and p_end_date
    and (not p_filter_payer or t.paid_by is not distinct from p_paid_by)
  group by t.category_id, t.type
  order by total desc;
$$;

revoke execute on function public.report_summary(date, date, boolean, uuid) from public, anon;
grant execute on function public.report_summary(date, date, boolean, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- debt_summary: per contact, what the user owes over a date range (both ends inclusive).
--   opening = owed before p_start_date (negative = overpaid, carried over)
--   charged = the user's share of what the contact paid in the range
--   repaid  = what the user paid back in the range
--   closing = opening + charged - repaid
-- `security invoker` keeps RLS in force.
-- ---------------------------------------------------------------------------
create function public.debt_summary(p_start_date date, p_end_date date)
returns table (
  contact_id    uuid,
  opening       numeric,
  charged       numeric,
  charged_count bigint,
  repaid        numeric,
  repaid_count  bigint,
  closing       numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  with movements as (
    select t.paid_by as contact_id, t.date,
           round(t.amount * t.share_percent / 100, 2) as owed, 0::numeric as paid
    from public.transactions t
    where t.paid_by is not null and t.date <= p_end_date
    union all
    select r.contact_id, r.date, 0, r.amount
    from public.repayments r
    where r.date <= p_end_date
  ),
  totals as (
    select m.contact_id,
           coalesce(sum(m.owed - m.paid) filter (where m.date < p_start_date), 0) as opening,
           coalesce(sum(m.owed) filter (where m.date >= p_start_date), 0) as charged,
           count(*) filter (where m.date >= p_start_date and m.owed > 0) as charged_count,
           coalesce(sum(m.paid) filter (where m.date >= p_start_date), 0) as repaid,
           count(*) filter (where m.date >= p_start_date and m.paid > 0) as repaid_count
    from movements m
    group by m.contact_id
  )
  select c.id,
         coalesce(t.opening, 0),
         coalesce(t.charged, 0),
         coalesce(t.charged_count, 0),
         coalesce(t.repaid, 0),
         coalesce(t.repaid_count, 0),
         coalesce(t.opening + t.charged - t.repaid, 0)
  from public.contacts c
  left join totals t on t.contact_id = c.id
  order by c.name;
$$;

revoke execute on function public.debt_summary(date, date) from public, anon;
grant execute on function public.debt_summary(date, date) to authenticated;
