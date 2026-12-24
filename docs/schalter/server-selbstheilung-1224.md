# `server:selbstheilung_1224` : der Server holt ausgefallene Aufgaben selbst nach

**Clé** : `read_from["server:selbstheilung_1224"] = "an"`, AUS par défaut (absente). Lue par le serveur (`public.server_heilung_an()`, migration `20261224005700_server_selbstheilung_1224.sql`) et par l'écran (`src/modules/smart/admin/lesen/heilung.js`).

**Profil** : Administrator, Zeile « Zugänge und Server » in der Lage. Lesen darf nur die Leitung, wie bei der « Überwachung ». Alle anderen: nichts.

**AN**
- Eine gescheiterte Aufgabe wird nach 1, 5 und 15 Minuten nachgeholt, danach stündlich, höchstens achtmal. Immer nur eine auf einmal.
- Eine Aufgabe, die zweimal nicht gelaufen ist, wird gesehen und nachgeholt. Eine tägliche schon nach dem ersten Mal (30 Minuten).
- Ein Lauf über 30 Minuten (oder über das Dreifache seines längsten guten Laufs) wird abgebrochen und nachgeholt. Die anderen laufen weiter.
- Nach drei Versuchen ohne Erfolg steht sie rot beim Administrator: welche, seit wann, was leidet, wann der Server es wieder versucht.

**Nie von allein** : alles mit Lexoffice, und jede Aufgabe, die eine Person ausgeschaltet hat (`cron.job.active = false`). `autopilot:geld_1214` bleibt aus.

**AUS** : der Wächter läuft und tut nichts. Beim Einschalten wird nichts Altes nachgeholt.

**Grenzen** : steht pg_cron ganz, steht auch der Wächter; der Schirm sagt es nach 5 Minuten. Eine Aufgabe, die eine Edge-Funktion nur anstößt, gilt als gelungen, sobald die Anfrage in der Warteschlange liegt: ein Fehler in der Edge-Funktion selbst wird hier nicht gesehen.

**Empfehlung: an**, nach der Migration. Danach `SERVER_JOBS_NOCH_NICHT` → `SERVER_JOBS` und zwei Namen in `namen1219.js`.

**24.12., 17:40 — leichter (Migration 20261224008200)** : in der Produktion brauchte der Wächter 1,4 s je Minute. Er las für jede der 74 Aufgaben zweimal die letzten 5 000 Läufe von pg_cron. Jetzt liest er sie einmal je Durchgang. Dieselbe Frage, dieselben Grenzen, dieselben Entscheidungen. Gemessen am lokalen PostgreSQL (74 erfundene Aufgaben, 6 000 Läufe): 91 ms → 43 ms je Durchgang. In der Produktion noch nicht gemessen.
