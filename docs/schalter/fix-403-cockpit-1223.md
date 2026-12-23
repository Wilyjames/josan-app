# `fix:403_cockpit_1223` — Cockpit zum Lesen: kein 403 mehr für Profile ohne Funktion im Netz (23.12.2026, SRV2-SCHNELL)

Ort: `public.app_config`, `key = 'read_from'`, Eintrag `"fix:403_cockpit_1223"`. Nur `"an"` schaltet ein; **geliefert: aus** (fehlt).
Nur der SERVER liest sie (Migration `20261223631000`, Rückweg in `supabase/rollback/`).

**Warum**: `netz_cockpit_teil` wird beim Öffnen von jedem Büro-Profil außer der Leitung gerufen. Wer eine Funktion im Netz hat, weiß nur der
Server; QM und LN-Manager haben keine und bekamen 403.

| aus (heute) | `"an"` |
|---|---|
| 403 (42501) für ein Konto ohne Funktion | `{"darf": false}`, sonst nichts. Der Bildschirm bleibt derselbe: kein Cockpit. |
| Konto mit Funktion: seine Antwort | dieselbe Antwort, Zeichen für Zeichen |

Kein Recht geändert, nichts geschrieben. Andere Absagen (55000, Netz ausgeschaltet) bleiben, wie sie sind.

**Reihenfolge**: zuerst die App, die `darf: false` versteht (`src/modules/tagesbericht/cockpitAlle.js`), dann die Migration, dann der Schlüssel.
Eine ältere App schriebe mit dem Schlüssel « Cockpit: nicht gelesen. »; mit der Migration allein ändert sich für sie nichts.

**Rückweg**: Schlüssel entfernen, wirkt sofort; ganz: `supabase/rollback/20261223631000_netz_cockpit_teil_ohne_403_1223_inverse.sql`.

**Empfehlung: an**, nach der App.

**Probe**: `src/__tests__/srv2-schnell2-1223/cockpit-ohne-403.test.js`.
