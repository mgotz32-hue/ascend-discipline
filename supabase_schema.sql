-- ============================================================
-- ASCEND DISCIPLINE — Supabase Datenbank-Schema
-- Diese Datei in Supabase unter "SQL Editor" einfügen und ausführen
-- ============================================================

-- ── 1. CHECKLIST ITEMS (Vorlage der täglichen Aufgaben) ────────
create table if not exists checklist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  category text not null check (category in ('physisch', 'mental', 'spirituell')),
  label text not null,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ── 2. CHECKLIST ENTRIES (Tägliche Abhakungen) ──────────────────
create table if not exists checklist_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  item_id uuid references checklist_items(id) on delete cascade not null,
  date date not null,
  completed boolean default false,
  created_at timestamptz default now(),
  unique(user_id, item_id, date)
);

-- ── 3. CALENDAR EVENTS (TrainingCalendar) ───────────────────────
create table if not exists calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  category text not null check (category in ('gym', 'kampfsport', 'ausdauer', 'sprint', 'active_recovery', 'sonstiges')),
  title text,
  notes text,
  created_at timestamptz default now()
);

-- ── 4. FOCUS SESSIONS (Fokus-Timer) ─────────────────────────────
create table if not exists focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  duration_minutes int not null,
  created_at timestamptz default now()
);

-- ── 5. DAILY METRICS (Trainingsdaten – Tägliches Tracking) ──────
create table if not exists daily_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  resting_hr int,              -- Ruhepuls morgens (bpm)
  sleep_hours numeric(3,1),    -- Schlafdauer
  sleep_quality int check (sleep_quality between 1 and 5), -- 1-5
  weight_kg numeric(5,2),      -- Körpergewicht
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- ── 6. TRAINING SESSIONS (Trainingsdaten – Pro Einheit) ──────────
create table if not exists training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  discipline text not null check (discipline in ('schwimmen', 'laufen', 'rad')),
  duration_minutes int not null,
  distance numeric(6,2),       -- km (laufen/rad) oder m (schwimmen) - siehe distance_unit
  distance_unit text default 'km' check (distance_unit in ('km', 'm')),
  rpe int check (rpe between 1 and 10),
  notes text,
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (jeder User sieht nur seine eigenen Daten)
-- ============================================================
alter table checklist_items enable row level security;
alter table checklist_entries enable row level security;
alter table calendar_events enable row level security;
alter table focus_sessions enable row level security;
alter table daily_metrics enable row level security;
alter table training_sessions enable row level security;

-- Policies: jeder darf nur seine eigenen Zeilen lesen/schreiben
create policy "own_checklist_items" on checklist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_checklist_entries" on checklist_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_calendar_events" on calendar_events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_focus_sessions" on focus_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_daily_metrics" on daily_metrics
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_training_sessions" on training_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- TRIGGER: Beim ersten Login automatisch Standard-Checkliste anlegen
-- ============================================================
create or replace function seed_default_checklist()
returns trigger as $$
begin
  insert into checklist_items (user_id, category, label, sort_order) values
    (new.id, 'physisch', '10k Schritte', 1),
    (new.id, 'physisch', 'Ernährung getrackt', 2),
    (new.id, 'physisch', 'No Fap', 3),
    (new.id, 'physisch', 'Active Recovery', 4),
    (new.id, 'physisch', 'Gym', 5),
    (new.id, 'physisch', 'Kampfsport alleine', 6),
    (new.id, 'physisch', 'Kampfsport im Verein', 7),
    (new.id, 'physisch', 'Ausdauereinheit', 8),
    (new.id, 'physisch', 'Sprinteinheit', 9),
    (new.id, 'mental', 'Lesen (Buch)', 1),
    (new.id, 'mental', 'Lernen', 2),
    (new.id, 'mental', 'Aufräumen', 3),
    (new.id, 'mental', 'Arbeiten Haushalt', 4),
    (new.id, 'mental', 'Unter 3h Handyzeit', 5),
    (new.id, 'mental', 'Hobby nachgegangen', 6),
    (new.id, 'mental', 'Unternehmen nachgegangen', 7),
    (new.id, 'mental', 'Arbeiten', 8),
    (new.id, 'spirituell', 'Lesen (Bibel)', 1),
    (new.id, 'spirituell', 'Ruhige Minuten', 2),
    (new.id, 'spirituell', 'Liste geführt', 3);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function seed_default_checklist();
