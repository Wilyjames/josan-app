# Runbook · Schalter `postfach:lohn` (M2.reste-non-fait · 12.11.2026 · Wortlaut 525)

> « il doit egalement avoir un lohnpostfach , un unterkunftpoßfach , bref chaque profil doit avoir un postfach »
> — Klausel 525 ② ③ : ein Postfach je Profil, eine gemeinsame Hülle, drei Lesarten, jede Quelle sagt, wenn sie
> nicht antwortet (nie eine erfundene Null). Konzept : docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md (§3, §4, QCM 8 a).

Client : Hülle `src/modules/gemeinsam/postfachLogik.js` (pur) und `src/modules/gemeinsam/Postfach.jsx` ;
Lohn-Quellen `src/modules/lohn/lohnPostfach.js` ; Bildschirm `src/modules/lohn/components/LohnPostfach.jsx`,
Reiter « 📥 Postfach » in Lohn (LohnBereich.jsx, angeklebt, keine Zeile verschoben). Keine Migration : nur Lesen
über die bestehenden Türen (Klärung, Kraftstoff-Lohnabzüge, Monatsabschluss, Anträge) mit den bestehenden Rechten.
Bank : `src/__tests__/m2-reste-1112/k525-lohn-postfach.test.js`.

- **AUS** (Standard, kein Eintrag, jeder andere Wert als `"an"`) : kein Reiter, nichts ändert sich.
- **AN** : Lohn › « 📥 Postfach » (nicht für die Nur-Suivi-Rollen) mit vier Quellen : offene Klärungsfälle (Frist),
  Kraftstoff-Abzüge « vorgeschlagen », die drei Vormonate ohne Abschluss, genehmigte Urlaub/Krank der letzten
  drei Monate (lohnwirksam, schon entschieden → « erledigt », nur « Nach Zeitraum »). Jede Zeile öffnet den
  Reiter, der sie bearbeitet. Lesen allein ; kein Recht entzogen, keines hinzugefügt.

```sql
-- Stand (nur lesen)
select value ->> 'postfach:lohn' from public.app_config where key = 'read_from';
-- ZÄHLUNG (nur lesen) : was das Postfach heute zeigen würde — offene Klärungsfälle, vorgeschlagene Abzüge
select (select count(*) from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb) = 'array' then s.value::jsonb else '[]'::jsonb end) f
         where s.key = 'state:lohnklaerung' and coalesce(f ->> 'status', '') <> 'für Lohn freigegeben' and coalesce(f ->> 'verworfen', 'false') <> 'true') as klaerung_offen,
       (select count(*) from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb -> 'lohnabzuege') = 'array' then s.value::jsonb -> 'lohnabzuege' else '[]'::jsonb end) a
         where s.key = 'state:fuelreq' and a ->> 'status' = 'vorgeschlagen') as abzuege_vorgeschlagen;
-- EIN (Geste von A, nach Zustimmung des Inhabers)
update public.app_config set value = value || '{"postfach:lohn": "an"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'postfach:lohn' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.
