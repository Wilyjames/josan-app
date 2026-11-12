# Runbook · Schalter `kraftstoff:wochen_archiv` (M2.reste-non-fait · 12.11.2026 · Wortlaut 523 ①)

> « pour le krafstoß il doit avoir un dossier pour les mitarbeiter qui archive leurr consomation de carburant par
> semaine avec leur estimation » — Klausel 523 ① : eine Akte je Mitarbeiter, eine Woche (KW) je Zeile, Schätzung,
> Ausgezahlt, Rest, Abweichung, außerhalb des Plans je Motiv ; jede vergangene Woche ist festgeschrieben, die
> laufende lebt.

Client : `src/modules/kraftstoff/wochenArchiv.js` (Regel, pur), `src/modules/kraftstoff/repository.js`
(`wochenArchiv`, `wocheArchivieren`, Dateiende), `src/modules/kraftstoff/components/KraftstoffDossier.jsx`
(Leitstand › Verbrauch ; MA : Profil « Meine Woche » und Telefon TankMa).
Server : Migration `20261112421500_m2_kraftstoff_wochenarchiv.sql` (vorläufiger Name, Nummer bei A.mig).
Bänke : `src/__tests__/m2-reste-1112/k523-1-kraftstoff-wochenarchiv.test.js`,
`src/__tests__/m2-reste-1112/k523-1-wochenarchiv-server-pglite.test.js`.

- **AUS** (Standard, kein Eintrag, oder jeder andere Wert als `"an"`) : kein neues Element am Bildschirm, die Tür
  `wocheArchivieren` lehnt ab (« nicht eingeschaltet »), der Server-Trigger lässt NEW unverändert. Die Teil-Spec
  `wochenArchiv` der MA-Sicht ist gesetzt, aber ohne Archiv ist nichts zu lesen.
- **AN** : Leitstand › Verbrauch zeigt « Kraftstoff-Dossier je Mitarbeiter — Wochenarchiv » ; die Kraftstoff-Leitung
  (Schreibrecht „Kraftstoff“) schreibt mit « Abgelaufene Wochen archivieren » jede abgelaufene, noch nicht
  archivierte Woche fest. Der Mitarbeiter sieht « Meine Wochen · Kraftstoff (Archiv) » — nur seine Zeilen
  (Server-Projektion). Eine archivierte Woche wird nie neu berechnet und nie überschrieben : die Tür lehnt ab, der
  Server setzt eine gelöschte oder geänderte Zeile wieder ein (nichts wird abgewiesen).
- Kein Recht wird entzogen. Keine bestehende Zeile wird umgeschrieben.

```sql
-- ZÄHLUNG (nur lesen, für A) : wie viele Wochen / Zeilen liegen im Archiv ?
select count(distinct e ->> 'weekTag') as wochen, count(*) as zeilen
  from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb -> 'wochenArchiv') = 'array'
                                                   then s.value::jsonb -> 'wochenArchiv' else '[]'::jsonb end) e
 where s.key = 'state:fuelreq';
-- Stand des Schalters (nur lesen)
select value ->> 'kraftstoff:wochen_archiv' from public.app_config where key = 'read_from';

-- EIN (Geste von A, nach Zustimmung des Inhabers)
update public.app_config set value = value || '{"kraftstoff:wochen_archiv": "an"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'kraftstoff:wochen_archiv' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu. Reihenfolge : erst die Migration (staging, dann prod), dann EIN.
