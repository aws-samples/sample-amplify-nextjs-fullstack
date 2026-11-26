-- create tasks
create table public.tasks (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid()
             references auth."user"(id) on delete cascade,
  title      text not null check (char_length(trim(title)) between 1 and 200),
  due_date   date,
  done       boolean not null default false,
  created_at timestamptz not null default now()
);

create index tasks_owner_idx on public.tasks (owner_id);

alter table public.tasks enable row level security;
create policy "tasks_select_own" on public.tasks for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "tasks_insert_own" on public.tasks for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "tasks_update_own" on public.tasks for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "tasks_delete_own" on public.tasks for delete
  to authenticated using ((select auth.uid()) = owner_id);

-- Signed-in users write only the columns the app uses.
-- id, owner_id, done and created_at on insert come from their defaults.
grant select, delete on public.tasks to authenticated;
grant insert (title, due_date) on public.tasks to authenticated;
grant update (title, due_date, done) on public.tasks to authenticated;
