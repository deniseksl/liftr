-- Liftr: Kettlebell & Trainings-App
-- Supabase-Schema. Im Supabase Dashboard unter "SQL Editor" komplett einfuegen und ausfuehren.
-- Sicher erneut ausfuehrbar (idempotent) dank IF NOT EXISTS / DROP ... IF EXISTS.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type ziel_enum as enum ('Kraftaufbau', 'Abnehmen', 'Ausdauer', 'Beweglichkeit');
exception when duplicate_object then null; end $$;

do $$ begin
  create type level_enum as enum ('Anfänger', 'Fortgeschritten', 'Erfahren');
exception when duplicate_object then null; end $$;

do $$ begin
  create type muskelgruppe_enum as enum (
    'Ganzkörper', 'Unterkörper', 'Oberkörper-Push', 'Oberkörper-Pull', 'Core', 'Ausdauer'
  );
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name in ('Denise', 'Gianluca')),
  created_at timestamptz not null default now()
);

create table if not exists user_profiles (
  user_id uuid primary key references users(id) on delete cascade,
  gewicht_kg numeric(5,1),
  zielgewicht_kg numeric(5,1),
  ziel ziel_enum,
  level level_enum,
  verfuegbare_kb_gewichte numeric[] not null default '{}',
  trainingstage_pro_woche int check (trainingstage_pro_woche between 1 and 7),
  updated_at timestamptz not null default now()
);

create table if not exists exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  muskelgruppe muskelgruppe_enum not null,
  schwierigkeit level_enum not null,
  beschreibung text default '',
  ist_seed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists favorites (
  user_id uuid not null references users(id) on delete cascade,
  exercise_id uuid not null references exercises(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

create table if not exists workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  datum date not null default current_date,
  notiz text default '',
  created_at timestamptz not null default now()
);

create table if not exists session_exercises (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references workout_sessions(id) on delete cascade,
  exercise_id uuid not null references exercises(id) on delete restrict,
  reihenfolge int not null default 0
);

create table if not exists sets (
  id uuid primary key default gen_random_uuid(),
  session_exercise_id uuid not null references session_exercises(id) on delete cascade,
  satz_nr int not null default 1,
  gewicht_kg numeric(5,1) default 0,
  wiederholungen int default 0
);

create index if not exists idx_favorites_user on favorites(user_id);
create index if not exists idx_sessions_user_datum on workout_sessions(user_id, datum desc);
create index if not exists idx_session_exercises_session on session_exercises(session_id, reihenfolge);
create index if not exists idx_sets_session_exercise on sets(session_exercise_id, satz_nr);

-- ---------------------------------------------------------------------------
-- Seed users (Denise & Gianluca) - fest verdrahtet, kein Passwort
-- ---------------------------------------------------------------------------
insert into users (name) values ('Denise'), ('Gianluca')
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- Seed-Übungsbibliothek (~30 Übungen)
-- ---------------------------------------------------------------------------
insert into exercises (name, muskelgruppe, schwierigkeit, beschreibung, ist_seed) values
  ('Two-Hand Swing', 'Ganzkörper', 'Anfänger', 'Kettlebell mit beiden Händen aus der Hüfte auf Brusthöhe schwingen, Hüftstreckung erzeugt den Schwung.', true),
  ('One-Arm Swing', 'Ganzkörper', 'Fortgeschritten', 'Wie Two-Hand Swing, jedoch einarmig; Rumpf stabil halten, Griffhand nach Sätzen wechseln.', true),
  ('Clean', 'Ganzkörper', 'Fortgeschritten', 'Kettlebell explosiv aus dem Schwung in die Rack-Position am Unterarm ziehen.', true),
  ('Clean & Press', 'Ganzkörper', 'Fortgeschritten', 'Clean in die Rack-Position, anschließend Kettlebell über Kopf drücken.', true),
  ('Snatch', 'Ganzkörper', 'Erfahren', 'Kettlebell in einer fließenden Bewegung aus dem Schwung direkt über Kopf ziehen.', true),
  ('Thruster', 'Ganzkörper', 'Fortgeschritten', 'Squat aus der Rack-Position, aus dem Aufstehen heraus Kettlebell über Kopf drücken.', true),
  ('Man Maker', 'Ganzkörper', 'Erfahren', 'Kombination aus Renegade Row, Push-Up, Clean und Thruster in einer Bewegungsfolge.', true),
  ('Turkish Get-Up', 'Ganzkörper', 'Fortgeschritten', 'Vom Liegen zum Stand aufrichten, Kettlebell durchgehend über Kopf stabilisieren.', true),
  ('Sumo Deadlift High Pull', 'Ganzkörper', 'Fortgeschritten', 'Sumo-Deadlift-Stand, Kettlebell explosiv bis auf Kinnhöhe ziehen.', true),

  ('Goblet Squat', 'Unterkörper', 'Anfänger', 'Kettlebell beidhändig vor der Brust halten, Squat bis zur Tiefe kontrolliert ausführen.', true),
  ('Front Squat', 'Unterkörper', 'Fortgeschritten', 'Ein oder zwei Kettlebells in der Rack-Position, Squat mit aufrechtem Oberkörper.', true),
  ('Reverse Lunge', 'Unterkörper', 'Anfänger', 'Ausfallschritt rückwärts, Kettlebell in Rack- oder Suitcase-Position.', true),
  ('Walking Lunge', 'Unterkörper', 'Fortgeschritten', 'Gehende Ausfallschritte mit Kettlebell in Rack- oder Suitcase-Haltung.', true),
  ('Single-Leg Deadlift', 'Unterkörper', 'Fortgeschritten', 'Einbeinig stehend, Kettlebell kontrolliert Richtung Boden führen, Rumpf stabil.', true),
  ('Sumo Deadlift', 'Unterkörper', 'Anfänger', 'Breiter Stand, Kettlebell zwischen den Füßen mit geradem Rücken aufheben.', true),
  ('Pistol Squat (assistiert)', 'Unterkörper', 'Erfahren', 'Einbeiniger Squat, Kettlebell als Gegengewicht zur Balanceunterstützung.', true),

  ('Strict Press', 'Oberkörper-Push', 'Fortgeschritten', 'Kettlebell aus der Rack-Position ohne Schwung strikt über Kopf drücken.', true),
  ('Push Press', 'Oberkörper-Push', 'Anfänger', 'Leichter Beinschwung unterstützt das Drücken der Kettlebell über Kopf.', true),
  ('Bottoms-Up Press', 'Oberkörper-Push', 'Erfahren', 'Kettlebell mit dem Boden nach oben halten und drücken, fordert Griff und Stabilität.', true),
  ('Halo', 'Oberkörper-Push', 'Anfänger', 'Kettlebell in Kopfhöhe um den Kopf kreisen lassen, Rumpf aufrecht halten.', true),

  ('Single-Arm Row', 'Oberkörper-Pull', 'Anfänger', 'Vorgebeugte Position, Kettlebell einarmig zur Hüfte ziehen.', true),
  ('Renegade Row', 'Oberkörper-Pull', 'Fortgeschritten', 'Plank-Position auf zwei Kettlebells, abwechselnd einarmig rudern.', true),
  ('High Pull', 'Oberkörper-Pull', 'Fortgeschritten', 'Aus dem Schwung Kettlebell mit hohem Ellbogen bis auf Brusthöhe ziehen.', true),
  ('Snatch Pull', 'Oberkörper-Pull', 'Fortgeschritten', 'Vorbereitende Zugbewegung des Snatch ohne Umsetzen über Kopf.', true),

  ('Russian Twist', 'Core', 'Anfänger', 'Sitzend mit erhöhten Füßen Kettlebell seitlich am Rumpf vorbeiführen.', true),
  ('Windmill', 'Core', 'Fortgeschritten', 'Kettlebell über Kopf halten, Oberkörper seitlich zum Boden absenken.', true),
  ('Figure-8', 'Core', 'Anfänger', 'Kettlebell im Stand in einer Achterbewegung zwischen den Beinen führen.', true),
  ('Around the World', 'Core', 'Anfänger', 'Kettlebell im Stand um den Körper kreisen lassen, Hand-zu-Hand-Übergabe.', true),
  ('KB Sit-Up', 'Core', 'Anfänger', 'Klassisches Sit-Up mit Kettlebell auf der Brust oder über Kopf gehalten.', true),
  ('Suitcase Carry', 'Core', 'Anfänger', 'Kettlebell einarmig wie einen Koffer tragen, Rumpf gegen seitliches Abknicken stabilisieren.', true),

  ('Farmer''s Carry', 'Ausdauer', 'Anfänger', 'Zwei Kettlebells seitlich tragen und über eine Strecke gehen, aufrechte Haltung.', true),
  ('Overhead Carry', 'Ausdauer', 'Erfahren', 'Kettlebell über Kopf stabilisiert tragen und über eine Strecke gehen.', true),
  ('Around the Body Pass', 'Ausdauer', 'Anfänger', 'Kettlebell im Stand um den Körper von Hand zu Hand reichen, zügiges Tempo.', true),
  ('Double Swing Intervalle', 'Ausdauer', 'Fortgeschritten', 'Two-Hand Swing in kurzen, hochfrequenten Intervallen mit Pausen.', true)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
-- Diese App hat keine echte Benutzer-Authentifizierung (nur ein einfacher
-- Profil-Umschalter im Frontend). Der Supabase "anon key" wird direkt im
-- Browser verwendet. Damit die App ohne eigenes Backend funktioniert,
-- bleibt RLS deaktiviert und der Zugriff auf den anon key beschränkt sich
-- auf Personen, die die (nicht öffentlich verlinkte) App-URL kennen.
-- Für ein rein privates Zwei-Personen-Tool ist das ein bewusster, im
-- Prompt vorgegebener Trade-off (siehe README, Abschnitt "Sicherheit").
alter table users disable row level security;
alter table user_profiles disable row level security;
alter table exercises disable row level security;
alter table favorites disable row level security;
alter table workout_sessions disable row level security;
alter table session_exercises disable row level security;
alter table sets disable row level security;
