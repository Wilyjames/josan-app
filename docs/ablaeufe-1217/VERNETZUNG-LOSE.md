# VERNETZUNG — Lose (erzeugt)

Erzeugt durch `docs/ablaeufe-1217/vernetzung-bauen.mjs` aus `KATALOG.json` und den Dissektionen. Die Beschreibung jedes Loses steht in `VERNETZUNG.md`.

Summe : 2251 Regler ohne Wirkung · 388 Schutz → Regler · 789 Lücken · 14 alte Abläufe zu löschen · 58 Lose.

| Los | Teil | Titel | Schlüssel (AUS) | nach | Regler o. W. | Schutz | Lücken | Löschen | Muster / Ereignis |
|---|---|---|---|---|---:|---:|---:|---:|---|
| V1 | ① | Ein Lesepunkt der Stufe (Lib + SQL-Zwilling, geschrieben) | `concept:vernetzung_1217` | — | 0 | 0 | 0 | 0 | — |
| V2 | ① | Die vier Leser fragen den Lesepunkt (Katalogzeile, Autopilot-Domäne, Netz-Steuerung, katalog.js) | `vernetzung:leser_1217` | V1 | 0 | 0 | 0 | 0 | — |
| V3 | ③ | Schutz wird Regler (Tabelle, Setter, Leser), Standard = heute | `vernetzung:schutz_regler_1217` | V1 | 0 | 388 | 0 | 0 | — |
| V4 | ② | Vererbung entlang der Kette und Regler « Kette » | `vernetzung:kette_1217` | V2 | 0 | 0 | 0 | 0 | — |
| V5 | ④ | Gemeinsame Ausführer der Stufen 2, 3, 4 (Vorschlag, nach Ja, selbst mit Einspruch und Rückgängig) | `vernetzung:ausfuehrer_1217` | V2, V3 | 0 | 0 | 0 | 0 | — |
| V6.verw.1 | ④ | Regler ohne Wirkung anschließen — Domäne verw (1/3) | `vernetzung:wirkung_verw_1217` | V5 | 181 | 0 | 0 | 0 | P4 selbst mit Einspruch 51 · P1 Signal 38 · P2 Vorschlag 45 · P3 nach Ja 47 |
| V6.verw.2 | ④ | Regler ohne Wirkung anschließen — Domäne verw (2/3) | `vernetzung:wirkung_verw_1217` | V6.verw.1 | 114 | 0 | 0 | 0 | P1 Signal 26 · P3 nach Ja 27 · P2 Vorschlag 30 · P4 selbst mit Einspruch 31 |
| V6.verw.3 | ④ | Regler ohne Wirkung anschließen — Domäne verw (3/3) | `vernetzung:wirkung_verw_1217` | V6.verw.2 | 384 | 0 | 0 | 0 | P3 nach Ja 103 · P4 selbst mit Einspruch 99 · P1 Signal 86 · P2 Vorschlag 96 |
| V6.verw.4 | ④ | Regler ohne Wirkung anschließen — Domäne verw (Nachtrag D1 22.12.2026) | `vernetzung:wirkung_verw_1217` | V6.verw.3 | 1 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 1 |
| V6.plan.1 | ④ | Regler ohne Wirkung anschließen — Domäne plan (1/6) | `vernetzung:wirkung_plan_1217` | V5 | 41 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 41 |
| V6.plan.2 | ④ | Regler ohne Wirkung anschließen — Domäne plan (2/6) | `vernetzung:wirkung_plan_1217` | V6.plan.1 | 60 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 60 |
| V6.plan.3 | ④ | Regler ohne Wirkung anschließen — Domäne plan (3/6) | `vernetzung:wirkung_plan_1217` | V6.plan.2 | 51 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 51 |
| V6.plan.4 | ④ | Regler ohne Wirkung anschließen — Domäne plan (4/6) | `vernetzung:wirkung_plan_1217` | V6.plan.3 | 51 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 51 |
| V6.plan.5 | ④ | Regler ohne Wirkung anschließen — Domäne plan (5/6) | `vernetzung:wirkung_plan_1217` | V6.plan.4 | 71 | 0 | 0 | 0 | P1 Signal 3 · P2 Vorschlag 5 · P3 nach Ja 4 · P4 selbst mit Einspruch 3 · P2–P4 (selon le niveau réglé) 56 |
| V6.plan.6 | ④ | Regler ohne Wirkung anschließen — Domäne plan (6/6) | `vernetzung:wirkung_plan_1217` | V6.plan.5 | 29 | 0 | 0 | 0 | P1 Signal 4 · P2 Vorschlag 7 · P3 nach Ja 9 · P4 selbst mit Einspruch 8 · P2–P4 (selon le niveau réglé) 1 |
| V6.plan.7 | ④ | Regler ohne Wirkung anschließen — Domäne plan (Nachtrag D1 22.12.2026) | `vernetzung:wirkung_plan_1217` | V6.plan.6 | 3 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 3 |
| V6.terrain.1 | ④ | Regler ohne Wirkung anschließen — Domäne terrain (1/2) | `vernetzung:wirkung_terrain_1217` | V5 | 41 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 41 |
| V6.terrain.2 | ④ | Regler ohne Wirkung anschließen — Domäne terrain (2/2) | `vernetzung:wirkung_terrain_1217` | V6.terrain.1 | 113 | 0 | 0 | 0 | P1 Signal 24 · P2 Vorschlag 28 · P3 nach Ja 29 · P4 selbst mit Einspruch 25 · P2–P4 (selon le niveau réglé) 7 |
| V6.ln | ④ | Regler ohne Wirkung anschließen — Domäne ln | `vernetzung:wirkung_ln_1217` | V5 | 9 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 9 |
| V6.projekte | ④ | Regler ohne Wirkung anschließen — Domäne projekte | `vernetzung:wirkung_projekte_1217` | V5 | 17 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 17 |
| V6.res.1 | ④ | Regler ohne Wirkung anschließen — Domäne res (1/3) | `vernetzung:wirkung_res_1217` | V5 | 62 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 62 |
| V6.res.2 | ④ | Regler ohne Wirkung anschließen — Domäne res (2/3) | `vernetzung:wirkung_res_1217` | V6.res.1 | 51 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 51 |
| V6.res.3 | ④ | Regler ohne Wirkung anschließen — Domäne res (3/3) | `vernetzung:wirkung_res_1217` | V6.res.2 | 51 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 51 |
| V6.komm.1 | ④ | Regler ohne Wirkung anschließen — Domäne komm (1/3) | `vernetzung:wirkung_komm_1217` | V5 | 89 | 0 | 0 | 0 | P1 Signal 9 · P2 Vorschlag 9 · P3 nach Ja 3 · P4 selbst mit Einspruch 6 · P2–P4 (selon le niveau réglé) 62 |
| V6.komm.2 | ④ | Regler ohne Wirkung anschließen — Domäne komm (2/3) | `vernetzung:wirkung_komm_1217` | V6.komm.1 | 164 | 0 | 0 | 0 | P2 Vorschlag 53 · P3 nach Ja 37 · P4 selbst mit Einspruch 45 · P1 Signal 29 |
| V6.komm.3 | ④ | Regler ohne Wirkung anschließen — Domäne komm (3/3) | `vernetzung:wirkung_komm_1217` | V6.komm.2 | 22 | 0 | 0 | 0 | P2 Vorschlag 6 · P3 nach Ja 6 · P4 selbst mit Einspruch 6 · P1 Signal 4 |
| V6.netz.1 | ④ | Regler ohne Wirkung anschließen — Domäne netz (1/3) | `vernetzung:wirkung_netz_1217` | V5 | 30 | 0 | 0 | 0 | P4 selbst mit Einspruch 14 · P2–P4 (selon le niveau réglé) 16 |
| V6.netz.2 | ④ | Regler ohne Wirkung anschließen — Domäne netz (2/3) | `vernetzung:wirkung_netz_1217` | V6.netz.1 | 31 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 22 · P4 selbst mit Einspruch 5 · P3 nach Ja 4 |
| V6.netz.3 | ④ | Regler ohne Wirkung anschließen — Domäne netz (3/3) | `vernetzung:wirkung_netz_1217` | V6.netz.2 | 40 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 30 · P3 nach Ja 6 · P4 selbst mit Einspruch 4 |
| V6.geld | ④ | Regler ohne Wirkung anschließen — Domäne geld | `vernetzung:wirkung_geld_1217` | V5 | 126 | 0 | 0 | 0 | P1 Signal 26 · P2 Vorschlag 34 · P3 nach Ja 30 · P4 selbst mit Einspruch 36 |
| V6.notation | ④ | Regler ohne Wirkung anschließen — Domäne notation | `vernetzung:wirkung_notation_1217` | V5 | 2 | 0 | 0 | 0 | P2–P4 (selon le niveau réglé) 2 |
| V7 | ⑤ | Endsignal als Ereignis: ein Melder, der Folge-Abläufe startet (Register aus dem Katalog) | `vernetzung:ereignis_1217` | V4 | 0 | 0 | 0 | 0 | — |
| V8.verw.1 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne verw (1/3) | `vernetzung:luecken_verw_1217` | V7 | 0 | 0 | 54 | 0 | E3 Glocke/Signal fehlt 14 · E1 Endsignal als Ereignis 33 · E2 Server-Takt 7 |
| V8.verw.2 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne verw (2/3) | `vernetzung:luecken_verw_1217` | V8.verw.1 | 0 | 0 | 63 | 0 | E1 Endsignal als Ereignis 37 · E2 Server-Takt 7 · E3 Glocke/Signal fehlt 16 · E4 Kettenende prüfen 3 |
| V8.verw.3 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne verw (3/3) | `vernetzung:luecken_verw_1217` | V8.verw.2 | 0 | 0 | 8 | 0 | E4 Kettenende prüfen 5 · E1 Endsignal als Ereignis 2 · E3 Glocke/Signal fehlt 1 |
| V8.verw.4 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne verw (Nachtrag D1 22.12.2026) | `vernetzung:luecken_verw_1217` | V8.verw.3 | 0 | 0 | 1 | 0 | E4 Kettenende prüfen 1 |
| V8.plan.1 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne plan (1/3) | `vernetzung:luecken_plan_1217` | V7 | 0 | 0 | 40 | 0 | E4 Kettenende prüfen 34 · E1 Endsignal als Ereignis 6 |
| V8.plan.2 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne plan (2/3) | `vernetzung:luecken_plan_1217` | V8.plan.1 | 0 | 0 | 48 | 0 | E4 Kettenende prüfen 22 · E1 Endsignal als Ereignis 18 · E3 Glocke/Signal fehlt 5 · E2 Server-Takt 3 |
| V8.plan.3 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne plan (3/3) | `vernetzung:luecken_plan_1217` | V8.plan.2 | 0 | 0 | 2 | 0 | E1 Endsignal als Ereignis 1 · E2 Server-Takt 1 |
| V8.plan.4 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne plan (Nachtrag D1 22.12.2026) | `vernetzung:luecken_plan_1217` | V8.plan.3 | 0 | 0 | 3 | 0 | E4 Kettenende prüfen 3 |
| V8.terrain.1 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne terrain (1/2) | `vernetzung:luecken_terrain_1217` | V7 | 0 | 0 | 44 | 0 | E4 Kettenende prüfen 16 · E1 Endsignal als Ereignis 18 · E3 Glocke/Signal fehlt 8 · E2 Server-Takt 2 |
| V8.terrain.2 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne terrain (2/2) | `vernetzung:luecken_terrain_1217` | V8.terrain.1 | 0 | 0 | 5 | 0 | E3 Glocke/Signal fehlt 1 · E1 Endsignal als Ereignis 2 · E4 Kettenende prüfen 2 |
| V8.ln | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne ln | `vernetzung:luecken_ln_1217` | V7 | 0 | 0 | 35 | 0 | E1 Endsignal als Ereignis 17 · E2 Server-Takt 6 · E3 Glocke/Signal fehlt 10 · E4 Kettenende prüfen 2 |
| V8.projekte.1 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne projekte (1/2) | `vernetzung:luecken_projekte_1217` | V7 | 0 | 0 | 76 | 0 | E1 Endsignal als Ereignis 28 · E2 Server-Takt 19 · E3 Glocke/Signal fehlt 26 · E4 Kettenende prüfen 3 |
| V8.projekte.2 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne projekte (2/2) | `vernetzung:luecken_projekte_1217` | V8.projekte.1 | 0 | 0 | 3 | 0 | E1 Endsignal als Ereignis 2 · E2 Server-Takt 1 |
| V8.projekte.3 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne projekte (Nachtrag D1 22.12.2026) | `vernetzung:luecken_projekte_1217` | V8.projekte.2 | 0 | 0 | 1 | 0 | E4 Kettenende prüfen 1 |
| V8.res | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne res | `vernetzung:luecken_res_1217` | V7 | 0 | 0 | 40 | 0 | E4 Kettenende prüfen 21 · E1 Endsignal als Ereignis 11 · E2 Server-Takt 6 · E3 Glocke/Signal fehlt 2 |
| V8.komm.1 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne komm (1/2) | `vernetzung:luecken_komm_1217` | V7 | 0 | 0 | 49 | 0 | E4 Kettenende prüfen 13 · E2 Server-Takt 7 · E1 Endsignal als Ereignis 16 · E3 Glocke/Signal fehlt 13 |
| V8.komm.2 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne komm (2/2) | `vernetzung:luecken_komm_1217` | V8.komm.1 | 0 | 0 | 22 | 0 | E1 Endsignal als Ereignis 13 · E2 Server-Takt 3 · E3 Glocke/Signal fehlt 3 · E4 Kettenende prüfen 3 |
| V8.netz.1 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne netz (1/3) | `vernetzung:luecken_netz_1217` | V7 | 0 | 0 | 62 | 0 | E3 Glocke/Signal fehlt 20 · E2 Server-Takt 24 · E1 Endsignal als Ereignis 15 · E4 Kettenende prüfen 3 |
| V8.netz.2 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne netz (2/3) | `vernetzung:luecken_netz_1217` | V8.netz.1 | 0 | 0 | 65 | 0 | E3 Glocke/Signal fehlt 4 · E1 Endsignal als Ereignis 46 · E2 Server-Takt 9 · E4 Kettenende prüfen 6 |
| V8.netz.3 | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne netz (3/3) | `vernetzung:luecken_netz_1217` | V8.netz.2 | 0 | 0 | 9 | 0 | E2 Server-Takt 1 · E1 Endsignal als Ereignis 8 |
| V8.geld | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne geld | `vernetzung:luecken_geld_1217` | V7 | 0 | 0 | 42 | 0 | E2 Server-Takt 9 · E3 Glocke/Signal fehlt 12 · E1 Endsignal als Ereignis 20 · E4 Kettenende prüfen 1 |
| V8.notation | ⑤ | Lücken schließen (Ereignis, Server-Takt, Glocke) — Domäne notation | `vernetzung:luecken_notation_1217` | V7 | 0 | 0 | 14 | 0 | E3 Glocke/Signal fehlt 1 · E1 Endsignal als Ereignis 6 · E2 Server-Takt 7 |
| V9 | ⑥ | Bänke je Stufe 1–5 (Wirkung bewiesen) und Byte-Gleichheit mit AUS | `—` | V6.netz.3, V8.netz.3 | 0 | 0 | 0 | 0 | — |
| V10 | ⑦ | Veraltete Abläufe löschen (Filter unter Schlüssel + Migration geschrieben; Quelltext erst nach Freigabe der Chefin) | `vernetzung:alt_weg_1217` | V1 | 0 | 0 | 0 | 14 | — |
| V11 | ④⑤ | Lohn: nur die Auslöser anschließen (Rechnungen unberührt) | `vernetzung:lohn_ausloeser_1217` | V6.netz.3, V8.netz.3 | 44 | 0 | 103 | 0 | P1 Signal 4 · P2 Vorschlag 4 · P3 nach Ja 5 · P4 selbst mit Einspruch 5 · P2–P4 (selon le niveau réglé) 26 · E4 Kettenende prüfen 12 · E3 Glocke/Signal fehlt 21 · E2 Server-Takt 13 · E1 Endsignal als Ereignis 57 |
| V12 | ④ | Stufe 5 « Lernt selbst » (nur Zeilen mit Schwelle ; sonst « Noch nicht verfügbar ») | `vernetzung:stufe5_1217` | V9 | 373 | 0 | 0 | 0 | P5 lernen 373 |
