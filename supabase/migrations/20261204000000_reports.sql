-- Saved reports: a named date range the user can reopen to see income/expense totals.

-- ---------------------------------------------------------------------------
-- reports
-- ---------------------------------------------------------------------------
create table public.reports (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (length(trim(name)) > 0),
  -- Both ends are inclusive.
  start_date date not null,
  end_date   date not null,
  created_at timestamptz not null default now(),

  check (end_date >= start_date)
);

create index reports_user_idx on public.reports (user_id, created_at desc);

alter table public.reports enable row level security;

create policy "Users can read own reports"
  on public.reports for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own reports"
  on public.reports for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own reports"
  on public.reports for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own reports"
  on public.reports for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.reports to authenticated;

-- ---------------------------------------------------------------------------
-- report_summary: totals per category for a date range (both ends inclusive).
-- Aggregated in the database so long ranges are not cut off by the API row limit.
-- `security invoker` keeps RLS in force: users only ever sum their own transactions.
-- ---------------------------------------------------------------------------
create function public.report_summary(p_start_date date, p_end_date date)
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
  group by t.category_id, t.type
  order by total desc;
$$;

revoke execute on function public.report_summary(date, date) from public, anon;
grant execute on function public.report_summary(date, date) to authenticated;
