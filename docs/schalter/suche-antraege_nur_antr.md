# Schalter `suche:antraege_nur_antr` — die Lupe zeigt Anträge nur dem Profil mit der Ansicht „Anträge“

11.11.2026 · F95 = P082-3 (Entscheidung Nr. 20, `CHEFS-1111/DECISIONS-1111.md`: „À FERMER derrière AUS“).
Client `src/lib/globalSuche.js` (`ANTRAEGE_NUR_ANTR_SCHALTER`, `sucheAlles`). Keine Migration.
Bank: `src/__tests__/parcours-082-1111/suche-zeigt-fremde-antraege.test.js`.

## Was der Schalter tut

Die Lupe (`sucheAlles`) durchsucht die Anträge (Name, Art, Detail, Grund). Bisher für jedes Profil: ein Profil ohne
die Ansicht `antr` (z. B. Materialwirtschaft) sah den Treffer ausgegraut — mit Name, Art und GRUND des Antrags
eines anderen.

- Schalter AUS (Standard, kein Eintrag): wie bisher. Nichts ändert sich.
- Schalter EIN: die Anträge werden nur gelesen, wenn `allow` die Ansicht `antr` enthält. Ein Profil ohne diese
  Ansicht findet keinen Antrag mehr, auch nicht über den Grund. Die Person selbst (Stammdaten) bleibt auffindbar.

Der Schalter verkleinert, was ein Profil sieht (PROTOCOLE §5) — darum AUS geliefert; A schaltet nach Beweis.
Kein Recht in der Matrix wird geändert; die Daten selbst schützt der Server (Lot L).

## Einschalten

Reihenfolge: Code in Produktion → Schalter Staging → Beweis → Schalter Produktion.

```sql
update public.app_config set value = value || '{"suche:antraege_nur_antr": "an"}'::jsonb where key = 'read_from';
```

Wirkt ohne Deploy: der Client liest `read_from` alle 5 Minuten neu.

## Zurück

```sql
update public.app_config set value = value - 'suche:antraege_nur_antr' where key = 'read_from';
```

Nach höchstens 5 Minuten ist die Lupe wieder die von vorher. Keine Daten wurden geschrieben, nichts ist zu reparieren.

## Beweis

- Bank (rot vor der Korrektur, grün danach): `npx vitest run src/__tests__/parcours-082-1111/` — AUS = ausgegrauter
  Treffer wie bisher; EIN = kein Treffer für ein Profil ohne `antr`, Treffer mit Sprung für ein Profil mit `antr`.
- Am Bildschirm (lokal): Profil Materialwirtschaft, Lupe › Name eines Mitarbeiters mit offenem Antrag →
  AUS: Zeile „… — Urlaub / Abwesenheit · Antrag“ ausgegraut; EIN: nur die Zeile „Mitarbeiter“.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5602` (`GlobalSearch`).
