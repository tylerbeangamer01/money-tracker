-- Initial schema: categories and transactions, scoped per user via RLS.

create type public.transaction_type as enum ('income', 'expense');

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (length(trim(name)) > 0),
  type       public.transaction_type not null,
  created_at timestamptz not null default now(),

  unique (user_id, type, name),
  -- Target for the composite FK in `transactions` (same owner + same type).
  unique (id, user_id, type)
);

alter table public.categories enable row level security;

create policy "Users can read own categories"
  on public.categories for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own categories"
  on public.categories for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own categories"
  on public.categories for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own categories"
  on public.categories for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- transactions
-- ---------------------------------------------------------------------------
create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type        public.transaction_type not null,
  -- Always positive; the sign is determined by `type`.
  amount      numeric(15, 2) not null check (amount > 0),
  category_id uuid not null,
  note        text,
  date        date not null default current_date,
  created_at  timestamptz not null default now(),

  -- Category must belong to the same user and have the same type (income/expense).
  foreign key (category_id, user_id, type)
    references public.categories (id, user_id, type)
    on delete restrict
);

create index transactions_user_date_idx on public.transactions (user_id, date desc);
create index transactions_category_idx on public.transactions (category_id);

alter table public.transactions enable row level security;

create policy "Users can read own transactions"
  on public.transactions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own transactions"
  on public.transactions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete to authenticated
  using ((select auth.uid()) = user_id);
