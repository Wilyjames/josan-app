# PLANSPIEL — inventaire des éléments cliquables et de leur intérieur (LOT 4 PLANSPIEL-2, 18.12.2026)

Ordre de la Chefin (18.12) : « Chaque élément du Planspiel est un Planspiel en lui-même. » Pour chaque élément cliquable de la ville : l'intérieur (`src/modules/planspiel1215/lesen/innen/*`) qui le sert, ou **MANQUE** avec le propriétaire du lot qui le comblera.

## 1. Méthode (vérifiable)

- Source : `origin/reprise/pose-1217-l` @ 657fa6e8c1. La ville = `host/planspiel.gen.js` (généré par `scripts/planspiel-1215/app-bauen.mjs`). Les éléments = `lesen/fiche.gen.json#elemente` : **1412 éléments**.
- Ce qui est cliquable (lu dans `planspiel.gen.js`) : `klick` → `PL.ruf("geh", id)` ouvre la fiche d'un élément ; `PL.ruf("haus", id)` montre sa maison. `viertelBauen()` : chaque élément non-lieu est une **maison** dans son quartier (`heim`) ; les **quartiers** sont les éléments typés (`typ` : profil, mensch, bahnhof, baustelle, bedingung, sammel, organ, turm, boden, kanal, aussen) ; les lignes du catalogue des Entscheidungen (`PL.kat()`) sont des maisons des quartiers de profil (`prof.<v0>`). Tout est donc cliquable : quartiers, maisons, lignes du catalogue.
- Classement : script de règles explicites (mots-clés sur l'id, puis sur le nom pour les familles conceptuelles `as.` `ww.` `verh.` `uw.` `dossier.` `hand.` `kachel.` `weiche.` `fn.` `ber.`), relu à la main sur un échantillon par classe. Un classement automatique : à corriger élément par élément si un intérieur le contredit.
- Régénérer : `git show origin/reprise/pose-1217-l:src/modules/planspiel1215/lesen/fiche.gen.json > f.json && python3 -I scripts/planspiel-1218/inventar.py f.json rows.json && python3 -I scripts/planspiel-1218/md.py rows.json docs/plan-1217/PLANSPIEL-INNEN-INVENTAR.md`.
- Intérieurs existants (contrat `lesen/innen/_innen.js`) :
  - PLANSPIEL-2 (`reprise/planspiel2-innen-1218` @ 190b33b7d6) : `kraftstoff.js`, `fuhrpark.js`, `material.js` ;
  - PLANSPIEL-3 (`reprise/planspiel3-profile-1218` @ 1a0fa52ff9) : `baustelle.js`, `mitarbeiter.js`, `unterkunft.js`, `fahrgemeinschaft.js`, `antraege.js`, `profil/<16 profils>.js` (`profil/buchhaltung.js` = profil lohn : nom seul).
  - Rien encore sur `pose-1217-l` : les intérieurs ne sont pas fusionnés dans la pose.

## 2. Résumé

| Statut | Éléments |
|---|---|
| servi par un intérieur existant | 346 |
| **MANQUE** | 1046 |
| paie : aucun intérieur, jamais | 20 |

| Domaine | Éléments | Intérieur | Lot |
|---|---|---|---|
| Kraftstoff | 26 | kraftstoff.js (P2) | fait |
| Fuhrpark | 41 | fuhrpark.js (P2) — partiel pour 6 écran(s), voir §4 | fait |
| Material | 30 | material.js (P2) — partiel pour 1 écran(s), voir §4 | fait |
| Unterkunft | 18 | unterkunft.js (P3) | fait |
| Fahrgemeinschaft | 10 | fahrgemeinschaft.js (P3) | fait |
| Anträge | 19 | antraege.js (P3) | fait |
| Baustelle | 15 | baustelle.js (P3) | fait |
| Mitarbeiter | 4 | mitarbeiter.js (P3) | fait |
| Profil | 183 | profil/<p>.js (P3) | fait |
| Wochenplan / Disposition | 84 | **MANQUE** | P3 |
| Tagesberichte / LN | 48 | **MANQUE** | P3 |
| Projekte / Aufträge | 39 | **MANQUE** | P3 |
| Verwaltung / Dokumente | 35 | **MANQUE** | P2 |
| Kunden / Rechnungen / Finanzen | 44 | **MANQUE** | P2 |
| Statistik | 1 | **MANQUE** | P2 |
| QM | 55 | **MANQUE** | P2 |
| Signale / Koordination | 163 | **MANQUE** | P2 |
| Kommunikation | 12 | **MANQUE** | P2 |
| Zwilling (Maschinerie) | 565 | **MANQUE** | P2 |
| Paie | 20 | aucun (paie intouchable) | — |

Partage des MANQUE (ordre COORD 18.12) : **PLANSPIEL-3** = Wochenplan/Disposition, Tagesberichte/LN, Projekte/Aufträge ; **PLANSPIEL-2** = Verwaltung/Dokumente, Kunden/Rechnungen/Finanzen, Statistik, QM, Signale/Koordination, Kommunikation, Zwilling (Maschinerie).

## 3. Les quartiers (lieux typés de la ville) (51)

| Élément | Nom | Quartier | Intérieur |
|---|---|---|---|
| `bed.einweisung` | Person eingewiesen | bed.einweisung | **MANQUE → P2 : QM** |
| `bed.fahrt` | Fahrt | bed.fahrt | fahrgemeinschaft.js (P3) |
| `bed.fahrzeug` | Fahrzeug und Fahrer | bed.fahrzeug | fuhrpark.js (P2) |
| `bed.gleis` | Die nächsten Tage | bed.gleis | **MANQUE → P3 : Wochenplan / Disposition** |
| `bed.kraftstoff` | Kraftstoff | bed.kraftstoff | kraftstoff.js (P2) |
| `bed.material` | Material | bed.material | material.js (P2) |
| `bed.person_regel` | Person in Regel | bed.person_regel | **MANQUE → P2 : Verwaltung / Dokumente** |
| `bed.system` | System | bed.system | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `bed.unterkunft` | Unterkunft | bed.unterkunft | unterkunft.js (P3) |
| `bs.A` | Baustelle A | bs.A | baustelle.js (P3) |
| `bs.B` | Baustelle B | bs.B | baustelle.js (P3) |
| `bs.C` | Baustelle C | bs.C | baustelle.js (P3) |
| `g1` | Beauftragt | g1 | **MANQUE → P3 : Projekte / Aufträge** |
| `g2` | Geplant | g2 | **MANQUE → P3 : Wochenplan / Disposition** |
| `g3` | Bestätigt | g3 | **MANQUE → P3 : Wochenplan / Disposition** |
| `g4` | Durchgeführt | g4 | **MANQUE → P3 : Tagesberichte / LN** |
| `g5` | Nachgewiesen | g5 | **MANQUE → P3 : Tagesberichte / LN** |
| `g6` | Freigegeben | g6 | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `g7` | Bilanz | g7 | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `kat` | Katalog | kat | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `netz` | Netz der Abläufe | netz | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `org.gedaechtnis` | Gedächtnis | org.gedaechtnis | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `org.haende` | Hände | org.haende | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `org.sim` | Probe | org.sim | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `org.sinne` | Sinne | org.sinne | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `org.stimme` | Stimme | org.stimme | **MANQUE → P2 : Kommunikation** |
| `org.voraus` | Vorausschau | org.voraus | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `org.vorschlag` | Vorschläge | org.vorschlag | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `ort.fenster` | Fenster der App | ort.fenster | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `ort.kanal` | Kommunikation | ort.kanal | **MANQUE → P2 : Kommunikation** |
| `ort.umsetzung` | Umsetzung und Schalter | ort.umsetzung | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `ort.zeit` | Zeit | ort.zeit | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `prof.chefin` | Geschäftsführung | prof.chefin | profil/chefin.js (P3) |
| `prof.einsatzleiter` | Einsatzleitung | prof.einsatzleiter | profil/einsatzleiter.js (P3) |
| `prof.fahrgemeinschaft` | Fahrgemeinschaft | prof.fahrgemeinschaft | profil/fahrgemeinschaft.js (P3) |
| `prof.fuhrpark` | Fuhrpark | prof.fuhrpark | profil/fuhrpark.js (P3) |
| `prof.kraftstoff` | Kraftstoff | prof.kraftstoff | profil/kraftstoff.js (P3) |
| `prof.lnb` | LN-Management | prof.lnb | profil/lnb.js (P3) |
| `prof.lohn` | Lohnbuchhaltung | prof.lohn | profil/buchhaltung.js (P3) — nom seul, aucun contenu de paie |
| `prof.master` | Administrator | prof.master | profil/master.js (P3) |
| `prof.material` | Materialwirtschaft | prof.material | profil/material.js (P3) |
| `prof.mitarbeiter` | Der Mitarbeiter | prof.mitarbeiter | profil/mitarbeiter.js (P3) + mitarbeiter.js (P3) |
| `prof.projektmanager` | Projektmanager | prof.projektmanager | profil/projektmanager.js (P3) |
| `prof.qm` | QM | prof.qm | profil/qm.js (P3) |
| `prof.sakra` | Sakra | prof.sakra | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `prof.statistiker` | Statistiker | prof.statistiker | profil/statistiker.js (P3) |
| `prof.teamleiter` | Teamleiter | prof.teamleiter | profil/teamleiter.js (P3) |
| `prof.unterkunft` | Unterkunft | prof.unterkunft | profil/unterkunft.js (P3) |
| `prof.verwaltung` | Verwaltung | prof.verwaltung | profil/verwaltung.js (P3) |
| `rk.stoerung` | Störungen | rk.stoerung | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `zw.tuerme` | Regler | zw.tuerme | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |

## 4. Les écrans de l'app (`mod.*`, quartier « Fenster der App ») (73)

| Élément | Nom | Quartier | Intérieur |
|---|---|---|---|
| `mod.abweichungen` | Abweichungen (abweichungen) | ort.fenster | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `mod.abwesenheiten` | Abwesenheit (abwesenheiten) | ort.fenster | antraege.js (P3) |
| `mod.antr` | Anträge (antr) | ort.fenster | antraege.js (P3) |
| `mod.assistent` | Josan (assistent) | ort.fenster | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `mod.auditmappe` | Audit (auditmappe) | ort.fenster | **MANQUE → P2 : QM** |
| `mod.berichte` | Berichte (berichte) | ort.fenster | **MANQUE → P3 : Tagesberichte / LN** |
| `mod.bestaetigungen` | Bestätigung (bestaetigungen) | ort.fenster | **MANQUE → P3 : Wochenplan / Disposition** |
| `mod.bilanz` | Bilanz (bilanz) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.cockpit` | Cockpit (cockpit) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.datencenter` | Datencenter (datencenter) | ort.fenster | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `mod.defizit` | Statistik (defizit) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.diagnose` | Diagnose (diagnose) | ort.kanal | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `mod.dokumentation` | Dokumentation (dokumentation) | ort.fenster | **MANQUE → P2 : Verwaltung / Dokumente** |
| `mod.dokumente` | Pflichten · Nachweise (dokumente) | ort.fenster | **MANQUE → P2 : Verwaltung / Dokumente** |
| `mod.durchfuehrung` | Durchführung · Zeitbefund (durchfuehrung) | ort.fenster | **MANQUE → P3 : Tagesberichte / LN** |
| `mod.entscheidungen` | Kompass (entscheidungen) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.fahrgemeinschaft` | Fahrgemeinschaft (fahrgemeinschaft) | ort.fenster | fahrgemeinschaft.js (P3) |
| `mod.finanzen` | Statistik (finanzen) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.fuel` | Kraftstoff (fuel) | ort.fenster | kraftstoff.js (P2) |
| `mod.fzadac` | Fuhrpark (fzadac) | ort.fenster | fuhrpark.js (P2) — partiel : ADAC non lu |
| `mod.fzereignis` | Fuhrpark (fzereignis) | ort.fenster | fuhrpark.js (P2) |
| `mod.fzfahrten` | Fuhrpark (fzfahrten) | ort.fenster | fuhrpark.js (P2) — partiel : Fahrten non lues |
| `mod.fzfuehrerschein` | Fuhrpark (fzfuehrerschein) | ort.fenster | fuhrpark.js (P2) — partiel : Führerscheine non lus (données personnelles) → MANQUE P2 (Verwaltung) |
| `mod.fzkosten` | Fuhrpark (fzkosten) | ort.fenster | fuhrpark.js (P2) — partiel : Kfz-Kosten non lues → MANQUE P2 (Finanzen) |
| `mod.fzliste` | Fuhrpark (fzliste) | ort.fenster | fuhrpark.js (P2) |
| `mod.fzpostfach` | Fuhrpark (fzpostfach) | ort.fenster | fuhrpark.js (P2) — partiel : documents du véhicule non lus |
| `mod.fzprotokoll` | Fuhrpark (fzprotokoll) | ort.fenster | fuhrpark.js (P2) |
| `mod.fzversicherung` | Fuhrpark (fzversicherung) | ort.fenster | fuhrpark.js (P2) — partiel : Versicherungen non lues → MANQUE P2 (Finanzen) |
| `mod.fzwartung` | Fuhrpark (fzwartung) | ort.fenster | fuhrpark.js (P2) |
| `mod.fzzuord` | Fuhrpark (fzzuord) | ort.fenster | fuhrpark.js (P2) |
| `mod.gfcockpit` | Cockpit (gfcockpit) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.konto` | Mein Konto (konto) | ort.fenster | **MANQUE → P2 : Verwaltung / Dokumente** |
| `mod.konzept` | Das 73. Modul des Konzepts | ort.fenster | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `mod.koord` | Koordination (koord) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.kosten` | Statistik (kosten) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.lage` | Lage (lage) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.ln` | Leistungsnachweise (ln) | ort.fenster | **MANQUE → P3 : Tagesberichte / LN** |
| `mod.loehne` | Lohn (loehne) | ort.fenster | aucun intérieur : paie intouchable |
| `mod.lohn` | Lohn (lohn) | ort.fenster | aucun intérieur : paie intouchable |
| `mod.lohnauto` | Lohn (lohnauto) | ort.fenster | aucun intérieur : paie intouchable |
| `mod.lohnmonat` | Lohn (lohnmonat) | ort.fenster | aucun intérieur : paie intouchable |
| `mod.material` | Material (material) | ort.fenster | material.js (P2) |
| `mod.matverfolgung` | Material (matverfolgung) | ort.fenster | material.js (P2) |
| `mod.medizinisch` | Vorsorge (medizinisch) | ort.fenster | **MANQUE → P2 : QM** |
| `mod.mein_zwilling` | Mein Zwilling | ort.fenster | mitarbeiter.js (P3) |
| `mod.monat` | Statistik (monat) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.msgs` | Dispoteam (msgs) | ort.fenster | **MANQUE → P2 : Kommunikation** |
| `mod.notation` | Notation (notation) | ort.fenster | **MANQUE → P2 : QM** |
| `mod.plan` | Einsatzsteuerung · Wochenplan (plan) | ort.fenster | **MANQUE → P3 : Wochenplan / Disposition** |
| `mod.postfach` | LN-Postfach (postfach) | ort.fenster | **MANQUE → P2 : Verwaltung / Dokumente** |
| `mod.projekte` | Projekte (projekte) | ort.fenster | **MANQUE → P3 : Projekte / Aufträge** |
| `mod.psakleidung` | PSA (psakleidung) | ort.fenster | material.js (P2) — partiel : PSA-Kleidung non lue |
| `mod.qmcockpit` | QM (qmcockpit) | ort.fenster | **MANQUE → P2 : QM** |
| `mod.quartal` | Statistik (quartal) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.rentab` | Statistik (rentab) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.schulungen` | Schulungen (schulungen) | ort.fenster | **MANQUE → P2 : QM** |
| `mod.showroom` | Showroom (showroom) | ort.fenster | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `mod.speicher` | Papierkorb (speicher) | ort.fenster | **MANQUE → P2 : Verwaltung / Dokumente** |
| `mod.stamm` | Stammdaten (stamm) | ort.fenster | **MANQUE → P2 : Verwaltung / Dokumente** |
| `mod.statkosten` | Statistik (statkosten) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.statzuord` | Statistik (statzuord) | ort.fenster | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `mod.tagesbericht` | Mein Tagesbericht (tagesbericht) | ort.fenster | **MANQUE → P3 : Tagesberichte / LN** |
| `mod.tagesbericht_stand` | Tagesbericht · Stand | ort.fenster | **MANQUE → P3 : Tagesberichte / LN** |
| `mod.tagesberichte_team` | Digitaler Zwilling | ort.fenster | **MANQUE → P3 : Tagesberichte / LN** |
| `mod.todos` | Aufgaben (todos) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.todosall` | Aufgaben (todosall) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.ueberwachung` | Überwachung (ueberwachung) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.unbest` | Bestätigung (unbest) | ort.fenster | **MANQUE → P3 : Wochenplan / Disposition** |
| `mod.unterkunft` | Unterkunft (unterkunft) | ort.fenster | unterkunft.js (P3) |
| `mod.urlaubverw` | Abwesenheit (urlaubverw) | ort.fenster | antraege.js (P3) |
| `mod.verlauf` | Verlauf (verlauf) | ort.fenster | **MANQUE → P2 : Signale / Koordination** |
| `mod.wa` | Bestätigung · Planversand (wa) | ort.fenster | **MANQUE → P3 : Wochenplan / Disposition** |
| `mod.ziele` | Ziele (ziele) | ort.fenster | **MANQUE → P2 : QM** |

## 5. Les Signale (`sig.*`) (48)

| Élément | Nom | Quartier | Intérieur |
|---|---|---|---|
| `sig.abwesenheit_offen` | Abwesenheit ungeklärt | org.sinne | antraege.js (P3) |
| `sig.anforderung_ueberfaellig_anschlaege` | Anforderung überfällig | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.anforderung_ueberfaellig_bestaetigung` | Anforderung überfällig | org.sinne | **MANQUE → P3 : Wochenplan / Disposition** |
| `sig.anforderung_ueberfaellig_checkliste` | Anforderung überfällig | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.anforderung_ueberfaellig_kraftstoff` | Anforderung überfällig | org.sinne | kraftstoff.js (P2) |
| `sig.anforderung_ueberfaellig_ln` | Anforderung überfällig | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.anforderung_ueberfaellig_verfuegbarkeit` | Anforderung überfällig | org.sinne | **MANQUE → P3 : Wochenplan / Disposition** |
| `sig.aufgabe_blockiert` | Aufgabe blockiert | org.sinne | **MANQUE → P2 : Signale / Koordination** |
| `sig.aufgabe_ueberfaellig` | Aufgabe überfällig | org.sinne | **MANQUE → P2 : Signale / Koordination** |
| `sig.beleg_fehlt` | Tankbeleg fehlt | org.sinne | kraftstoff.js (P2) |
| `sig.bericht_kritisch` | Kritischer Bericht | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.bestand_niedrig` | Bestand unter Mindestmenge — nachbestellen | org.sinne | material.js (P2) |
| `sig.dokument_auffaelligkeit` | Auffälligkeit in den Dokumenten des Datencenters | org.sinne | **MANQUE → P2 : Verwaltung / Dokumente** |
| `sig.einweisung_fehlt` | Einweisung fehlt vor Schicht | org.sinne | **MANQUE → P2 : QM** |
| `sig.fahrt_nach_planaenderung` | Fahrgemeinschaft nach Planänderung prüfen | org.sinne | fahrgemeinschaft.js (P3) |
| `sig.fahrzeug_bedarf` | Fahrzeug benötigt | org.sinne | fuhrpark.js (P2) |
| `sig.fahrzeug_tuev_laeuft_ab` | TÜV eines Fahrzeugs läuft ab | org.sinne | fuhrpark.js (P2) |
| `sig.fuehrerschein_laeuft_ab` | Führerschein eines eingeplanten Fahrers ist nicht gültig | org.sinne | fuhrpark.js (P2) |
| `sig.kette_schritt_wartet` | Kette wartet auf dich | org.sinne | **MANQUE → P2 : Signale / Koordination** |
| `sig.kontrolle_offen` | Kontrolle zu vervollständigen | org.sinne | **MANQUE → P2 : QM** |
| `sig.kraftstoff_offen` | Kraftstoff-Anfrage offen | org.sinne | kraftstoff.js (P2) |
| `sig.licht` | Licht | org.sinne | **MANQUE → P2 : Signale / Koordination** |
| `sig.ln_abgelehnt` | LN abgelehnt — Eskalation (Sakra nachfassen) | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.ln_fehlt` | LN fehlt | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.ln_freigabe_ohne_empfaenger` | Freigegebene Fassung ohne Empfänger | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.ln_korrektur_angefordert` | Korrektur am Leistungsnachweis angefordert | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.ln_ruecklauf_zu_pruefen` | Rücklauf liegt vor — Prüfung durch den Manager steht aus | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.ln_scan_ohne_zuordnung` | Leistungsnachweis ohne Zuordnung | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.ln_unterschrift_fehlt` | Unterschrift oder Seite fehlt | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.ln_zuordnung_abweichung` | Abweichende Baustelle oder Fassung — Zuordnung prüfen | org.sinne | **MANQUE → P3 : Tagesberichte / LN** |
| `sig.lohn_abrechnung_ungesehen` | Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen | org.sinne | aucun intérieur : paie intouchable |
| `sig.lohn_ist_abweichung` | Ist-Stunden weichen vom Plan ab | org.sinne | aucun intérieur : paie intouchable |
| `sig.lv_alarm` | LV-Budget fast ausgeschöpft — Nachtrag prüfen | org.sinne | **MANQUE → P2 : Signale / Koordination** |
| `sig.ma_nicht_planbar` | Mitarbeiter nicht planbar — Nachweis fehlt, abgelaufen oder nicht kontrolliert | org.sinne | **MANQUE → P3 : Wochenplan / Disposition** |
| `sig.material_nicht_bereit` | Material nicht bereit | org.sinne | material.js (P2) |
| `sig.material_rueckgabe_ueberfaellig` | Material-Rückgabe ist überfällig | org.sinne | material.js (P2) |
| `sig.monat_nicht_abschliessbar` | Monat lässt sich so nicht abschließen | org.sinne | aucun intérieur : paie intouchable |
| `sig.nachweis_laeuft_ab` | Nachweis läuft vor einer geplanten Schicht ab | org.sinne | **MANQUE → P2 : Verwaltung / Dokumente** |
| `sig.nk_bewertung_offen` | Neue Abweichung — bewerten | org.sinne | **MANQUE → P2 : QM** |
| `sig.nk_frist_ueberschritten` | Maßnahme zu einem Mangel ist überfällig | org.sinne | **MANQUE → P2 : QM** |
| `sig.nk_wirksamkeit_offen` | Korrektur gemeldet — Wirksamkeit prüfen | org.sinne | **MANQUE → P2 : QM** |
| `sig.ohne` | — | — | **MANQUE → P2 : Signale / Koordination** |
| `sig.pflicht_vor_einsatz` | Pflicht nicht gedeckt vor dem Einsatz | org.sinne | **MANQUE → P2 : QM** |
| `sig.rechnung_fehlt` | Rechnung fehlt | org.sinne | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `sig.schicht_problem` | Schicht auf Problem-Status — Ursache klären | org.sinne | baustelle.js (P3) |
| `sig.schicht_unbestaetigt` | Schicht nicht bestätigt | org.sinne | **MANQUE → P3 : Wochenplan / Disposition** |
| `sig.tausch_offen` | Schichttausch wartet auf Entscheidung | org.sinne | antraege.js (P3) |
| `sig.unterkunft_fehlt` | Unterkunft nicht gebucht | org.sinne | unterkunft.js (P3) |

## 6. Les Abläufe (`abl.*`) et les Vorgänge (`dossier.*`) (61)

| Élément | Nom | Quartier | Intérieur |
|---|---|---|---|
| `abl.abwesenheit_ersatz` | Krankmeldung oder Absage: Ersatz und Folgen (Ergänzung zur Kette) | netz | **MANQUE → P3 : Wochenplan / Disposition** |
| `abl.altfall_klaerung` | Altfall: Klärung eines offenen Altfalls | netz | **MANQUE → P2 : Verwaltung / Dokumente** |
| `abl.arbeitsunfall` | Arbeitsunfall eines Mitarbeiters | netz | **MANQUE → P2 : QM** |
| `abl.audit_probe` | Audit-Probe und Nachweis-Paket (Ergänzung zur Kette) | netz | **MANQUE → P2 : QM** |
| `abl.auslagen` | Auslagenerstattung eines Mitarbeiters | netz | antraege.js (P3) |
| `abl.ausschreibung_angebot` | Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe | netz | **MANQUE → P3 : Projekte / Aufträge** |
| `abl.austritt` | Austritt eines Mitarbeiters | netz | **MANQUE → P2 : Verwaltung / Dokumente** |
| `abl.baustellenende` | Baustellenende: Abschluss einer Baustelle (Ergänzung zur Kette) | netz | baustelle.js (P3) |
| `abl.eingangsrechnung` | Eingangsrechnung bis Zahlung | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `abl.einsatz_zur_rechnung` | Vom Einsatz zur Rechnung | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `abl.fahrgemeinschaft_ausfall` | Fahrer einer Fahrgemeinschaft fällt aus | netz | fahrgemeinschaft.js (P3) |
| `abl.fahrzeug` | Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung | netz | fuhrpark.js (P2) |
| `abl.fahrzeug_nehmen` | Fahrzeug nehmen: Übernahme durch einen Mitarbeiter | netz | fuhrpark.js (P2) |
| `abl.fahrzeug_rueckgabe` | Fahrzeug zurückgeben: Rückgabe durch einen Mitarbeiter | netz | fuhrpark.js (P2) |
| `abl.fahrzeug_schaden` | Panne, Schaden oder Unfall mit einem Fahrzeug | netz | fuhrpark.js (P2) |
| `abl.fuehrerschein_kontrolle` | Führerschein: Kontrolle und Erneuerung | netz | fuhrpark.js (P2) |
| `abl.jahresabschluss` | Jahresabschluss und Bilanz | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `abl.ln_anforderung` | Leistungsnachweis: Anforderung bis Eingang | netz | **MANQUE → P3 : Tagesberichte / LN** |
| `abl.material_qr` | Material per QR-Code nehmen und zurückgeben | netz | material.js (P2) |
| `abl.material_verlust` | Material nicht erhalten, verloren oder defekt | netz | material.js (P2) |
| `abl.materialbestellung` | Material- und PSA-Bestellung | netz | material.js (P2) |
| `abl.mietmaterial` | Mietmaterial: Anmietung bis Rückgabe | netz | material.js (P2) |
| `abl.mitarbeitergespraech` | Mitarbeitergespräch oder sonstiger Antrag | netz | antraege.js (P3) |
| `abl.monatsabschluss_lohn` | Monatsabschluss Stunden und Lohn | netz | aucun intérieur : paie intouchable |
| `abl.nachtrag` | Nachtrag bei einem Projekt: vom Erkennen bis zur Abrechnung | netz | **MANQUE → P3 : Projekte / Aufträge** |
| `abl.nachweis_ablauf` | Ablauf eines Nachweises: Erneuerung | netz | **MANQUE → P2 : Verwaltung / Dokumente** |
| `abl.neue_baustelle` | Neuer Auftrag: vom Angebot bis zum Baustellenstart (Ergänzung zur Kette) | netz | **MANQUE → P3 : Projekte / Aufträge** |
| `abl.neueinstellung` | Neueinstellung eines Mitarbeiters (Ergänzung zur Kette) | netz | **MANQUE → P2 : Verwaltung / Dokumente** |
| `abl.nichtkonformitaet` | Nichtkonformität: Bewertung bis Abschluss | netz | **MANQUE → P2 : QM** |
| `abl.problem_baustelle` | Problem auf der Baustelle (Meldung eines Mitarbeiters) | netz | baustelle.js (P3) |
| `abl.projekt_controlling` | Projekt-Controlling: Budget, Ziel/Ist und Rentabilität | netz | **MANQUE → P3 : Projekte / Aufträge** |
| `abl.projekt_wochenstatus` | Großprojekt: Wochenstand und Steuerung | netz | **MANQUE → P3 : Projekte / Aufträge** |
| `abl.prozess_verbesserung` | Prozess verbessern (App, Tabellen, Vorlagen) | netz | **MANQUE → P2 : Zwilling (Maschinerie : Organe, Regler, Netz, Katalog, Zeit, Schalter)** |
| `abl.qm_jahresbewertung` | QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen | netz | **MANQUE → P2 : QM** |
| `abl.qualitaet_baustelle` | Qualitätsprüfung und Ecota-Nachweis | netz | **MANQUE → P2 : QM** |
| `abl.rechnung_verfolgung` | Offene Ausgangsrechnung: Verfolgung und Mahnung | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `abl.schicht_tausch` | Schicht-Tausch zwischen zwei Mitarbeitern | netz | antraege.js (P3) |
| `abl.sicherungsplan` | Sicherungsplan: Planung, Vier-Augen-Prüfung und Betra | netz | **MANQUE → P2 : QM** |
| `abl.steuer_finanzamt` | Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `abl.storno_ausgangsrechnung` | Storno einer Ausgangsrechnung | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `abl.strafzettel` | Strafzettel bearbeiten | netz | fuhrpark.js (P2) |
| `abl.tank_beleg_fehlt` | Tankbeleg fehlt: Rückfrage, Belegverlust und Rückzahlung | netz | kraftstoff.js (P2) |
| `abl.tank_kontrolle` | Monatliche Tankkontrolle: Verbrauch und Fahrtkosten | netz | kraftstoff.js (P2) |
| `abl.tankbeleg` | Tankanfrage eines Mitarbeiters bis zur Buchung | netz | kraftstoff.js (P2) |
| `abl.unterkunft` | Unterkunft für eine Baustelle | netz | unterkunft.js (P3) |
| `abl.unterkunft_auszug` | Auszug aus einer Unterkunft und Kündigung | netz | unterkunft.js (P3) |
| `abl.unterkunft_einzug` | Einzug eines Mitarbeiters in eine Unterkunft | netz | unterkunft.js (P3) |
| `abl.unterkunft_problem` | Problem in der Unterkunft (Meldung eines Mitarbeiters) | netz | unterkunft.js (P3) |
| `abl.unterweisung_schulung` | Unterweisung und Schulung | netz | **MANQUE → P2 : QM** |
| `abl.urlaub_antrag` | Urlaubsantrag eines Mitarbeiters | netz | antraege.js (P3) |
| `abl.ust_bwa` | Monatliche Umsatzsteuer und BWA | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `abl.vorschuss` | Vorschussantrag eines Mitarbeiters | netz | antraege.js (P3) |
| `abl.wochenplan_bestaetigung` | Wochenplan senden und Bestätigungen der Mitarbeiter | netz | **MANQUE → P3 : Wochenplan / Disposition** |
| `dossier.arbeitsunfall` | Vorgang · Arbeitsunfall eines Mitarbeiters | netz | **MANQUE → P2 : QM** |
| `dossier.einsatz_zur_rechnung` | Vorgang · Vom Einsatz zur Rechnung | netz | **MANQUE → P2 : Kunden / Rechnungen / Finanzen** |
| `dossier.fahrzeug_schaden` | Vorgang · Panne, Schaden oder Unfall mit einem Fahrzeug | netz | fuhrpark.js (P2) |
| `dossier.ln_anforderung` | Vorgang · Leistungsnachweis: Anforderung bis Eingang | netz | **MANQUE → P3 : Tagesberichte / LN** |
| `dossier.neue_baustelle` | Vorgang · Neuer Auftrag: vom Angebot bis zum Baustellenstart (Ergänzung zur Kette) | netz | **MANQUE → P3 : Projekte / Aufträge** |
| `dossier.tank_beleg_fehlt` | Vorgang · Tankbeleg fehlt: Rückfrage, Belegverlust und Rückzahlung | netz | kraftstoff.js (P2) |
| `dossier.urlaub_antrag` | Vorgang · Urlaubsantrag eines Mitarbeiters | netz | antraege.js (P3) |
| `dossier.wochenplan_bestaetigung` | Vorgang · Wochenplan senden und Bestätigungen der Mitarbeiter | netz | **MANQUE → P3 : Wochenplan / Disposition** |

## 7. Les autres familles (maisons) — décompte par intérieur

| Famille | Éléments | Intérieur (nombre) |
|---|---|---|
| `as.*` | 184 | Zwilling (Maschinerie) 122 (MANQUE) · Wochenplan / Disposition 14 (MANQUE) · Signale / Koordination 10 (MANQUE) · Projekte / Aufträge 6 (MANQUE) · QM 6 (MANQUE) · Kraftstoff 5 · Kommunikation 4 (MANQUE) · Kunden / Rechnungen / Finanzen 4 (MANQUE) · Verwaltung / Dokumente 3 (MANQUE) · Material 3 · Fuhrpark 2 · Tagesberichte / LN 2 (MANQUE) · Paie 2 · Unterkunft 1 |
| `ww.*` | 166 | Zwilling (Maschinerie) 108 (MANQUE) · Wochenplan / Disposition 12 (MANQUE) · Signale / Koordination 6 (MANQUE) · Verwaltung / Dokumente 6 (MANQUE) · QM 6 (MANQUE) · Unterkunft 5 · Material 4 · Anträge 4 · Projekte / Aufträge 4 (MANQUE) · Kunden / Rechnungen / Finanzen 2 (MANQUE) · Kraftstoff 2 · Fahrgemeinschaft 2 · Fuhrpark 1 · Paie 1 · Statistik 1 (MANQUE) · Kommunikation 1 (MANQUE) · Tagesberichte / LN 1 (MANQUE) |
| `zeit.*` | 82 | Zwilling (Maschinerie) 74 (MANQUE) · Wochenplan / Disposition 4 (MANQUE) · Projekte / Aufträge 2 (MANQUE) · Signale / Koordination 1 (MANQUE) · Kunden / Rechnungen / Finanzen 1 (MANQUE) |
| `aus.*` | 77 | Signale / Koordination 77 (MANQUE) |
| `verh.*` | 67 | Wochenplan / Disposition 15 (MANQUE) · Zwilling (Maschinerie) 9 (MANQUE) · Signale / Koordination 7 (MANQUE) · Kunden / Rechnungen / Finanzen 6 (MANQUE) · Tagesberichte / LN 5 (MANQUE) · Verwaltung / Dokumente 4 (MANQUE) · Fuhrpark 4 · QM 3 (MANQUE) · Kraftstoff 3 · Material 3 · Anträge 2 · Projekte / Aufträge 2 (MANQUE) · Fahrgemeinschaft 1 · Baustelle 1 · Kommunikation 1 (MANQUE) · Unterkunft 1 |
| `hebel.*` | 65 | Profil 65 |
| `kette.*` | 53 | Signale / Koordination 16 (MANQUE) · Wochenplan / Disposition 10 (MANQUE) · Projekte / Aufträge 7 (MANQUE) · Baustelle 6 · QM 5 (MANQUE) · Fuhrpark 3 · Material 3 · Verwaltung / Dokumente 3 (MANQUE) |
| `ziel.*` | 52 | Profil 48 · Paie 4 |
| `kat.*` | 23 | Zwilling (Maschinerie) 20 (MANQUE) · Signale / Koordination 1 (MANQUE) · Kommunikation 1 (MANQUE) · Wochenplan / Disposition 1 (MANQUE) |
| `auf.*` | 20 | Zwilling (Maschinerie) 4 (MANQUE) · Fuhrpark 3 · Tagesberichte / LN 3 (MANQUE) · Material 3 · QM 2 (MANQUE) · Kraftstoff 2 · Unterkunft 1 · Kunden / Rechnungen / Finanzen 1 (MANQUE) · Verwaltung / Dokumente 1 (MANQUE) |
| `phase.*` | 19 | Zwilling (Maschinerie) 17 (MANQUE) · QM 1 (MANQUE) · Wochenplan / Disposition 1 (MANQUE) |
| `hand.*` | 18 | Zwilling (Maschinerie) 10 (MANQUE) · Projekte / Aufträge 2 (MANQUE) · Fuhrpark 1 · Wochenplan / Disposition 1 (MANQUE) · Signale / Koordination 1 (MANQUE) · Material 1 · Kraftstoff 1 · Unterkunft 1 |
| `fn.*` | 17 | Kunden / Rechnungen / Finanzen 4 (MANQUE) · Projekte / Aufträge 2 (MANQUE) · Fuhrpark 2 · QM 2 (MANQUE) · Zwilling (Maschinerie) 1 (MANQUE) · Tagesberichte / LN 1 (MANQUE) · Material 1 · Paie 1 · Unterkunft 1 · Kraftstoff 1 · Verwaltung / Dokumente 1 (MANQUE) |
| `weiche.*` | 17 | Kunden / Rechnungen / Finanzen 4 (MANQUE) · Projekte / Aufträge 2 (MANQUE) · Fuhrpark 2 · QM 2 (MANQUE) · Zwilling (Maschinerie) 1 (MANQUE) · Tagesberichte / LN 1 (MANQUE) · Material 1 · Paie 1 · Unterkunft 1 · Kraftstoff 1 · Verwaltung / Dokumente 1 (MANQUE) |
| `matrix.*` | 16 | Profil 14 · Zwilling (Maschinerie) 1 (MANQUE) · Paie 1 |
| `korr.*` | 15 | Zwilling (Maschinerie) 15 (MANQUE) |
| `ver.*` | 15 | Profil 14 · Paie 1 |
| `karte.*` | 14 | Profil 14 |
| `gewicht.*` | 13 | Profil 12 · Paie 1 |
| `soll.*` | 13 | Zwilling (Maschinerie) 13 (MANQUE) |
| `faehig.*` | 12 | Zwilling (Maschinerie) 12 (MANQUE) |
| `stoer.*` | 12 | Signale / Koordination 7 (MANQUE) · Projekte / Aufträge 1 (MANQUE) · Baustelle 1 · Tagesberichte / LN 1 (MANQUE) · Wochenplan / Disposition 1 (MANQUE) · QM 1 (MANQUE) |
| `blk.*` | 10 | Zwilling (Maschinerie) 10 (MANQUE) |
| `g5.*` | 10 | Tagesberichte / LN 10 (MANQUE) |
| `regler.*` | 10 | Zwilling (Maschinerie) 8 (MANQUE) · Signale / Koordination 1 (MANQUE) · QM 1 (MANQUE) |
| `ter.*` | 10 | QM 2 (MANQUE) · Fahrgemeinschaft 2 · Mitarbeiter 2 · Zwilling (Maschinerie) 1 (MANQUE) · Anträge 1 · Verwaltung / Dokumente 1 (MANQUE) · Kraftstoff 1 |
| `ber.*` | 9 | Zwilling (Maschinerie) 4 (MANQUE) · Wochenplan / Disposition 1 (MANQUE) · Signale / Koordination 1 (MANQUE) · Projekte / Aufträge 1 (MANQUE) · Verwaltung / Dokumente 1 (MANQUE) · Kommunikation 1 (MANQUE) |
| `schritt.*` | 9 | Zwilling (Maschinerie) 9 (MANQUE) |
| `uw.*` | 9 | Zwilling (Maschinerie) 5 (MANQUE) · Wochenplan / Disposition 2 (MANQUE) · Anträge 1 · Fahrgemeinschaft 1 |
| `ap.*` | 8 | Zwilling (Maschinerie) 5 (MANQUE) · Kommunikation 1 (MANQUE) · Tagesberichte / LN 1 (MANQUE) · Wochenplan / Disposition 1 (MANQUE) |
| `ev.*` | 8 | Signale / Koordination 3 (MANQUE) · Projekte / Aufträge 1 (MANQUE) · Baustelle 1 · Tagesberichte / LN 1 (MANQUE) · Wochenplan / Disposition 1 (MANQUE) · QM 1 (MANQUE) |
| `ring.*` | 8 | Zwilling (Maschinerie) 8 (MANQUE) |
| `rk.*` | 8 | Zwilling (Maschinerie) 8 (MANQUE) |
| `start.*` | 8 | Signale / Koordination 8 (MANQUE) |
| `anschl.*` | 7 | Zwilling (Maschinerie) 7 (MANQUE) |
| `netz.*` | 7 | Zwilling (Maschinerie) 6 (MANQUE) · Wochenplan / Disposition 1 (MANQUE) |
| `auto.*` | 6 | Zwilling (Maschinerie) 5 (MANQUE) · Signale / Koordination 1 (MANQUE) |
| `basis.*` | 6 | Zwilling (Maschinerie) 6 (MANQUE) |
| `frische.*` | 6 | Zwilling (Maschinerie) 6 (MANQUE) |
| `totzeit.*` | 6 | Zwilling (Maschinerie) 6 (MANQUE) |
| `esk.*` | 5 | Signale / Koordination 5 (MANQUE) |
| `frist.*` | 5 | Signale / Koordination 3 (MANQUE) · Fuhrpark 1 · Verwaltung / Dokumente 1 (MANQUE) |
| `grenze.*` | 5 | Zwilling (Maschinerie) 5 (MANQUE) |
| `kachel.*` | 5 | Zwilling (Maschinerie) 5 (MANQUE) |
| `luecke.*` | 5 | Zwilling (Maschinerie) 5 (MANQUE) |
| `beobachter.*` | 4 | Zwilling (Maschinerie) 4 (MANQUE) |
| `schutz.*` | 4 | Zwilling (Maschinerie) 4 (MANQUE) |
| `zw.*` | 4 | Zwilling (Maschinerie) 4 (MANQUE) |
| `plan.*` | 3 | Wochenplan / Disposition 3 (MANQUE) |
| `schalter.*` | 3 | Zwilling (Maschinerie) 3 (MANQUE) |
| `sicht.*` | 3 | Zwilling (Maschinerie) 3 (MANQUE) |
| `audit.*` | 2 | QM 2 (MANQUE) |
| `bilanz.*` | 2 | Kunden / Rechnungen / Finanzen 2 (MANQUE) |
| `kreuz.*` | 2 | Zwilling (Maschinerie) 2 (MANQUE) |
| `boulevard.*` | 1 | Zwilling (Maschinerie) 1 (MANQUE) |
| `fakt.*` | 1 | Zwilling (Maschinerie) 1 (MANQUE) |
| `ki.*` | 1 | Zwilling (Maschinerie) 1 (MANQUE) |
| `lex.*` | 1 | Kraftstoff 1 |
| `lv.*` | 1 | Projekte / Aufträge 1 (MANQUE) |
| `ma.*` | 1 | Mitarbeiter 1 |
| `motor.*` | 1 | Zwilling (Maschinerie) 1 (MANQUE) |
| `prof.*` | 1 | Zwilling (Maschinerie) 1 (MANQUE) |
| `schicht.*` | 1 | Wochenplan / Disposition 1 (MANQUE) |
| `sim.*` | 1 | Zwilling (Maschinerie) 1 (MANQUE) |
| `verteilung.*` | 1 | Zwilling (Maschinerie) 1 (MANQUE) |
| `wochenplan.*` | 1 | Wochenplan / Disposition 1 (MANQUE) |

Lignes du catalogue des Entscheidungen (`PL.kat()`, maisons sans id dans les quartiers de profil) : servies par `profil/<p>.js` (P3) ; celles du profil lohn : nom seul.

## 8. Plan des MANQUE

PLANSPIEL-3 : `wochenplan.js` (Wochenplan / Disposition, Bahnhöfe g2–g3, « Die nächsten Tage »), `tagesberichte.js` (Tagesberichte / LN, g4–g5), `projekte.js` (Projekte / Aufträge, g1, LV).

PLANSPIEL-2, dans cet ordre (un fichier, une clé AUS `planspiel:innen_<x>_1218`, un PRÊT par intérieur) :
1. `signale.js` — Signale / Koordination : la file des signaux et leurs destinataires, Ausnahmen, Ketten, Aufgaben, Eskalation (lecteur existant `lesen/signale.js` comme source) ;
2. `qm.js` — QM : Nichtkonformitäten, Audits, Schulungen, Unterweisungen, Einweisungen, Pflichten vor Einsatz (aucun motif, aucun détail médical : « fällig » / « erledigt » seulement) ;
3. `finanzen.js` — Kunden / Rechnungen / Finanzen + Statistik : Ausgangs- et Eingangsrechnungen, Mahnungen, Storno, Bahnhöfe g6–g7 (aucun montant de paie ; les montants de facture seulement si l'écran d'origine les montre au profil) ;
4. `verwaltung.js` — Verwaltung / Dokumente : Stammdaten, Postfach, Dokumente, Nachweise (échéances), Neueinstellung, Austritt ;
5. `kommunikation.js` — Kommunikation : Dispoteam (msgs), Kanäle, Stimme ;
6. `zwilling.js` — la machinerie du Zwilling, un intérieur par quartier (Organe `org.*`, Regler `zw.tuerme`, `netz`, `kat`, `ort.zeit`, `ort.umsetzung`, `rk.stoerung`, `ort.fenster`) : sources = lecteurs existants (`regelkreis.js`, `pupitre.js`, `ablaeufe.js`, `laeuft.js`, `signale.js`).

Paie (20 éléments) : aucun intérieur, jamais ; un clic y montre le nom seul.

## 9. Annexe — chaque élément, par intérieur

**Kraftstoff (26)** : `abl.tank_beleg_fehlt`, `abl.tank_kontrolle`, `abl.tankbeleg`, `as.KS3`, `as.KS5`, `as.KS6`, `as.KS7`, `as.U1`, `auf.tank_ln.1`, `auf.tank_ln.2`, `bed.kraftstoff`, `dossier.tank_beleg_fehlt`, `fn.tank_ln`, `hand.9c0a071882`, `lex.bruecke`, `mod.fuel`, `sig.anforderung_ueberfaellig_kraftstoff`, `sig.beleg_fehlt`, `sig.kraftstoff_offen`, `ter.tank`, `verh.kraftstoff_plan`, `verh.speicher_belege`, `verh.tagesbericht_vorbelegt`, `weiche.tank_ln`, `ww.1304`, `ww.23`

**Fuhrpark (41)** : `abl.fahrzeug`, `abl.fahrzeug_nehmen`, `abl.fahrzeug_rueckgabe`, `abl.fahrzeug_schaden`, `abl.fuehrerschein_kontrolle`, `abl.strafzettel`, `as.F1`, `as.F2`, `auf.fuhrpark_uebergabe.1`, `auf.fuhrpark_uebergabe.2`, `auf.lager_fuhrpark.1`, `bed.fahrzeug`, `dossier.fahrzeug_schaden`, `fn.fuhrpark_uebergabe`, `fn.lager_fuhrpark`, `frist.vorlauf.fahrzeug`, `hand.0cbe5a38d1`, `kette.erneuerung_fuehrerschein`, `kette.erneuerung_fuehrerschein.1`, `kette.erneuerung_fuehrerschein.2`, `mod.fzadac`, `mod.fzereignis`, `mod.fzfahrten`, `mod.fzfuehrerschein`, `mod.fzkosten`, `mod.fzliste`, `mod.fzpostfach`, `mod.fzprotokoll`, `mod.fzversicherung`, `mod.fzwartung`, `mod.fzzuord`, `sig.fahrzeug_bedarf`, `sig.fahrzeug_tuev_laeuft_ab`, `sig.fuehrerschein_laeuft_ab`, `verh.fuhrpark_eingang_fahrzeug`, `verh.fuhrpark_fahrten_plan`, `verh.fuhrpark_kosten_prognose`, `verh.fuhrpark_plan`, `weiche.fuhrpark_uebergabe`, `weiche.lager_fuhrpark`, `ww.1070`

**Material (30)** : `abl.material_qr`, `abl.material_verlust`, `abl.materialbestellung`, `abl.mietmaterial`, `as.M1`, `as.M2`, `as.VW10`, `auf.material_logistik.1`, `auf.material_logistik.2`, `auf.material_logistik.3`, `bed.material`, `fn.material_logistik`, `hand.9b376beb9c`, `kette.erneuerung_material`, `kette.erneuerung_material.1`, `kette.erneuerung_material.2`, `mod.material`, `mod.matverfolgung`, `mod.psakleidung`, `sig.bestand_niedrig`, `sig.material_nicht_bereit`, `sig.material_rueckgabe_ueberfaellig`, `verh.material_bestand`, `verh.material_rueckgaben`, `verh.psa_vor_schicht`, `weiche.material_logistik`, `ww.1067`, `ww.1308`, `ww.25`, `ww.31`

**Unterkunft (18)** : `abl.unterkunft`, `abl.unterkunft_auszug`, `abl.unterkunft_einzug`, `abl.unterkunft_problem`, `as.U4`, `auf.rechnung_unterkunft.1`, `bed.unterkunft`, `fn.rechnung_unterkunft`, `hand.b1feaac1e1`, `mod.unterkunft`, `sig.unterkunft_fehlt`, `verh.unterkunft_plan`, `weiche.rechnung_unterkunft`, `ww.1140`, `ww.1306`, `ww.1307`, `ww.1319`, `ww.26`

**Fahrgemeinschaft (10)** : `abl.fahrgemeinschaft_ausfall`, `bed.fahrt`, `mod.fahrgemeinschaft`, `sig.fahrt_nach_planaenderung`, `ter.fg`, `ter.licht`, `uw.4`, `verh.fahrgemeinschaft_plan`, `ww.1305`, `ww.52`

**Anträge (19)** : `abl.auslagen`, `abl.mitarbeitergespraech`, `abl.schicht_tausch`, `abl.urlaub_antrag`, `abl.vorschuss`, `dossier.urlaub_antrag`, `mod.abwesenheiten`, `mod.antr`, `mod.urlaubverw`, `sig.abwesenheit_offen`, `sig.tausch_offen`, `ter.einreichen`, `uw.3`, `verh.antr_tausch_vorschuss`, `verh.urlaub_wirkung`, `ww.1241`, `ww.1252`, `ww.1348`, `ww.51`

**Baustelle (15)** : `abl.baustellenende`, `abl.problem_baustelle`, `bs.A`, `bs.B`, `bs.C`, `ev.baustellenende`, `kette.baustellenende`, `kette.baustellenende.1`, `kette.baustellenende.2`, `kette.baustellenende.3`, `kette.baustellenende.4`, `kette.baustellenende.5`, `sig.schicht_problem`, `stoer.baustellenende`, `verh.kosten_je_baustelle_prognose`

**Mitarbeiter (4)** : `ma.band`, `mod.mein_zwilling`, `ter.heute`, `ter.punkte`

**Profil (183)** : `gewicht.einsatzleiter`, `gewicht.fahrgemeinschaft`, `gewicht.fuhrpark`, `gewicht.kraftstoff`, `gewicht.lnb`, `gewicht.master`, `gewicht.material`, `gewicht.projektmanager`, `gewicht.qm`, `gewicht.statistiker`, `gewicht.unterkunft`, `gewicht.verwaltung`, `hebel.chefin.1`, `hebel.chefin.2`, `hebel.chefin.3`, `hebel.chefin.4`, `hebel.chefin.5`, `hebel.chefin.6`, `hebel.chefin.7`, `hebel.einsatzleiter.1`, `hebel.einsatzleiter.10`, `hebel.einsatzleiter.2`, `hebel.einsatzleiter.3`, `hebel.einsatzleiter.4`, `hebel.einsatzleiter.5`, `hebel.einsatzleiter.6`, `hebel.einsatzleiter.7`, `hebel.einsatzleiter.8`, `hebel.einsatzleiter.9`, `hebel.fahrgemeinschaft.1`, `hebel.fahrgemeinschaft.2`, `hebel.fahrgemeinschaft.3`, `hebel.fuhrpark.1`, `hebel.fuhrpark.2`, `hebel.fuhrpark.3`, `hebel.fuhrpark.4`, `hebel.kraftstoff.1`, `hebel.kraftstoff.2`, `hebel.kraftstoff.3`, `hebel.kraftstoff.4`, `hebel.lnb.1`, `hebel.lnb.2`, `hebel.lnb.3`, `hebel.lnb.4`, `hebel.master.1`, `hebel.master.2`, `hebel.master.3`, `hebel.master.4`, `hebel.material.1`, `hebel.material.2`, `hebel.material.3`, `hebel.material.4`, `hebel.projektmanager.1`, `hebel.projektmanager.2`, `hebel.projektmanager.3`, `hebel.qm.1`, `hebel.qm.2`, `hebel.qm.3`, `hebel.qm.4`, `hebel.qm.5`, `hebel.statistiker.1`, `hebel.statistiker.2`, `hebel.statistiker.3`, `hebel.teamleiter.1`, `hebel.teamleiter.2`, `hebel.teamleiter.3`, `hebel.teamleiter.4`, `hebel.teamleiter.5`, `hebel.unterkunft.1`, `hebel.unterkunft.2`, `hebel.unterkunft.3`, `hebel.unterkunft.4`, `hebel.verwaltung.1`, `hebel.verwaltung.2`, `hebel.verwaltung.3`, `hebel.verwaltung.4`, `hebel.verwaltung.5`, `karte.chefin`, `karte.einsatzleiter`, `karte.fahrgemeinschaft`, `karte.fuhrpark`, `karte.kraftstoff`, `karte.lnb`, `karte.master`, `karte.material`, `karte.projektmanager`, `karte.qm`, `karte.statistiker`, `karte.teamleiter`, `karte.unterkunft`, `karte.verwaltung`, `matrix.chefin`, `matrix.einsatzleiter`, `matrix.fahrgemeinschaft`, `matrix.fuhrpark`, `matrix.kraftstoff`, `matrix.lnb`, `matrix.master`, `matrix.material`, `matrix.projektmanager`, `matrix.qm`, `matrix.statistiker`, `matrix.teamleiter`, `matrix.unterkunft`, `matrix.verwaltung`, `prof.chefin`, `prof.einsatzleiter`, `prof.fahrgemeinschaft`, `prof.fuhrpark`, `prof.kraftstoff`, `prof.lnb`, `prof.lohn`, `prof.master`, `prof.material`, `prof.mitarbeiter`, `prof.projektmanager`, `prof.qm`, `prof.statistiker`, `prof.teamleiter`, `prof.unterkunft`, `prof.verwaltung`, `ver.chefin.teamleiter`, `ver.einsatzleiter.teamleiter`, `ver.fahrgemeinschaft.unterkunft`, `ver.fuhrpark.kraftstoff`, `ver.kraftstoff.fuhrpark`, `ver.lnb.projektmanager`, `ver.master.chefin`, `ver.material.fuhrpark`, `ver.projektmanager.lnb`, `ver.qm.verwaltung`, `ver.statistiker.projektmanager`, `ver.teamleiter.einsatzleiter`, `ver.unterkunft.fahrgemeinschaft`, `ver.verwaltung.qm`, `ziel.chefin.1`, `ziel.chefin.2`, `ziel.chefin.3`, `ziel.chefin.4`, `ziel.einsatzleiter.1`, `ziel.einsatzleiter.2`, `ziel.einsatzleiter.3`, `ziel.einsatzleiter.4`, `ziel.einsatzleiter.5`, `ziel.fahrgemeinschaft.1`, `ziel.fahrgemeinschaft.2`, `ziel.fuhrpark.1`, `ziel.fuhrpark.2`, `ziel.fuhrpark.3`, `ziel.kraftstoff.1`, `ziel.kraftstoff.2`, `ziel.kraftstoff.3`, `ziel.lnb.1`, `ziel.lnb.2`, `ziel.lnb.3`, `ziel.master.1`, `ziel.master.2`, `ziel.master.3`, `ziel.master.4`, `ziel.master.5`, `ziel.material.1`, `ziel.material.2`, `ziel.material.3`, `ziel.projektmanager.1`, `ziel.projektmanager.2`, `ziel.projektmanager.3`, `ziel.qm.1`, `ziel.qm.2`, `ziel.qm.3`, `ziel.qm.4`, `ziel.qm.5`, `ziel.statistiker.1`, `ziel.statistiker.2`, `ziel.teamleiter.1`, `ziel.teamleiter.2`, `ziel.teamleiter.3`, `ziel.unterkunft.1`, `ziel.unterkunft.2`, `ziel.unterkunft.3`, `ziel.verwaltung.1`, `ziel.verwaltung.2`, `ziel.verwaltung.3`, `ziel.verwaltung.4`

**Wochenplan / Disposition — MANQUE P3 (84)** : `abl.abwesenheit_ersatz`, `abl.wochenplan_bestaetigung`, `ap.plan`, `as.J11`, `as.KS2`, `as.N14`, `as.P11`, `as.P13`, `as.P14`, `as.P4`, `as.P7`, `as.P8`, `as.PR3`, `as.T9`, `as.U2`, `as.Z22`, `as.Z30`, `bed.gleis`, `ber.1`, `dossier.wochenplan_bestaetigung`, `ev.planaenderung`, `g2`, `g3`, `hand.7b889101aa`, `kat.dom.planung`, `kette.abwesenheit`, `kette.abwesenheit.1`, `kette.abwesenheit.2`, `kette.abwesenheit.3`, `kette.abwesenheit.4`, `kette.abwesenheit.5`, `kette.abwesenheit.6`, `kette.ersatz_schichten`, `kette.ersatz_schichten.1`, `kette.ersatz_schichten.2`, `mod.bestaetigungen`, `mod.plan`, `mod.unbest`, `mod.wa`, `netz.fahrplan`, `phase.planspiel`, `plan.dinge`, `plan.organisation`, `plan.stunde`, `schicht`, `sig.anforderung_ueberfaellig_bestaetigung`, `sig.anforderung_ueberfaellig_verfuegbarkeit`, `sig.ma_nicht_planbar`, `sig.schicht_unbestaetigt`, `stoer.planaenderung`, `uw.1`, `uw.5`, `verh.abwesenheit_ersatz`, `verh.aushang_vor_schicht`, `verh.bestaetigung_akte_risiko`, `verh.bestaetigung_erinnerung`, `verh.bestaetigung_risiko`, `verh.diagnose_vorhersage`, `verh.nachweis_gegen_plan`, `verh.plan_abdeckung`, `verh.plan_ablauf`, `verh.plan_auffaellig`, `verh.plan_ersatz_wirkung`, `verh.plan_wirkung_vor_speichern`, `verh.unterweisung_vor_schicht`, `verh.vorsorge_vor_schicht`, `verh.zeitbefund_abgleich`, `wochenplan.zwilling`, `ww.1068`, `ww.1145`, `ww.1146`, `ww.1207`, `ww.1221`, `ww.1312`, `ww.1318`, `ww.1343`, `ww.1346`, `ww.1354`, `ww.50`, `ww.53`, `zeit.v.schicht`, `zeit.vorwoche`, `zeit.woche`, `zeit.zoom.schicht`

**Tagesberichte / LN — MANQUE P3 (48)** : `abl.ln_anforderung`, `ap.ln`, `as.J25`, `as.N12`, `auf.ln_ausgang.1`, `auf.ln_ausgang.2`, `auf.ln_ausgang.3`, `dossier.ln_anforderung`, `ev.ln_abgelehnt`, `fn.ln_ausgang`, `g4`, `g5`, `g5.lnfakten`, `g5.s1`, `g5.s2`, `g5.s3`, `g5.s4`, `g5.s5`, `g5.s6`, `g5.s7`, `g5.s8`, `g5.s9`, `mod.berichte`, `mod.durchfuehrung`, `mod.ln`, `mod.tagesbericht`, `mod.tagesbericht_stand`, `mod.tagesberichte_team`, `sig.anforderung_ueberfaellig_anschlaege`, `sig.anforderung_ueberfaellig_checkliste`, `sig.anforderung_ueberfaellig_ln`, `sig.bericht_kritisch`, `sig.ln_abgelehnt`, `sig.ln_fehlt`, `sig.ln_freigabe_ohne_empfaenger`, `sig.ln_korrektur_angefordert`, `sig.ln_ruecklauf_zu_pruefen`, `sig.ln_scan_ohne_zuordnung`, `sig.ln_unterschrift_fehlt`, `sig.ln_zuordnung_abweichung`, `stoer.ln_abgelehnt`, `verh.berichte_ursachenkette`, `verh.durchfuehrung_abgleich`, `verh.ln_postfach_erwartet`, `verh.ln_vorbereitet_geprueft`, `verh.tagesbericht_ist_checkin`, `weiche.ln_ausgang`, `ww.18`

**Projekte / Aufträge — MANQUE P3 (39)** : `abl.ausschreibung_angebot`, `abl.nachtrag`, `abl.neue_baustelle`, `abl.projekt_controlling`, `abl.projekt_wochenstatus`, `as.J12`, `as.K3`, `as.PJ1`, `as.PJ3`, `as.PJ5`, `as.S12`, `ber.3`, `dossier.neue_baustelle`, `ev.auftrag`, `fn.ausschreibung_qm`, `fn.projekt_altlasten_steuer`, `g1`, `hand.95d0a1f080`, `hand.e73f5c47b3`, `kette.neuer_auftrag`, `kette.neuer_auftrag.1`, `kette.neuer_auftrag.2`, `kette.neuer_auftrag.3`, `kette.neuer_auftrag.4`, `kette.neuer_auftrag.5`, `kette.neuer_auftrag.6`, `lv`, `mod.projekte`, `stoer.auftrag`, `verh.projekte_huelle`, `verh.projektierung_bedarf`, `weiche.ausschreibung_qm`, `weiche.projekt_altlasten_steuer`, `ww.1313`, `ww.1355`, `ww.20`, `ww.35`, `zeit.v.projekt`, `zeit.zoom.projekt`

**Verwaltung / Dokumente — MANQUE P2 (35)** : `abl.altfall_klaerung`, `abl.austritt`, `abl.nachweis_ablauf`, `abl.neueinstellung`, `as.LN2`, `as.T10`, `as.VW2`, `auf.verwaltung.1`, `bed.person_regel`, `ber.6`, `fn.verwaltung`, `frist.vorlauf.person_regel`, `kette.erneuerung_nachweis`, `kette.erneuerung_nachweis.1`, `kette.erneuerung_nachweis.2`, `mod.dokumentation`, `mod.dokumente`, `mod.konto`, `mod.postfach`, `mod.speicher`, `mod.stamm`, `sig.dokument_auffaelligkeit`, `sig.nachweis_laeuft_ab`, `ter.nachweise`, `verh.dokumentation_leitfaeden`, `verh.dokumentation_objekt`, `verh.speicher_rueckgaengig`, `verh.stamm_nachweis_ein_austritt`, `weiche.verwaltung`, `ww.1061`, `ww.1079`, `ww.1349`, `ww.1361`, `ww.14`, `ww.28`

**Kunden / Rechnungen / Finanzen — MANQUE P2 (44)** : `abl.eingangsrechnung`, `abl.einsatz_zur_rechnung`, `abl.jahresabschluss`, `abl.rechnung_verfolgung`, `abl.steuer_finanzamt`, `abl.storno_ausgangsrechnung`, `abl.ust_bwa`, `as.L4`, `as.LN7`, `as.S8`, `as.ST1`, `auf.rechnungswesen.1`, `bilanz.korrektur`, `bilanz.schluss`, `dossier.einsatz_zur_rechnung`, `fn.bilanz_eingang`, `fn.buchhaltung`, `fn.rechnungswesen`, `fn.steuer`, `g6`, `g7`, `mod.bilanz`, `mod.defizit`, `mod.finanzen`, `mod.kosten`, `mod.monat`, `mod.quartal`, `mod.rentab`, `mod.statkosten`, `mod.statzuord`, `sig.rechnung_fehlt`, `verh.bilanz_verhindert`, `verh.datencenter_eingang_objekt`, `verh.defizit_ursache_kette`, `verh.finanzen_wirtschaftlichkeit`, `verh.kosten_zuordnung_vorschlag`, `verh.periode_prognose`, `weiche.bilanz_eingang`, `weiche.buchhaltung`, `weiche.rechnungswesen`, `weiche.steuer`, `ww.1149`, `ww.1227`, `zeit.monat`

**Statistik — MANQUE P2 (1)** : `ww.1309`

**QM — MANQUE P2 (55)** : `abl.arbeitsunfall`, `abl.audit_probe`, `abl.nichtkonformitaet`, `abl.qm_jahresbewertung`, `abl.qualitaet_baustelle`, `abl.sicherungsplan`, `abl.unterweisung_schulung`, `as.PR1`, `as.S11`, `as.VW4`, `as.VW5`, `as.VW6`, `as.Z14`, `audit.a`, `audit.b`, `auf.qm.1`, `auf.sicherung.1`, `bed.einweisung`, `dossier.arbeitsunfall`, `ev.unfall`, `fn.qm`, `fn.sicherung`, `kette.audit_probe`, `kette.audit_probe.1`, `kette.audit_probe.2`, `kette.audit_probe.3`, `kette.audit_probe.4`, `mod.auditmappe`, `mod.medizinisch`, `mod.notation`, `mod.qmcockpit`, `mod.schulungen`, `mod.ziele`, `phase.audit`, `regler.ziele`, `sig.einweisung_fehlt`, `sig.kontrolle_offen`, `sig.nk_bewertung_offen`, `sig.nk_frist_ueberschritten`, `sig.nk_wirksamkeit_offen`, `sig.pflicht_vor_einsatz`, `stoer.unfall`, `ter.aushang`, `ter.unfall`, `verh.arbeitsunfall_gf_alarm`, `verh.kontrolle_risiko`, `verh.notation_fakten`, `weiche.qm`, `weiche.sicherung`, `ww.1301`, `ww.1310`, `ww.1314`, `ww.17`, `ww.22`, `ww.29`

**Signale / Koordination — MANQUE P2 (163)** : `as.K1`, `as.K5`, `as.K6`, `as.MA3`, `as.N9`, `as.P6`, `as.S4`, `as.ST3`, `as.VW8`, `as.Z4`, `aus`, `aus.1`, `aus.1.1`, `aus.1.2`, `aus.1.3`, `aus.1.4`, `aus.10`, `aus.10.1`, `aus.10.2`, `aus.10.3`, `aus.11`, `aus.11.1`, `aus.11.2`, `aus.11.3`, `aus.12`, `aus.12.1`, `aus.12.2`, `aus.12.3`, `aus.13`, `aus.13.1`, `aus.13.2`, `aus.13.3`, `aus.14`, `aus.14.1`, `aus.14.2`, `aus.14.3`, `aus.15`, `aus.15.1`, `aus.15.2`, `aus.15.3`, `aus.16`, `aus.16.1`, `aus.16.2`, `aus.16.3`, `aus.17`, `aus.17.1`, `aus.17.2`, `aus.17.3`, `aus.2`, `aus.2.1`, `aus.2.2`, `aus.2.3`, `aus.3`, `aus.3.1`, `aus.3.2`, `aus.3.3`, `aus.4`, `aus.4.1`, `aus.4.2`, `aus.4.3`, `aus.5`, `aus.5.1`, `aus.5.2`, `aus.5.3`, `aus.6`, `aus.6.1`, `aus.6.2`, `aus.6.3`, `aus.7`, `aus.7.1`, `aus.7.2`, `aus.7.3`, `aus.8`, `aus.8.1`, `aus.8.2`, `aus.8.3`, `aus.9`, `aus.9.1`, `aus.9.2`, `aus.9.3`, `aus.s.geschlossen`, `aus.s.laeuft`, `aus.s.ohnehebel`, `aus.s.vorschlag`, `aus.s.wirkt`, `aus.s.wirktnicht`, `aus.schleife`, `auto.verlauf`, `ber.2`, `esk`, `esk.1`, `esk.2`, `esk.3`, `esk.4`, `ev.ablauf`, `ev.aufnahme`, `ev.krank`, `frist.portee`, `frist.relance`, `frist.schritt`, `hand.9963932999`, `kat.art.entscheidung`, `kette.abweichung`, `kette.aufnahme`, `kette.aufnahme.1`, `kette.aufnahme.2`, `kette.aufnahme.3`, `kette.aufnahme.4`, `kette.aufnahme.5`, `kette.erneuerung_tuev`, `kette.erneuerung_tuev.1`, `kette.erneuerung_tuev.2`, `kette.konzept`, `kette.mauer`, `kette.sammelja`, `kette.sollfaden`, `kette.veraltet`, `kette.weiche`, `mod.cockpit`, `mod.entscheidungen`, `mod.gfcockpit`, `mod.koord`, `mod.lage`, `mod.todos`, `mod.todosall`, `mod.ueberwachung`, `mod.verlauf`, `regler.verlauf`, `sig.aufgabe_blockiert`, `sig.aufgabe_ueberfaellig`, `sig.kette_schritt_wartet`, `sig.licht`, `sig.lv_alarm`, `sig.ohne`, `start.1`, `start.2`, `start.3`, `start.4`, `start.5`, `start.6`, `start.7`, `start.8`, `stoer`, `stoer.ablauf`, `stoer.aufnahme`, `stoer.krank`, `stoer.panne`, `stoer.sicherheitsrisiko`, `stoer.sperrpause`, `verh.aufgabe_abweichung`, `verh.aufgaben_wirkung`, `verh.cockpit_stundenkette`, `verh.meine_aufgaben_wirkung`, `verh.nachricht_aufgabe`, `verh.verlauf_gedaechtnis`, `verh.verlauf_rueckgaengig`, `ww.1`, `ww.1053`, `ww.12`, `ww.1228`, `ww.1353`, `ww.19`, `zeit.f.lage`

**Kommunikation — MANQUE P2 (12)** : `ap.komm`, `as.J22`, `as.N10`, `as.T11`, `as.Z25`, `ber.7`, `kat.dom.kommunikation`, `mod.msgs`, `org.stimme`, `ort.kanal`, `verh.msgs_anfragen_wirkung`, `ww.16`

**Zwilling (Maschinerie) — MANQUE P2 (565)** : `abl.prozess_verbesserung`, `anschl.1`, `anschl.2`, `anschl.3`, `anschl.4`, `anschl.5`, `anschl.6`, `anschl.7`, `ap.geld`, `ap.netz`, `ap.res`, `ap.terrain`, `ap.verw`, `as.FG1`, `as.FG2`, `as.FG3`, `as.FG4`, `as.J1`, `as.J10`, `as.J13`, `as.J14`, `as.J15`, `as.J16`, `as.J17`, `as.J18`, `as.J19`, `as.J2`, `as.J20`, `as.J21`, `as.J23`, `as.J24`, `as.J26`, `as.J3`, `as.J4`, `as.J5`, `as.J6`, `as.J7`, `as.J8`, `as.J9`, `as.K2`, `as.K4`, `as.KS1`, `as.KS4`, `as.L2`, `as.L3`, `as.LN1`, `as.LN3`, `as.LN4`, `as.LN5`, `as.LN6`, `as.LN8`, `as.MA1`, `as.MA2`, `as.MA4`, `as.MA5`, `as.N1`, `as.N11`, `as.N13`, `as.N15`, `as.N16`, `as.N2`, `as.N3`, `as.N4`, `as.N5`, `as.N6`, `as.N7`, `as.N8`, `as.NO1`, `as.P1`, `as.P10`, `as.P12`, `as.P15`, `as.P2`, `as.P3`, `as.P5`, `as.P9`, `as.PJ2`, `as.PJ4`, `as.PR2`, `as.PR4`, `as.PR5`, `as.S1`, `as.S10`, `as.S13`, `as.S14`, `as.S2`, `as.S3`, `as.S5`, `as.S6`, `as.S7`, `as.S9`, `as.ST2`, `as.ST4`, `as.T1`, `as.T12`, `as.T13`, `as.T14`, `as.T2`, `as.T3`, `as.T4`, `as.T5`, `as.T6`, `as.T7`, `as.T8`, `as.U3`, `as.U5`, `as.VW1`, `as.VW3`, `as.VW7`, `as.VW9`, `as.Z1`, `as.Z10`, `as.Z11`, `as.Z12`, `as.Z13`, `as.Z15`, `as.Z16`, `as.Z17`, `as.Z18`, `as.Z19`, `as.Z2`, `as.Z20`, `as.Z21`, `as.Z23`, `as.Z24`, `as.Z26`, `as.Z27`, `as.Z28`, `as.Z29`, `as.Z3`, `as.Z5`, `as.Z6`, `as.Z7`, `as.Z8`, `as.Z9`, `auf.einsatzleitung.1`, `auf.einsatzleitung.2`, `auf.einsatzleitung.3`, `auf.einsatzleitung.4`, `auto.1`, `auto.2`, `auto.3`, `auto.4`, `auto.5`, `basis.1`, `basis.2`, `basis.3`, `basis.4`, `basis.5`, `basis.6`, `bed.system`, `beobachter.g4`, `beobachter.g5`, `beobachter.g6`, `beobachter.g7`, `ber.4`, `ber.5`, `ber.8`, `ber.9`, `blk`, `blk.ablauf`, `blk.abteilung`, `blk.funktion`, `blk.grund.kein_traeger`, `blk.grund.verspaetet`, `blk.grund.wartet_fakt`, `blk.grund.wartet_mensch`, `blk.schritt`, `blk.unternehmen`, `boulevard`, `faehig.1`, `faehig.10`, `faehig.11`, `faehig.12`, `faehig.2`, `faehig.3`, `faehig.4`, `faehig.5`, `faehig.6`, `faehig.7`, `faehig.8`, `faehig.9`, `fakt.trifft`, `fn.einsatzleitung`, `frische.g1`, `frische.g2`, `frische.g3`, `frische.g4`, `frische.g5`, `frische.g7`, `grenze.1`, `grenze.2`, `grenze.3`, `grenze.4`, `grenze.5`, `hand`, `hand.0b90588354`, `hand.599fa6d9fc`, `hand.5cea2bb215`, `hand.756b7f7980`, `hand.8636d4653c`, `hand.bdca9bbecc`, `hand.eb9e8e1432`, `hand.eeff4c629a`, `hand.spur`, `kachel.ausnahmen`, `kachel.bedingungen`, `kachel.engpass`, `kachel.luecke`, `kachel.selbst`, `kat`, `kat.art.aktion`, `kat.art.meldung`, `kat.dom.ablaeufe`, `kat.dom.geld`, `kat.dom.konformitaet`, `kat.dom.leistung`, `kat.dom.ressourcen`, `kat.dom.terrain`, `kat.dom.zentral`, `kat.regel.1`, `kat.regel.10`, `kat.regel.11`, `kat.regel.2`, `kat.regel.3`, `kat.regel.4`, `kat.regel.5`, `kat.regel.6`, `kat.regel.7`, `kat.regel.8`, `kat.regel.9`, `ki.feder`, `korr.1`, `korr.10`, `korr.11`, `korr.12`, `korr.13`, `korr.14`, `korr.15`, `korr.2`, `korr.3`, `korr.4`, `korr.5`, `korr.6`, `korr.7`, `korr.8`, `korr.9`, `kreuz.ersatz`, `kreuz.glieder`, `luecke`, `luecke.g2`, `luecke.g3`, `luecke.g4`, `luecke.g5`, `matrix`, `mod.abweichungen`, `mod.assistent`, `mod.datencenter`, `mod.diagnose`, `mod.konzept`, `mod.showroom`, `motor.uhr`, `netz`, `netz.abh`, `netz.lernen`, `netz.motor`, `netz.pult`, `netz.rechnen`, `netz.schirme`, `org.gedaechtnis`, `org.haende`, `org.sim`, `org.sinne`, `org.voraus`, `org.vorschlag`, `ort.fenster`, `ort.umsetzung`, `ort.zeit`, `phase.k1213`, `phase.k1215`, `phase.n0508`, `phase.n1128`, `phase.n1201`, `phase.n1202`, `phase.n1203`, `phase.n1204`, `phase.p1214`, `phase.q1`, `phase.q2`, `phase.q3`, `phase.q3011`, `phase.q4`, `phase.q5`, `phase.q6`, `phase.spaeter`, `prof.cockpit`, `prof.sakra`, `regler.autonomie`, `regler.einstellen`, `regler.fristen`, `regler.glieder`, `regler.schwellen`, `regler.szenarien`, `regler.uebersicht`, `regler.vergleich`, `ring`, `ring.beobachter`, `ring.ist`, `ring.regler`, `ring.sigma`, `ring.soll`, `ring.stell`, `ring.unternehmen`, `rk.alarm`, `rk.beobachter`, `rk.hebel`, `rk.lernen`, `rk.stoerung`, `rk.vergleich`, `rk.vorsteuerung`, `rk.ziel`, `rk.zwilling`, `schalter.fiche`, `schalter.ohneFiche`, `schalter.ohneRueckweg`, `schritt.1`, `schritt.2`, `schritt.3`, `schritt.4`, `schritt.5`, `schritt.6`, `schritt.7`, `schritt.8`, `schritt.weg`, `schutz.1`, `schutz.2`, `schutz.3`, `schutz.4`, `sicht.leitstand`, `sicht.mein`, `sicht.regler`, `sim.ereignisse`, `soll.g1`, `soll.g2`, `soll.g3`, `soll.g4`, `soll.g5`, `soll.g6`, `soll.g7`, `soll.rang.1`, `soll.rang.2`, `soll.rang.3`, `soll.rang.4`, `soll.rang.5`, `soll.rang.6`, `ter`, `totzeit.g1`, `totzeit.g2`, `totzeit.g3`, `totzeit.g4`, `totzeit.g5`, `totzeit.g7`, `uw.2`, `uw.6`, `uw.7`, `uw.geste`, `uw.kopie`, `verh.band`, `verh.band_handeln`, `verh.diagnose_gesundheit`, `verh.gf_kette`, `verh.listen_nach_stunden`, `verh.mappe_ursache`, `verh.nk_wirksamkeit`, `verh.wirtschaftlichkeit_prognose`, `verh.ziele_ist`, `verteilung.geldschritte`, `weiche.einsatzleitung`, `ww.10`, `ww.1002`, `ww.1003`, `ww.1006`, `ww.1008`, `ww.1014`, `ww.1021`, `ww.1049`, `ww.1066`, `ww.1072`, `ww.1073`, `ww.1077`, `ww.1078`, `ww.1081`, `ww.1082`, `ww.1089`, `ww.1091`, `ww.1093`, `ww.1099`, `ww.11`, `ww.1116`, `ww.1117`, `ww.1118`, `ww.1128`, `ww.1147`, `ww.1160`, `ww.1172`, `ww.1179`, `ww.1193`, `ww.1205`, `ww.1222`, `ww.1229`, `ww.1233`, `ww.1238`, `ww.1253`, `ww.1256`, `ww.1278`, `ww.1284`, `ww.1296`, `ww.1298`, `ww.1299`, `ww.13`, `ww.1300`, `ww.1302`, `ww.1311`, `ww.1317`, `ww.1331`, `ww.1339`, `ww.1342`, `ww.1352`, `ww.1356`, `ww.1364`, `ww.15`, `ww.1565`, `ww.1604`, `ww.1607`, `ww.1612`, `ww.1616`, `ww.1618`, `ww.1620`, `ww.1634`, `ww.1648`, `ww.1650`, `ww.1660`, `ww.1662`, `ww.1664`, `ww.1670`, `ww.1672`, `ww.1674`, `ww.1678`, `ww.1680`, `ww.1700`, `ww.1704`, `ww.1706`, `ww.2`, `ww.21`, `ww.24`, `ww.27`, `ww.3`, `ww.30`, `ww.32`, `ww.33`, `ww.34`, `ww.36`, `ww.37`, `ww.38`, `ww.39`, `ww.4`, `ww.40`, `ww.41`, `ww.42`, `ww.43`, `ww.44`, `ww.45`, `ww.46`, `ww.47`, `ww.48`, `ww.49`, `ww.5`, `ww.54`, `ww.55`, `ww.56`, `ww.57`, `ww.58`, `ww.6`, `ww.7`, `ww.8`, `ww.9`, `zeit.28`, `zeit.achse`, `zeit.band`, `zeit.f.abl`, `zeit.f.kette`, `zeit.f.machbarkeit`, `zeit.f.montag`, `zeit.f.ruhezeit`, `zeit.f.team`, `zeit.f.voraus`, `zeit.f.wirkung`, `zeit.frische`, `zeit.geist.kw47`, `zeit.geist.kw48`, `zeit.geist.kw49`, `zeit.geist.kw50`, `zeit.historie`, `zeit.jetzt`, `zeit.kw01`, `zeit.kw02`, `zeit.kw47`, `zeit.kw48`, `zeit.kw49`, `zeit.kw50`, `zeit.kw51`, `zeit.kw52`, `zeit.kw53`, `zeit.leiter`, `zeit.lernband`, `zeit.montag`, `zeit.montag.ersatz`, `zeit.naechste`, `zeit.ph.ph002`, `zeit.ph.ph009`, `zeit.ph.ph020`, `zeit.ph.ph021`, `zeit.ph.ph037`, `zeit.ph.ph038`, `zeit.ph.ph039`, `zeit.ph.ph040`, `zeit.ph.ph041`, `zeit.ph.ph042`, `zeit.ph.ph043`, `zeit.ph.ph044`, `zeit.ph.ph045`, `zeit.ph.ph046`, `zeit.ph.ph047`, `zeit.ph.ph048`, `zeit.ph.ph049`, `zeit.ph.ph050`, `zeit.ph.ph051`, `zeit.ph.ph052`, `zeit.ph.ph054`, `zeit.ph.ph056`, `zeit.ph.ph058`, `zeit.ph.ph059`, `zeit.ph.ph060`, `zeit.ph.ph061`, `zeit.ph.ph062`, `zeit.ph.ph063`, `zeit.ph.ph066`, `zeit.ph.ph069`, `zeit.ph.ph070`, `zeit.quer`, `zeit.regler`, `zeit.rueckblick`, `zeit.soll.1`, `zeit.soll.2`, `zeit.soll.3`, `zeit.v.profil`, `zeit.v.unternehmen`, `zeit.vorschau`, `zeit.zoom.profil`, `zeit.zoom.unternehmen`, `zw.kompass`, `zw.leitstand`, `zw.netz`, `zw.regler`, `zw.tuerme`

**Paie (20)** : `abl.monatsabschluss_lohn`, `as.L1`, `as.L5`, `fn.personal_lohn`, `gewicht.lohn`, `matrix.lohn`, `mod.loehne`, `mod.lohn`, `mod.lohnauto`, `mod.lohnmonat`, `sig.lohn_abrechnung_ungesehen`, `sig.lohn_ist_abweichung`, `sig.monat_nicht_abschliessbar`, `ver.lohn.chefin`, `weiche.personal_lohn`, `ww.1303`, `ziel.lohn.1`, `ziel.lohn.2`, `ziel.lohn.3`, `ziel.lohn.4`

