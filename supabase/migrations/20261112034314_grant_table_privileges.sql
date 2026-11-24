-- This project does not auto-grant table privileges to the API roles.
-- Signed-in users get CRUD (still filtered row-by-row by RLS); `anon` gets nothing.

grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
