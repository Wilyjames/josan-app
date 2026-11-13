# Runbook · Schalter `geraet:berechtigungen` (M2.reste-non-fait · 12.11.2026 · Wortlaut 460)

> « Ameliore la gestion des anforderung de lapp egalement..appareil foto , micro etc..la gestion des autorisation
> pour le meilleurs fonctionement » — Klausel 460 : eine Tür, die erst fragt, wenn es gebraucht wird (nie beim
> Start), vorher sagt wozu, drei Zustände unterscheidet (erlaubt, abgelehnt, noch nicht gefragt), Unbekanntes nie
> als Ablehnung nimmt, den Grund einer abgeschalteten Funktion nennt und auf einem Bildschirm zeigt, was das Gerät
> erlaubt hat, mit dem Weg zum Ändern (Browser und installierte App).

Client : `src/modules/geraet/berechtigungen.js` (Tür : `zustandLesen` fragt nichts, `anfragen` nur auf eine Geste),
`src/modules/geraet/GeraeteBerechtigungen.jsx` (Liste Kamera, Mikrofon, Standort, Mitteilungen), angeklebt in
`src/modules/notifications/components/PushOptIn.jsx` (Karte « Benachrichtigungen » von MA- und Dispo-Konto).
Keine Migration, kein Recht. Bank : `src/__tests__/m2-reste-1112/k460-geraete-berechtigungen.test.js` (Gerät simuliert).

- **AUS** (Standard) : nichts ändert sich.
- **AN** : unter « Benachrichtigungen » die Liste « Was dieses Gerät der App erlaubt » ; « Erlauben … » zeigt erst den
  Zweck, « Jetzt fragen » fragt das Gerät ; abgelehnt → Grund und Weg zum Ändern.
- Rest (nicht in diesem Lot) : die bestehenden Türen (material/kamera.js, chat/sprache/aufnahme.js,
  assistent/stimme.js) fragen weiter selbst ; sie können `zustandLesen` / `abgeschaltetGrund` von hier lesen.

```sql
-- Stand (nur lesen)
select value ->> 'geraet:berechtigungen' from public.app_config where key = 'read_from';
-- EIN (Geste von A, nach Zustimmung des Inhabers)
update public.app_config set value = value || '{"geraet:berechtigungen": "an"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'geraet:berechtigungen' where key = 'read_from';
```
Zählung : keine Daten (rein am Gerät).
