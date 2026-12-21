# Schalter `rechte.je_konto` (M2, 12.11.2026 — Q6)

## Worum es geht
Inhaber-Entscheid Q6 = C : « Kraftstoff schreibt die Adresse einer Baustelle nicht, außer die Leitung gibt es
EINER Person. » Heute gehen alle Rechte an ein PROFIL (`role_permissions`) : dem Profil Kraftstoff das Recht
`baustellen.adresse_bearbeiten` zu geben, gäbe es jedem Kraftstoff-Konto.

## Schalter
- `app_config.read_from["rechte.je_konto"] = "ein"` → EIN. Nur dieser Wert.
- fehlt / jeder andere Wert (« an », « aus », « EIN » …) → AUS (Standard).

## Was die Migration bringt (`20261113432720_m2_rechte_je_konto.sql`)
- KEIN neues Recht : es bleibt `baustellen.adresse_bearbeiten`.
- Tabelle `public.rechte_je_konto` (konto, recht, gegeben_von, gegeben_am, bis, grund), Schlüssel (konto, recht).
  Geschlossene Liste der gebbaren Rechte : nur `baustellen.adresse_bearbeiten` (Check + `rechte_je_konto_gebbar()`).
  Lesen : das Konto selbst und `rechte.write`. Kein direktes Schreiben.
- `rechte_je_konto_geben(konto, recht, bis, grund)` / `rechte_je_konto_beenden(konto, recht)` : nur mit
  `rechte.write` (Administrator ; die Geschäftsführung NICHT — Entscheid M2, der Inhaber kann es ändern).
  Beenden setzt `bis = now()` : die Zeile bleibt als Spur, nie ein DELETE.
- `authorize(p)` und `hat_recht_fuer(uid, p)` GEPFROPFT (nicht neu geschrieben) : nach der Rollen-Prüfung,
  Wort für Wort die der Produktion, « or rechte_je_konto_gilt_fuer(…) » — unter AUS immer nein.

## Was EIN ändert
- Ein Konto mit einer aktiven Zeile (bis leer oder künftig, Konto aktiv) hat das Recht, sein Profil nicht.
  Die Feldgruppe `app:stammdaten / baustellen_adresse` urteilt über `authorize()` : die Person schreibt die
  Adresse (PATCH 200), ihr Kollege desselben Profils nicht.
- Bildschirm : Stammdaten › Alle Rechte bekommt den Reiter « Einzelne Personen » ; im Adressen-Panel steht
  bei der Person « Freigegeben für dich ».
- Unter AUS : authorize / hat_recht_fuer / hatRecht wie heute (16 Profile × ganzer Katalog gleich, Bank A1),
  kein Reiter (DOM gleich), keine Lesung von `rechte_je_konto`, `rechte_je_konto_geben` antwortet 55000.

## Bänke
- `src/__tests__/q6-je-konto-1112/rechte-je-konto-pglite.test.js` (A1, A2, E1–E7, anon, Rollback md5).
- `src/__tests__/q6-je-konto-1112/rechte-je-konto-schirm.test.jsx` (Feld offen / grau, Reiter, AUS gleich).
- Manifest : `supabase/baseline/manifest-abweichungen.json` → `ausstehend["20261113432720"]`.

**NICHT EINSCHALTEN, BEVOR 20261113432720 LIEGT** (Staging, dann Prod).

## Zählung / Umlegen / Zurück
- Zählung (aktive Zeilen) : `select count(*) from public.rechte_je_konto where bis is null or bis > now();`
- Umlegen : `update public.app_config set value = jsonb_set(value, '{rechte.je_konto}', '"ein"', true) where key = 'read_from';`
- Zurück : `update public.app_config set value = value - 'rechte.je_konto' where key = 'read_from';`
  (die Zeilen bleiben, ohne Wirkung ; ganz zurück : der ROLLBACK oben in der Migration nimmt die Pfropfen weg,
  md5(prosrc) wieder wie vorher.)
