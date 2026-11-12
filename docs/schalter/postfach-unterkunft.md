# Runbook · Schalter `postfach:unterkunft` (M2.reste-non-fait · 12.11.2026 · Wortlaut 525)

> « il doit egalement avoir un lohnpostfach , un unterkunftpoßfach , bref chaque profil doit avoir un postfach »
> Konzept : docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md (§3 Hülle, §4 Unterkunft).

Client : Hülle `src/modules/gemeinsam/postfachLogik.js` / `Postfach.jsx` (gemeinsam mit `postfach:lohn`) ;
Quellen `src/modules/unterkunft/unterkunftPostfach.js` ; Bildschirm `src/modules/unterkunft/components/UnterkunftPostfach.jsx`,
Reiter « 📥 Postfach » in Unterkunft (UnterkunftBereich.jsx, angeklebt). Keine Migration, keine neue Lesung :
die Daten, die UnterkunftBereich schon lädt (Verträge, Zahlungen, Entscheidungen).
Bank : `src/__tests__/m2-reste-1112/k525-unterkunft-postfach.test.js`.

- **AUS** (Standard) : kein Reiter, nichts ändert sich.
- **AN** : Unterkunft › « 📥 Postfach » mit drei Quellen : Mietzahlungen (überfällig, fällig, teilbezahlt, in
  Klärung ; geplant innerhalb 7 Tagen ; bezahlt der letzten 3 Monate als « erledigt »), aktive Verträge, die in
  30 Tagen enden, entschiedene Unterkünfte ohne Buchung. Jede Zeile öffnet den Reiter, der sie bearbeitet.
  Lesen allein ; kein Recht entzogen, keines hinzugefügt.
- Nachtrag : M1.ba-05 baut « Problem melden » (state:unterkunft_probleme) — eine vierte Quelle kann dort ohne
  neue Hülle angesteckt werden.

```sql
-- Stand (nur lesen)
select value ->> 'postfach:unterkunft' from public.app_config where key = 'read_from';
-- ZÄHLUNG (nur lesen) : Zahlungen ohne vollen Eingang mit Fälligkeit bis heute
select count(*) from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb -> 'zahlungen') = 'array' then s.value::jsonb -> 'zahlungen' else '[]'::jsonb end) z
 where s.key = 'state:unterkunft_zahlungen' and coalesce((z ->> 'betragIst')::numeric, 0) < coalesce((z ->> 'betragSoll')::numeric, 0)
   and (z ->> 'faelligAm') <= to_char(now() at time zone 'Europe/Berlin', 'YYYY-MM-DD');
-- EIN (Geste von A, nach Zustimmung des Inhabers)
update public.app_config set value = value || '{"postfach:unterkunft": "an"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'postfach:unterkunft' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.
