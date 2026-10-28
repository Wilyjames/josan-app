# R3.5 · Perf — RENDU

Branche `fix/r35-perf` (von `origin/integration/r34` @ `ef828f07d`). Kein PR, kein Deploy.

## (1) planFolger nur mit Plan-Schreibrecht · planFolger und LN-Menü auf Köpfen

| Commit | Inhalt | Test (rot ohne Korrektur) |
|---|---|---|
| `bd0aa6167` + Korrektur in diesem Commit | planFolger läuft nur, wenn das Profil `plan.write` hat (Tabelle `role_permissions`); ohne Recht weder Lauf noch Katalog-Lesung, und die Menü-Köpfe erfahren „springt“. Rechte noch nicht gelesen oder Profil unbekannt: wie bisher. **Korrektur:** `bd0aa6167` fragte `hatRecht` ohne Profil, das Profil-Standardwert von `rechte.js` wird von der App nie gesetzt (alle Profile hätten nicht mehr abgeleitet); das Profil kommt jetzt aus `wer` (`drole|konto`, App.jsx) | r35-planfolger-ohne-planrecht (①, ⑥) |
| dieser Commit | planFolger vergleicht auf den **Köpfen** (`koepfeAbgleich`): `nachfuehrenLetzte` und `letzterStand` lesen nur Kopffelder; die Abkürzung „Inhalt gleich“ (`pruefe`, liest `felder`/`tabellen`) ist abgeschaltet, die R3.4-Regel entscheidet (Plan nicht geändert → nichts geschrieben; geändert → die Tür `nachfuehren` mit Relecture/CAS wie bisher). Die erste Köpfe-Lesung des Menüs teilt die Lesung des planFolgers (eine RPC statt Köpfe + Katalog) | r35-planfolger-auf-koepfen (die 4 Fälle von r34-planfolger-nur-planaenderung auf Köpfen: gleiche Schreibungen, Autoren, Zeiten, IDs), r34-koepfe-teilen-mit-planfolger ① (eine RPC) |

Ohne `plan.write` (Tabelle 20260912140000): statistiker, verwaltung, lohn, projektmanager, unterkunft, fahrgemeinschaft, qm (und mitarbeiter).

### Bank (15-s-Ruhefenster, 1. und 2. Start; Menü s / Ruhe s / MB bis Ruhe; vorher = `e170fc895`)

| Profil | vorher 1. Start | nachher 1. Start | vorher 2. Start | nachher 2. Start |
|---|---|---|---|---|
| master | 2.6 / 8.0 / 8.4 | 2.7 / 10.3 / 8.2 | 2.4 / 7.8 / 8.5 | 2.3 / 9.0 / 8.2 |
| chefin | 2.6 / 8.0 / 8.4 | – | 2.3 / 7.7 / 8.5 | – |
| teamleiter | 2.5 / 7.9 / 8.4 | – | 2.2 / 7.6 / 8.5 | – |
| einsatzleiter | 2.6 / 8.0 / 8.4 | 2.7 / 10.0 / 8.2 | 2.3 / 7.7 / 8.5 | 2.3 / 4.5 / 0.4 |
| statistiker | 2.6 / 8.0 / 8.4 | – | 2.4 / 7.7 / 8.5 | – |
| kraftstoff | 2.6 / 7.9 / 8.4 | – | 2.2 / 7.6 / 8.5 | – |
| fuhrpark | 2.5 / 7.9 / 8.4 | – | 2.2 / 7.6 / 8.5 | – |
| verwaltung | 2.6 / 8.0 / 8.4 | 2.6 / 4.9 / 0.4 | 2.2 / 7.6 / 8.5 | 2.2 / 4.5 / 0.4 |
| lohn | 2.4 / 7.8 / 8.4 | – | 2.3 / 7.7 / 8.5 | – |
| material | 2.6 / 8.0 / 8.4 | – | 2.6 / 8.0 / 8.5 | – |
| lnb | 2.9 / 8.6 / 8.4 | 2.7 / 10.0 / 8.2 | 2.4 / 7.8 / 8.5 | 2.3 / 9.0 / 8.2 |
| projektmanager | 2.6 / 8.0 / 8.4 | – | 2.3 / 7.6 / 8.5 | – |
| unterkunft | 2.6 / 8.0 / 8.4 | – | 2.5 / 7.9 / 8.5 | – |
| fahrgemeinschaft | 2.8 / 8.2 / 8.4 | – | 2.6 / 7.9 / 8.5 | – |
| qm | 2.7 / 8.1 / 8.4 | 2.7 / 9.1 / 8.2 | 2.5 / 7.9 / 8.5 | 2.4 / 8.8 / 8.2 |
| mitarbeiter | 2.6 / 14.2 / 8.3 | – | 2.5 / 7.1 / 8.4 | – |

- Kein Profil liest beim Start mehr den ganzen Katalog (`state:dokumente` 8,2 MB): beim 1. Start eine geteilte Köpfe-Lesung (planFolger + Menü), ohne planFolger nur die Köpfe des Menüs (LN-Profile) oder nichts.
- Die Bank-Welt hat synthetische Dokumente **ohne `tabellen`**: dort sind Köpfe ≈ Katalog (8,0 statt 8,2 MB), der Gewinn zeigt sich erst in einer Welt in Prod-Größe — das ist Punkt (2). Staging (Deploy): Köpfe 4,52 statt 10,70 M Zeichen (−58 %) → Prod erwartet ≈ 1,9 statt 4,4 MB für master, chefin, teamleiter, lnb, qm, einsatzleiter, kraftstoff, fuhrpark, material beim 1. Start, und 0,4 MB ab dem 2. Start für alle ohne LN-Menü.
- verwaltung (und die übrigen ohne `plan.write`): 0,4 MB, Ruhe 4,9 s schon beim 1. Start.
- 0 Schreibungen ohne Geste bei allen gemessenen Profilen.
