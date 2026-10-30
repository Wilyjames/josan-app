# ERGEBNIS K4 · Kapitel 20 (Phase A, lokal, Basis `ad11ace5f`)

17 Punkte: **14 GRÜN · 2 ROT · 1 FRAGE**.
Bank `src/__tests__/cockpit/k4-k20-controlling.test.js`: EXIT=0 (15 bestanden, davon K20.15 als Stand der FRAGE ; 2 `it.fails` = ROT gefunden).

- ROT K20.7 — `src/modules/statistik/logic.js:1546`, keine Auswertung je Kunde (M, ca. 3 h).
- ROT K20.9 — `src/modules/projekte/components/ProjekteBereich.jsx:753`, „Marge gesichert“ rot negativ (G22) ; Fix in `fix/luecken-statistik`.
- FRAGE F20-1 — Frist und erwartete Wirkung an der Entscheidung nicht Pflicht.

---

# ERGEBNIS K4 · Kapitel 20 · Phase B (Schirm auf Staging r363, 30.10.2026)

Gespielt von K4-SCHIRM-3 bei 390 px (390×844) und Desktop (1280×800), Konten `p-rolle-statistiker`, `p-rolle-projektmanager` und `p-rolle-chefin`. GRÜN zählt nur, wenn Bank UND Schirm grün sind.

| Bank grün | Schirm grün | GRÜN (beides) | ROT | FRAGE | n/a | blockiert |
|---|---|---|---|---|---|---|
| 15 / 17 | 14 / 17 | 13 | 2 | 1 | 0 | 1 |

- Bank grün zählt K20.15 mit (heutiger Stand der FRAGE). Bank rot sind K20.7 und K20.9 (`it.fails`).
- Schirm grün umfasst K20.1–3, 5, 6, 8, 10–17. Bei K20.15 ist das der heutige Stand, also „ohne Frist angenommen“.
- **ROT K20.7:** rot (Fix `fix/cockpit-k4-k20-kunde`, nicht deployt). Die Sortierung bietet nur Gewinn, Erlös, Kosten, Marge und Name an. Den Kunden gibt es nur als Spalte, eine Summe je Kunde fehlt. Zeigt auf `src/modules/statistik/logic.js:1546`.
- **ROT K20.9:** rot (Fix `fix/luecken-statistik`, nicht deployt). Der Chip „Marge gesichert: -2000,00 €“ (`kf-chip rot`) erscheint bei Budget 20000 € und Verbrauch 2000 € ohne genehmigten Nachtrag. Zeigt auf `src/modules/projekte/components/ProjekteBereich.jsx:762`.
- **blockiert K20.4:** Auf Staging ist der Monat 2026-10 abgeschlossen. Die Meldung lautet „kein neuer Befund“ (`src/modules/statistik/befunde.js:108`). Die Pflichtfelder Titel, Frist und Nachweis sind am Schirm grün. Die Glocke an den Eigentümer ließ sich deshalb nicht prüfen.
- **FRAGE K20.15:** F20-1 (Frist und erwartete Wirkung sind nicht Pflicht).
- **Neue ROT vom Schirm:** keine.
- **Angelegte TEST-COCKPIT-Einträge:** 2 eigene Kosten zu je 1 €, monatlich und nicht umgelegt. Dazu 2 Entscheidungsvorschläge auf der Baustelle TEST-COCKPIT K08, Status „Vorgeschlagen“. Fremde Daten wurden nicht geändert. Das Massen-Ablehnen wurde nur bis zum Dialog gespielt und dort abgebrochen.

## Questions au propriétaire
- **F20-1 (K20.15) :** Une décision exige-t-elle aussi un délai (Frist) et un effet attendu (potentiel), comme le dit la description ? Aujourd'hui, seuls le responsable, le problème et la mesure sont obligatoires.
- **F20-2 (K20.4) :** Un Befund (demande de clarification sans effet financier) doit-il pouvoir être ouvert dans un mois déjà clôturé ? Aujourd'hui il est refusé (« kein neuer Befund »), alors que l'erreur sur le justificatif d'origine apparaît souvent après la clôture.
