-- Skema Supabase untuk Tuntas (multi-akun)
-- Jalankan di SQL Editor Supabase. Pastikan tabel tasks ada sebelum menambahkan kolom user_id.

alter table if exists public.tasks
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

create index if not exists tasks_user_id_idx on public.tasks (user_id);

-- Aktifkan dan terapkan RLS (disarankan untuk client-side anon key)
alter table public.tasks enable row level security;

drop policy if exists "tasks_select_own" on public.tasks;
create policy "tasks_select_own"
  on public.tasks
  for select
  using (auth.uid() = user_id);

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own"
  on public.tasks
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "tasks_update_own" on public.tasks;
create policy "tasks_update_own"
  on public.tasks
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "tasks_delete_own" on public.tasks;
create policy "tasks_delete_own"
  on public.tasks
  for delete
  using (auth.uid() = user_id);

-- Catatan: repository backend saat ini menggunakan service role key (bypass RLS).
-- Jika memakai anon key dari frontend langsung, pastikan RLS aktif dan policy ini sudah dibuat.
