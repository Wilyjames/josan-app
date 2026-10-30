# ERGEBNIS K4 · Kapitel 06 (Phase A)

- Punkte: **18** (K06.1–K06.17, dazu 13b)
- **GRÜN 17 · ROT 0 · FRAGE 1 (K06.13b Sprache)**
- Bänke:
  - `k4-k06-ma-app`: EXIT 0 (16 grün, 1 `it.fails` = FRAGE K06.13b)
  - `w4/rls-lesen-smoke-pglite` (bestehend, K06.17): EXIT 0 (8/8)
- Hinweise:
  - K06.3: Der Schicht-Chat öffnet den Reiter, nicht den Faden der Schicht; das wird in Phase B geprüft.
  - Der Kaltstart (≈ 13,9 s) ist bekannt und bleibt außerhalb des Katalogs.
- Fix-Zweige: keine.

## Phase B · Schirm auf Staging (30.10.2026)

| Bank grün | Schirm grün | GRÜN (beides) | ROT | FRAGE | n/a | blockiert |
|---|---|---|---|---|---|---|
| 17 | 9 | **9** | 1 | 2 | 3 | 3 |

- GRÜN (beides): K06.1, .5, .6, .8, .9, .10, .11, .12, .16.
- ROT: K06.17 — die MA-Sitzung liest `state:ist`, `state:verf` und `state:conf` ungefiltert (`supabase/migrations/20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql:110`, Aufwand M).
- FRAGE: K06.13b (F1, Sprache), K06.4 (F2, „Nichts offen“ trotz offener Aushänge).
- n/a (Schreibverbot): K06.7, K06.13, K06.14.
- blockiert (Testbestand, kein Konto mit Schicht heute): K06.2, K06.3, K06.15.
- Kaltstart: K29.29 trat in 9 Anmeldungen nicht auf.
- Angelegt: 1 Urlaubsantrag TEST-COCKPIT.

## Questions au propriétaire

- F1 (K06.13b) : La description dit que le Mitarbeiter règle sa **langue** dans son profil, mais l'application ne parle qu'allemand depuis le 26.10.2026. Faut-il retirer « langue » de la description, ou le choix de langue revient-il ?
- F2 (K06.4) : Sur l'écran « Heute », le bloc « DEINE LAGE » affiche « Nichts offen » alors que, juste en dessous, trois affiches restent « noch nicht bestätigt ». Les affiches non confirmées doivent-elles compter comme points ouverts dans la Lage ?
