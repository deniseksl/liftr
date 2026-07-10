# liftr — Kettlebell & Trainings-App

Eine private Web-App für zwei Nutzer (Denise & Gianluca), um Kettlebell-Workouts zu planen,
durchzuführen und zu protokollieren. Kein öffentliches Produkt, kein Passwort — nur ein
einfacher Profil-Umschalter.

**Tech-Stack:** React (Vite) + Tailwind CSS · Supabase (Postgres + REST) · Hosting auf Vercel

Diese Anleitung ist bewusst für Personen **ohne Programmiervorkenntnisse** geschrieben.
Sie führt in drei Teilen durch das komplette Deployment:

1. Supabase-Projekt anlegen
2. Vercel mit GitHub verbinden und Umgebungsvariablen setzen
3. (Optional) lokal auf dem eigenen Rechner ausführen

---

## Teil 1: Supabase-Projekt anlegen

1. Gehe auf [supabase.com](https://supabase.com) und erstelle einen kostenlosen Account (z. B.
   mit GitHub-Login).
2. Klicke auf **"New Project"**.
   - Name: z. B. `liftr`
   - Datenbank-Passwort: frei wählbar, notiere es dir sicher (wird für diese App nicht
     nochmal benötigt).
   - Region: am besten eine Region nahe eurem Standort (z. B. Frankfurt/EU).
3. Warte, bis das Projekt fertig eingerichtet ist (ca. 1–2 Minuten).
4. Öffne im linken Menü den Punkt **"SQL Editor"**.
5. Klicke auf **"New query"**.
6. Öffne die Datei [`supabase/schema.sql`](./supabase/schema.sql) aus diesem Repository, kopiere
   den **gesamten Inhalt** und füge ihn in den SQL Editor ein.
7. Klicke auf **"Run"** (bzw. den Play-Button). Das Skript legt alle Tabellen an, befüllt die
   Übungsbibliothek mit ca. 30 Start-Übungen und legt die beiden Nutzer "Denise" und "Gianluca"
   an. Das Skript kann bei Bedarf mehrfach ausgeführt werden, ohne Duplikate zu erzeugen.
8. Öffne im linken Menü **"Project Settings" → "API"** (oder "Data API" je nach Supabase-Version).
   Dort findest du zwei Werte, die du im nächsten Schritt brauchst:
   - **Project URL** (sieht aus wie `https://xxxxxxxxxxxx.supabase.co`)
   - **anon public key** (ein langer Text-Code)

> Bewahre diese beiden Werte an einem sicheren Ort auf (z. B. Notizen-App) — du brauchst sie
> gleich für Vercel.

---

## Teil 2: Deployment auf Vercel

1. Falls noch nicht vorhanden: Repository auf GitHub anlegen/pushen (dieses Projekt liegt
   bereits in einem GitHub-Repository).
2. Gehe auf [vercel.com](https://vercel.com) und logge dich mit deinem GitHub-Account ein.
3. Klicke auf **"Add New..." → "Project"**.
4. Wähle das GitHub-Repository dieser App aus und klicke auf **"Import"**.
5. Vercel erkennt automatisch, dass es sich um ein Vite-Projekt handelt (Build Command
   `npm run build`, Output-Verzeichnis `dist`) — hier muss nichts geändert werden.
6. Öffne den Bereich **"Environment Variables"** und trage die beiden Werte aus Supabase ein:

   | Name                     | Wert                                      |
   |--------------------------|--------------------------------------------|
   | `VITE_SUPABASE_URL`      | deine Supabase Project URL                |
   | `VITE_SUPABASE_ANON_KEY` | dein Supabase anon public key              |

7. Klicke auf **"Deploy"**. Nach 1–2 Minuten ist die App unter einer Vercel-URL
   (z. B. `liftr.vercel.app`) erreichbar.
8. Ab jetzt: Jeder `git push` auf den Haupt-Branch löst automatisch ein neues Deployment aus
   (Auto-Deploy).

Fertig! Die URL kann jetzt mit Denise & Gianluca geteilt werden (z. B. als Lesezeichen /
Homescreen-Icon aufs Handy).

### App-URL zum Homescreen hinzufügen (Handy)

- **iPhone (Safari):** Seite öffnen → Teilen-Symbol → "Zum Home-Bildschirm"
- **Android (Chrome):** Seite öffnen → Menü (⋮) → "Zum Startbildschirm hinzufügen"

---

## Teil 3 (optional): Lokal auf dem eigenen Rechner ausführen

Nur nötig, falls du selbst am Code weiterentwickeln möchtest.

```bash
npm install
cp .env.example .env
# .env öffnen und VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY eintragen
npm run dev
```

Die App läuft dann unter `http://localhost:5173`.

Build für Produktion testen:

```bash
npm run build
npm run preview
```

---

## Datenmodell

Alle Tabellen werden durch [`supabase/schema.sql`](./supabase/schema.sql) angelegt:

- `users` — die zwei festen Nutzer (Denise, Gianluca)
- `user_profiles` — Gewicht, Ziel, Level, verfügbare Kettlebell-Gewichte, Trainingshäufigkeit
- `exercises` — geteilte Übungsbibliothek (Seed-Übungen + selbst angelegte)
- `favorites` — Favoriten pro Nutzer
- `workout_sessions` — protokollierte Trainingseinheiten pro Nutzer und Datum
- `session_exercises` — Übungen innerhalb einer Session, inkl. Reihenfolge
- `sets` — Sätze (Gewicht/Wiederholungen) pro Übung in einer Session

## Sicherheit

Diese App hat **keine echte Benutzer-Authentifizierung** — nur einen Profil-Umschalter im
Frontend, wie im Projekt gewünscht. Die Datenbank-Zugriffskontrolle (Row Level Security) ist
deaktiviert, damit die App ohne eigenes Backend direkt mit dem Supabase "anon key" funktioniert.

Das bedeutet: Wer die App-URL und den anon key kennt, könnte theoretisch auf die Daten
zugreifen. Für ein rein privates Zwei-Personen-Tool ohne sensible Daten ist das ein bewusster,
einfacher Trade-off. Falls später mehr Sicherheit gewünscht ist, kann Supabase Auth (z. B.
Magic-Link-Login) ergänzt und RLS-Policies pro `user_id` aktiviert werden — das Datenmodell ist
darauf bereits vorbereitet (jede Tabelle mit Nutzerdaten hat eine `user_id`-Spalte).

## Funktionsübersicht

- **Onboarding:** einmalige Erfassung von Gewicht, Trainingsziel, Erfahrungslevel, verfügbaren
  Kettlebell-Gewichten und gewünschter Trainingshäufigkeit pro Nutzer (später über das
  Zahnrad-Icon oben rechts erneut aufrufbar: "Profil bearbeiten").
- **Kettlebell-Bereich:** Übungsbibliothek mit Suche/Filter, Favoriten pro Nutzer, eigene
  Übungen anlegen, Workout-Builder mit Drag-&-Drop-Reihenfolge und freier Satz-/
  Gewichts-/Wiederholungseingabe.
- **Training-Bereich:** Tagesansicht mit regelbasierten Empfehlungen (Favoriten,
  Muskelgruppen-Rotation, Level-Filter), Verlauf aller Sessions, Fortschritts-Charts pro Übung
  sowie Trainingsfrequenz.
- **Timer:** frei nutzbares, jederzeit ein-/ausblendbares Overlay mit Countdown- und
  Stoppuhr-Modus, läuft unabhängig von der Navigation weiter (rein clientseitig, wird nicht
  gespeichert).
- **Datentrennung:** Übungsbibliothek ist geteilt, alle anderen Daten (Profil, Favoriten,
  Sessions, Fortschritt) sind strikt pro Nutzer getrennt.
