-- Skema tabel tasks untuk Supabase (PostgreSQL)
-- Jalankan di SQL editor Supabase. Field API menggunakan camelCase; DB pakai snake_case.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  notes text not null default '',
  done boolean not null default false,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  category text,
  due_date date,
  subtasks jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  pomodoros integer not null default 0 check (pomodoros >= 0),
  is_focus boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Hanya boleh satu task dengan is_focus = true (opsional; aplikasi juga menegakkan eksklusif)
create unique index if not exists tasks_single_focus
  on public.tasks (is_focus)
  where is_focus = true;

create index if not exists tasks_due_date_idx on public.tasks (due_date);
create index if not exists tasks_sort_order_idx on public.tasks (sort_order);

-- Jika tabel sudah ada tanpa kolom is_focus, jalankan:
-- alter table public.tasks add column if not exists is_focus boolean not null default false;
-- create unique index if not exists tasks_single_focus on public.tasks (is_focus) where is_focus = true;
