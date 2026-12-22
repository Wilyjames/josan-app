# Gemeinsames Inventar der Stadt (AU-5.9, AU-5.10)

Généré par `node scripts/c4-inventar/gemeinsam.mjs` ; ne pas modifier à la main. `--pruefen` dit s'il est à jour. Le détail complet est dans `gemeinsam.json`.
Tout est compté dans le code, avec les droits standard du code. Ce que l'app montre vraiment n'est pas prouvé ici : voir les lignes PRETS.

## 1. Comptages

| Quoi | Compté | Attendu | Résultat |
|---|---|---|---|
| Écrans de l'app | 72 | 72 | juste |
| Dossiers du concept | 73 | 73 | juste |
| dont avec des lignes | 58 | 58 | juste |
| dont techniques | 15 | 15 | juste |
| Profils | 15 | 15 | juste |
| Fonctions | 17 | 17 | juste |
| Chaînes | 10 | 10 | juste |
| Lignes du catalogue | 1535 | 1535 | juste |
| Lignes du catalogue, chaque identifiant une fois | 1535 | 1535 | juste |
| Règles | 11 | 11 | juste |
| Anciens mécanismes (à part) | 4 | 4 | juste |

- **72 et 73 ne comptent pas la même chose.** 72 = les écrans de l'app (`zwillingRegler/etape5/modulKarte.js`). 73 = les dossiers de `src/modules/` au moment du concept (`profile/module.js`). Un dossier peut porter plusieurs écrans, ou aucun.
- Les 15 profils de l'app sont ceux de la ville : 15 sur 15. Le profil « mitarbeiter » n'est pas un des 15 (son app est à part). Le catalogue nomme aussi, hors des 15 : mitarbeiter (186 lignes), sakra (22 lignes), cockpit (76 lignes).
- Dossiers du jour : 83. Hors des 73 : 10. Des 73, disparus : —.
- Écrans sans intérieur dans la ville : 12. Écrans sans aucune rue : 8 (medizinisch, cockpit, ziele, entscheidungen, showroom, mein_zwilling, tagesbericht, tagesbericht_stand).
- Dossiers avec des lignes, sans rue : 1 (phasec).
- Identifiants en double entre K1, K2 et K3 : —.

## 2. Les rues (53 : K1 17, K2 20, K3 16)

Aucune rue n'écrit : le geste se fait dans l'écran, où mène le chemin retour.

| Identifiant | Rue | Paquet | Bâtiment | Aussi dans | Seulement une fiche | Station | Objet | Lit | Chemin retour | Profils | Dossiers |
|---|---|---|---|---|---|---|---|---|---|---|---|
| vm.einsatzsteuerung | Einsatzsteuerung und Wochenplan | K1 | prof.einsatzleiter | g2, mod.plan | — | g2 | Schicht | wochen, stammdaten, antraege, conf, conf2, erinner, wa, qualis, verf, verwaltung, freigaben, ln, fahrgemeinschaften, unterkuenfte | plan | les 15 | einsatzsteuerung, wochenplan, autopilotPlanung |
| vm.bestaetigung | Bestätigung | K1 | prof.einsatzleiter | g3, mod.unbest, mod.bestaetigungen, mod.wa | — | g3 | Schicht einer Person | wochen, conf, conf2, wa, erinner | unbest | master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, qm | bestaetigung |
| vm.durchfuehrung | Durchführung | K1 | prof.einsatzleiter | g4, mod.durchfuehrung | — | g4 | Schicht einer Person | wochen, durchfuehrung, ist, anwesen | durchfuehrung | master, chefin, teamleiter, einsatzleiter, lohn, qm | durchfuehrung |
| vm.zeitbefund | Zeitbefund | K1 | prof.einsatzleiter | g6, mod.durchfuehrung | — | g6 | Schicht einer Person | wochen, durchfuehrung, ist, anwesen, conf2, antraege, sonstige, ln | durchfuehrung | master, chefin, teamleiter, einsatzleiter, lohn, qm | zeitbefund |
| vm.zeitMeldung | Zeitmeldung | K1 | prof.einsatzleiter | g6, mod.antr | — | g6 | gemeldete Zeit | wochen, antraege | antr | master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, qm | zeitMeldung |
| vm.abwesenheit | Abwesenheit | K1 | prof.einsatzleiter | bed.person_regel, mod.abwesenheiten, mod.urlaubverw | — | g2 | Abwesenheit | wochen, stammdaten, antraege, verwaltung, freigaben, ln, fahrgemeinschaften, unterkuenfte | abwesenheiten | master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, unterkunft, fahrgemeinschaft, qm | abwesenheit |
| vm.antraege | Anträge: Tausch und Vorschuss | K1 | prof.einsatzleiter | mod.antr | — | g2 | Tausch oder Vorschuss | wochen, stammdaten, sonstige, verwaltung | antr | master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, qm | antraege |
| vm.dispoteam | Dispo-Team und Nachrichten | K1 | prof.einsatzleiter | ort.kanal, mod.msgs | — | toutes | Nachricht | msgs, wochen, stammdaten | msgs | les 15 | dispoteam |
| vm.ma_heute | Heute und Mein Zwilling | K1 | prof.mitarbeiter | mod.unbest | — | g4 | Tag einer Person | wochen, stammdaten, conf, conf2, verwaltung, fahrgemeinschaften, anforderungen, anschlaege, lesungen, unterweisungenOffen | unbest | master, chefin, teamleiter, einsatzleiter, lohn, qm | ma, maHeute, maDesign2, zwillingMa, ma-design, maTabbar, ma-suche |
| vm.ma_einreichen | Einreichen: Abwesenheit, Urlaub, Zeit | K1 | prof.mitarbeiter | mod.antr | — | g2 | Einreichung | wochen, antraege, sonstige | antr | master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, qm | ma-einreichen |
| vm.ma_profil | Profil und Nachweise | K1 | prof.mitarbeiter | bed.person_regel, mod.dokumente, mod.stamm | — | toutes | Nachweis einer Person | wochen, stammdaten, verwaltung | dokumente | master, chefin, teamleiter, einsatzleiter, verwaltung, qm | ma-profil |
| vm.ma_kraftstoff | Kraftstoff-Anfrage | K1 | prof.mitarbeiter | bed.kraftstoff, mod.fuel | — | g4 | Tankanfrage | wochen, stammdaten, kraftstoff, fahrzeuge, distanzen, verbrauchRegeln, unterkuenfte | fuel | master, chefin, teamleiter, kraftstoff, lohn, qm | maB3 |
| vm.ma_fahrgemeinschaft | Fahrgemeinschaft aus Sicht der Mitfahrer | K1 | prof.mitarbeiter | bed.fahrt, mod.fahrgemeinschaft | — | g4 | Fahrt | wochen, fahrgemeinschaften, fgVorschlaege | fahrgemeinschaft | master, chefin, teamleiter, einsatzleiter, fuhrpark, unterkunft, fahrgemeinschaft, qm | — |
| vm.ma_lesen | Checkliste, Unterweisung, Aushang | K1 | prof.mitarbeiter | bed.einweisung, mod.unbest, mod.schulungen | — | g3 | Checkliste, Unterweisung, Aushang | wochen, stammdaten, verwaltung, anforderungen, anschlaege, lesungen, unterweisungenOffen | unbest | master, chefin, teamleiter, einsatzleiter, verwaltung, lohn, qm | maTeamB1, maTeamB2, mitteilungen |
| vm.anforderungen | Anforderungen | K1 | prof.mitarbeiter | mod.msgs | — | toutes | Anforderung | anforderungen | msgs | les 15 | anforderungen |
| vm.arbeitsunfall | Arbeitsunfall | K1 | prof.chefin | mod.gfcockpit | — | g4 | Unfallmeldung | unfaelle | gfcockpit | master, chefin | arbeitsunfall |
| vm.bautagebuch | Bautagebuch | K1 | prof.projektmanager | g4, mod.dokumentation, mod.projekte | — | g4 | Eintrag im Bautagebuch | bautagebuch | dokumentation | les 15 | bautagebuch |
| vm.ln | Leistungsnachweise | K2 | prof.lnb | mod.ln | — | g5 | Leistungsnachweis | wochen, stamm, lnState, dokumente | ln | master, chefin, teamleiter, lnb, qm | ln |
| vm.postfach | LN-Postfach | K2 | prof.lnb | mod.postfach | — | g5 | erwarteter Leistungsnachweis | wochen, stamm, lnState, dokumente | postfach | les 15 | postfachDomaenen, ln |
| vm.projekte | Projekte | K2 | prof.projektmanager | mod.projekte | — | g1 | Projekt (LV-Hülle) | projekte, wochen | projekte | master, chefin, teamleiter, statistiker, lnb, projektmanager, qm | projekte |
| vm.projektierung | Projektierung | K2 | prof.projektmanager | mod.projekte | — | g2 | Sicherungsplan | projektierung, wochen | projekte | master, chefin, teamleiter, statistiker, lnb, projektmanager, qm | projektierung |
| vm.anschlaege | Anschläge | K2 | prof.einsatzleiter | mod.plan | — | g3 | Anschlag je Schicht | anschlaege, wochen, stamm | plan | les 15 | anschlaege |
| vm.ablaeufe | Abläufe | K2 | prof.teamleiter | mod.tagesberichte_team | — | toutes | laufender Ablauf | ablaeufe | aucun | qui voit la ville | tagesbericht |
| vm.ketten | Ketten | K2 | prof.teamleiter | mod.koord | — | toutes | Kette | ketten | koord | master, chefin, teamleiter, qm | ketten |
| vm.koordination | Koordination | K2 | prof.teamleiter | mod.koord | — | toutes | Abweichung und Aufgabe | koordination, abweichungen | koord | master, chefin, teamleiter, qm | koordination |
| vm.aufgaben | Aufgaben | K2 | prof.teamleiter | mod.todosall, mod.todos | — | toutes | Aufgabe | koordination, abweichungen | todos | les 15 | todo |
| vm.tagesbericht | Tagesbericht | K2 | prof.teamleiter | mod.berichte | — | g4 | Arbeitstag | wochen, lnState, istMagazine | berichte | master, chefin, qm | tagesbericht |
| vm.kraftstoff | Kraftstoff | K2 | prof.kraftstoff | mod.fuel | — | g4 | Tankanfrage | kraftstoff, wochen, stamm | fuel | master, chefin, teamleiter, kraftstoff, lohn, qm | kraftstoff |
| vm.zuordnung | Kosten-Zuordnung | K2 | prof.statistiker | — | mod.statzuord | g7 | Kostenposition | statistik, wochen | statzuord | master, chefin, statistiker, qm | statistik |
| vm.kosten | Kosten je Baustelle | K2 | prof.statistiker | — | mod.statkosten, mod.kosten | g7 | Baustelle | statistik, geld, wochen, stamm, ist | statkosten | master, chefin, statistiker, qm | statistik |
| vm.wirtschaft | Wirtschaftlichkeit | K2 | prof.statistiker | mod.finanzen | mod.rentab | g7 | Baustelle | statistik, geld, wochen, stamm, ist | rentab | master, chefin, teamleiter, statistiker, projektmanager, qm | statistik |
| vm.defizit | Defizite | K2 | prof.statistiker | — | mod.defizit | g7 | Baustelle | statistik, geld, wochen, stamm, ist | defizit | master, chefin, statistiker, qm | statistik |
| vm.monat | Monat | K2 | prof.statistiker | mod.monat | — | g7 | Monat | wochen | monat | les 15 | statistik |
| vm.quartal | Quartal | K2 | prof.statistiker | mod.quartal | — | g7 | Quartal | wochen | quartal | les 15 | statistik |
| vm.bilanz | Bilanz | K2 | prof.chefin | mod.bilanz | — | g7 | Woche | bilanz, wochen | bilanz | les 15 | smart |
| vm.lohn | Lohn | K2 | g6 | — | mod.lohnmonat, mod.lohnauto, mod.lohn, mod.loehne | g6 | Abrechnungsmonat | wochen, stamm, lnState, dokumente, bestaetigung, ist, abschluss, kraftstoff, statistik | aucun (paie : avancement seul) | master, chefin, lohn, qm | lohn |
| vm.abschluss | Monatsabschluss | K2 | g6 | — | mod.lohnmonat | g6 | Abrechnungsmonat | wochen, stamm, lnState, dokumente, bestaetigung, ist, abschluss, kraftstoff, statistik | aucun (paie : avancement seul) | master, chefin, lohn, qm | abschluss, lohn |
| vm.fuhrpark | Fuhrpark | K3 | prof.fuhrpark | bed.fahrzeug, mod.fzliste, mod.fzzuord, mod.fzprotokoll, mod.fzpostfach, mod.fzadac, mod.fzwartung, mod.fzereignis, mod.fzfahrten, mod.fzversicherung, mod.fzkosten | mod.fzfuehrerschein | g4 | Fahrer und Fahrzeug einer Schicht | wochen, fuhrpark, stammdaten | fzliste | master, chefin, einsatzleiter, kraftstoff, fuhrpark, fahrgemeinschaft, qm | fuhrpark |
| vm.fahrgemeinschaft | Fahrgemeinschaft | K3 | prof.fahrgemeinschaft | bed.fahrt, mod.fahrgemeinschaft | — | g4 | Fahrgemeinschaft | wochen, fahrgemeinschaften, fgVorschlaege | fahrgemeinschaft | master, chefin, teamleiter, einsatzleiter, fuhrpark, unterkunft, fahrgemeinschaft, qm | fahrgemeinschaft |
| vm.material | Material | K3 | prof.material | bed.material, mod.material, mod.matverfolgung | — | g4 | Artikel oder Rückgabe | wochen, material | material | master, chefin, teamleiter, einsatzleiter, material, qm | material |
| vm.unterkunft | Unterkunft | K3 | prof.unterkunft | bed.unterkunft, mod.unterkunft | — | g4 | Buchung | wochen, unterkuenfte | unterkunft | master, chefin, teamleiter, einsatzleiter, verwaltung, unterkunft, fahrgemeinschaft, qm | unterkunft |
| vm.stammdaten | Stammdaten, Nachweise und Pflichten | K3 | prof.verwaltung | bed.person_regel, mod.stamm, mod.dokumente, mod.schulungen, mod.psakleidung | — | g4 | Nachweis oder Unterweisung einer Person | wochen, stammdaten, verwaltung, qualis | stamm | master, chefin, teamleiter, einsatzleiter, verwaltung, qm | verwaltung, stammdaten, pflichten |
| vm.datencenter | Datencenter und Dateien | K3 | prof.verwaltung | mod.datencenter | — | toutes | Dokument | dokumente, verwaltung, stammdaten, anfragen | datencenter | les 15 | dateien, datencenter |
| vm.dokumentation | Dokumentation | K3 | prof.verwaltung | mod.dokumentation | — | toutes | Archivierte Dokumentation | archiv, stammdaten, fuhrpark | dokumentation | les 15 | dokumentation |
| vm.audit | Audit und Kontrollen | K3 | prof.qm | bed.einweisung, mod.abweichungen, mod.auditmappe, mod.qmcockpit, mod.ueberwachung | — | toutes | Abweichung | nks | abweichungen | les 15 | audit |
| vm.notation | Notation | K3 | prof.verwaltung | — | mod.notation | toutes | Vorgeschlagener Punkt | notation, stammdaten, verwaltung, kraftstoffAnfragen | notation | master, chefin, teamleiter, einsatzleiter, qm | notation |
| vm.rechte_konto | Rechte und Konto | K3 | prof.master | mod.konto | — | toutes | Konto oder Zuständigkeit | konten, traeger | stamm | master, chefin, teamleiter, einsatzleiter, verwaltung, qm | rechte, konto |
| vm.verlauf | Verlauf, Rückgängig, Papierkorb | K3 | org.gedaechtnis | mod.verlauf, mod.speicher | — | toutes | Eintrag im Verlauf | verlauf, papierkorb | verlauf | master, chefin, teamleiter, qm | papierkorb, rueckgaengig, verlauf |
| vm.notifications | Mitteilungen | K3 | ort.kanal | mod.lage | — | toutes | Mitteilung | glocken | aucun | les 15 | notifications |
| vm.chat | Chat | K3 | ort.kanal | mod.msgs | — | toutes | Nachricht oder Aufgabe | wochen, stammdaten, msgs, teamPost | msgs | les 15 | chat |
| vm.assistent | Josan | K3 | org.stimme | mod.assistent | — | toutes | Vorbereitung | vorbereitungen | assistent | les 15 | assistent |
| vm.erfahrung | Smart und Erfahrung | K3 | org.gedaechtnis | mod.lage | — | toutes | Lehre | wochen, lehren | lage | les 15 | smart, erfahrung |
| vm.diagnose | Diagnose | K3 | org.sinne | mod.diagnose | — | toutes | Messung oder Fehler | wochen, stammdaten, fuhrpark, vorhersagen | diagnose | master, qm | diagnose |

## 3. Les 72 écrans, un par un

| Écran | Domaine | Module | Intérieur | Rue dans l'écran même | Rue ailleurs | Dossiers |
|---|---|---|---|---|---|---|
| plan | Planung | Einsatzsteuerung · Wochenplan | oui | vm.einsatzsteuerung, vm.anschlaege | — | einsatzsteuerung, anschlaege |
| unbest | Planung | Bestätigung | oui | vm.bestaetigung, vm.ma_heute, vm.ma_lesen | — | bestaetigung, ma, maDesign2, maHeute, ma-design, maTeamB1, maTeamB2, mitteilungen, ma-suche, maTabbar |
| bestaetigungen | Planung | Bestätigung | oui | vm.bestaetigung | — | bestaetigung |
| durchfuehrung | Planung | Durchführung · Zeitbefund | oui | vm.durchfuehrung, vm.zeitbefund | — | durchfuehrung, zeitMeldung, zeitbefund |
| abwesenheiten | Planung | Abwesenheit | oui | vm.abwesenheit | — | abwesenheit |
| urlaubverw | Planung | Abwesenheit | oui | vm.abwesenheit | — | abwesenheit |
| antr | Planung | Anträge | oui | vm.zeitMeldung, vm.antraege, vm.ma_einreichen | — | antraege, zeitMeldung, ma-einreichen |
| wa | Planung | Bestätigung · Planversand | oui | vm.bestaetigung | — | bestaetigung |
| msgs | Planung | Dispoteam | oui | vm.dispoteam, vm.anforderungen, vm.chat | — | dispoteam, anforderungen, mitteilungen, chat |
| koord | Abläufe & Koordination | Koordination | oui | vm.ketten, vm.koordination | — | ketten, koordination |
| todos | Abläufe & Koordination | Aufgaben | oui | vm.aufgaben | — | todo |
| todosall | Abläufe & Koordination | Aufgaben | oui | vm.aufgaben | — | todo |
| berichte | Abläufe & Koordination | Berichte | oui | vm.tagesbericht | — | bautagebuch, tagesbericht |
| ln | LN & Projekte | Leistungsnachweise | oui | vm.ln | — | ln |
| postfach | LN & Projekte | LN-Postfach | oui | vm.postfach | — | ln, postfachDomaenen |
| projekte | LN & Projekte | Projekte | oui | vm.bautagebuch, vm.projekte, vm.projektierung | — | bautagebuch, projekte, projektierung, anschlaege |
| fuel | Geld | Kraftstoff | oui | vm.ma_kraftstoff, vm.kraftstoff | — | maB3, kraftstoff |
| lohn | Geld | Lohn | non : kein Inneres (Lohn) | — | vm.lohn (g6) | lohn |
| lohnauto | Geld | Lohn | non : kein Inneres (Lohn) | — | vm.lohn (g6) | lohn |
| lohnmonat | Geld | Lohn | non : kein Inneres (Lohn) | — | vm.lohn (g6), vm.abschluss (g6) | abschluss, lohn |
| loehne | Geld | Lohn | non : kein Inneres (Lohn) | — | vm.lohn (g6) | lohn |
| finanzen | Geld | Statistik | oui | vm.wirtschaft | — | statistik |
| rentab | Geld | Statistik | non : kein Inneres (Lohn) | — | vm.wirtschaft (prof.statistiker) | statistik |
| statzuord | Geld | Statistik | non : kein Inneres (Lohn) | — | vm.zuordnung (prof.statistiker) | statistik |
| statkosten | Geld | Statistik | non : kein Inneres (Lohn) | — | vm.kosten (prof.statistiker) | statistik |
| kosten | Geld | Statistik | non : kein Inneres (Lohn) | — | vm.kosten (prof.statistiker) | statistik |
| defizit | Geld | Statistik | non : kein Inneres (Lohn) | — | vm.defizit (prof.statistiker) | statistik |
| quartal | Geld | Statistik | oui | vm.quartal | — | statistik |
| monat | Geld | Statistik | oui | vm.monat | — | statistik |
| bilanz | Geld | Bilanz | oui | vm.bilanz | — | smart |
| fzliste | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzzuord | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzprotokoll | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzpostfach | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzfuehrerschein | Ressourcen | Fuhrpark | non : kein Inneres (persönliches Dokument) | — | vm.fuhrpark (prof.fuhrpark) | fuhrpark |
| fzadac | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzwartung | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzereignis | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | arbeitsunfall, fuhrpark |
| fzfahrten | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzversicherung | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fzkosten | Ressourcen | Fuhrpark | oui | vm.fuhrpark | — | fuhrpark |
| fahrgemeinschaft | Ressourcen | Fahrgemeinschaft | oui | vm.ma_fahrgemeinschaft, vm.fahrgemeinschaft | — | fahrgemeinschaft |
| material | Ressourcen | Material | oui | vm.material | — | material |
| matverfolgung | Ressourcen | Material | oui | vm.material | — | material |
| unterkunft | Ressourcen | Unterkunft | oui | vm.unterkunft | — | unterkunft |
| stamm | Verwaltung & Konformität | Stammdaten | oui | vm.ma_profil, vm.stammdaten | vm.rechte_konto (prof.master) | ma-profil, verwaltung, stammdaten, pflichten, rechte, konto |
| dokumente | Verwaltung & Konformität | Pflichten · Nachweise | oui | vm.ma_profil, vm.stammdaten | — | ma-profil, verwaltung, stammdaten, pflichten, phasec |
| schulungen | Verwaltung & Konformität | Schulungen | oui | vm.ma_lesen, vm.stammdaten | — | maTeamB1, maTeamB2, mitteilungen, verwaltung, stammdaten, pflichten |
| psakleidung | Verwaltung & Konformität | PSA | oui | vm.stammdaten | — | verwaltung, stammdaten, pflichten |
| medizinisch | Verwaltung & Konformität | Vorsorge | non : kein Inneres (Gesundheitsdaten) | — | — | — |
| datencenter | Verwaltung & Konformität | Datencenter | oui | vm.datencenter | — | dateien, datencenter |
| auditmappe | Verwaltung & Konformität | Audit | oui | vm.audit | — | audit |
| abweichungen | Verwaltung & Konformität | Abweichungen | oui | vm.audit | — | audit |
| qmcockpit | Verwaltung & Konformität | QM | oui | vm.audit | — | audit, erfahrung |
| ueberwachung | Verwaltung & Konformität | Überwachung | oui | vm.audit | — | audit |
| dokumentation | Verwaltung & Konformität | Dokumentation | oui | vm.bautagebuch, vm.dokumentation | — | bautagebuch, dokumentation |
| notation | Verwaltung & Konformität | Notation | non : kein Inneres (keine Bewertung von Personen) | — | vm.notation (prof.verwaltung) | notation |
| verlauf | Verwaltung & Konformität | Verlauf | oui | vm.verlauf | — | papierkorb, rueckgaengig, verlauf |
| speicher | Verwaltung & Konformität | Papierkorb | oui | vm.verlauf | — | papierkorb, rueckgaengig, verlauf |
| diagnose | Kommunikation & Smart | Diagnose | oui | vm.diagnose | — | diagnose |
| cockpit | Leitung | Cockpit | oui | — | — | — |
| gfcockpit | Leitung | Cockpit | oui | vm.arbeitsunfall | — | arbeitsunfall |
| ziele | Leitung | Ziele | oui | — | — | — |
| lage | Zwilling | Lage | oui | vm.notifications, vm.erfahrung | — | notifications, smart, erfahrung |
| entscheidungen | Zwilling | Kompass | oui | — | — | — |
| assistent | Zwilling | Josan | oui | vm.assistent | — | assistent |
| konto | Zwilling | Mein Konto | oui | vm.rechte_konto | — | rechte, konto |
| showroom | Zwilling | Showroom | oui | — | — | — |
| mein_zwilling | Zwilling | Mein Zwilling | oui | — | — | — |
| tagesbericht | Zwilling | Mein Tagesbericht | oui | — | — | — |
| tagesberichte_team | Zwilling | Digitaler Zwilling | oui | vm.ablaeufe | — | tagesbericht |
| tagesbericht_stand | Zwilling | Tagesbericht · Stand | oui | — | — | — |

## 4. Les écrans sans intérieur (12)

Inventaire seulement : aucun nouvel intérieur n'est fait par K1, K2 ou K3 (ordre du 22.12.2026, 12:01Z). Finanzen et Statistiker : C4-PLAN-WIRTSCHAFT.

| Écran | Module | Pourquoi | Rue | Profils |
|---|---|---|---|---|
| lohn | Lohn | kein Inneres (Lohn) | vm.lohn (g6) | master, chefin, lohn, qm |
| lohnauto | Lohn | kein Inneres (Lohn) | vm.lohn (g6) | master, chefin, lohn, qm |
| lohnmonat | Lohn | kein Inneres (Lohn) | vm.lohn (g6), vm.abschluss (g6) | master, chefin, lohn, qm |
| loehne | Lohn | kein Inneres (Lohn) | vm.lohn (g6) | master, chefin, lohn, qm |
| rentab | Statistik | kein Inneres (Lohn) | vm.wirtschaft (prof.statistiker) | master, chefin, teamleiter, statistiker, projektmanager, qm |
| statzuord | Statistik | kein Inneres (Lohn) | vm.zuordnung (prof.statistiker) | master, chefin, statistiker, qm |
| statkosten | Statistik | kein Inneres (Lohn) | vm.kosten (prof.statistiker) | master, chefin, statistiker, qm |
| kosten | Statistik | kein Inneres (Lohn) | vm.kosten (prof.statistiker) | master, chefin, verwaltung, qm |
| defizit | Statistik | kein Inneres (Lohn) | vm.defizit (prof.statistiker) | master, chefin, statistiker, qm |
| fzfuehrerschein | Fuhrpark | kein Inneres (persönliches Dokument) | vm.fuhrpark (prof.fuhrpark) | master, chefin, einsatzleiter, kraftstoff, fuhrpark, qm |
| medizinisch | Vorsorge | kein Inneres (Gesundheitsdaten) | — | master, chefin, verwaltung, qm |
| notation | Notation | kein Inneres (keine Bewertung von Personen) | vm.notation (prof.verwaltung) | master, chefin, teamleiter, einsatzleiter, qm |

## 5. Les 73 dossiers, un par un

| Dossier | Nom | Domaine | Lignes | Écran | Rue |
|---|---|---|---|---|---|
| einsatzsteuerung | Einsatzsteuerung | planung | 35 | plan | vm.einsatzsteuerung |
| bestaetigung | Bestätigung | planung | 16 | unbest | vm.bestaetigung |
| durchfuehrung | Durchführung | planung | 15 | durchfuehrung | vm.durchfuehrung |
| abwesenheit | Abwesenheit | planung | 26 | abwesenheiten | vm.abwesenheit |
| antraege | Anträge | planung | 26 | antr | vm.antraege |
| zeitMeldung | Zeitmeldung | planung | 7 | durchfuehrung | vm.zeitMeldung |
| zeitbefund | Zeitbefund | planung | 25 | durchfuehrung | vm.zeitbefund |
| dispoteam | Dispo-Team | planung | 18 | msgs | vm.dispoteam |
| ma | Mitarbeiter-App | terrain | 20 | — | vm.ma_heute |
| maDesign2 | Mitarbeiter-App · Heute und Plan | terrain | 9 | — | vm.ma_heute |
| ma-einreichen | Einreichen | terrain | 12 | — | vm.ma_einreichen |
| ma-profil | Mein Profil | terrain | 15 | — | vm.ma_profil |
| maB3 | Mitarbeiter-App · Tank und Material | terrain | 18 | — | vm.ma_kraftstoff |
| maHeute | Heute | terrain | 13 | — | vm.ma_heute |
| ma-design | Mitarbeiter-App · Rahmen | terrain | 5 | — | vm.ma_heute |
| maTeamB1 | Mein Team | terrain | 9 | — | vm.ma_lesen |
| maTeamB2 | Mein Team · Kanäle | terrain | 4 | — | vm.ma_lesen |
| anforderungen | Anforderungen | terrain | 6 | msgs | vm.anforderungen |
| mitteilungen | Mitteilungen | terrain | 11 | msgs | vm.ma_lesen |
| bautagebuch | Bautagebuch | terrain | 4 | berichte | vm.bautagebuch |
| arbeitsunfall | Arbeitsunfall | terrain | 8 | fzereignis | vm.arbeitsunfall |
| ma-suche | Suche der Mitarbeiter-App | terrain | 0 | — | technique : pas de décision |
| maTabbar | Leiste der Mitarbeiter-App | terrain | 0 | — | technique : pas de décision |
| maTabbarB2 | Leiste der Mitarbeiter-App · Beispieldaten | terrain | 0 | — | technique : pas de décision |
| geraet | Gerät und Berechtigungen | terrain | 0 | — | technique : pas de décision |
| tagesbericht | Tagesberichte und Netz | ablaeufe | 74 | tagesberichte_team | vm.ablaeufe, vm.tagesbericht |
| ketten | Ketten | ablaeufe | 9 | koord | vm.ketten |
| koordination | Koordination | ablaeufe | 28 | koord | vm.koordination |
| todo | Aufgaben | ablaeufe | 12 | todosall | vm.aufgaben |
| ln | Leistungsnachweise | leistung | 64 | ln | vm.ln, vm.postfach |
| projekte | Projekte | leistung | 49 | projekte | vm.projekte |
| projektierung | Projektierung | leistung | 21 | projekte | vm.projektierung |
| abschluss | Abschluss | leistung | 6 | lohnmonat | vm.abschluss |
| anschlaege | Anschläge | leistung | 6 | projekte | vm.anschlaege |
| postfachDomaenen | Postfächer | leistung | 4 | postfach | vm.postfach |
| kraftstoff | Kraftstoff | geld | 65 | fuel | vm.kraftstoff |
| lohn | Lohn | geld | 48 | lohnmonat | vm.lohn, vm.abschluss |
| statistik | Statistik | geld | 19 | finanzen | vm.zuordnung, vm.kosten, vm.wirtschaft, vm.defizit, vm.monat, vm.quartal |
| fuhrpark | Fuhrpark | ressourcen | 47 | fzliste | vm.fuhrpark |
| fahrgemeinschaft | Fahrgemeinschaft | ressourcen | 25 | fahrgemeinschaft | vm.fahrgemeinschaft |
| material | Material | ressourcen | 49 | material | vm.material |
| unterkunft | Unterkunft | ressourcen | 41 | unterkunft | vm.unterkunft |
| verwaltung | Verwaltung | konformitaet | 51 | stamm | vm.stammdaten |
| stammdaten | Stammdaten | konformitaet | 22 | stamm | vm.stammdaten |
| pflichten | Pflichten | konformitaet | 1 | dokumente | vm.stammdaten |
| dateien | Dateien | konformitaet | 19 | datencenter | vm.datencenter |
| datencenter | Datencenter | konformitaet | 11 | datencenter | vm.datencenter |
| dokumentation | Dokumentation | konformitaet | 5 | dokumentation | vm.dokumentation |
| audit | Audit | konformitaet | 28 | abweichungen | vm.audit |
| notation | Notation | konformitaet | 13 | notation | vm.notation |
| rechte | Rechte | konformitaet | 3 | konto | vm.rechte_konto |
| konto | Konto | konformitaet | 4 | konto | vm.rechte_konto |
| papierkorb | Papierkorb | konformitaet | 2 | speicher | vm.verlauf |
| rueckgaengig | Rückgängig | konformitaet | 1 | verlauf | vm.verlauf |
| notifications | Benachrichtigungen | kommunikation | 146 | lage | vm.notifications |
| chat | Chat | kommunikation | 34 | msgs | vm.chat |
| smart | Smart | kommunikation | 14 | lage | vm.bilanz, vm.erfahrung |
| assistent | Josan | kommunikation | 14 | assistent | vm.assistent |
| erfahrung | Erfahrung | kommunikation | 3 | qmcockpit | vm.erfahrung |
| verlauf | Verlauf | kommunikation | 2 | verlauf | vm.verlauf |
| phasec | Akten und Checklisten | zentral | 6 | dokumente | — |
| diagnose | Diagnose | zentral | 7 | diagnose | vm.diagnose |
| cockpitMetier | Cockpit der Fachprofile | zentral | 0 | — | technique : pas de décision |
| kennzahlenSchirm | Kennzahlen | zentral | 0 | — | technique : pas de décision |
| demo | Übungsdaten | zentral | 0 | — | technique : pas de décision |
| gemeinsam | Gemeinsame Bausteine | zentral | 0 | — | technique : pas de décision |
| navigation | Navigation | zentral | 0 | — | technique : pas de décision |
| pwa | App-Aktualisierung | zentral | 0 | — | technique : pas de décision |
| schale | Rahmen der App | zentral | 0 | — | technique : pas de décision |
| suche | Suche | zentral | 0 | — | technique : pas de décision |
| tutorial | Einführung | zentral | 0 | — | technique : pas de décision |
| tutorial-integriert | Einführung im Bild | zentral | 0 | — | technique : pas de décision |
| zwillingRechner | Rechner des Zwillings | zentral | 0 | — | technique : pas de décision |

### Dossiers du jour hors des 73 (10)

| Dossier | Rue |
|---|---|
| autopilotPlanung | vm.einsatzsteuerung |
| autopilotRessourcen | — |
| planspiel1215 | — |
| signale1216 | — |
| telPremium | — |
| v2 | — |
| wochenplan | vm.einsatzsteuerung |
| zwillingMa | vm.ma_heute |
| zwillingRegler | — |
| zwillingZustand | — |

### Lignes du catalogue écrites hors d'un dossier (280)

| Source | Lignes | Où |
|---|---|---|
| lib/entscheidungen.js | 55 | Regelwerk der App |
| zwillingMa | 9 | Mein Zwilling (Mitarbeiter), nach dem Konzept dazugekommen |
| lib/ketten | 50 | Regelwerk der App |
| lib/zwilling (Katalog) | 53 | Regelwerk der App |
| lib/lnwInfragoBuero.js | 1 | Regelwerk der App |
| supabase/functions/ln-mail | 1 | Server |
| lib/entscheidungen | 7 | Regelwerk der App |
| lib/kompass.js | 4 | Regelwerk der App |
| legacy/App.jsx (App-Schale) | 6 | Alte Zentrale |
| legacy/App.jsx (Cockpit) | 5 | Alte Zentrale |
| legacy/App.jsx (PlanEdit · Wochenplan) | 31 | Alte Zentrale |
| legacy/App.jsx (WhatsAppExport) | 4 | Alte Zentrale |
| legacy/App.jsx (Antraege) | 10 | Alte Zentrale |
| legacy/App.jsx (Lohn) | 8 | Alte Zentrale |
| legacy/App.jsx (Kraftstoff) | 4 | Alte Zentrale |
| legacy/App.jsx (MaterialView) | 5 | Alte Zentrale |
| legacy/App.jsx (FinanzenView) | 7 | Alte Zentrale |
| legacy/App.jsx (KontoView) | 5 | Alte Zentrale |
| legacy/App.jsx (MA · Mitarbeiter-App) | 15 | Alte Zentrale |

## 6. Les 15 profils

| Profil | Nom | Écrans (sur 72) | Rues | Lignes du catalogue |
|---|---|---|---|---|
| master | Administrator | 68 | 53 | 141 |
| chefin | Geschäftsführung | 67 | 52 | 275 |
| teamleiter | Teamleiter | 36 | 44 | 170 |
| einsatzleiter | Einsatzleitung | 36 | 36 | 264 |
| statistiker | Statistiker | 20 | 24 | 22 |
| kraftstoff | Kraftstoff | 26 | 21 | 100 |
| fuhrpark | Fuhrpark | 26 | 21 | 101 |
| verwaltung | Verwaltung | 27 | 28 | 148 |
| lohn | Lohnbuchhaltung | 24 | 31 | 190 |
| material | Materialwirtschaft | 16 | 19 | 132 |
| lnb | LN-Management | 17 | 21 | 111 |
| projektmanager | Projektmanager | 16 | 21 | 70 |
| unterkunft | Unterkunft | 17 | 22 | 82 |
| fahrgemeinschaft | Fahrgemeinschaft | 19 | 23 | 56 |
| qm | Qualitätsmanagement | 68 | 52 | 114 |

## 7. Les 17 fonctions

« App » = la table du moteur des Abläufe (`tagesbericht/zwillingLernenKomplett.js`).

| Fonction | Nom | Profil dans la ville | Profil dans l'app |
|---|---|---|---|
| einsatzleitung | Einsatzleitung | einsatzleiter | einsatzleiter |
| sicherung | Sicherung | einsatzleiter | einsatzleiter |
| verwaltung | Verwaltung | verwaltung | verwaltung |
| personal_lohn | Personal & Lohn | lohn | lohn |
| ln_ausgang | LN-Ausgang | lnb | lnb |
| tank_ln | Tank & LN | lnb | lnb |
| rechnung_unterkunft | Rechnung & Unterkunft | lnb | lnb |
| qm | Qualitätsmanagement | qm | qm |
| fuhrpark_uebergabe | Fuhrpark-Übergabe | fuhrpark | fuhrpark |
| lager_fuhrpark | Lager & Fuhrpark | material | material |
| material_logistik | Materiallogistik | material | material |
| rechnungswesen | Rechnungswesen | projektmanager | projektmanager |
| buchhaltung | Buchhaltung | master | master |
| bilanz_eingang | Bilanz & Eingang | verwaltung | verwaltung |
| steuer | Steuer | verwaltung | verwaltung |
| projekt_altlasten_steuer | Projekt, Altlasten, Steuer | aucun | nicht dabei |
| ausschreibung_qm | Ausschreibung & QM | aucun | nicht dabei |

## 8. Les 10 chaînes

| Chaîne | Nom | Commence à | Étapes |
|---|---|---|---|
| abwesenheit | Ersatz für eine Schicht | g2 | 6 |
| baustellenende | Baustelle endet | g4 | 5 |
| neuer_auftrag | Neuer Auftrag | g1 | 6 |
| aufnahme | Neue Person kommt | bed.person_regel | 5 |
| audit_probe | Audit-Probe | prof.qm | 4 |
| erneuerung_nachweis | Nachweis läuft ab | bed.person_regel | 2 |
| erneuerung_tuev | TÜV läuft ab | bed.fahrzeug | 2 |
| erneuerung_fuehrerschein | Führerschein läuft ab | bed.fahrt | 2 |
| erneuerung_material | Material muss zurück | bed.material | 2 |
| ersatz_schichten | Ersatz für mehrere Schichten | g2 | 2 |

## 9. Les 11 règles, et les 1535 lignes

« Explique » = nombre de couples ligne et profil. La règle 11 (Vertretung) dépend de qui est absent aujourd'hui : elle n'explique rien au repos. « cockpit » dans le catalogue = tous les profils du bureau : règle 9.

| N° | Règle | Explique |
|---|---|---|
| 1 | Fachprofil | 896 |
| 2 | Betroffene Profile | 486 |
| 3 | Lohnbuchhaltung | 125 |
| 4 | Geschäftsführung | 216 |
| 5 | Teamleiter | 54 |
| 6 | Administrator | 106 |
| 7 | Qualitätsmanagement | 81 |
| 8 | Arbeitsunfall | 12 |
| 9 | Kommunikation | 76 |
| 10 | Terrain | 208 |
| 11 | Vertretung | 0 |

| Domaine | Lignes |
|---|---|
| planung | 180 |
| terrain | 161 |
| ablaeufe | 215 |
| leistung | 163 |
| geld | 132 |
| ressourcen | 162 |
| konformitaet | 178 |
| kommunikation | 231 |
| zentral | 113 |

## 10. À part : les 4 anciens mécanismes

Comptés à part, jamais dans les 1535. Leur état dépend des clés : il se lit dans l'app, pas ici.

| Mécanisme | Quoi | Clés |
|---|---|---|
| Kompass | Die Liste der Entscheidungen jedes Profils. | zwilling:katalog_verteilung_1213, zwilling:alt_rueckbau_1213 |
| Josan denkt mit | Die Bande oben auf jedem Fenster. | zwilling:katalog_verteilung_1213, zwilling:alt_rueckbau_1213 |
| Meine Schritte | Die Schritte der Abläufe im Tagesbericht. | zwilling:katalog_verteilung_1213, zwilling:alt_rueckbau_1213 |
| Motor der Abläufe | Bringt jeden Schritt zum Träger der Funktion. | zwilling:eine_verteilung_1213, zwilling:katalog_verteilung_1213 |
