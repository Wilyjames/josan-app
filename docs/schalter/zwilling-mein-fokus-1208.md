# Schalter `zwilling:mein_fokus_1208` — Mein digitaler Zwilling · Fokus + Büro-Breite

08.12.2026, Hotfix M3. `read_from`, **Server und Client**. Standard **AUS**. Migration
`20261208034000_zwilling_mein_fokus.sql`, Inverse `supabase/rollback/20261208034000_zwilling_mein_fokus_inverse.sql`.
Voraussetzung: `20261204201990`, `20261207210500`, `20261125200000`.

## Befund (Aufnahmen der Eigentümerin, 08.12)
1. **Routing** — « Vom Netz gestartete Schritte » (Mein digitaler Zwilling **und** Mein Tagesbericht, dieselbe Quelle
   `netz_schritt_ende_meine`) zeigt einen Motor-Vorgang dem `traeger`, der beim **Öffnen** des Vorgangs eingefroren wurde
   (Träger der Funktion an jenem Tag). Er wird nie neu gelesen: wer eine Funktion an dem Tag trug oder vertrat, behält
   deren Schritte für immer; der heutige Träger sieht sie nicht. « Meine Schritte » folgt dagegen den Funktionen **von heute**
   → Widerspruch « Heute liegt nichts bei dir » über 7 Schritten.
2. **Breite** — alle Schirme des Moduls tragen `.tb-modul[data-design]`; die Modul-Feuille begrenzt sie auf
   `max-width: var(--tbd-breite)` = 1200 px, zentriert (die Ressort-Bande richtet sich danach). Andere Büro-Schirme
   (Lage, Leitstand …) nehmen die ganze Breite von `.content`.

## AUS
Die App von vorher, Byte für Byte: Server = Rümpfe von `20261207210500` + je eine Zeile « -- lot MF » ohne Wirkung;
Client: kein Attribut, keine Feuille, kein neuer Aufruf.

## AN
- **Server**: `netz_schritt_ende_meine` zeigt einen offenen Motor-Vorgang, wenn der **heutige** Träger seiner Funktion
  (Inhaber oder Vertretung nach D1) ich bin, oder wenn ich Mitglied seines Profils / einer offenen Teil-Aufgabe bin (Los SP,
  unverändert). Felder zusätzlich: `via` (`funktion`|`profil`), `funktion` (Name). `netz_schritt_erledigt`: auch der heutige
  Träger darf schließen (eingefrorener Träger, Leitung, Profil-Mitglied wie bisher; sonst 42501).
  Funktion heute ohne Träger: der Schritt erscheint niemandem über die Funktion (der Motor eskaliert wie bisher).
- **Client**: « Mein digitaler Zwilling » = Fokus-Ansicht (volle Breite, Kacheln Offen/Überfällig/Heute fällig/Diese Woche
  zählen genau das Gelistete, Karten je Vorgang nach Frist, leichtes « Erledigt », Weitergeben im Menü).
  Mein Tagesbericht, Digitaler Zwilling (Ressort, alle Reiter), Tagesbericht · Stand: `data-breit` + Feuille → volle Breite,
  Ressort-Bande ohne Zentrierung, Kontextspalte von Mein Tagesbericht ab 1440 px breiter.

## Allumage / Retour
```sql
insert into public.app_config (key, value) values ('read_from', '{"zwilling:mein_fokus_1208": "an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value;
-- Retour
update public.app_config set value = value - 'zwilling:mein_fokus_1208' where key = 'read_from';
```
Comptage à blanc : `zaehlen.sql` (lecture seule, comptes par profil avant / après). Keine Lohn-Tabelle gelesen, kein Betrag geändert.

## Nachtrag 08.12 — `20261208034100` (gleicher Schlüssel): nur das AKTIVE Profil
Prod-Zählung: alle offenen Vorgänge haben « eingefrorener Träger = heutiger Träger » — die Ursache der Aufnahme ist also
**nicht** der eingefrorene Träger. Der Code hat **keinen** Rückfall auf Master/GF (D1: Inhaber, sonst Vertretung, sonst
niemand). Zweiter Weg von `netz_schritt_ende_meine`: das **Profil** des Schritts (Los SP); Mitglied ist jedes aktive
Dispo-Konto, dessen `drole` **oder `droles`** (Nebenprofile) das Profil enthält. Ein Büro-Konto mit vielen Nebenprofilen
bekommt so die Schritte von Fuhrpark, Kraftstoff, Material, LNB …
Unter AN zählt im Zwilling nur noch das **aktive** Profil (`drole`); Funktionsweg (heutiger Träger) unverändert. Glocken,
« Erledigt »-Recht, Aufgaben: unverändert. Diagnose: `porteur.sql` (Weg je Konto-Profil, Träger je Funktion, Nebenprofile).
Inverse: `supabase/rollback/20261208034100_zwilling_mein_fokus_profil_aktiv_inverse.sql` — Rückbau-Reihenfolge: zuerst 034100, dann 034000.

## Nachtrag 2 — `20261208034200` (gleicher Schlüssel): « Meine Schritte » ebenso
`tagesbericht_mein_zwilling_profil_schritte` (Profil-/Teil-Weg von « Meine Schritte ») zählt unter AN nur noch das
**aktive** Profil (`drole`), wie die Liste der Motor-Schritte. Funktionsweg unverändert (Inhaber oder D1-Vertretung des
Tages = die Funktions-Etiketten im Kopf). AUS: Rumpf von `20261208021500` + 4 Zeilen « -- lot MZF » ohne Wirkung.
Inverse: `supabase/rollback/20261208034200_zwilling_meine_schritte_profil_aktiv_inverse.sql` (zuerst 034200, dann 034100, dann 034000).
