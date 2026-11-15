# Runbook · Schalter `plan:sicht_pro_zelle` — der Server-Richter liest state:wa_ohne, Zelle für Zelle (P3 P89)

15.11.2026, A.mig (Lauf 4, Zug 42). Migration `20261113433810_p89_schicht_sicht_pro_zelle.sql`
(Quelle M3.plan-b, Entscheid M6.ctrl 14.11 18:33Z : Schalter AUS).

Befund : `public.schicht_sicht_fuer_ma` (20261107138000) liest den Versand nur pro Woche und Name
(`state:wa`, Schlüssel `<tag>_<name>`). Der Client urteilt pro Zelle : `state:wa_ohne[<schlüssel>]`
(20261113432940) listet die Zellen OHNE Empfänger beim Versand. Der Server ignorierte die Liste und sagte
« erhalten », wo der Client « nie erhalten » sagt — und der Server hat das letzte Wort
(woche_bestaetigen, rpc_schicht_antwort, trg_05).

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute, Byte für Byte der Richter von 20261107138000
  (Bank ① : gleiche Antwort mit und ohne 433810, mit und ohne Liste).
- EIN (`"an"`) : eine Schicht, deren Zellen dieses Mitarbeiters an diesem (Block, Tag) ALLE in
  `state:wa_ohne` stehen, oder deren Liste veraltet ist, heißt `nie_gesendet` : nicht bestätigbar.
  Leere oder unlesbare Liste : nichts ändert sich. Keine Daten, keine Rechte, kein Lohn berührt.

Es ändert, was bestätigt werden kann : deshalb AUS geliefert ; Einschalten nur mit Satz des Inhabers.

## Einschalten
```sql
update public.app_config set value = value || '{"plan:sicht_pro_zelle": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
```sql
update public.app_config set value = value - 'plan:sicht_pro_zelle' where key = 'read_from';
```

## Beweis
Bank : `src/__tests__/a-mig-1115/p89-sicht-pro-zelle-pglite.test.js` (AUS = 138000 ; EIN : gelistete Zelle,
zwei Zeilen am selben Tag, veraltete / leere / unlesbare Liste, anderer Mitarbeiter ; Körper Byte für Byte).
