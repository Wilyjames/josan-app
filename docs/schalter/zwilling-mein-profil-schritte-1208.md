# Schalter `zwilling:mein_profil_schritte_1208` — Profil-Schritte in « Mein digitaler Zwilling »

08.12.2026, M3-DF. `read_from`, **Server und Client**. Standard **AUS**. Migration
`20261208021500_zwilling_mein_profil_schritte.sql`, Inverse `supabase/rollback/20261208021500_zwilling_mein_profil_schritte_inverse.sql`.
Voraussetzung: `20261205112300`, `20261206120500` (Los 1), `20261207070500` (Los 2), `20261208021000`.

## Befund (Frage der Eigentümerin « zeigt es das in Mein digitaler Zwilling? ») — **nein**
`tagesbericht_mein_zwilling_lesen` behält in « Meine Schritte » nur Schritte, deren **Funktion** heute meine ist (Inhaber oder
Vertretung D1). Ein Schritt an ein **Profil** (Los 1) oder an **Teile** (Los 2) erscheint nur beim Träger der Funktion; ein
Profil-Mitglied sieht ihn nicht (es sieht ihn in « Meine Aufgaben » und, für Motor-Schritte, in « Vom Netz gestartete Schritte »
unter `netz:schritt_profil_1207`). Ein Mitglied ohne Funktion heute bekommt den leeren Zustand. Schritte mit Teilen sieht
**niemand** dort (die Aufgabe eines Teils hat die id `…:folge_<n>:teil_<k>`). Die Frist dort ist die rohe `deadline` der Aufgabe.

## AUS
Die App von vorher, Byte für Byte (Server: Rumpf von `20261205112300` + Zeilen « -- lot MZP » ohne Wirkung; Client: dieselben
Bildschirme, kein neuer Block, kein neuer Aufruf).

## AN
- **Server**: « Meine Schritte » erhält zusätzlich (Feld `via`: `profil` | `teil`) die offenen Ketten-Schritte, deren Schritt
  meinem Profil gegeben ist (`netz_profil_traegt`, Los 1 AN) oder deren **Teil** meinem Profil gegeben ist (Los 2 AN; Aufgabe
  des Teils, `teil`, `teile_anzahl`) — auch **ohne** Funktion heute. Dieselben offenen Zustände, dieselben Ausschlüsse
  **Lohn / Geld** (bleiben Stufe 1), dasselbe « naechster ». Nie doppelt mit einem Schritt meiner Funktion.
- **Frist**: mit `netz:frist_mindest_1208` AN die effektive Frist; sonst die `deadline`.
- **Client** (Standard- und Premium-Darstellung): Zusatz « · über Profil » / « · Teil k/n »; kein leerer Zustand, wenn
  Profil-Schritte da sind; darunter der Block « Vom Netz gestartete Schritte » (Motor-Schritte inkl. Profil, Knopf « Erledigt »),
  nur wenn auch `zwilling:schritt_ende_1204` AN. Kein neues `import()` (statischer Import, derselbe Bündel-Teil).
- Gesten unverändert (`tagesbericht_ablauf_weitergabe_eintragen` mit ihren Server-Kontrollen, Profil und Teile inklusive).

## Grenzen
- Der Träger der Funktion eines Schritts **mit Teilen** sieht ihn weiterhin nicht in « Meine Schritte » (nicht in diesem Los).

## Lieferzustand: AN (Regel der Eigentümerin vom 08.12)
Server und Client lesen denselben Schlüssel in `read_from`; `zwilling:schritt_ende_1204` und `netz:schritt_profil_1207` sind in
Prod schon AN (Block der Motor-Schritte). Lohn/Geld-Schritte erscheinen nicht; kein Lohnbetrag gelesen oder geändert.
```sql
-- Allumage
insert into public.app_config (key, value) values ('read_from', '{"zwilling:mein_profil_schritte_1208": "an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value;
-- Retour
update public.app_config set value = value - 'zwilling:mein_profil_schritte_1208' where key = 'read_from';
```

## Zählung Prod (08.12, nur Lesen)
30 offene Ketten-Schritte; ihre eingefrorenen Kopien tragen **noch kein** `profil` (Ketten vor der Profil-Verteilung geöffnet; 17
davon Lohn/Geld) → beim Allumage **0** zusätzliche Zeilen in « Meine Schritte ». Neue Ketten aus den verteilten Vorlagen tragen das
Profil und erscheinen dann bei jedem aktiven Mitglied. Der Block « Vom Netz gestartete Schritte » zeigt dieselbe Liste wie
« Meine Ablauf-Schritte » (`netz_schritt_ende_meine`, Profil inklusive) — keine neue Berechtigung.

## Zurück
Schlüssel AUS (sofort). Inverse nur falls nötig (55000 solange AN; vor der Inverse von 021000).

## Bank
Server: `src/modules/tagesbericht/__tests__/netz-vorgang-frist-1208-pglite.test.js` ⑤. Client:
`src/modules/tagesbericht/__tests__/mein-profil-schritte-1208.test.jsx`.
