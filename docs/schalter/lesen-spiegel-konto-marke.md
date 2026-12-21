# Schalter `read_from["lesen:spiegel_konto_marke"]` — der lokale Spiegel trägt den Namen seines Kontos

TRAIN 42 (C11, couloir AUTH), 14.11.2026. Keine Migration, kein Edge, nur Client (`src/AuthGate.jsx`, `spiegelKontoPruefen`, zwischen den Marken `C11-START` und `C11-ENDE` auf der Importzeile : AuthGate.jsx wird nach Zeilennummern zitiert, keine Zeile kam hinzu).
Bank : `src/__tests__/auth-1114/c11-spiegel-konto-marke.test.js`.

## Befund
AuthGate leert den Spiegel `spiegel:*` beim gesehenen Abgang (SIGNED_OUT, `josan:sitzung-tot`), `storage.js#werteKontoAngleichen` wenn es das vorige Konto im Speicher kennt. Browser ohne gesehenen Abgang geschlossen, am nächsten Tag meldet sich ein ANDERES Konto an : der Speicher beginnt leer, niemand leert den Spiegel, Konto B kann offline den Spiegel von A lesen.

## Was der Schalter tut
| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : kein Lesen, kein Schreiben, kein Leeren. |
| `"an"` | der lokale Schlüssel `spiegel-konto` trägt die uid des Spiegels. Bei jeder gesehenen Identität : gleiche uid → nichts ; andere uid → `spiegelVergessen()` + `kontoWerteVergessen()` VOR dem Lesen von B, dann neue Marke ; noch keine Marke (erster Start nach dem Einschalten) → markieren, nichts leeren. Ohne `localStorage` oder bei einem Fehler : kein Wurf. `ausstand:*` bleibt immer (Doktrin B). |

Hinweis Diagnose : der Schlüssel `spiegel-konto` steht in `modules/diagnose/sammler.js` auf der Liste der nicht erhobenen Schlüssel (Zeile bei Fenster DIAG).

## Umlegen (zuerst Staging, dann Prod)
```sql
update public.app_config set value = value || '{"lesen:spiegel_konto_marke":"an"}'::jsonb where key = 'read_from';
```
Rückweg : `update public.app_config set value = value - 'lesen:spiegel_konto_marke' where key = 'read_from';` — der Client liest `read_from` alle 5 Minuten neu. Die Marke bleibt liegen und schadet nicht.
Wert, den der Code liest : `"an"` (`git grep "lesen:spiegel_konto_marke"`). ETAT-CIBLE-Zeile : bei A.mig anzulegen.
