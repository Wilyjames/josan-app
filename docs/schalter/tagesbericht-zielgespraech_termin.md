# tagesbericht:zielgespraech_termin

**Schlüssel:** `app_config.read_from["tagesbericht:zielgespraech_termin"]` — nur `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert = **AUS**. Wirkt nur zusammen mit `tagesbericht:modul`, `tagesbericht:ziele` und `tagesbericht:zielgespraech` = `"an"`.
**Eigener Schlüssel**, weil `tagesbericht:zielgespraech` in Produktion schon AN ist: der Deploy ändert dort nichts.
**Leser:** nur der Client — `src/modules/tagesbericht/schalter.js` (`tagesberichtZielgespraechTerminAn()`), gelesen von `components/ZielgespraecheTeam.jsx` (Karte eines Zielgesprächs). Kein Server liest ihn → kein Eintrag in `ETAT-CIBLE.json`. Keine Migration.

## Warum

Konzept v7 §4 „B“ (Zielgespräch: Termin des Fadens zu zweit, schon am Server, neutraler Titel) und „E“; Befehl des Inhabers 26.11. Die Server-Funktion `public.dispo_chat_termin_anlegen(p_faden, p_id, p_titel, p_beginn, p_ort)` (`20261108240400`) gab es, aber keine Maske rief sie.

## AUS

- Die Karte des Zielgesprächs wie gestern, **dieselben Bytes** (Prüfstand `zielgespraech-termin.test.jsx` ①); kein Laden des Team-Moduls.

## AN

- In der Karte eines **geplanten** Zielgesprächs, nur für die GF, die es eröffnet hat (`eigen_gf`): „Termin vorschlagen“ → Datum (DatumFeld, vorbelegt mit dem Datum des Gesprächs), Uhrzeit, Ort (≤ 60 Zeichen) → „Termin senden“.
- Der Termin entsteht im **Faden zu zweit** GF ↔ Person des Dispo-Teams, nach der Regel der App (`umfrageFaden`, `dispo:dm:<a>:<b>`, Profil-Ids sortiert), mit dem **neutralen, festen Titel „Gespräch“** — nie „Zielgespräch“, nie ein Inhalt.
- Der Server urteilt (Mitglied des Fadens, −1 Tag … +365 Tage, 20 Termine je 24 h); die Kennung ist stabil (Doppelklick = ein Termin). Das Zielgespräch selbst wird nicht verändert (keine Op, keine zusätzliche Glocke). In der Demo wird nichts gesendet.
- Kein neues Recht, keine Tabelle; kein Bezug zu Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel.

## Beweise

- `src/modules/tagesbericht/__tests__/zielgespraech-termin.test.jsx` — AUS = gestern, AN nur für die eröffnende GF, Faden = Regel der App, Aufruf mit „Gespräch“, Grenzen, Server-Ablehnung, Demo.

## Einschalten / Rückweg

```sql
update public.app_config set value = value || '{"tagesbericht:zielgespraech_termin":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value || '{"tagesbericht:zielgespraech_termin":"aus"}'::jsonb where key = 'read_from';
```
Wirkung im Client nach höchstens 5 Minuten. Gesendete Termine bleiben im Faden (dort absagbar).
