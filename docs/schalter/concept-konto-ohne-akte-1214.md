# `concept:konto_ohne_akte_1214` — Runbook · Schalter `concept:konto_ohne_akte_1214` — Konto ohne Personalakte im Regelkreis (Konzept #253)

14.12.2026, Z1 AUTO-VERW. **Geliefert AUS** — AUS = der Leitstand von gestern, aufs Byte (nichts wird gelesen, kein Aufruf).

## Was der Schalter einschaltet
- **Administrator** · Ziel „Kein Konto ohne Personalakte, keine Dublette“ (`master:konto_akte`) : zählt zusätzlich zu den Dubletten (Regel `dokument_auffaelligkeit`) jedes aktive Mitarbeiter-Konto, das die App keiner lebenden Personalakte zuordnet.
- **Verwaltung** · Ziel „Stammdaten vollständig für jede geplante Person“ (`verwaltung:stammdaten`) : dieselben Konten — die Verwaltung sieht sie in ihrem Regelkreis.
- Die Regel ist die EINE der App (`kontenPruefung().verwaist`, `src/modules/stammdaten/kontenHotfix1213.js` : `mitarbeiter_id`, sonst E-Mail ; Testkonten und deaktivierte Konten zählen nicht) — dieselben Konten wie « Konten prüfen » in den Stammdaten. Behoben wird dort (« Mit Akte verknüpfen », Schalter `verwaltung:konten_hotfix_1213`).
- Gelesen (nur AN, nur für Administrator, Geschäftsführung, Verwaltung) : die Kontenliste (`admin-accounts` « list », dieselben Rechte wie die Stammdaten) und die Akten (`app:stammdaten`). Abgelehnt oder Fehler → „nicht gemessen“ für diese Quelle, nie „0 Fälle“.
- Ein Fall trägt nur die Konto-ID : kein Name, keine Adresse, kein Akteninhalt.

## Pose
Keine Migration. Front ausrollen, dann einschalten :
```sql
update public.app_config set value = value || '{"concept:konto_ohne_akte_1214": "an"}'::jsonb where key = 'read_from';
```
## Rückweg
Schalter aus (`value - 'concept:konto_ohne_akte_1214'`) : der Leitstand von gestern. Nichts wurde geschrieben, nichts ist zurückzunehmen.

Code : `src/modules/verwaltung/kontoOhneAkte1214.js` ; je eine bestehende Zeile in `zwillingRegler/leitstand/ziele.js` (25, 54, 225) und `laden.js` (13, 126, 138).
Bank : `src/modules/verwaltung/__tests__/konto-ohne-akte-1214.test.js`. Relevés : `docs/releves/konto-ohne-akte-1214/` (`node scripts/konto-akte-1214/captures.mjs`).
