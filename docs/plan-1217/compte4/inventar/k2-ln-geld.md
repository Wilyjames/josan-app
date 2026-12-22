# Inventar K2: Abläufe, LN, Projekte, Geld

Généré par `node scripts/c4-inventar/ln-geld.mjs` ; ne pas modifier à la main.
20 rues ; 21 des 72 écrans ; 13 des 73 dossiers. 72 et 73 ne comptent pas la même chose : 72 = les écrans de l'app (modulKarte.js), 73 = les dossiers de src/modules/ (profile/module.js).

| Kennung | Was | Ort in der Stadt | Station | Objekt | Quellen | Weg zurück | Profile (Standard des Codes) | Ordner |
|---|---|---|---|---|---|---|---|---|
| vm.ln | Leistungsnachweise | prof.lnb, mod.ln | g5 | Leistungsnachweis | wochen, stamm, lnState, dokumente | ln | master, chefin, teamleiter, lnb, qm | ln |
| vm.postfach | LN-Postfach | prof.lnb, mod.postfach | g5 | erwarteter Leistungsnachweis | wochen, stamm, lnState, dokumente | postfach | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | postfachDomaenen, ln |
| vm.projekte | Projekte | prof.projektmanager, mod.projekte | g1 | Projekt (LV-Hülle) | projekte, wochen | projekte | master, chefin, teamleiter, statistiker, lnb, projektmanager, qm | projekte |
| vm.projektierung | Projektierung | prof.projektmanager, mod.projekte | g2 | Sicherungsplan | projektierung, wochen | projekte | master, chefin, teamleiter, statistiker, lnb, projektmanager, qm | projektierung |
| vm.anschlaege | Anschläge | prof.einsatzleiter, mod.plan | g3 | Anschlag je Schicht | anschlaege, wochen, stamm | plan | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | anschlaege |
| vm.ablaeufe | Abläufe | prof.teamleiter, mod.tagesberichte_team | alle | laufender Ablauf | ablaeufe | keiner | wer die Stadt sieht | tagesbericht |
| vm.ketten | Ketten | prof.teamleiter, mod.koord | alle | Kette | ketten | koord | master, chefin, teamleiter, qm | ketten |
| vm.koordination | Koordination | prof.teamleiter, mod.koord | alle | Abweichung und Aufgabe | koordination, abweichungen | koord | master, chefin, teamleiter, qm | koordination |
| vm.aufgaben | Aufgaben | prof.teamleiter, mod.todosall, mod.todos | alle | Aufgabe | koordination, abweichungen | todos | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | todo |
| vm.tagesbericht | Tagesbericht | prof.teamleiter, mod.berichte | g4 | Arbeitstag | wochen, lnState, istMagazine | berichte | master, chefin, qm | tagesbericht |
| vm.kraftstoff | Kraftstoff | prof.kraftstoff, mod.fuel | g4 | Tankanfrage | kraftstoff, wochen, stamm | fuel | master, chefin, teamleiter, kraftstoff, lohn, qm | kraftstoff |
| vm.zuordnung | Kosten-Zuordnung | prof.statistiker | g7 | Kostenposition | statistik, wochen | statzuord | master, chefin, statistiker, qm | statistik |
| vm.kosten | Kosten je Baustelle | prof.statistiker | g7 | Baustelle | statistik, geld, wochen, stamm, ist | statkosten | master, chefin, statistiker, qm | statistik |
| vm.wirtschaft | Wirtschaftlichkeit | prof.statistiker, mod.finanzen | g7 | Baustelle | statistik, geld, wochen, stamm, ist | rentab | master, chefin, teamleiter, statistiker, projektmanager, qm | statistik |
| vm.defizit | Defizite | prof.statistiker | g7 | Baustelle | statistik, geld, wochen, stamm, ist | defizit | master, chefin, statistiker, qm | statistik |
| vm.monat | Monat | prof.statistiker, mod.monat | g7 | Monat | wochen | monat | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | statistik |
| vm.quartal | Quartal | prof.statistiker, mod.quartal | g7 | Quartal | wochen | quartal | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | statistik |
| vm.bilanz | Bilanz | prof.chefin, mod.bilanz | g7 | Woche | bilanz, wochen | bilanz | master, chefin, teamleiter, einsatzleiter, statistiker, kraftstoff, fuhrpark, verwaltung, lohn, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm | smart |
| vm.lohn | Lohn | g6 | g6 | Abrechnungsmonat | wochen, stamm, lnState, dokumente, bestaetigung, ist, abschluss, kraftstoff, statistik | keiner (Lohn: nur Fortschritt) | master, chefin, lohn, qm | lohn |
| vm.abschluss | Monatsabschluss | g6 | g6 | Abrechnungsmonat | wochen, stamm, lnState, dokumente, bestaetigung, ist, abschluss, kraftstoff, statistik | keiner (Lohn: nur Fortschritt) | master, chefin, lohn, qm | abschluss, lohn |

| Schirm der App (72er Liste) | Straße | Wo |
|---|---|---|
| koord | vm.ketten, vm.koordination | im Schirm selbst |
| todos | vm.aufgaben | im Schirm selbst |
| todosall | vm.aufgaben | im Schirm selbst |
| berichte | vm.tagesbericht | im Schirm selbst |
| ln | vm.ln | im Schirm selbst |
| postfach | vm.postfach | im Schirm selbst |
| projekte | vm.projekte, vm.projektierung | im Schirm selbst |
| fuel | vm.kraftstoff | im Schirm selbst |
| lohn | vm.lohn | nur Fiche; Straße in g6 |
| lohnauto | vm.lohn | nur Fiche; Straße in g6 |
| lohnmonat | vm.lohn, vm.abschluss | nur Fiche; Straße in g6 |
| loehne | vm.lohn | nur Fiche; Straße in g6 |
| finanzen | vm.wirtschaft | im Schirm selbst |
| rentab | vm.wirtschaft | nur Fiche; Straße in prof.statistiker |
| statzuord | vm.zuordnung | nur Fiche; Straße in prof.statistiker |
| statkosten | vm.kosten | nur Fiche; Straße in prof.statistiker |
| kosten | vm.kosten | nur Fiche; Straße in prof.statistiker |
| defizit | vm.defizit | nur Fiche; Straße in prof.statistiker |
| quartal | vm.quartal | im Schirm selbst |
| monat | vm.monat | im Schirm selbst |
| bilanz | vm.bilanz | im Schirm selbst |

| Ordner src/modules (73er Liste) | Straße |
|---|---|
| tagesbericht | vm.ablaeufe, vm.tagesbericht |
| ketten | vm.ketten |
| koordination | vm.koordination |
| todo | vm.aufgaben |
| ln | vm.ln, vm.postfach |
| projekte | vm.projekte |
| projektierung | vm.projektierung |
| abschluss | vm.abschluss |
| anschlaege | vm.anschlaege |
| postfachDomaenen | vm.postfach |
| kraftstoff | vm.kraftstoff |
| lohn | vm.lohn, vm.abschluss |
| statistik | vm.zuordnung, vm.kosten, vm.wirtschaft, vm.defizit, vm.monat, vm.quartal |
