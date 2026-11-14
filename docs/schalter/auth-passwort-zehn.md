# Schalter `read_from["auth:passwort_zehn"]` — Passwort mindestens 10 Zeichen auch in der App

A.u-app3, Wagen d (a/u-app3-d-1111), 11.11.2026. Keine Migration, kein Edge, nur Client (`src/legacy/App.jsx`).
Faute : T-02 (M2.audit-transverse, MAJEURE) — die zwei Wege in App.jsx, die das Passwort ändern (Passwort-Fenster ≈ l.3602,
Profil ≈ l.21651), nahmen 6 Zeichen an ; der Anmelde-Weg verlangt 10.

## Was der Schalter tut
| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : mindestens 6 Zeichen, Meldung « Passwort: mindestens 6 Zeichen ». |
| `"an"` | mindestens 10 Zeichen, Meldung « Passwort: mindestens 10 Zeichen ». |

Warum ein Schalter : die Regel macht für ein Profil weniger möglich (ein kürzeres Passwort wird abgelehnt) — PROTOKOLL §5.
AuthGate.jsx und ProfilMaquette.jsx (selber Banc M2) gehören ihren Trägern ; beim Umlegen müssen sie dieselbe Regel tragen.

## Bank
`src/__tests__/u-app3-1111/t02-passwort-plancher-schalter.test.js` : Regel des M2-Bancs auf App.jsx ; AUS → 7 Zeichen gehen durch, AN → abgelehnt, 10 gehen immer.

## Umlegen (zuerst Staging, dann Prod)
```sql
update public.app_config set value = value || '{"auth:passwort_zehn":"an"}'::jsonb where key = 'read_from';
```
## Zurück
```sql
update public.app_config set value = value - 'auth:passwort_zehn' where key = 'read_from';
```
