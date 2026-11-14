# ORDRES-gf38 — audit axe 2 par les ordres (PARTIEL, 05:30Z)

Prod de référence : 86cba9abef. Sources : travail/M3/ordres/SOURCES-gf38.txt (63 branches).
ÉTAT : arrêté par la LIMITE HEBDOMADAIRE d'usage du compte (HTTP 429, retour annoncé le 17.11 19:00 Europe/Berlin). Faits : coord/audit-gfcockpit (13), coord/audit-kosten (29). Les 61 autres branches : NON FAITES.

| source (branche:fichier:ligne, ou branche:commit) | défaut / ce qui était demandé | DÉJÀ en prod (preuve fichier:ligne @86cba9abef) OU PAS EN PROD (branche@tête du correctif, sinon « jamais écrit ») |
|---|---|---|
| coord/audit-gfcockpit:AUDIT.md:22 | GF-01 Cockpit appelle firmenErgebnis sans schichtRechnung (Erlös zugeordnet à la Schicht = 0 au Cockpit) | DÉJÀ : src/modules/koordination/components/GfCockpit.jsx:207 `firmenErgebnis({… schichtRechnung: …})` @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:23 | GF-02 Lohn non mesuré mais Kosten gesamt/Gewinn/Marge chiffrés (tuile Statistiker aussi) | DÉJÀ : GfCockpit.jsx:309 `gewinn: jahr && jahr.lohnFehlt ? null : …` + :453 (R3.3) @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:24 | GF-03 la QM voit ZuweisenBox et assigne une Aufgabe à toute Abteilung (droit) | DÉJÀ : GfCockpit.jsx:736 `darfAufgabeZuweisen(akteur) && <ZuweisenBox…>` ; repository.js:258 garde de session @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:72 | GF-03 r1/r2 : garde todoSpeichern jugeait des champs fournis par l'appelant (rolle, zugewiesenVon) | DÉJÀ : src/modules/koordination/repository.js:258-272 (profil de session, porteur = triplet) @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:86 | GF-03 d1/d2 : QM pose `quelle:selbst` chez un autre service / réattribue une tâche reprise ; trigger 209800 sautait | DÉJÀ : supabase/migrations/20261108209800_gf03_koordination_zuweisen_qm.sql:18-19 (naît avec porteur ou en change ⇒ refus) @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:109 | 209800 règle b ne compare que besitzerRolle : p1/p2 via besitzerId passent (serveur + client) | DÉJÀ : 20261108209800_gf03_koordination_zuweisen_qm.sql:79-86 (triplet besitzerRolle/Id/Name) ; repository.js:272 `PORTEUR = [...3 champs]` @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:116 | 209810 semis `nachtrag` sur state:projekte/kundenkataloge/akten/dokumentationen élargit l'écriture | DÉJÀ : supabase/migrations/20261108209810_pj02_nachtraege_schreiben_nachtrag.sql:93 seul `('state:nachtraege', 'nachtrag')` @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:25 | PJ-01 écran ouvre tout sur `nachtrag`, repository garde tout sur `projekte` (portes inversées, droit) | DÉJÀ : src/modules/projekte/components/ProjekteBereich.jsx:154 + :159 ; repository.js:741 `je: { nachtragErfassen: "nachtrag", … }` @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:26 | PJ-02 ref candidat Ausfall/Zeitraum = rang de ligne ⇒ créance redemandée au client | DÉJÀ : src/modules/projekte/logic.js:427 `"af:" + einsatzRefStabil(a)` @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:74 | PJ-02 réserve : ref ancienne (rang) masque le candidat de qui occupe aujourd'hui ce rang | PAS EN PROD : jamais écrit (logic.js:380 `alt && schon.has(alt)` toujours présent @86cba9abef) |
| coord/audit-gfcockpit:AUDIT.md:27 | GF-04 tuile Lohn : heures de toutes semaines chargées vs euros de l'année | DÉJÀ : GfCockpit.jsx:214 `jahrNr = new Date().getFullYear()   // GF-04` @86cba9abef |
| coord/audit-gfcockpit:AUDIT.md:28 | PJ-03 bandeau « Nachträge (genehmigt) » ignore la période choisie | PAS EN PROD : jamais écrit (StatistikBereich.jsx:922-930 sans filtre de période @86cba9abef) |
| coord/audit-gfcockpit:AUDIT.md:29 | PJ-04 mitIstKorrektur corrige le total mais pas les tableaux KW/Monat/Jahr | PAS EN PROD : jamais écrit (logic.js:314 `return { ...ist, stunden, gesamtStunden, … }` périodes inchangées @86cba9abef) |
<!-- coord/audit-gfcockpit : 13 défauts, 10 en prod, 3 pas en prod, 0 à vérifier -->
| coord/audit-kosten:AUDIT-kosten.md:10 | K02 Tankbeleg déposé après « fehlendes Geld » ajoute sa différence à la dette (Lohnabzug trop haut) | DÉJÀ : src/modules/kraftstoff/repository.js:720 `gesperrt = vorschussAbgeschlossen(…)` + :743 @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:11 | K03 Beleg tardif après Rückzahlung soldée crée une dette fantôme | DÉJÀ : kraftstoff/repository.js:743 `differenzGesperrt` (K02/K03) + :1442 @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:73 | K03b Rückzahlung encore « offen » puis Beleg tardif ⇒ dette fantôme | DÉJÀ : kraftstoff/repository.js:3316 `if (rz.some((r) => r.status === "offen")) return "rueckzahlung_offen"` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:12 | K04 Rentabilitäts-Dokumentation sans estimation carburant (fuelBy {}) ≠ écran | DÉJÀ : src/modules/dokumentation/repository.js:796 `fuelBy: geld.fuelBy, echterKraftstoff: baustellenMitEchtemKraftstoff(…)` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:13 | K10 séjour modifié (belegungAendern) sans cloche au salarié | DÉJÀ : src/modules/unterkunft/repository.js:481-482 `meldeBelegungMa(u, nb, "Unterkunft geändert")` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:13 | K10b tagSetzen déplace un salarié avec compte sans cloche | DÉJÀ : unterkunft/repository.js:548 + :577 `mitKonto.push(… "Unterkunft geändert")` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:14 | K11 Tankbeleg multi-chantiers compté 100 % au premier chantier en Statistik | DÉJÀ : src/modules/statistik/sammler.js:289 `zieleVonAnfrage` + :360 `aufZieleTeilen` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:15 | K12 sortie matériel sans clef d'envoi : rejeu = double sortie | DÉJÀ : src/modules/material/repository.js:917 (clef d'envoi K12) + MaterialAktionSheet.jsx:190 @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:16 | K14 salarié retiré garde son séjour futur daté (lit bloqué, nuits fantômes) | DÉJÀ : unterkunft/repository.js:854 + :857 `kuenftig = (b) => tagVon(b) > ende` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:17 | K17 crayon `aendern` accepte status « Storniert » (contourne stornieren et mois clos) | DÉJÀ : unterkunft/repository.js:1475 `throw new Error("Stornieren nur über …")` + monatsTore.js:202 @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:18 | K18 réattribution de Tankbeleg sans garde de mois clos | DÉJÀ : src/modules/ln/managementRepository.js:1122 + :1181 `tankbelegMonatsTor(belegId)` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:19 | F1-1 Versicherung comptée deux fois (versicherungId non recopié) | DÉJÀ : src/modules/fuhrpark/repository.js:753 (F1-1 lien au contrat) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:20 | F1-2 suppression d'un véhicule efface les coûts de mois clos | DÉJÀ : fuhrpark/repository.js:972 (archive, l'argent reste) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:21 | F1-3 police supprimée/modifiée sans monatsWache sur l'ancien mois | DÉJÀ : fuhrpark/repository.js:880 + :1069 (F1-3) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:22 | F1-4 panne réparée change de catégorie selon le chemin | DÉJÀ : src/modules/statistik/sammler.js:422 (F1-4) + statistik/logic.js:1065 @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:23 | F2-1 paiement legacy u.zahlungen absent de la Statistik | DÉJÀ : statistik/sammler.js:527 (AUDIT-KOSTEN F2-1) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:24 | F2-2 échéances après fin de contrat restent dues (Überfällig) | DÉJÀ : unterkunft/repository.js:1585 `planAbgleichen(nv, akteur); // F2-2` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:25 | F2-3 loyer modifié, échéances futures gardent l'ancien Soll | DÉJÀ : unterkunft/repository.js:1480 + :1698 `planAbgleichen` (F2-3) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:26 | F2-4 échéance corrigée d'un mois à l'autre ⇒ 2 loyers dus | DÉJÀ : unterkunft/repository.js:1842 (F2-4 id nomme son mois) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:27 | K05 coût matière relu au prix actuel (historique bouge) | DÉJÀ : src/modules/material/repository.js:808 `preisEinfrieren(S, alt, neu.preis)` + :845 @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:28 | K08 carte Finanzen legacy ignore le carburant réellement versé | DÉJÀ : src/modules/statistik/finanzenKraftstoff.js:2 (K08) branché dans src/legacy/App.jsx:17182 @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:112 | K08b Belegdifferenz hors semaine de la Schicht perdue (Finanzen ≠ Statistik) | DÉJÀ : statistik/finanzenKraftstoff.js:83 ligne « Kraftstoff ohne Einsatz » + App.jsx:17182 (K08b) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:29 | K07 missionTank « ausgezahlt » exclut « angenommen » | DÉJÀ : src/modules/unterkunft/tankgeld.js:695-697 (AUDIT-KOSTEN K07) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:30 | K09 cloche « Lohnabzug prüfen » jamais retirée après décision | DÉJÀ : kraftstoff/repository.js:1962 `glockeZurueckziehen("ks-lohnabzug:" + id)` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:31 | K13 panne au stade « geschaetzt » comptée comme dépense définitive | DÉJÀ : statistik/sammler.js:434 (K13, vorlaeufig) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:32 | K15 werksReset laisse verbrauch/nichtErhalten/fahrzeugAnfragen/protokolle | DÉJÀ : src/modules/demo/global.js:754 + :757 (AUDIT-KOSTEN K15) @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:33 | K16 cloche « Verrechnung mit dem Lohn » trompe le salarié (c'est la prochaine avance) | DÉJÀ : kraftstoff/repository.js:2360-2362 « …mit der nächsten Kraftstoff-Auszahlung… » @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:34 | K01 werksReset laisse doppelVersuche/doppelFreigaben | DÉJÀ : demo/global.js:839 `doppelVersuche: [], doppelFreigaben: []` @86cba9abef |
| coord/audit-kosten:AUDIT-kosten.md:120 | libellés Verlauf manquants (k1676 ② rouge : kaskade_wiederaufnahme_verweigert, datencenter_*) ; zahlungsplan_abgeglichen | DÉJÀ : src/modules/verlauf/aktionen.js:256, :306, :950 @86cba9abef |
<!-- coord/audit-kosten : 29 défauts, 29 en prod, 0 pas en prod, 0 à vérifier -->
