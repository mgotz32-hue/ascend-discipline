# Ascend Discipline

Deine Trainings- und Habit-Tracker-App — läuft auf PC und Handy, mit Login und Cloud-Sync.

## Enthaltene Seiten

- **Home** – Dashboard mit Streak, Tagesfortschritt, Fokus-Minuten
- **Check** – Tägliche Checkliste (Physisch / Mental / Spirituell)
- **Plan** – Trainingskalender (Monatsansicht mit Kategorien)
- **Daten** – Trainingsdaten: Ruhepuls, Schlaf, Gewicht, Einheiten, Wochenübersicht
- **Fokus** – Fokus-Timer (Pomodoro-Style)
- **Jahr** – Jahresübersicht mit Monatsvergleich

---

## SCHRITT 1 — Supabase einrichten (kostenlos, ~5 Minuten)

Supabase ist dein Backend: Login + Datenbank, alles kostenlos im Free-Tier.

1. Gehe zu **[supabase.com](https://supabase.com)** → "Start your project" → mit GitHub/Google anmelden
2. Klicke **"New Project"**
   - Name: `ascend-discipline` (oder beliebig)
   - Datenbank-Passwort: irgendein sicheres Passwort (merken!)
   - Region: `Frankfurt (eu-central-1)` (am nächsten zu dir)
3. Warte ~2 Minuten bis das Projekt erstellt ist

### Datenbank-Tabellen anlegen

4. Im Supabase-Dashboard links auf **"SQL Editor"** klicken
5. Klicke "New Query"
6. Öffne die Datei `supabase_schema.sql` aus diesem Projekt, kopiere den **gesamten Inhalt**
7. Füge ihn in den SQL Editor ein und klicke **"Run"** (oder Strg+Enter)
8. Du solltest "Success. No rows returned" sehen — fertig, alle Tabellen sind angelegt

### API-Keys holen

9. Links auf **"Project Settings"** (Zahnrad-Icon) → **"API"**
10. Kopiere:
    - **Project URL** (sieht aus wie `https://xxxxx.supabase.co`)
    - **anon public** Key (langer String)

### Google Login aktivieren (optional, aber empfohlen)

11. Links auf **"Authentication"** → **"Providers"** → **"Google"** aktivieren
12. Folge der Anleitung dort (Google Cloud Console OAuth Client erstellen) — falls dir das zu kompliziert ist, lass es einfach aus, Email/Passwort-Login funktioniert auch ohne das

### E-Mail-Bestätigung deaktivieren (für schnelleren Test-Start)

13. **Authentication** → **"Settings"** → bei "Email Auth" → **"Confirm email"** auf AUS stellen
    (Sonst musst du jede Registrierung erst per E-Mail bestätigen)

---

## SCHRITT 2 — Projekt lokal einrichten

### Voraussetzung: Node.js installieren

Falls noch nicht installiert: [nodejs.org](https://nodejs.org) → LTS-Version herunterladen und installieren.

### Projekt vorbereiten

1. Entpacke den Projekt-Ordner irgendwo auf deinem PC
2. Öffne ein Terminal (oder VSCode-Terminal) in diesem Ordner
3. Installiere die Abhängigkeiten:

```bash
npm install
```

4. Erstelle deine Umgebungsvariablen-Datei:

```bash
cp .env.example .env
```

5. Öffne die neue `.env`-Datei und trage deine Supabase-Werte ein:

```
VITE_SUPABASE_URL=https://deinprojekt.supabase.co
VITE_SUPABASE_ANON_KEY=dein-langer-anon-key
```

### Lokal testen

```bash
npm run dev
```

Öffne den angezeigten Link (meist `http://localhost:5173`) im Browser. Registriere einen Account, leg los!

---

## SCHRITT 3 — Auf Vercel veröffentlichen (kostenlos, für Handy-Zugriff)

1. Gehe zu **[vercel.com](https://vercel.com)** → mit GitHub anmelden
2. Lade dein Projekt zuerst auf GitHub hoch:
   - Erstelle ein neues Repository auf [github.com](https://github.com/new)
   - Im Terminal im Projektordner:
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/DEIN-USERNAME/ascend-discipline.git
     git push -u origin main
     ```
3. In Vercel: **"Add New"** → **"Project"** → dein GitHub-Repo auswählen → **"Import"**
4. Unter **"Environment Variables"** trage die gleichen zwei Werte aus deiner `.env` ein:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Klicke **"Deploy"** — nach ~1 Minute ist die App live unter einer URL wie `ascend-discipline.vercel.app`

---

## SCHRITT 4 — Auf dem Handy installieren

1. Öffne die Vercel-URL auf deinem Handy im Browser (Safari bei iPhone, Chrome bei Android)
2. **iPhone:** Teilen-Button → "Zum Home-Bildschirm"
3. **Android:** Drei-Punkte-Menü → "App installieren" / "Zum Startbildschirm hinzufügen"

Die App verhält sich danach wie eine native App — eigenes Icon, kein Browser-Rahmen, läuft im Vollbild.

---

## Daten & Sync

Da alle Daten in Supabase (Cloud) gespeichert werden, siehst du auf PC und Handy automatisch dieselben Einträge, sobald du mit demselben Account eingeloggt bist.

## Weiterentwickeln

Die App ist normaler React-Code (Vite + TailwindCSS + Supabase). Du kannst jede Datei in `src/pages/` öffnen und anpassen — Farben, Texte, neue Felder usw. Bei Fragen einfach den Code wieder mit mir teilen.
