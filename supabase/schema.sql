-- Labo PPL : progression des élèves (une ligne par compte)
create table if not exists public.ppl_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint ppl_progress_size check (pg_column_size(data) < 400000),
  constraint ppl_progress_name check (name is null or char_length(name) <= 80)
);
alter table public.ppl_progress enable row level security;
revoke all on public.ppl_progress from anon;
grant select, insert, update, delete on public.ppl_progress to authenticated;
create policy "ppl lire sa progression" on public.ppl_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "ppl créer sa progression" on public.ppl_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "ppl modifier sa progression" on public.ppl_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "ppl supprimer sa progression" on public.ppl_progress for delete to authenticated using ((select auth.uid()) = user_id);
create or replace function public.ppl_touch_updated_at() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists ppl_progress_touch on public.ppl_progress;
create trigger ppl_progress_touch before update on public.ppl_progress for each row execute function public.ppl_touch_updated_at();
