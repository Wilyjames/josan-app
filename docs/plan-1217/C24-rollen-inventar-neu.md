# C24 — rollen-inventar-wache : stellen NEUVES sur pose-k (84201a787f), à classer par la coordination

Rien n’est rangé dans scripts/rechte/rollen-inventar-bestand.json (règle du banc : « Koordinator »). Colonne « proposition » = la catégorie que rollen-inventar.mjs devine ; l’Einordnung et le Recht restent à trancher.

| fichier:ligne | art | texte | rôles | proposition |
|---|---|---|---|---|
| src/lib/adminTuer.js:125 | vergleich | `r === "master"` | master | tor |
| src/lib/adminTuer.js:125 | vergleich | `r === "chefin"` | chefin | tor |
| src/lib/fixProfileSicht1216.js:21 | konstante | `REGLER_SICHT = ["master", "chefin"]` | master, chefin | tor |
| src/lib/fixProfileSicht1216.js:22 | konstante | `VORAUS_PERSONAL_SICHT = ["master", "chefin", "einsatzleiter"]` | master, chefin, einsatzleiter | tor |
| src/lib/vernetzung/leserRpc.js:27 | konstante | `BUERO_LISTE = ["master", "chefin", "teamleiter", "einsatzleiter", "sta` | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | tor |
| src/lib/vernetzung/wirkung/planReprise.js:230 | vergleich | `e.drole === "master"` | master | tor |
| src/modules/planspiel1215/gesten/autonomie.js:18 | konstante | `PROFILE = ["chefin"]` | chefin | tor |
| src/modules/planspiel1215/gesten/rechte.js:9 | konstante | `LEITUNG = ["master", "chefin"]` | master, chefin | empfaenger |
| src/modules/planspiel1215/gesten/selbst.js:17 | konstante | `PROFILE = ["chefin"]` | chefin | tor |
| src/modules/planspiel1215/host/planspiel.gen.js:2060 | konstante | `segFarbe = ["projektmanager", "einsatzleiter", "einsatzleiter", "einsa` | projektmanager, einsatzleiter, lnb | tor |
| src/modules/planspiel1215/host/planspiel.gen.js:7528 | konstante | `ABLAUF_PROFILE = [ "einsatzleiter", "teamleiter", "lnb", "kraftstoff",` | einsatzleiter, teamleiter, lnb, kraftstoff, unterkunft, fahrgemeinschaft, fuhrpark, material, verwaltung, lohn, projektmanager, qm, statistiker, master | tor |
| src/modules/planspiel1215/host/planspiel.gen.js:14611 | konstante | `BED_PROFIL = ["verwaltung", "qm", "fuhrpark", "fahrgemeinschaft", "unt` | verwaltung, qm, fuhrpark, fahrgemeinschaft, unterkunft, material, kraftstoff, master | tor |
| src/modules/planspiel1215/host/planspiel.gen.js:14721 | konstante | `PROFILE = ["chefin", "teamleiter", "master", "einsatzleiter", "lohn", ` | chefin, teamleiter, master, einsatzleiter, lohn, verwaltung, lnb, projektmanager, kraftstoff, fuhrpark, material, unterkunft, fahrgemeinschaft, qm, statistiker | tor |
| src/modules/planspiel1215/host/planspiel.gen.js:15193 | konstante | `LEITUNG = ["chefin", "master"]` | chefin, master | empfaenger |
| src/modules/planspiel1215/host/schalter.js:10 | konstante | `PLANSPIEL_PROFILE = ["chefin", "master", "teamleiter", "einsatzleiter"` | chefin, master, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, qm | tor |
| src/modules/planspiel1215/host/schalter.js:12 | konstante | `PLANSPIEL_LEITUNG = ["chefin", "master"]` | chefin, master | empfaenger |
| src/modules/planspiel1215/host/vues/schalter.js:9 | konstante | `VUES_LEITUNG = ["chefin", "master"]` | chefin, master | empfaenger |
| src/modules/planspiel1215/lesen/ablaeufe.js:41 | einzelkonstante | `LOHN = "lohn"` | lohn | tor |
| src/modules/planspiel1215/lesen/fiche.js:216 | konstante | `LEITUNG = ["chefin", "master"]` | chefin, master | empfaenger |
| src/modules/planspiel1215/lesen/geschichten.js:131 | einzelkonstante | `LOHN = "lohn"` | lohn | tor |
| src/modules/planspiel1215/lesen/geschichten.js:77 | konstante | `BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistik` | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | tor |
| src/modules/planspiel1215/lesen/laeuft.js:161 | konstante | `LEITUNG = ["chefin", "master"]` | chefin, master | empfaenger |
| src/modules/planspiel1215/lesen/regelkreis.js:49 | konstante | `REGELN_PROFILE = ["master", "chefin"]` | master, chefin | tor |
| src/modules/planspiel1215/lesen/signale.js:45 | konstante | `BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistik` | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | tor |
| src/modules/planspiel1215/lesen/wasWaere.js:52 | konstante | `LEITUNG = ["master", "chefin"]` | master, chefin | empfaenger |
| src/modules/planspiel1215/lesen/wasWaere.js:53 | konstante | `NUR_GF = ["chefin"]` | chefin | tor |
| src/modules/signale1216/signalPlan.js:40 | konstante | `BUERO = ["chefin", "master", "teamleiter", "einsatzleiter", "unterkunf` | chefin, master, teamleiter, einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, material, lnb, qm | tor |
| src/modules/tagesbericht/schalter.js:334 | vergleich | `drole === "chefin"` | chefin | tor |
| src/modules/v2/dossier/lesen/fuhrpark.js:14 | einzelkonstante | `QUELLE = "fuhrpark"` | fuhrpark | tor |
| src/modules/v2/dossier/lesen/unterkunft.js:15 | einzelkonstante | `QUELLE = "unterkunft"` | unterkunft | tor |
| src/modules/v2/gedaechtnis/lesen/register.js:22 | einzelkonstante | `STANDARD_PROFIL = "einsatzleiter"` | einsatzleiter | tor |
| src/modules/v2/gedaechtnis/lesen/register.js:27 | einzelkonstante | `LOHN = "lohn"` | lohn | tor |
| src/modules/v2/gedaechtnis/lesen/register.js:24 | konstante | `PROFILE = ["einsatzleiter", "chefin", "kraftstoff", "fuhrpark", "verwa` | einsatzleiter, chefin, kraftstoff, fuhrpark, verwaltung, statistiker | tor |
| src/modules/v2/propagation/benachrichtigung.js:28 | einzelkonstante | `ESKALATION_AN = "chefin"` | chefin | tor |
| src/modules/v2/propagation/sichtbarkeit.js:22 | konstante | `LEITUNG = ["chefin", "einsatzleiter", "teamleiter"]` | chefin, einsatzleiter, teamleiter | empfaenger |
| src/modules/v2/propagation/sichtbarkeit.js:23 | konstante | `GELD_PROFILE = ["chefin", "statistiker", "projektmanager"]` | chefin, statistiker, projektmanager | tor |
| src/modules/v2/ressourcen/material.js:22 | einzelkonstante | `DOMAENE_MATERIAL = "material"` | material | tor |
| src/modules/v2/szenario/profile.js:23 | konstante | `OHNE_BEREICH = ["lohn"]` | lohn | tor |
| src/modules/verwaltung/autopilot/sicherheit.js:14 | konstante | `SICHERHEIT_EMPFAENGER = ["chefin"]` | chefin | empfaenger |
| src/modules/verwaltung/kontoOhneAkte1214.js:32 | konstante | `KONTO_OHNE_AKTE_PROFILE = ["master", "chefin", "verwaltung"]` | master, chefin, verwaltung | tor |
| src/modules/zwillingRegler/leitstand/reglerMessung.js:21 | konstante | `REGLER_MESSUNG_ROLLEN = ["chefin", "master"]` | chefin, master | tor |
| src/lib/vernetzung/leserRpc.js:45 | verwendung | `BUERO_LISTE.includes(p)` |  | tor |
| src/modules/planspiel1215/gesten/rechte.js:19 | verwendung | `LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/PlanspielTor.jsx:46 | verwendung | `PLANSPIEL_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/PlanspielTor.jsx:168 | verwendung | `PLANSPIEL_PROFILE.includes(profil)` |  | tor |
| src/modules/planspiel1215/host/appDaten.jsx:38 | verwendung | `PLANSPIEL_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/einstellen/steuerung.js:121 | verwendung | `LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/einstellen/steuerung.js:144 | verwendung | `LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/planspiel.gen.js:15194 | verwendung | `LEITUNG.includes(rolle)` |  | empfaenger |
| src/modules/planspiel1215/host/pupitre/pupitreDaten.js:41 | verwendung | `PLANSPIEL_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/quellen.js:36 | verwendung | `PLANSPIEL_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/quellen.js:39 | verwendung | `PLANSPIEL_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/quellen.js:68 | verwendung | `PLANSPIEL_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/quellenLeser.js:180 | verwendung | `PLANSPIEL_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/host/vues/filter.js:55 | verwendung | `VUES_LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/planspiel1215/lesen/fiche.js:238 | verwendung | `LEITUNG.includes(viewer)` |  | empfaenger |
| src/modules/planspiel1215/lesen/geschichten.js:151 | verwendung | `BUERO.includes(p)` |  | tor |
| src/modules/planspiel1215/lesen/geschichten.js:468 | verwendung | `BUERO.includes(p)` |  | tor |
| src/modules/planspiel1215/lesen/geschichten.js:526 | verwendung | `BUERO.indexOf(x[0])` |  | tor |
| src/modules/planspiel1215/lesen/geschichten.js:526 | verwendung | `BUERO.indexOf(y[0])` |  | tor |
| src/modules/planspiel1215/lesen/laeuft.js:175 | verwendung | `LEITUNG.includes(p)` |  | empfaenger |
| src/modules/planspiel1215/lesen/regelkreis.js:96 | verwendung | `REGELN_PROFILE.includes(txt(profil)` |  | tor |
| src/modules/planspiel1215/lesen/signale.js:117 | verwendung | `BUERO.includes(p)` |  | tor |
| src/modules/planspiel1215/lesen/signale.js:342 | verwendung | `BUERO.includes(x)` |  | tor |
| src/modules/planspiel1215/lesen/signale.js:344 | verwendung | `BUERO.indexOf(x)` |  | tor |
| src/modules/planspiel1215/lesen/signale.js:344 | verwendung | `BUERO.indexOf(y)` |  | tor |
| src/modules/signale1216/signalPlan.js:391 | verwendung | `BUERO.includes(profil)` |  | tor |
| src/modules/signale1216/signalPlan.js:399 | verwendung | `BUERO.includes(p)` |  | tor |
| src/modules/v2/gedaechtnis/lektion.js:26 | verwendung | `PROFILE.includes(txt(verantwortlich)` |  | tor |
| src/modules/v2/gedaechtnis/lesen/register.js:38 | verwendung | `PROFILE.includes(m[1])` |  | tor |
| src/modules/v2/gedaechtnis/lesen/register.js:39 | verwendung | `PROFILE.includes(v)` |  | tor |
| src/modules/v2/propagation/sichtbarkeit.js:49 | verwendung | `GELD_PROFILE.includes(profil)` |  | tor |
| src/modules/v2/propagation/sichtbarkeit.js:80 | verwendung | `LEITUNG.includes(profil)` |  | empfaenger |
| src/modules/v2/szenario/profile.js:46 | verwendung | `OHNE_BEREICH.has(txt(quelle.bereich)` |  | tor |
| src/modules/verwaltung/autopilot/SicherheitsAlarm.jsx:24 | verwendung | `SICHERHEIT_EMPFAENGER.includes(String(drole \|\| "")` |  | empfaenger |
| src/modules/zwillingRegler/freigabe1216.js:50 | verwendung | `BUERO_PROFILE.includes(p)` |  | tor |
| src/modules/zwillingRegler/freigabe1216.js:60 | verwendung | `BUERO_PROFILE.includes(p)` |  | tor |
| src/modules/zwillingRegler/leitstand/laden.js:138 | verwendung | `KONTO_OHNE_AKTE_PROFILE.includes(profil)` |  | tor |
| src/modules/zwillingRegler/leitstand/reglerMessung.js:28 | verwendung | `REGLER_MESSUNG_ROLLEN.includes(drole)` |  | tor |

Total JS : 79. Les signatures complètes : node -e « neueStellen(jsStellen(), bestandLesen()) » (scripts/rechte/rollen-inventar.mjs).
