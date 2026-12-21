# VT2609 : le Drehbuch des 14 jours, jour par jour et profil par profil

**Version 3**, générée le 2026-10-08 par `src/__tests__/vt2609/welt/drehbuch.mjs` depuis le sol (`datensatz.json`), le registre de couverture (`src/diagnose/seiten-abdeckung.json`), la structure de l'app (`APP-STRUKTUR-LAUF-3.json`) et le cahier (`CAHIER-V10-14-TAGE.md`, bloc BB bis). Chaque ligne est un geste à jouer sur l'application par le profil nommé ; l'oracle qui juge le résultat est `orakel.json`.

La fenêtre est celle du concept du LAUF 3 : du 26.11. au 09.12.2026, seize profils, quatorze chaînes transversales T1 à T14.

Le J0 est le mercredi 25.11.2026, et ce n'est PAS un semis : le stock du monde est déjà sur le staging (concept §2, clause 480 : aucune nouvelle donnée n'entre). Le J0 est une LECTURE et une clôture — Diagnose D0 en lecture seule, relevé des semaines du 12.10 et du 19.10 sans y toucher, clôture d'octobre sous le profil Lohn (Lohn-Monat et Büro-Monat), contrôle des trente comptes de test dont le seizième, `p-rolle-qm`. Le Werksreset (décision 217) et le cleanup VT2609 (concept §11 point 5) ne sont pas des gestes de ce lauf.

Les champs qu'un geste peut porter : `kette` et `maillon` (sa place dans une chaîne transversale), `anker` (l'ancre attendue à l'écran), `deckt` (les éléments de l'app qu'il joue, forme `art:id`), `glocke` (le profil chez qui sa cloche doit arriver), `ref` (la référence du fait dans le sol).

## 26.11. (jeudi) · acte CONSTRUIRE

### VT2609 Master · Wilfrid Nya

1. Diagnose D0 (baseline) relue après le J0 ; contrôle des 30 comptes de test (15 Mitarbeiter, 15 profils de bureau dont p-rolle-qm) ; Rechte-Matrix relue
2. T12 ① La LAGE est l'écran d'arrivée : l'Assistant PARLE LE PREMIER, son briefing est là avant la première question _(T12·1 — ancre PROPOSÉE, à confirmer : lage)_
3. T12 ② La bande « Josan denkt mit » est présente sur tous les écrans, avec ses trois sources, « Warum? », « Erledigen » et « Später » _(T12·2 — ancre josan-band)_
4. T12 ③ Le tiroir Josan s'ouvre depuis n'importe quel écran et garde l'historique des questions _(T12·3 — ancre josan-tiroir)_
5. Couverture · Diagnose (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — MASTER-SCHALTER › Demo einschalten [master-demo-globale-on] ; MASTER-SCHALTER › Demo AUSSCHALTEN [master-demo-globale-off] ; AUTOMATISCHE PRÜFUNGEN — les onze auto-contrôles [master-auto-pruefungen] ; FEHLER & BUGS › Journal leeren [master-journal-leeren] ; WARNUNGEN ALLER BEREICHE [master-warnungen-bereiche] ; SYNCHRO › Lese-Umschalter (Team) — bascule KV/Tables par domaine [master-lese-umschalter] ; SYNCHRO › v2-Rollen simulieren / setzen [master-v2-rollen] ; SYSTEM-LUPE › Sentinelle (Konstate) [master-lupe-sentinelle] _(ancre master-demo-globale-on, master-demo-globale-off, master-auto-pruefungen, master-journal-leeren, master-warnungen-bereiche, master-lese-umschalter, master-v2-rollen, master-lupe-sentinelle)_
6. Couverture · Lohn-Monat : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Monat wieder öffnen (réouverture d'un mois clos) [master-mois-reouvrir] _(ancre master-mois-reouvrir)_

### VT2609 GF · Geschäftsführung

1. Vorschuss de M01 (300 €) genehmigt
2. Vorschuss de M14 (400 €) genehmigt
3. Morgen-Digest ; 20 Ziele posés (Alle LN des Abschnitts 1 vollständig, keine kritische Schicht unbestätigt, keine Lohnfreigabe durch Dokumente blockiert, Tankbelege > 3 Tage, Material-Rückgaben klären, B04 Defizitmaßnahme…)
4. T11 ① Le Digest du matin et les vingt Ziele sont posés au Zahlen-Cockpit de la Geschäftsführung _(T11·1 — ancre PROPOSÉE, à confirmer : gf-ziele)_

### VT2609 Teamleiter · Teamleitung

1. Les Ziele deviennent des Aufgaben : 15/15 comptes de bureau reçoivent une Aufgabe assignée, une System-Aufgabe et une Selbst-Aufgabe ; Organisation vorgeschlagen → akzeptiert
2. T11 ② Les Ziele deviennent des Aufgaben pour les seize comptes (assignée, System, Selbst) ; l'Organisation est proposée puis acceptée _(T11·2 — ancre PROPOSÉE, à confirmer : teamleiter-aufgaben)_
3. T11 ③ Le premier Bericht arrive, et le BERICHT-LESER l'ouvre avec le bouton de fichier de la maison _(T11·3 — ancre bericht-leser)_
4. Couverture · Anträge : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — décider un Urlaub / Vorschuss / Tausch / Sonstiges [teamleiter-antrag-urlaub] _(ancre teamleiter-antrag-urlaub)_
5. Couverture · Durchführung : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Präsenz-Kontrolle (l'appel du chantier) [teamleiter-praesenz-kontrolle] ; Schicht durchgeführt / nicht durchgeführt (Ausfall) [teamleiter-durchfuehrung-abschluss] _(ancre teamleiter-praesenz-kontrolle, teamleiter-durchfuehrung-abschluss)_
6. Couverture · Projekte : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Nachtrag erfassen & einreichen (sans décider) [teamleiter-nachtrag-einreichen] _(ancre teamleiter-nachtrag-einreichen)_
7. Couverture · Wochenplan : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Wochenplan (plan) — poser un Kasten (droit rarement exercé) [teamleiter-plan-kasten] _(ancre teamleiter-plan-kasten)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B05 Darmstadt · 100 SI · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
2. Schicht M02 · VT2609-B05 Darmstadt · 100 SI · 06:00-18:00
3. Schicht M03 · VT2609-B01 Frankfurt · 150 SA · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
4. Schicht M04 · VT2609-B01 Frankfurt · 175 SA W · 06:00-12:00 · double journée — matin
5. Schicht M04 · VT2609-B07 Kaiserslautern · 225 ARB W · 13:00-19:00 · double journée — après-midi, l'autre chantier
6. Schicht M05 · VT2609-B01 Frankfurt · 100 SI · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
7. Schicht M06 · VT2609-B02 Mannheim · 200 ARB · 06:00-18:00
8. Schicht M07 · VT2609-B06 Nürnberg · 100 SI · 06:00-18:00
9. Schicht M08 · VT2609-B03 Karlsruhe · 150 SA · 06:00-18:00
10. Schicht M09 · VT2609-B02 Mannheim · 425 WS HFE · 06:00-18:08 · (Schicht justierbar : +8 min nettes, l'heure de fin ci-dessus en tient compte)
11. Schicht M10 · VT2609-B02 Mannheim · 100 SI · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
12. Schicht M11 · VT2609-B03 Karlsruhe · 175 SA W · 06:00-18:00
13. Schicht M12 · VT2609-B04 Saarbrücken · 100 SI · 06:00-18:00
14. Schicht M13 · VT2609-B04 Saarbrücken · 150 SA · 06:00-18:00
15. Schicht M14 · VT2609-B06 Nürnberg · 100 SI · 06:00-18:00
16. Schicht M15 · VT2609-B06 Nürnberg · 200 ARB · 06:00-17:58 · (Schicht justierbar : -2 min nettes, l'heure de fin ci-dessus en tient compte)
17. Kraftstoff-Anfrage nr 1 pour M03, VT2609-B01 Frankfurt, 300 € · Beleg inférieur, dette → Lohnabzug
18. Kraftstoff-Anfrage nr 5 pour M09, VT2609-B02 Mannheim, 350 € · exact
19. Kraftstoff-Anfrage nr 8 pour M10, VT2609-B02 Mannheim, 300 € · FG
20. Kraftstoff-Anfrage nr 9 pour M11, VT2609-B03 Karlsruhe, 300 € · exact
21. Kraftstoff-Anfrage nr 13 pour M13, VT2609-B04 Saarbrücken, 300 € · exact
22. Kraftstoff-Anfrage nr 17 pour M01, VT2609-B05 Darmstadt, 200 € · exact
23. Kraftstoff-Anfrage nr 20 pour M14, VT2609-B06 Nürnberg, 500 € · exact
24. Le plan des trois Leistungsabschnitte est relu à l'écran (Kasten, heures, pauses, Material/Auto dans le plan) ; Bestätigungen de la semaine KW 48 demandées ; Reminder
25. T1 ① La Schicht de référence du lauf est posée dans le Wochenplan en lignes (B01, la ligne de la Baustelle, Früh et Tag sur la même ligne) ; son « abgerechnet als » est laissé VIDE, donc il vaut « wie gemeldet » _(T1·1 — ancre wochenplan.zeile — cloche chez mitarbeiter)_
26. T1 ④ L'Einsatzleitung CONSTATE la Durchführung de la Schicht de référence à l'heure de fin _(T1·4 — ancre PROPOSÉE, à confirmer : einsatzleiter-durchfuehrung)_
27. T1 ⑤ La Zeiterfassung rend le Soll, l'Ist et leur écart pour la même Schicht ; une Klärung s'ouvre sur l'écart et se nomme _(T1·5 — ancre PROPOSÉE, à confirmer : zeiterfassung.tabelle)_
28. T2 ① « Woche vorschlagen » au Planungsassistent : il rend un PLAN (et non une liste) dans son panneau unique à trois onglets, chaque proposition avec sa raison en phrase de métier ; le panneau garde une hauteur normale et défile à l'intérieur ; il s'ouvre REPLIÉ, tous les jours fermés _(T2·1 — ancre PROPOSÉE, à confirmer : planungsassistent)_
29. T2 ② Le brouillon de semaine est ACCEPTÉ : les Kästen naissent du brouillon, aucun n'écrit sans un oui _(T2·2 — ancre PROPOSÉE, à confirmer : planungsassistent.woche)_
30. T4 ② La Baustellen-Checkliste porte une LIGNE PAR ARTICLE planifié, avec son Eigentum (Josan ou Fremdfirma, posé une fois au Baustellenkasten) ; toutes les vues du matériel (Material, Material-QR, la Material-Lage et le Verbrauch) sont dans le menu de l'Einsatzleitung, et ses notifications de matériel s'ouvrent chez elle _(T4·2 — ancre PROPOSÉE, à confirmer : baustellen-checkliste.material)_

### VT2609 Lohn · Lohnbuchhaltung

1. Bürotag M01 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
2. Bürotag M03 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
3. Bürotag M05 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
4. Bürotag M10 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
5. Couverture · Büro : 7 fonction(s) de l'app jouées PAR LEUR ANCRE — saisir une heure (eintragen) [lohn-buero-eintragen] ; corriger une écriture (bearbeiten) [lohn-buero-bearbeiten] ; valider une ligne ou tout le mois (pruefen / monatPruefen) [lohn-buero-pruefen] ; reprendre une validation (pruefungAufheben) [lohn-buero-pruefung-aufheben] ; supprimer / restaurer une écriture (corbeille) [lohn-buero-corbeille] ; régler la condition d'un homme (Fixgehalt/Soll) [lohn-buero-konditionen] ; fermer / rouvrir le mois (photo + DATEV Büro) [lohn-buero-abschluss] _(ancre lohn-buero-eintragen, lohn-buero-bearbeiten, lohn-buero-pruefen, lohn-buero-pruefung-aufheben, lohn-buero-corbeille, lohn-buero-konditionen, lohn-buero-abschluss)_
6. Couverture · Lohn-Monat : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — ouvrir le mois, déplier une ligne [lohn-monat-ouvrir] ; Export PDF (Premium) [lohn-export-pdf] ; Export Excel (Premium) [lohn-export-excel] ; Export CSV [lohn-export-csv] ; Export DATEV [lohn-export-datev] ; Lohn freigeben (par salarié) [lohn-freigeben] ; Freigabe zurücknehmen [lohn-freigabe-zurueck] ; Prüfassistent (le panneau des anomalies) [lohn-pruefassistent] _(ancre lohn-monat-ouvrir, lohn-export-pdf, lohn-export-excel, lohn-export-csv, lohn-export-datev, lohn-freigeben, lohn-freigabe-zurueck, lohn-pruefassistent)_
7. Couverture · Recherche globale : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — « Mitarbeiter suchen … » [lohn-suche-globale] _(ancre lohn-suche-globale)_

### VT2609 Verwaltung · Verwaltung

1. Dossiers des quinze relus ; radar J-60 / J-30 / J-7 ; Schulung planifiée ; Urlaubskonto
2. Couverture · Anträge : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — « ☎ Abwesenheit erfassen » — un appel téléphonique reçu [verwaltung-abwesenheit-telefonisch] _(ancre verwaltung-abwesenheit-telefonisch)_
3. Couverture · Dokumenttypen-Register : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — « ⚠ Pflicht » — armer/désarmer le blocage [verwaltung-dokumenttyp-pflicht] ; « Warnung (Tage vor Ablauf) » — l'escalier d'alerte [verwaltung-dokumenttyp-warnung] ; 🗑 supprimer et ↩ rendre un Dokumenttyp [verwaltung-dokumenttyp-loeschen-retour] _(ancre verwaltung-dokumenttyp-pflicht, verwaltung-dokumenttyp-warnung, verwaltung-dokumenttyp-loeschen-retour)_
4. Couverture · PSA & Kleidung : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — « ＋ PSA-Artikel » et sa corbeille [verwaltung-psa-artikel] ; « ＋ » — commander [verwaltung-psa-bestellung-anlegen] ; « ✓ Buchen » et « ↩ zurücknehmen » — la livraison [verwaltung-psa-livraison] ; 🗑 entfernen et ↩ wiederherstellen la Bestellung [verwaltung-psa-bestellung-loeschen-retour] _(ancre verwaltung-psa-artikel, verwaltung-psa-bestellung-anlegen, verwaltung-psa-livraison, verwaltung-psa-bestellung-loeschen-retour)_
5. Couverture · Unterlagenkasten : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — « Funktionen bearbeiten » [verwaltung-funktionen] ; « ＋ Dokument hinzufügen » — déposer une pièce [verwaltung-dokument-hinzufuegen] ; « ✓ geprüft / ? unklar / ✕ ungültig » — le contrôle [verwaltung-dokument-pruefen] ; 🗑 retirer et ↩ rendre un document [verwaltung-dokument-entfernen-retour] _(ancre verwaltung-funktionen, verwaltung-dokument-hinzufuegen, verwaltung-dokument-pruefen, verwaltung-dokument-entfernen-retour)_

### VT2609 Material · Materialwirtschaft

1. Ausgabe par QR : 3 × VT2609 Absperrmaterial → VT2609-B01 Frankfurt, destinataire M03
2. Ausgabe par QR : 3 × VT2609 Signalmittel → VT2609-B01 Frankfurt, destinataire M03
3. Ausgabe par QR : 1 × VT2609 BE-Set → VT2609-B02 Mannheim, destinataire M06
4. Ausgabe par QR : 1 × VT2609 ATWS-Set → VT2609-B03 Karlsruhe, destinataire M11
5. Ausgabe par QR : 4 × VT2609 Funkgerät → VT2609-B04 Saarbrücken, destinataire M13
6. Ausgabe par QR : 4 × VT2609 Warnmittel → VT2609-B05 Darmstadt, destinataire M02
7. Ausgabe par QR : 1 × VT2609 Werkzeugkoffer → VT2609-B06 Nürnberg, destinataire M14
8. T4 ① Ausgabe par QR (caméra factice) : la permission de l'appareil est demandée AU MOMENT où elle sert, elle dit à quoi elle sert, et un refus se distingue d'un « pas encore demandé » _(T4·1 — ancre PROPOSÉE, à confirmer : material-qr)_
9. Couverture · Material (2/2) : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Bestand & Radar — RÜCKGABE-RADAR (lecture + lien) [material-rueckgabe-radar] ; Bestand & Radar — kaskade « MATERIAL-AUSGANG ANNULLIERT » [material-kaskade-storno] ; Woche — alerte « Materialprüfung vor Einsatz erforderlich » (Engpass) [material-engpass-avant-einsatz] ; Lage & Analyse — BESTANDSLAGE (les neuf états réels) [material-lage-bestandslage] ; Lage & Analyse — « Vor dem Neu-Ausgeben » (réutilisation) [material-lage-reutilisation] ; Lage & Analyse — « Was das Material umsonst kostet » (pertes, immobilisé, surstock) [material-lage-cout-pour-rien] _(ancre material-rueckgabe-radar, material-kaskade-storno, material-engpass-avant-einsatz, material-lage-bestandslage, material-lage-reutilisation, material-lage-cout-pour-rien)_
10. Couverture · QR-Verfolgung (2/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Journal — « ⚠ Nicht angekommen » (Fehlschlag) & la veille automatique des 14 jours [material-nicht-angekommen] ; Journal — « ↺ Fehlschlag aufheben » [material-fehlschlag-aufheben] ; Journal — « ✎ Menge » (corriger la quantité d'une écriture) [material-menge-korrigieren] ; Journal — « ✎ Doch voll erhalten / Doch abgelehnt / Teilannahme » (corriger une réponse d'Übergabe) [material-annahme-korrigieren] ; Journal — « ✖ Verlust » (l'objet perdu) [material-verlust-melden] ; Journal — « 💥 Schaden » (matériel détruit sur place) [material-schaden-melden] ; Journal — 🗑 supprimer une ligne / réinitialiser tout le tableau (Administrator) [material-journal-supprimer-ligne] ; Artikel — Étiquettes QR & « Individuelle QR-Codes je Kategorie » (Administrator) [material-etiketten-qr-einzel] _(ancre material-nicht-angekommen, material-fehlschlag-aufheben, material-menge-korrigieren, material-annahme-korrigieren, material-verlust-melden, material-schaden-melden, material-journal-supprimer-ligne, material-etiketten-qr-einzel)_

### VT2609 Fuhrpark · Fuhrpark

1. T10 ① La Zuordnung d'un véhicule à un homme est posée, avec son Übergabe-Protokoll SIGNÉ (kilomètres, tank, état) _(T10·1 — ancre PROPOSÉE, à confirmer : fuhrpark-zuordnung)_

### VT2609 Kraftstoff · Kraftstoff

1. Anfrage nr 1 libérée : 300 €
2. Anfrage nr 5 libérée : 350 €
3. Anfrage nr 8 libérée : 300 €
4. Anfrage nr 9 libérée : 300 €
5. Anfrage nr 13 libérée : 300 €
6. Anfrage nr 17 libérée : 200 €
7. Anfrage nr 20 libérée : 500 €
8. T3 ③ Le Leitstand libère la demande ; l'estimation de la semaine se DÉFALQUE du décaissement en temps réel, et un motif hors planning compte à part _(T3·3 — ancre PROPOSÉE, à confirmer : kraftstoff-verbrauch-woche)_
9. Couverture · Leitstand (1/3) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Anfragen › ✓ Annehmen [kraftstoff-annehmen] ; Anfragen › ✕ Ablehnen [kraftstoff-ablehnen] ; Anfragen › ↩ Entscheidung zurücknehmen (rouvrir un refus) [kraftstoff-wieder-oeffnen] ; Anfragen › ✎ Freigegeben — Korrigieren [kraftstoff-freigabe-korrigieren] ; Belege & Konten › Prüfung (Eingabe behalten / OCR übernehmen / Korrigieren) [kraftstoff-tankbeleg-pruefen] ; Belege › ↩ Prüfung wieder öffnen [kraftstoff-pruefung-wieder-oeffnen] ; Belege › 🔔 Erinnern [kraftstoff-erinnern] ; Belege › 🚫 Beleg verloren (Belegverlust erfassen) [kraftstoff-belegverlust] _(ancre kraftstoff-annehmen, kraftstoff-ablehnen, kraftstoff-wieder-oeffnen, kraftstoff-freigabe-korrigieren, kraftstoff-tankbeleg-pruefen, kraftstoff-pruefung-wieder-oeffnen, kraftstoff-erinnern, kraftstoff-belegverlust)_

### VT2609 Unterkunft · Unterkunft

1. Couverture · unterkunft-haeuser : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Une carte dit le prix de SON contrat et la période du MÊME contrat [uh-r1] ; Créer un logement est une écriture, et l'état vide a une forme [uh-r2] ; Ce qu'on peut saisir, on peut le corriger — et seuls les champs CHANGÉS partent [uh-r3] ; Loger quelqu'un : le nom s'écrit librement, le double lit AVERTIT et ne refuse pas [uh-r4] ; Un paiement propose le RESTE du mois, jamais le loyer entier, et zéro est un message [uh-r5] ; La distance se calcule, et un calcul qui échoue dit pourquoi [uh-r6] ; Le statut se DÉCIDE, et « Voll » se reconnaît tout seul [uh-r7] ; Supprimer nomme la maison, exige le mot, et ne ment pas sur ce qui part [uh-r8] _(ancre uh-r1, uh-r2, uh-r3, uh-r4, uh-r5, uh-r6, uh-r7, uh-r8)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 13:00 · Fahrer M03 (F-VT 2601) · Mitfahrer M05 · Treffpunkt Sammelplatz VT2609 Frankfurt
2. Fahrgemeinschaft VT2609-B02 Mannheim · 06:00 · Fahrer M09 (MA-VT 2602) · Mitfahrer M06 · Treffpunkt Sammelplatz VT2609 Mannheim
3. Fahrgemeinschaft VT2609-B03 Karlsruhe · 06:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
4. Fahrgemeinschaft VT2609-B04 Saarbrücken · 06:00 · Fahrer M13 (SB-VT 2604) · Mitfahrer M12 · Treffpunkt Sammelplatz VT2609 Saarbrücken
5. Fahrgemeinschaft VT2609-B06 Nürnberg · 06:00 · Fahrer M14 (N-VT 2606) · Mitfahrer M07, M15 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M15 meldet

### VT2609 Statistik · Statistik

1. Couverture · Kostenmodell : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — Eigene Kosten erfassen [statistiker-eigene-kosten-erfassen] ; Eigene Kosten korrigieren [statistiker-eigene-kosten-korrigieren] ; Eigene Kosten löschen (→ Papierkorb) [statistiker-eigene-kosten-loeschen] ; Eigene Kosten wiederherstellen [statistiker-eigene-kosten-wiederherstellen] ; Remontées aus den Abteilungen (lecture) [statistiker-remontees] _(ancre statistiker-eigene-kosten-erfassen, statistiker-eigene-kosten-korrigieren, statistiker-eigene-kosten-loeschen, statistiker-eigene-kosten-wiederherstellen, statistiker-remontees)_
2. Couverture · Wirtschafts-Cockpit : 7 fonction(s) de l'app jouées PAR LEUR ANCRE — lire et ouvrir une alarme [statistiker-alarme] ; ouvrir une ligne du Baustellen-Pilotage [statistiker-pilotage] ; Entscheidung vorschlagen [statistiker-entscheidung-vorschlagen] ; Vorschlag korrigieren (avant qu'un humain n'ait tranché) [statistiker-entscheidung-korrigieren] ; Wirtschafts-Regeln ändern (seuils Grün/Orange, Verwaltungsmethode) [statistiker-wirtschaftsregeln-aendern] ; Wirtschafts-Regeln auf Standard zurücksetzen [statistiker-wirtschaftsregeln-reset] ; Simulation (§L, « ändert nie die echten Daten ») [statistiker-simulation] _(ancre statistiker-alarme, statistiker-pilotage, statistiker-entscheidung-vorschlagen, statistiker-entscheidung-korrigieren, statistiker-wirtschaftsregeln-aendern, statistiker-wirtschaftsregeln-reset, statistiker-simulation)_

### VT2609 LN-Management · LN-Management

1. Les 7 slots LN de l'Abschnitt 1 ouverts (26.11. au 30.11.)
2. Couverture · Klärung : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Poser une question à l'Einsatzleitung [lnb-klaerung-fragen] ; Lire la réponse et clore par une décision [lnb-klaerung-reponse-cloture] _(ancre lnb-klaerung-fragen, lnb-klaerung-reponse-cloture)_
3. Couverture · Rechnung : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Bestätigen & RE setzen / Ablehnen / Wiederherstellen [lnb-rechnung-abgleich] ; Zuordnen manuell / par Leistungszeitraum / par A-Nummer / aufheben [lnb-rechnung-manuel-zeitraum-anr] _(ancre lnb-rechnung-abgleich, lnb-rechnung-manuel-zeitraum-anr)_
4. Couverture · Sakra-Kanal : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Message de groupe / annonce épinglée [lnb-sakra-kanal] _(ancre lnb-sakra-kanal)_

### VT2609 Projektmanager · Projektmanagement

1. Couverture · Nachträge : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — « Als Nachtrag erfassen » (le candidat détecté par la machine) [pm-nachtrag-candidat] ; Faire avancer le circuit (Prüfung → Eingereicht) [pm-nachtrag-circuit] ; La décision du client — ce que le Projektmanager voit sans pouvoir trancher [pm-nachtrag-decision] ; Abrechnet (dernière étape, définitive) [pm-nachtrag-abrechnen] _(ancre pm-nachtrag-candidat, pm-nachtrag-circuit, pm-nachtrag-decision, pm-nachtrag-abrechnen)_
2. Couverture · Schwarzes Brett : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Veröffentlichen (publier un Aushang) [pm-aushang-veroeffentlichen] ; Ändern / Löschen / Lesung zurücknehmen / Erinnern [pm-aushang-suivi] _(ancre pm-aushang-veroeffentlichen, pm-aushang-suivi)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B05 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M01 demande un Vorschuss de 300 €
3. M02 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M03 confirme sa Schicht (B01 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M04 confirme sa Schicht (B01 06:00-12:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M04 confirme sa Schicht (B07 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M05 confirme sa Schicht (B01 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M06 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M07 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M08 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M09 confirme sa Schicht (B02 06:00-18:08), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M10 confirme sa Schicht (B02 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
13. M11 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
14. M12 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
16. M14 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
17. M14 demande un Vorschuss de 400 €
18. M15 confirme sa Schicht (B06 06:00-17:58), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
19. Check-in unterwegs / vor Ort / Feierabend ; ganze Woche bestätigen ; PSA vollständig ; première Krankmeldung SANS AU (M02) ; premiers Anträge : Urlaub, Fortbildung, Gespräch
20. M07 écrit au chat d'équipe (B06 06:00-18:00) avec M14 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà
21. T1 ② Le Mitarbeiter de la Schicht de référence la CONFIRME depuis son onglet Plan ; la cloche lui est bien arrivée (et non au gemeldet, clause 241 ①) _(T1·2 — ancre mitarbeiter-schicht-bestaetigen)_
22. T1 ③ Check-in unterwegs, Check-in vor Ort, puis Feierabend sur la même Schicht ; l'heure réelle se lit à la minute _(T1·3 — ancre mitarbeiter-ist-zeit)_
23. T3 ① La Kraftstoff-Anfrage part DEPUIS la Schicht confirmée du jour ; l'écran propose la Schicht du plan et le Mitarbeiter confirme, ou choisit un motif hors planning dans la liste fermée (Materialabholung, Werkstatt, Fahrzeugtausch…) _(T3·1 — ancre PROPOSÉE, à confirmer : kraftstoff-anfrage-motiv — cloche chez kraftstoff)_
24. T3 ② « Meine Woche » rend au Mitarbeiter l'estimation de sa consommation de la semaine et de chaque jour, tirée du Wochenplan _(T3·2 — ancre PROPOSÉE, à confirmer : kraftstoff-meine-woche)_
25. PORTE D'ENTRÉE · l'écran de connexion se lit sur TROIS lignes et pas quatre ; la pastille qui bascule vers un autre profil se voit, à côté d'« Anmelden » ; ni « lokal » ni « Team-Modus » ni le « Aa » n'y paraissent ; la langue se choisit avant d'entrer _(ancre PROPOSÉE, à confirmer : authgate)_
26. Couverture · Compte sans fiche : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Compte sans fiche — « Kein Mitarbeiter-Datensatz » [mitarbeiter-sans-fiche] _(ancre mitarbeiter-sans-fiche)_
27. Couverture · kontrolle-vorbereiten (2/2) : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Modèle libéré [kontrolle-vorbereiten-r9] _(ancre kontrolle-vorbereiten-r9)_
28. Couverture · menue : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Le repli VOULU survit au rechargement, et il n'est pas un accordéon [menue-r1] ; Un chiffre non mesuré ne porte aucune pastille et le dit, jamais zéro [menue-r2] ; L'ordre par l'usage s'éteint et se rallume, et dit quand il n'a rien mesuré [menue-r3] _(ancre menue-r1, menue-r2, menue-r3)_
29. Couverture · Profil (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Profilfoto ändern / entfernen [mitarbeiter-foto] ; Lohnabrechnungen herunterladen [mitarbeiter-lohnabrechnung] ; Meine Daten — Startpunkt (adresse) & Telefon [mitarbeiter-meine-daten] ; Nachweise (Sehtest, Tauglichkeit …) — réponse à un document demandé [mitarbeiter-nachweise] ; Sprache, Geburtstag & Notfallkontakt [mitarbeiter-sprache-notfall] ; Meine Verfügbarkeit — 21 prochains jours [mitarbeiter-verfuegbarkeit] ; Benachrichtigungen (Push) [mitarbeiter-push] ; Passwort ändern [mitarbeiter-passwort] _(ancre mitarbeiter-foto, mitarbeiter-lohnabrechnung, mitarbeiter-meine-daten, mitarbeiter-nachweise, mitarbeiter-sprache-notfall, mitarbeiter-verfuegbarkeit, mitarbeiter-push, mitarbeiter-passwort)_
30. Couverture · telefon-hochformat-474 (2/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Alle Aufgaben tient au téléphone en portrait [hoch474-todosall] ; Ziele tient au téléphone en portrait [hoch474-ziele] ; Überwachung tient au téléphone en portrait [hoch474-ueberwachung] ; Cockpit tient au téléphone en portrait [hoch474-cockpit] ; Monat & Statistik tient au téléphone en portrait [hoch474-monat] ; Kosten & Erlöse tient au téléphone en portrait [hoch474-finanzen] ; Rentabilität je Baustelle tient au téléphone en portrait [hoch474-rentab] ; Kosten-Zuordnung tient au téléphone en portrait [hoch474-statzuord] _(ancre hoch474-todosall, hoch474-ziele, hoch474-ueberwachung, hoch474-cockpit, hoch474-monat, hoch474-finanzen, hoch474-rentab, hoch474-statzuord)_
31. Couverture · telefon-hochformat-474 (7/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Dokumente & Scheine tient au téléphone en portrait [hoch474-dokumente] ; Schulungen tient au téléphone en portrait [hoch474-schulungen] ; Urlaub tient au téléphone en portrait [hoch474-urlaubverw] ; Bestätigungen tient au téléphone en portrait [hoch474-bestaetigungen] ; Kosten tient au téléphone en portrait [hoch474-kosten] ; PSA & Kleidung tient au téléphone en portrait [hoch474-psakleidung] ; Medizin. Unterlagen tient au téléphone en portrait [hoch474-medizinisch] ; Lohn tient au téléphone en portrait [hoch474-lohnauto] _(ancre hoch474-dokumente, hoch474-schulungen, hoch474-urlaubverw, hoch474-bestaetigungen, hoch474-kosten, hoch474-psakleidung, hoch474-medizinisch, hoch474-lohnauto)_
32. Couverture · les onglets de l'app Mitarbeiter (1/2) : chacun s'ouvre et rend son contenu — baustellen, bericht, daten, dispo, ma, profil, renta, stunden _(ancre PROPOSÉE, à confirmer : ma-tab.baustellen, ma-tab.bericht, ma-tab.daten, ma-tab.dispo, ma-tab.ma, ma-tab.profil, ma-tab.renta, ma-tab.stunden)_

## 27.11. (vendredi) · acte CONSTRUIRE

### VT2609 Master · Wilfrid Nya

1. T12 ④ DIX questions dont la réponse est un NOMBRE : Lohn de B03, qui peut travailler demain, Tankbelege de plus de trois jours, LN ouverts, lits libres… ; chaque nombre égale celui de l'écran et celui de l'oracle _(T12·4 — ancre PROPOSÉE, à confirmer : assistent-heute)_
2. T12 ⑤ La réponse se LIT bien (synthèse en tête, faits aérés, source et limite en petit) et s'ENTEND : le bouton de lecture à voix haute et la dictée ; si la voix manque, la réponse ÉCRITE reste et le dit _(T12·5 — ancre PROPOSÉE, à confirmer : assistent.stimme)_
3. Couverture · Diagnose (2/2) : 7 fonction(s) de l'app jouées PAR LEUR ANCRE — SYSTEM-LUPE › Datei-Integrität [master-lupe-datei] ; SYSTEM-LUPE › Warteschlange [master-lupe-warteschlange] ; DATENSICHERUNG › Backup herunterladen [master-backup-herunterladen] ; DATENSICHERUNG › Stand vor Monats-Wiedereröffnung wiederherstellen [master-backup-mois-reouvert] ; ADMINISTRATOR-WERKZEUGE › Alle Dashboards zurücksetzen [master-dashboards-zuruecksetzen] ; ADMINISTRATOR-WERKZEUGE › Verwaiste Baustellendaten löschen [master-baustellen-waisen] ; ADMINISTRATOR-WERKZEUGE › Nur Protokolle leeren [master-protokolle-leeren] _(ancre master-lupe-datei, master-lupe-warteschlange, master-backup-herunterladen, master-backup-mois-reouvert, master-dashboards-zuruecksetzen, master-baustellen-waisen, master-protokolle-leeren)_
4. Couverture · Stammdaten : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Schreibrechte › cocher/décocher une case [master-schreibrecht-case] ; Schreibrechte › Standard (effacer une surcharge) [master-schreibrecht-standard] ; Nachweise › Sperrregel für die Planung [master-sperrregel] ; Mitarbeiter › ajouter / retirer un Mitarbeiter [master-mitarbeiter-crud] _(ancre master-schreibrecht-case, master-schreibrecht-standard, master-sperrregel, master-mitarbeiter-crud)_

### VT2609 GF · Geschäftsführung

1. Vorschuss de M04 (200 €) genehmigt
2. Vorschuss de M07 (250 €) genehmigt
3. Krankmeldung (AU) de M10 : décision genehmigt
4. Schwarzes Brett publié (cible, pièce jointe) ; gelesen & verstanden demandé
5. T11 ④ Le Schwarzes Brett publie un Aushang (cible, pièce jointe) ; « gelesen & verstanden » est demandé et se compte _(T11·4 — ancre PROPOSÉE, à confirmer : schwarzes-brett — cloche chez mitarbeiter)_
6. T5 ③ La Geschäftsführung DÉCIDE le Vorschuss (genehmigt), avec son motif _(T5·3 — ancre PROPOSÉE, à confirmer : gf-vorschuss)_

### VT2609 Teamleiter · Teamleitung

1. Couverture · Aufgaben : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — escalade automatique (24 h sans réponse) [teamleiter-eskalation-aufgabe-fallige] _(ancre teamleiter-eskalation-aufgabe-fallige)_
2. Couverture · Entscheidungen umsetzen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Entscheidungen umsetzen — un droit sans écran atteignable [teamleiter-entscheidung-umsetzen] _(ancre teamleiter-entscheidung-umsetzen)_
3. Couverture · Schwarzes Brett : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Schwarzes Brett (msgs) — publier un Aushang [teamleiter-schwarzes-brett] _(ancre teamleiter-schwarzes-brett)_
4. Couverture · Ziele : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — ＋ Ziel anlegen [teamleiter-ziel-anlegen] ; Prüfung (Abschließen / Unzureichend d'une Rückmeldung) [teamleiter-ziel-pruefung] ; erreicht / verfehlt / offen (verdict direct, sans Rückmeldung) [teamleiter-ziel-verdict-manuel] ; 🗑 Ziel löschen [teamleiter-ziel-loeschen] _(ancre teamleiter-ziel-anlegen, teamleiter-ziel-pruefung, teamleiter-ziel-verdict-manuel, teamleiter-ziel-loeschen)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B01 Frankfurt · 150 SA · 06:00-17:44 · (Schicht justierbar : -16 min nettes, l'heure de fin ci-dessus en tient compte)
2. Schicht M02 · VT2609-B05 Darmstadt · 175 SA W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
3. Schicht M03 · VT2609-B01 Frankfurt · 200 ARB · 06:00-18:08 · (Schicht justierbar : +8 min nettes, l'heure de fin ci-dessus en tient compte)
4. Schicht M04 · VT2609-B01 Frankfurt · 250 BAE · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
5. Schicht M05 · VT2609-B07 Kaiserslautern · 150 SA · 06:00-18:14 · (Schicht justierbar : +14 min nettes, l'heure de fin ci-dessus en tient compte)
6. Schicht M06 · VT2609-B02 Mannheim · 225 ARB W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
7. Schicht M07 · VT2609-B06 Nürnberg · 175 SA W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
8. Schicht M08 · VT2609-B03 Karlsruhe · 200 ARB · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
9. Schicht M09 · VT2609-B02 Mannheim · 225 ARB W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
10. Schicht M11 · VT2609-B03 Karlsruhe · 250 BAE · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
11. Schicht M12 · VT2609-B04 Saarbrücken · 200 ARB · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
12. Schicht M13 · VT2609-B04 Saarbrücken · 175 SA W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
13. Schicht M14 · VT2609-B06 Nürnberg · 225 ARB W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
14. Schicht M15 · VT2609-B06 Nürnberg · 200 ARB · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
15. Kraftstoff-Anfrage nr 4 pour M01, VT2609-B01 Frankfurt, 300 € · Beleg multiple
16. Kraftstoff-Anfrage nr 6 pour M09, VT2609-B02 Mannheim, 400 € · Beleg inférieur (Schicht écourtée après paiement) → Lohnabzug
17. Kraftstoff-Anfrage nr 14 pour M13, VT2609-B04 Saarbrücken, 350 € · Beleg perdu puis nachgereicht, inférieur → Lohnabzug
18. Kraftstoff-Anfrage nr 25 pour M05, VT2609-B07 Kaiserslautern, 225 € · Beleg inférieur → Lohnabzug
19. T1 ⑥ Le Nachweis-Panel de la Schicht rend les mêmes heures que la Zeiterfassung, au centime et à la minute _(T1·6 — ancre PROPOSÉE, à confirmer : nachweis-panel)_
20. T2 ③ « Tag duplizieren » sur un Baustellenkasten : à 100 % (Mitarbeiter, Ansprechpartner, nom, A-Nummer, matériel), le vécu NON copié, les heures restant vides _(T2·3 — ancre kasten.tag-duplizieren)_
21. T2 ④ Un Material du Kasten est MODIFIÉ (quantité, Box d'un ATWS) et reçoit plusieurs statuts le même jour (Aufbau et Vorhaltung) _(T2·4 — ancre wochenplan.material)_
22. T2 ⑤ Le Zusatz de la cellule (Art der Arbeit, Betra, SiPla, interne Nr.) est saisi dans le Schicht-Detail _(T2·5 — ancre PROPOSÉE, à confirmer : wochenplan.zusatz)_
23. T2 ⑦ La Baustellen-Checkliste est RECALCULÉE depuis le plan modifié — une seule par A-Nummer, sur tous ses jours, l'annexe Personal dans l'ordre du temps _(T2·7 — ancre baustellen-checkliste)_

### VT2609 Lohn · Lohnbuchhaltung

1. Bürotag M02 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
2. Bürotag M04 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
3. Bürotag M06 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
4. Bürotag M07 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
5. Bürotag M08 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
6. Bürotag M09 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
7. Bürotag M11 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
8. Bürotag M12 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
9. Bürotag M13 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
10. Bürotag M14 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
11. Bürotag M15 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
12. T8 ① Octobre est DÉJÀ clos : le geste de préparation du J0 (25.11.) est relu, et le mois d'octobre refuse toute saisie en nommant son motif _(T8·1 — ancre PROPOSÉE, à confirmer : monatsabschluss.oktober)_
13. T8 ② Le Büro-Kalender saisit les heures de bureau PAR EXCEPTION : le mois est prérempli par la règle du contrat, on ne coche que les jours d'absence _(T8·2 — ancre PROPOSÉE, à confirmer : buero-kalender)_

### VT2609 Verwaltung · Verwaltung

1. T6 ① Le radar des documents rend ses trois paliers J-60, J-30 et J-7 ; le document de M12 franchit le J-7 le 29.11. et celui de M06 expire le 02.12. _(T6·1 — ancre PROPOSÉE, à confirmer : verwaltung-dokumente)_
2. T6 ② Le Prüfungsschein se lit PAR FONCTION : la matrice dit quelle fonction chaque homme peut tenir, et laquelle il ne peut plus. La liste de TOUS les Mitarbeiter classés par fonction est tenue aux Stammdaten, proposée par le système et confirmée par l'Einsatzleitung ; un homme sans fonction confirmée se montre « nicht eingeordnet » et jamais classé au hasard _(T6·2 — ancre PROPOSÉE, à confirmer : verwaltung-pruefungsschein)_
3. T6 ③ « Pflichten und Deckung » rend la couverture des obligations, et une lacune se NOMME au lieu de se taire _(T6·3 — ancre pflichten-deckung)_
4. Couverture · Archivierte Dokumente : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — « 🗑 Endgültig löschen » — la purge Art. 17 DSGVO [verwaltung-dokument-endgueltig] _(ancre verwaltung-dokument-endgueltig)_
5. Couverture · Kosten : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — « ＋ Kostenposition » [verwaltung-kosten-erfassen] ; « ＋ » — Verpflegung je Baustelle [verwaltung-verpflegung-baustelle] ; 🗑 entfernen et ↩ wiederherstellen [verwaltung-kosten-loeschen-retour] _(ancre verwaltung-kosten-erfassen, verwaltung-verpflegung-baustelle, verwaltung-kosten-loeschen-retour)_
6. Couverture · Schulungen : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — « ＋ Schulung » [verwaltung-schulung-anlegen] ; « ⏳ offen — bezahlt? » — marquer réglé [verwaltung-schulung-bezahlt] ; 🗑 entfernen et ↩ wiederherstellen [verwaltung-schulung-loeschen-retour] _(ancre verwaltung-schulung-anlegen, verwaltung-schulung-bezahlt, verwaltung-schulung-loeschen-retour)_
7. Couverture · Urlaub-Verwaltung : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — « 📤 Vorlage hochladen » — le formulaire officiel [verwaltung-urlaub-vorlage] ; « ✎ bearbeiten » — corriger le compte de congés [verwaltung-urlaubskonto-bearbeiten] ; « ↩ Verfall aufheben » — démentir une péremption [verwaltung-verfall-aufheben] _(ancre verwaltung-urlaub-vorlage, verwaltung-urlaubskonto-bearbeiten, verwaltung-verfall-aufheben)_

### VT2609 Material · Materialwirtschaft

1. Ausgabe par QR : 1 × VT2609 Verbrauchsmaterial → VT2609-B01 Frankfurt, destinataire M04
2. Ausgabe par QR : 4 × VT2609 Verbrauchsmaterial → VT2609-B02 Mannheim, destinataire M09
3. Ausgabe par QR : 3 × VT2609 Absperrmaterial → VT2609-B03 Karlsruhe, destinataire M08
4. Ausgabe par QR : 5 × VT2609 Signalmittel → VT2609-B06 Nürnberg, destinataire M07
5. Couverture · Material-QR : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Scannen — résoudre un code (caméra ou saisie manuelle) [material-qr-scannen] ; Artikel — Ausgeben (sortie directe vers un chantier) [material-ausgeben-direkt] ; Artikel — Ausgeben « am Ausgabeort ablegen » (remise différée, à confirmer) [material-ausgeben-depot] ; Artikel — Zurücknehmen (retour direct au comptoir) [material-zuruecknehmen-direkt] _(ancre material-qr-scannen, material-ausgeben-direkt, material-ausgeben-depot, material-zuruecknehmen-direkt)_

### VT2609 Kraftstoff · Kraftstoff

1. Anfrage nr 4 libérée : 300 €
2. Anfrage nr 6 libérée : 400 €
3. Anfrage nr 14 libérée : 350 €
4. Anfrage nr 25 libérée : 225 €
5. Multi-files, clientRequestId, brouillon persistant (M14, nr 32), refus « adresse invalide » (nr 28)

### VT2609 Unterkunft · Unterkunft

1. T9 ① L'Unterkunft-Übersicht rend les quatre logements et leurs dix lits occupés au J0, avec leurs cartes _(T9·1 — ancre PROPOSÉE, à confirmer : unterkunft-uebersicht)_
2. T9 ② « Entfernung berechnen » fait le relevé de distance, et le relevé S'ENREGISTRE (il ne vit plus dans l'état du composant) _(T9·2 — ancre PROPOSÉE, à confirmer : unterkunft.entfernung)_
3. Couverture · unterkunft-uebersicht : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Les quatre chiffres-clés se lisent, et aucun ne cache ce qu'il additionne [uu-r1] ; Un parc vide le DIT, et les trois panneaux n'apparaissent que s'ils ont un objet [uu-r2] ; Une ligne d'alerte est une PORTE, et une ligne qui ne mène nulle part n'en a pas l'air [uu-r3] ; « Noch aktuell » est une QUESTION, pas une résiliation, et un lit libre ne demande rien [uu-r4] _(ancre uu-r1, uu-r2, uu-r3, uu-r4)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Premières Fahrten : Startpunkt = Unterkunft quand un lit est actif ; après confirmation, les adresses privées disparaissent, seul le Treffpunkt reste
2. Fahrgemeinschaft VT2609-B02 Mannheim · 13:00 · Fahrer M09 (MA-VT 2602) · Mitfahrer M06 · Treffpunkt Sammelplatz VT2609 Mannheim
3. Fahrgemeinschaft VT2609-B03 Karlsruhe · 13:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
4. Fahrgemeinschaft VT2609-B04 Saarbrücken · 13:00 · Fahrer M13 (SB-VT 2604) · Mitfahrer M12 · Treffpunkt Sammelplatz VT2609 Saarbrücken
5. Fahrgemeinschaft VT2609-B06 Nürnberg · 13:00 · Fahrer M14 (N-VT 2606) · Mitfahrer M07, M15 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M15 meldet
6. T9 ③ Le Startpunkt d'une Fahrgemeinschaft est l'UNTERKUNFT active quand un lit l'est ; après confirmation les adresses privées disparaissent et seul le Treffpunkt reste _(T9·3 — ancre PROPOSÉE, à confirmer : fg-startpunkt)_

### VT2609 Statistik · Statistik

1. Couverture · Defizit-Analyse : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — choisir une Baustelle et lire les Maßnahmen chiffrées [statistiker-defizit] _(ancre statistiker-defizit)_
2. Couverture · Mitteilungen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — un onglet sans sujet assigné [statistiker-mitteilungen] _(ancre statistiker-mitteilungen)_
3. Couverture · Wochenbilanz : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — lire les neuf blocs (dont le bloc 04, Kraftstoff en euros) [statistiker-bilanz] _(ancre statistiker-bilanz)_

### VT2609 LN-Management · LN-Management

1. T1 ⑦ La LNW-Vorbereitung prend le DERNIER état modifié, dit sa source et sa date, et rend les mêmes heures _(T1·7 — ancre lnw-vorbereitung)_
2. T1 ⑧ Le LNW se corrige à la main avant l'envoi (LNW bearbeiten), et la correction se date _(T1·8 — ancre lnw-bearbeiten)_
3. T2 ⑥ La Bemerkung du Leistungsnachweis SUIT la modification de matériel, sans une seule ressaisie _(T2·6 — ancre PROPOSÉE, à confirmer : lnw-vorbereitung.bemerkung)_
4. LNW-VORBEREITUNG, « BAUSTELLE WÄHLEN » · la liste s'ouvre et le chantier SE SÉLECTIONNE : le choix se pose, il se relit après, et la préparation suit. Un menu maison posé dans une section à débordement caché se coupe ([[une-feuille-absolue-dans-une-section-a-overflow-cache-se-coupe]]) : la mesure se fait par elementFromPoint sur l'option visée, jamais à l'œil sur une capture _(ancre lnw.baustelle-waehlen, lnw.wahl)_

### VT2609 Projektmanager · Projektmanagement

1. Soll des 7 Projekte relu (les sept Projekte VT2609-B01 à B07 sont au stock du staging) ; Leistungszeitraum et prix complétés à l'écran ; premières Abweichungen surveillées
2. Couverture · Projekte : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — Neues Projekt (créer une Maßnahme) [pm-projekt-anlegen] ; Baustellen übernehmen (rattacher les numéros du plan) [pm-baustellen-uebernehmen] ; Soll, Budget, Preise, Ist-Korrektur [pm-projekt-bearbeiten] ; Kundenkatalog — prix de vente par code, par client [pm-katalog-preis] ; Projekt löschen (avec ses Nachträge) [pm-projekt-loeschen] _(ancre pm-projekt-anlegen, pm-baustellen-uebernehmen, pm-projekt-bearbeiten, pm-katalog-preis, pm-projekt-loeschen)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B01 06:00-17:44), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 confirme sa Schicht (B05 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 confirme sa Schicht (B01 06:00-18:08), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 confirme sa Schicht (B01 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M04 demande un Vorschuss de 200 €
6. M05 confirme sa Schicht (B07 06:00-18:14), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M06 confirme sa Schicht (B02 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M07 confirme sa Schicht (B06 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M07 demande un Vorschuss de 250 €
10. M08 confirme sa Schicht (B03 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M09 confirme sa Schicht (B02 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M10 : Krankmeldung (AU) du 27.11.
13. M11 confirme sa Schicht (B03 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
14. M12 confirme sa Schicht (B04 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M13 confirme sa Schicht (B04 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
16. M14 confirme sa Schicht (B06 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
17. M15 confirme sa Schicht (B06 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
18. M03 dépose le Tankbeleg de l'Anfrage nr 1 : 250 €
19. M09 dépose le Tankbeleg de l'Anfrage nr 5 : 350 €
20. M10 dépose le Tankbeleg de l'Anfrage nr 8 : 300 €
21. M11 dépose le Tankbeleg de l'Anfrage nr 9 : 300 €
22. M13 dépose le Tankbeleg de l'Anfrage nr 13 : 300 €
23. M01 dépose le Tankbeleg de l'Anfrage nr 17 : 200 €
24. M14 dépose le Tankbeleg de l'Anfrage nr 20 : 500 €
25. Deuxième Krankmeldung sans AU (M06) ; Anträge Vorschuss (M04, M07), Sonstiges, Tausch demandés (premier anneau ouvert)
26. M07 écrit au chat d'équipe (B06 13:00-19:00) avec M14 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà
27. T1 ⑨ La Sakra de la Schicht lit le Leistungsnachweis en PLEINE TAILLE (zoom à la largeur de la feuille, rotation proposée) depuis sa Mappe, PUIS le signe dans l'app ; la zone à signer se montre sur la feuille originale de Wilfrid _(T1·9 — ancre sakra-mappe — cloche chez lnb)_
28. T3 ④ Le Tankbeleg de la même demande est déposé, photo comprise _(T3·4 — ancre PROPOSÉE, à confirmer : mitarbeiter-tankbeleg)_
29. T5 ① M10 envoie sa Krankmeldung SANS AU (27.11.) ; le dossier reste ouvert et l'AU manquante se voit _(T5·1 — ancre PROPOSÉE, à confirmer : mitarbeiter-krankmeldung — cloche chez verwaltung)_
30. T5 ② Un Vorschuss est DEMANDÉ (M04, 200 €, le 27.11.) _(T5·2 — ancre mitarbeiter-vorschuss — cloche chez gf)_
31. TÉLÉPHONE, LES DEUX DÉFAUTS DU 507 · ① le doigt défile NORMALEMENT partout, zone après zone : aucun endroit où la page refuse de bouger, et un corps qui ne déborde pas ne retient pas le doigt (`overscroll-behavior: contain` réservé aux voiles) ; ② l'écran du Leistungsnachweis OFFRE un geste de signature, et les écrans des Vorlagen existent. Le geste se joue sur le LN né de la Schicht de référence de T1, jamais sur un objet de la démonstration ; s'il manque, il sort FAIL en nommant l'écran et l'ancre absents _(ancre ma-tabbar, sakra-mappe-zur-unterschrift)_
32. SIGNER LE LEISTUNGSNACHWEIS · sur le LN né de la Schicht de référence de T1 et non sur la démonstration, le Mitarbeiter trouve le geste de signature à l'écran du document, et le Bauüberwacher signe de la manière LA PLUS SIMPLE POSSIBLE : la zone à signer se montre sur la feuille, un seul geste suffit, et rien n'exige de quitter l'écran. Le défaut de la clause 510 se constate ici le premier jour utile, nommé, jamais passé en vert _(ancre sakra-mappe-zur-unterschrift)_
33. Couverture · Anträge (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — ⛽ Kraftstoff — Neue Anfrage (Stepper 5 étapes) [mitarbeiter-kraftstoff-anfrage] ; ⛽ Kraftstoff — Tankbeleg einreichen / nachreichen [mitarbeiter-kraftstoff-beleg] ; 🏖 Urlaub beantragen [mitarbeiter-urlaub] ; 🤒 Krankmeldung (+ AU-Bescheinigung) [mitarbeiter-krank] ; 💬 Gespräch anfragen [mitarbeiter-gespraech] ; 📝 Sonstiger Antrag [mitarbeiter-sonstige] ; 🔄 Schicht-Tausch beantragen [mitarbeiter-tausch] ; Répondre à une demande de Tausch d'un collègue [mitarbeiter-tausch-antwort] _(ancre mitarbeiter-kraftstoff-anfrage, mitarbeiter-kraftstoff-beleg, mitarbeiter-urlaub, mitarbeiter-krank, mitarbeiter-gespraech, mitarbeiter-sonstige, mitarbeiter-tausch, mitarbeiter-tausch-antwort)_
34. Couverture · Connexion & langue : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Connexion & langue — écran de départ [mitarbeiter-connexion] _(ancre mitarbeiter-connexion)_
35. Couverture · kraftstoff-anfrage-motiv : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — La Schicht du jour est proposée, le Mitarbeiter confirme [kfa-r1] ; « Sonstiges » exige un mot, les autres motifs non [kfa-r2] _(ancre kfa-r1, kfa-r2)_
36. Couverture · mobbar : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Elle n'existe qu'au téléphone, et le contenu ne dort pas dessous [mobbar-r1] ; L'entrée de l'écran ouvert est allumée, et « Mehr » ouvre le tiroir [mobbar-r2] _(ancre mobbar-r1, mobbar-r2)_
37. Couverture · Profil (2/2) : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Mein Fahrzeug — Übernahme/Rückgabe, Panne, Fahrzeug anfragen [mitarbeiter-fahrzeug] ; Meine Unterkunft — Problem melden [mitarbeiter-unterkunft] ; Meine Fahrgemeinschaft — Ich komme / Doch nicht / Kann nicht / Problem [mitarbeiter-fahrgemeinschaft] _(ancre mitarbeiter-fahrzeug, mitarbeiter-unterkunft, mitarbeiter-fahrgemeinschaft)_
38. Couverture · telefon-hochformat-474 (3/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Kostenmodell tient au téléphone en portrait [hoch474-statkosten] ; Wirtschaft tient au téléphone en portrait [hoch474-defizit] ; Wochenplan tient au téléphone en portrait [hoch474-plan] ; Wochen-Übersicht tient au téléphone en portrait [hoch474-quartal] ; Wochenbilanz tient au téléphone en portrait [hoch474-bilanz] ; Baustellen-Postfach tient au téléphone en portrait [hoch474-postfach] ; Datencenter tient au téléphone en portrait [hoch474-datencenter] ; Kraftstoff tient au téléphone en portrait [hoch474-fuel] _(ancre hoch474-statkosten, hoch474-defizit, hoch474-plan, hoch474-quartal, hoch474-bilanz, hoch474-postfach, hoch474-datencenter, hoch474-fuel)_
39. Couverture · telefon-hochformat-474 (8/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Lohnabrechnungen tient au téléphone en portrait [hoch474-lohn] ; Lohn-Monat tient au téléphone en portrait [hoch474-lohnmonat] ; Stundenlöhne tient au téléphone en portrait [hoch474-loehne] ; Speicher tient au téléphone en portrait [hoch474-speicher] ; Stammdaten tient au téléphone en portrait [hoch474-stamm] ; Projekte & Nachträge tient au téléphone en portrait [hoch474-projekte] ; QM-Übersicht tient au téléphone en portrait [hoch474-qmcockpit] ; Abweichungen & Maßnahmen tient au téléphone en portrait [hoch474-abweichungen] _(ancre hoch474-lohn, hoch474-lohnmonat, hoch474-loehne, hoch474-speicher, hoch474-stamm, hoch474-projekte, hoch474-qmcockpit, hoch474-abweichungen)_
40. Couverture · les onglets de l'app Mitarbeiter (2/2) : chacun s'ouvre et rend son contenu — zeit _(ancre PROPOSÉE, à confirmer : ma-tab.zeit)_

## 28.11. (samedi) · acte CONSTRUIRE

### VT2609 Master · Wilfrid Nya

1. T12 ⑦ « Verbunden » : l'Assistant montre le lien entre deux faits de modules différents, et le dossier de décision s'ouvre depuis là _(T12·7 — ancre dossier.tor)_
2. Couverture · assistent-befehl : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Plane, puis rückgängig : la cellule redevient libre et la personne est prévenue [befehl-r1] _(ancre befehl-r1)_
3. Couverture · josan-tiroir : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — La pastille compte CET écran, le tiroir s'ouvre sur lui [tiroir-r1] ; Échap ferme, et l'écran n'a pas bougé [tiroir-r2] _(ancre tiroir-r1, tiroir-r2)_
4. Couverture · Verwaltung : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Personalakte trennen (migration automatique, PAS un bouton du Master) [master-personalakte-trennen] _(ancre master-personalakte-trennen)_
5. Couverture · les vues du menu de ce profil (1/3) : chacune s'ouvre et rend son écran (jamais « Wird geladen » ni un écran vide) — datencenter, ueberwachung, monat, finanzen, rentab, defizit, plan, quartal _(ancre PROPOSÉE, à confirmer : navg.datencenter, navg.ueberwachung, navg.monat, navg.finanzen, navg.rentab, navg.defizit, navg.plan, navg.quartal)_

### VT2609 GF · Geschäftsführung

1. Couverture · Berichte : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Bericht lesen [chefin-bericht-lesen] ; Bericht archivieren [chefin-bericht-archivieren] ; Archiv › Bericht wiederherstellen [chefin-bericht-wiederherstellen] ; Bericht löschen [chefin-bericht-loeschen] _(ancre chefin-bericht-lesen, chefin-bericht-archivieren, chefin-bericht-wiederherstellen, chefin-bericht-loeschen)_
2. Couverture · Koordination : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Organisation d'une tâche — la retirer [chefin-organisation-zuruecknehmen] ; Prüfung d'une tâche — l'annuler [chefin-pruefung-aufheben] _(ancre chefin-organisation-zuruecknehmen, chefin-pruefung-aufheben)_
3. Couverture · Lohn : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Lohn freigeben [chefin-lohn-freigeben] ; Lohn-Freigabe zurücknehmen [chefin-lohn-freigabe-zurueck] _(ancre chefin-lohn-freigeben, chefin-lohn-freigabe-zurueck)_
4. Couverture · Material-QR : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Administrator-Werkzeuge (Storno, Suppression, Audit) [chefin-material-admin] _(ancre chefin-material-admin)_
5. Couverture · Notation & Stellungnahme : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Schuldfrage entscheiden [chefin-schuldfrage] ; Note corriger (retirer un point manuellement) [chefin-note-korrektur] _(ancre chefin-schuldfrage, chefin-note-korrektur)_
6. Couverture · Stammdaten : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Schreibrechte — régler la matrice des droits [chefin-schreibrechte] _(ancre chefin-schreibrechte)_
7. Couverture · Zahlen-Cockpit : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Morgen-Digest — « Heute zuerst » [chefin-digest] ; Dashboards je Abteilung — la tuile cliquable [chefin-kacheln] ; Mitarbeiter-Dashboard — la ligne qui ouvre le dossier [chefin-mitarbeiter-dashboard] ; Aufgabe zuweisen [chefin-zuweisen] _(ancre chefin-digest, chefin-kacheln, chefin-mitarbeiter-dashboard, chefin-zuweisen)_

### VT2609 Teamleiter · Teamleitung

1. Couverture · Baustellen-Postfach : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Baustellen-Postfach — le dossier complet d'un chantier [teamleiter-postfach] _(ancre teamleiter-postfach)_
2. Couverture · Koordination : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Berichte der Abteilungen — lesen [teamleiter-berichte-lesen] ; Berichte — archivieren / wiederherstellen [teamleiter-berichte-archiv] _(ancre teamleiter-berichte-lesen, teamleiter-berichte-archiv)_
3. Couverture · Stammdaten : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Schreibrechte — régler la matrice des domaines d'écriture [teamleiter-schreibrechte] _(ancre teamleiter-schreibrechte)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B05 Darmstadt · 250 BAE · 06:00-17:38 · Samstag (kein SZ) · (Schicht justierbar : -22 min nettes, l'heure de fin ci-dessus en tient compte)
2. Schicht M02 · VT2609-B05 Darmstadt · 250 BAE · 06:00-17:46 · Samstag (kein SZ) · (Schicht justierbar : -14 min nettes, l'heure de fin ci-dessus en tient compte)
3. Schicht M03 · VT2609-B01 Frankfurt · 275 MO LF · 06:00-18:00 · Samstag (kein SZ)
4. Schicht M04 · VT2609-B01 Frankfurt · 300 SAS · 06:00-17:48 · Samstag (kein SZ) · (Schicht justierbar : -12 min nettes, l'heure de fin ci-dessus en tient compte)
5. Schicht M05 · VT2609-B01 Frankfurt · 275 MO LF · 06:00-18:08 · Samstag (kein SZ) · (Schicht justierbar : +8 min nettes, l'heure de fin ci-dessus en tient compte)
6. Schicht M06 · VT2609-B02 Mannheim · 250 BAE · 06:00-18:14 · Samstag (kein SZ) · (Schicht justierbar : +14 min nettes, l'heure de fin ci-dessus en tient compte)
7. Schicht M07 · VT2609-B06 Nürnberg · 300 SAS · 06:00-17:52 · Samstag (kein SZ) · (Schicht justierbar : -8 min nettes, l'heure de fin ci-dessus en tient compte)
8. Schicht M08 · VT2609-B03 Karlsruhe · 275 MO LF · 06:00-17:40 · Samstag (kein SZ) · (Schicht justierbar : -20 min nettes, l'heure de fin ci-dessus en tient compte)
9. Schicht M09 · VT2609-B02 Mannheim · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
10. Schicht M11 · VT2609-B03 Karlsruhe · 275 MO LF · 06:00-17:57 · Samstag (kein SZ) · (Schicht justierbar : -3 min nettes, l'heure de fin ci-dessus en tient compte)
11. Schicht M12 · VT2609-B04 Saarbrücken · 225 ARB W · 06:00-18:00 · Samstag (kein SZ)
12. Schicht M13 · VT2609-B04 Saarbrücken · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
13. Schicht M14 · VT2609-B06 Nürnberg · 275 MO LF · 06:00-17:38 · Samstag (kein SZ) · (Schicht justierbar : -22 min nettes, l'heure de fin ci-dessus en tient compte)
14. Schicht M15 · VT2609-B06 Nürnberg · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
15. Kraftstoff-Anfrage nr 2 pour M03, VT2609-B01 Frankfurt, 300 € · exact
16. Kraftstoff-Anfrage nr 10 pour M11, VT2609-B03 Karlsruhe, 335 € · Beleg inférieur → Lohnabzug (Klärung M11)
17. Kraftstoff-Anfrage nr 21 pour M14, VT2609-B06 Nürnberg, 400 € · refus puis reopen
18. T12 ⑥ Une DÉLÉGATION est confiée à l'Assistant (« schlage die Woche vor ») : il exécute, le Kasten existe après, et rien n'a été écrit sans un oui _(T12·6 — ancre PROPOSÉE, à confirmer : assistent-befehl)_
19. T13 ① L'ADRESSE est dans le chemin : un Kasten rouvert au rechargement de la page retrouve le même Kasten, et le fil d'Ariane dit où l'on est _(T13·1 — ancre PROPOSÉE, à confirmer : navigation)_
20. T13 ② « Link kopieren » donne un lien profond ; ouvert sous un AUTRE profil qui n'a pas le droit, il est refusé PROPREMENT et nomme son motif _(T13·2 — ancre PROPOSÉE, à confirmer : navigation.link)_
21. T2 ⑨ Import-Vorschau du classeur DISPO-LAUF3-REGELN-463-466.xlsx, EN LECTURE SEULE : l'aperçu « cellule → chantier, jour, champ » se relit entièrement ; les quatre têtes de la Dispo y sont jugées une par une — « Absperrposten » doit être lu SIPO 100 (règle 463 ①), « BED » 400 ATWS BED (règle 250 (4)), « Helfer ATWS » et « ATWS Helfer » 200 ARB (règle 466). Le banc à blanc du 08.10 annonce que les DEUX dernières tombent aujourd'hui en note (`z.hinweise[]`) et non en fonction : la cause est nommée (un nom qui porte un chiffre, src/lib/dispoImport.js#personenName), et ce geste doit le CONSTATER à l'écran, jamais le passer en vert _(T2·9 — ancre import-vorschau)_
22. T2 ⑩ Import RÉEL du classeur DISPO-LAUF3-KW49.xlsx dans le Wochenplan : la semaine du 30.11 au 06.12 entre par l'import, et ses 73 lignes de plan se retrouvent dans la grille, puis dans le Lohn et dans le Leistungsnachweis. Un réimport du même classeur ne duplique rien et n'écrase aucune correction humaine (règle 31 du Wortlaut 223) _(T2·10 — ancre PROPOSÉE, à confirmer : wochenplan.import)_
23. Couverture · Mitteilungen : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Mitteilungen — écrire à un Mitarbeiter / diffuser à tous [einsatzleiter-msgs-envoyer] ; Schwarzes Brett — publier un Anschlag [einsatzleiter-brett-publier] _(ancre einsatzleiter-msgs-envoyer, einsatzleiter-brett-publier)_
24. Couverture · nav-favoriten : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — L'étoile retient l'endroit, chose comprise, au-dessus des quinze groupes [fav-r1] ; Un favori rouvre l'endroit, et un huitième ne s'ajoute pas [fav-r2] _(ancre fav-r1, fav-r2)_
25. Couverture · nav-tasten : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — « ? » ouvre la feuille, qui ne montre que les écrans du profil [tasten-r1] ; « G puis W » ouvre le Wochenplan ; dans un champ, rien ne part [tasten-r2] _(ancre tasten-r1, tasten-r2)_
26. Couverture · schicht-detail : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Ouvrir le panneau depuis une cellule [sd-r1] ; Une consigne critique porte sa pastille [sd-r2] ; Sans chantier, les deux portes de la phase C refusent ET disent pourquoi [sd-r3] ; Le panneau documentaire paraît quand il est câblé [sd-r4] _(ancre sd-r1, sd-r2, sd-r3, sd-r4)_
27. Couverture · WhatsApp-Rückmeldung : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — WhatsApp-Rückmeldung — envoyer le plan, relancer, marquer bestätigt, retirer un jour [einsatzleiter-wa-rueckmeldung] _(ancre einsatzleiter-wa-rueckmeldung)_
28. Couverture · Wochenplan (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — WeekPicker — choisir la semaine [einsatzleiter-plan-semaine-naviguer] ; Kasten — poser une nouvelle case de chantier [einsatzleiter-plan-kasten-poser] ; Kasten — nommer le chantier et son adresse [einsatzleiter-plan-kasten-nommer] ; Kasten — affecter un homme à une cellule (l'équipe) [einsatzleiter-plan-equipe-affecter] ; Kasten — désactiver un jour [einsatzleiter-plan-jour-desactiver] ; Kasten — supprimer un jour de Schicht (miniature ×) [einsatzleiter-plan-schicht-supprimer] ; Kasten — dupliquer un Kasten [einsatzleiter-plan-kasten-dupliquer] ; Kasten — supprimer une Baustelle entière (delB, cascade) [einsatzleiter-plan-baustelle-supprimer] _(ancre einsatzleiter-plan-semaine-naviguer, einsatzleiter-plan-kasten-poser, einsatzleiter-plan-kasten-nommer, einsatzleiter-plan-equipe-affecter, einsatzleiter-plan-jour-desactiver, einsatzleiter-plan-schicht-supprimer, einsatzleiter-plan-kasten-dupliquer, einsatzleiter-plan-baustelle-supprimer)_
29. Couverture · wochenplan-material : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Menge, Einheit et Box s'alignent à droite ; hors ATWS la Box reste VIDE [ma-r1] _(ancre ma-r1)_
30. Couverture · zeiterfassung (2/2) : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — Les trois vides ne se confondent pas [U-ZE-09] ; La case et son passe [U-ZE-10] ; Telephone, 375 px [U-ZE-11] ; Les deux sorties [U-ZE-12] ; Les cinq portes montrent la MEME journee [U-ZE-13] _(ancre U-ZE-09, U-ZE-10, U-ZE-11, U-ZE-12, U-ZE-13)_

### VT2609 Lohn · Lohnbuchhaltung

1. Couverture · buero-kalender : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — Le volet et la grille du mois [U-BK-01] ; Ce qui se pose SANS clic [U-BK-02] ; Le clic pose une ABSENCE [U-BK-03] ; La reprise du mois, et sa seconde passe [U-BK-04] ; Mois clos, droit retire, telephone [U-BK-05] _(ancre U-BK-01, U-BK-02, U-BK-03, U-BK-04, U-BK-05)_
2. Couverture · Mitarbeiter-Verlauf : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — exports (PDF Vorlage, Übersicht, CSV) [lohn-verlauf-exports] _(ancre lohn-verlauf-exports)_

### VT2609 Verwaltung · Verwaltung

1. Couverture · Bestätigungen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — « WER HAT FÜR WEN BESTÄTIGT » — Personalakte, lecture seule [verwaltung-bestaetigungen] _(ancre verwaltung-bestaetigungen)_
2. Couverture · kunden : 7 fonction(s) de l'app jouées PAR LEUR ANCRE — Ouvrir les Stammdaten, onglet Kunden [kunden-r1] ; Cliquer un kunden.waehlen [kunden-r2] ; Sans droit d'écriture [kunden-r3] ; Dans kunden.fiche [kunden-r4] ; Lire kunden.codes [kunden-r5] ; Taper dans kunden.neu-name puis kunden.neu-anlegen [kunden-r6] ; À 375 px [kunden-r7] _(ancre kunden-r1, kunden-r2, kunden-r3, kunden-r4, kunden-r5, kunden-r6, kunden-r7)_
3. Couverture · Stammdaten : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — « + Mitarbeiter » — entrée d'un nouvel homme [verwaltung-stamm-nouveau-mitarbeiter] ; « × » — un départ (Austritt) [verwaltung-stamm-mitarbeiter-entfernen] ; « Sperrregel für die Planung ändern? » — le régime documentaire [verwaltung-sperrregel] ; journal filtré — relire ses propres écritures [verwaltung-eigener-verlauf] _(ancre verwaltung-stamm-nouveau-mitarbeiter, verwaltung-stamm-mitarbeiter-entfernen, verwaltung-sperrregel, verwaltung-eigener-verlauf)_

### VT2609 Material · Materialwirtschaft

1. Ausgabe par QR : 1 × VT2609 Warnmittel → VT2609-B01 Frankfurt, destinataire M05
2. Ausgabe par QR : 2 × VT2609 Signalmittel → VT2609-B05 Darmstadt, destinataire M01
3. Ausgabe par QR : 2 × VT2609 Funkgerät → VT2609-B01 Frankfurt, destinataire M03
4. Ausgabe par QR : 2 × VT2609 Funkgerät → VT2609-B02 Mannheim, destinataire M09
5. Ausgabe par QR : 1 × VT2609 Werkzeugkoffer → VT2609-B03 Karlsruhe, destinataire M11
6. Rückgaben, Teilrückgabe, refus/photo, Vorschlag rueckgabe_faellig
7. Couverture · Mitarbeiter : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Material — « ➡ Mitnehmen » (scan QR pour prendre) [material-ma-mitnehmen] ; Material — « Noch bei mir » › « ↩ Ins Lager zurückbringen » (Rückgabe einreichen) [material-ma-rueckgabe-einreichen] ; Material — « Übergabe am Einsatzort bestätigen » (Alles annehmen / Teilannahme / Ablehnen) [material-ma-uebergabe-bestaetigen] ; Material — « Mein Verlauf » (lecture personnelle) [material-ma-mein-verlauf] _(ancre material-ma-mitnehmen, material-ma-rueckgabe-einreichen, material-ma-uebergabe-bestaetigen, material-ma-mein-verlauf)_

### VT2609 Fuhrpark · Fuhrpark

1. Couverture · Ereignisse : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — ＋ Ereignis (Panne/Unfall/Wartung/TÜV/Sonstiges) [fuhrpark-ereignis-anlegen] ; 🗑 Ereignis entfernen [fuhrpark-ereignis-loeschen] ; 💶 Kosten schätzen (cycle Panne) [fuhrpark-panne-schaetzen] ; ➡ Rechnung an die Leitung senden [fuhrpark-panne-leitung] ; ✓ Erledigt (Panne réparée) [fuhrpark-panne-erledigt] _(ancre fuhrpark-ereignis-anlegen, fuhrpark-ereignis-loeschen, fuhrpark-panne-schaetzen, fuhrpark-panne-leitung, fuhrpark-panne-erledigt)_
2. Couverture · Fahrzeugpostfach : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — 📎 Dokument hochladen [fuhrpark-postfach-hochladen] ; 👁 Öffnen [fuhrpark-postfach-oeffnen] ; 🗑 Dokument entfernen [fuhrpark-postfach-loeschen] _(ancre fuhrpark-postfach-hochladen, fuhrpark-postfach-oeffnen, fuhrpark-postfach-loeschen)_
3. Couverture · Übergabe-Protokolle : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — FAHRZEUG-ANFRAGEN DER MITARBEITER › ✓ Beantworten [fuhrpark-anfrage-beantworten] ; ↩ Protokoll widerrufen [fuhrpark-protokoll-widerrufen] _(ancre fuhrpark-anfrage-beantworten, fuhrpark-protokoll-widerrufen)_
4. Couverture · Zuordnung / Übergabe-Protokolle : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — 📝 Übergabe / Rückgabe-Protokoll unterschreiben [fuhrpark-protokoll-unterschreiben] ; 📥 Papier-Protokoll hochladen [fuhrpark-protokoll-papier-hochladen] ; 🖨 Fahrzeug-QR drucken [fuhrpark-qr-drucken] _(ancre fuhrpark-protokoll-unterschreiben, fuhrpark-protokoll-papier-hochladen, fuhrpark-qr-drucken)_

### VT2609 Kraftstoff · Kraftstoff

1. Beleg nr 1 contrôlé : 250 € (différence 50 €)
2. Anfrage nr 2 libérée : 300 €
3. Beleg nr 5 contrôlé : 350 €
4. Beleg nr 8 contrôlé : 300 €
5. Beleg nr 9 contrôlé : 300 €
6. Anfrage nr 10 libérée : 335 €
7. Beleg nr 13 contrôlé : 300 €
8. Beleg nr 17 contrôlé : 200 €
9. Beleg nr 20 contrôlé : 500 €
10. Anfrage nr 21 libérée : 400 €
11. Beleg inférieur → dette au Kraftstoff-Konto (nr 1, nr 6) ; la retenue se propose au Lohn (décision n°7 : jamais de Rückzahlung pour un écart de Beleg)
12. T3 ⑤ La Prüfung du Beleg nomme l'écart (jamais une Rückzahlung pour un écart de Beleg, décision n°7) _(T3·5 — ancre kf-pruef)_
13. T3 ⑥ Le Lohnabzug est PROPOSÉ au Lohn, avec son montant et sa raison _(T3·6 — ancre PROPOSÉE, à confirmer : kraftstoff-lohnabzug — cloche chez lohn)_
14. Couverture · Fuhrpark : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Fuhrpark (onze écrans, dont Kfz-Kosten) — Nur-Lesen [kraftstoff-fuhrpark-lecture] _(ancre kraftstoff-fuhrpark-lecture)_
15. Couverture · Leitstand (2/3) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Belege › ↩ Belegverlust zurücknehmen [kraftstoff-belegverlust-zuruecknehmen] ; Belege › ↩ Buchung zurücknehmen (dette « argent manquant » posée par erreur) [kraftstoff-buchung-zuruecknehmen] ; Belege › Aufrechnung (case à cocher par Mitarbeiter) [kraftstoff-aufrechnung] ; Belege › 💶 Vom Lohn abziehen (proposer une retenue sur salaire) [kraftstoff-lohnabzug-vorschlagen] ; Belege › Papierkorb — Tankbeleg wiederherstellen [kraftstoff-tankbeleg-papierkorb] ; Rückzahlungen › ↩ Rückzahlung anfordern [kraftstoff-rueckzahlung-anfordern] ; Rückzahlungen › ✓ Zurückgezahlt / ⚖ Mit Lohn aufgerechnet [kraftstoff-rueckzahlung-erledigen] ; Rückzahlungen › ✗ Nicht zurückgezahlt → fehlendes Geld [kraftstoff-nicht-zurueckgezahlt] _(ancre kraftstoff-belegverlust-zuruecknehmen, kraftstoff-buchung-zuruecknehmen, kraftstoff-aufrechnung, kraftstoff-lohnabzug-vorschlagen, kraftstoff-tankbeleg-papierkorb, kraftstoff-rueckzahlung-anfordern, kraftstoff-rueckzahlung-erledigen, kraftstoff-nicht-zurueckgezahlt)_

### VT2609 Unterkunft · Unterkunft

1. Couverture · Baustellen : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — + Zuordnung anlegen [unterkunft-zuordnung-anlegen] ; ⏹ Zuordnung beenden [unterkunft-zuordnung-beenden] ; ↺ Zuordnung wieder öffnen (Beendete Zuordnungen) [unterkunft-zuordnung-wieder-oeffnen] _(ancre unterkunft-zuordnung-anlegen, unterkunft-zuordnung-beenden, unterkunft-zuordnung-wieder-oeffnen)_
2. Couverture · Unterkünfte (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — + (Unterkunft anlegen) [unterkunft-anlegen] ; ✏️ Ändern [unterkunft-aendern] ; 🗑 Löschen [unterkunft-loeschen] ; + einquartieren (loger une équipe) [unterkunft-einquartieren] ; champs von/bis d'une Belegung (déplacer un séjour) [unterkunft-belegung-datum] ; ↩ auszieht heute (freigeben) [unterkunft-auszieht-heute] ; ↺ Auszug zurücknehmen [unterkunft-auszug-zuruecknehmen] ; 💶 Zahlung erfassen (encaissement rapide) [unterkunft-zahlung-erfassen-legacy] _(ancre unterkunft-anlegen, unterkunft-aendern, unterkunft-loeschen, unterkunft-einquartieren, unterkunft-belegung-datum, unterkunft-auszieht-heute, unterkunft-auszug-zuruecknehmen, unterkunft-zahlung-erfassen-legacy)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 06:00 · Fahrer M03 (F-VT 2601) · Mitfahrer M04, M05 · Treffpunkt Sammelplatz VT2609 Frankfurt
2. Fahrgemeinschaft VT2609-B02 Mannheim · 06:00 · Fahrer M09 (MA-VT 2602) · Mitfahrer M06 · Treffpunkt Sammelplatz VT2609 Mannheim
3. Fahrgemeinschaft VT2609-B03 Karlsruhe · 06:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
4. Fahrgemeinschaft VT2609-B04 Saarbrücken · 06:00 · Fahrer M13 (SB-VT 2604) · Mitfahrer M12 · Treffpunkt Sammelplatz VT2609 Saarbrücken
5. Fahrgemeinschaft VT2609-B05 Darmstadt · 06:00 · Fahrer M01 (DA-VT 2605) · Mitfahrer M02 · Treffpunkt Sammelplatz VT2609 Darmstadt
6. Fahrgemeinschaft VT2609-B06 Nürnberg · 06:00 · Fahrer M14 (N-VT 2606) · Mitfahrer M07, M15 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M15 meldet
7. Couverture · Probleme : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Klären [fg-problem-klaeren] ; ↺ Wieder öffnen [fg-problem-wieder-oeffnen] _(ancre fg-problem-klaeren, fg-problem-wieder-oeffnen)_
8. Couverture · Vorschläge (2/2) : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — ✓ durchgeführt / ↩ Durchführung zurücknehmen [fg-durchgefuehrt] _(ancre fg-durchgefuehrt)_

### VT2609 Statistik · Statistik

1. Couverture · Kosten & Erlöse : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Rechnungs-Nr. am Kasten setzen / manuelle Rechnung erfassen [statistiker-finanzen-rechnung] _(ancre statistiker-finanzen-rechnung)_
2. Couverture · Projekte & Nachträge : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — lecture seule [statistiker-projekte-lecture] _(ancre statistiker-projekte-lecture)_
3. Couverture · Wochenplan, Baustellen-Postfach, Datencenter : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — lecture seule (le socle STATS_BASE) [statistiker-socle-lecture] _(ancre statistiker-socle-lecture)_

### VT2609 LN-Management · LN-Management

1. T1 ⑩ Le LN signé arrive au Leistungsnachweis-Postfach, s'y trie (jour, semaine, mois, année) et reçoit sa Zuordnung à sa Baustelle _(T1·10 — ancre ln-postfach)_
2. LA MARQUE « GEPLANT » N'EST PLUS UNE PORTE · un Leistungsnachweis dont des lignes portent « geplant » S'ENVOIE au client : l'app AVERTIT au lieu de refuser, et le message DIT quoi faire. Un avertissement qui n'explique rien vaudrait un refus muet ([[refuser-ou-avertir-la-regle-de-partage]]) _(ancre lnw-bearbeiten)_
3. Couverture · Leistungsnachweise (1/3) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Liste de travail (« Nach Baustellenbox » / « Nach Tag ») [lnb-liste-travail] ; Ouvrir le fichier avant de pouvoir décider [lnb-ouvrir-avant-decider] ; ✓ Akzeptieren [lnb-akzeptieren] ; ✕ Ablehnen (motif + note, escalade dès le 1ᵉʳ refus) [lnb-ablehnen] ; Akzeptanz zurücknehmen [lnb-akzeptanz-zurueck] ; Entkoppeln (le chantier a disparu) [lnb-entkoppeln] ; Re-Zuordnung (jour → jour, LN mal affecté) [lnb-neu-zuordnen] ; Vorschlag akzeptieren (Leistungszeitraum d'une Baustellenbox) [lnb-box-akzeptieren] _(ancre lnb-liste-travail, lnb-ouvrir-avant-decider, lnb-akzeptieren, lnb-ablehnen, lnb-akzeptanz-zurueck, lnb-entkoppeln, lnb-neu-zuordnen, lnb-box-akzeptieren)_
4. Couverture · ln-postfach (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — L'osmose : rangé d'un côté, rangé de l'autre, sans double saisie [lnp-r1] ; Un LN de cinq jours se lit sous chacun de ses jours, et il compte UNE fois [lnp-r2] ; Un scan sans période se range sous sa réception, marqué, et il réclame son rangement [lnp-r3] ; Réaffecter un LN accepté conserve son PDF et rouvre le réexamen [lnp-r4] ; Un inconnu ne s'écrit jamais zéro, et la clôture d'une semaine ne se fait pas toute seule [lnp-r5] ; Décision 30 : une pièce à cheval vit dans le groupe de son début, et chaque groupe traversé porte une référence non comptée [lnp-r6] ; Le radar : le plan ne fait aucune obligation ; le constat ou la confirmation motivée du manager en fait une [lnp-r7] ; La file du Postfach est la file générale : même tâche, priorité motivée, aucune échéance inventée [lnp-r8] _(ancre lnp-r1, lnp-r2, lnp-r3, lnp-r4, lnp-r5, lnp-r6, lnp-r7, lnp-r8)_
5. Couverture · lnw-vorbereitung : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — Ouvrir le module LN, onglet LNW-Vorbereitung [lnw-vorbereitung-r1] ; Ouvrir lnw.baustelle-waehlen [lnw-vorbereitung-r2] ; Choisir un chantier sans AKTE [lnw-vorbereitung-r3] ; Choisir un chantier avec AKTE [lnw-vorbereitung-r4] ; À 375 px [lnw-vorbereitung-r5] _(ancre lnw-vorbereitung-r1, lnw-vorbereitung-r2, lnw-vorbereitung-r3, lnw-vorbereitung-r4, lnw-vorbereitung-r5)_

### VT2609 Projektmanager · Projektmanagement

1. T2 ⑧ « Machbarkeit prüfen » sur un Auftrag à planifier avant l'acte 2 : l'écran dit ce qui manque, jamais un verdict sans motif _(T2·8 — ancre PROPOSÉE, à confirmer : machbarkeit)_
2. Couverture · machbarkeit : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Le tableau du §1 nomme les nuits sans couverture, et l'option A nomme ce qu'elle découvre ailleurs [mb-r1] ; Une source non lue ne rend pas « faisable » [mb-r2] ; La variante est tracée, l'acceptation est un second geste, le plan ne bouge pas [mb-r3] _(ancre mb-r1, mb-r2, mb-r3)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B05 06:00-17:38), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 confirme sa Schicht (B05 06:00-17:46), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 confirme sa Schicht (B01 06:00-17:48), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M05 confirme sa Schicht (B01 06:00-18:08), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M06 confirme sa Schicht (B02 06:00-18:14), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M07 confirme sa Schicht (B06 06:00-17:52), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M08 confirme sa Schicht (B03 06:00-17:40), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M09 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M11 confirme sa Schicht (B03 06:00-17:57), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M12 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
13. M14 confirme sa Schicht (B06 06:00-17:38), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
14. M15 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M01 dépose le Tankbeleg de l'Anfrage nr 4 : 300 €
16. M09 dépose le Tankbeleg de l'Anfrage nr 6 : 300 €
17. M13 dépose le Tankbeleg de l'Anfrage nr 14 : 300 €
18. M05 dépose le Tankbeleg de l'Anfrage nr 25 : 200 €
19. Troisième Krankmeldung sans AU (M11) ; Chat groupe et privé, pièce jointe, édition < 30 min, suppression < 30 min
20. M03 écrit au chat d'équipe (B01 06:00-18:00) avec M04 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà
21. T4 ③ Rückgabe complète, puis Teilrückgabe d'un autre article : le reste demeure « noch bei mir » _(T4·3 — ancre PROPOSÉE, à confirmer : mitarbeiter-rueckgabe)_
22. Couverture · Anträge (2/2) : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — 💶 Vorschuss beantragen [mitarbeiter-vorschuss] ; 📍 Check-in « Ich bin vor Ort » [mitarbeiter-checkin] _(ancre mitarbeiter-vorschuss, mitarbeiter-checkin)_
23. Couverture · FirstLogin : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — FirstLogin — premier démarrage (assistant de bienvenue) [mitarbeiter-erstlogin] _(ancre mitarbeiter-erstlogin)_
24. Couverture · kraftstoff-meine-woche : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Le Mitarbeiter lit sa semaine : estimation, décaissé, reste, hors planning [kfm-r1] _(ancre kfm-r1)_
25. Couverture · Neue Version : la mise à jour sans geste : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Neue Version : la mise à jour sans geste (service worker) [mitarbeiter-neue-version] _(ancre mitarbeiter-neue-version)_
26. Couverture · sakra-mappe : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Un jour AVEC vacation nomme tout, et un champ vide dit « nicht angegeben » [sm-r1] ; Ce qui n'a pas été mesuré est NOMMÉ, et ne se lit jamais « rien » [sm-r2] ; Un jour SANS vacation et un plan NON LU ne disent pas la même phrase [sm-r3] ; Les documents de la Schicht s'ouvrent, et le bouton dit s'il reste une zone à signer [sm-r4] _(ancre sm-r1, sm-r2, sm-r3, sm-r4)_
27. Couverture · telefon-hochformat-474 (4/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Material tient au téléphone en portrait [hoch474-material] ; Material-QR tient au téléphone en portrait [hoch474-matverfolgung] ; Leistungsnachweise tient au téléphone en portrait [hoch474-ln] ; Notation & Stellungnahme tient au téléphone en portrait [hoch474-notation] ; WhatsApp tient au téléphone en portrait [hoch474-wa] ; Bestätigungen (Dispo) tient au téléphone en portrait [hoch474-unbest] ; Durchführung tient au téléphone en portrait [hoch474-durchfuehrung] ; Mitteilungen tient au téléphone en portrait [hoch474-msgs] _(ancre hoch474-material, hoch474-matverfolgung, hoch474-ln, hoch474-notation, hoch474-wa, hoch474-unbest, hoch474-durchfuehrung, hoch474-msgs)_
28. Couverture · telefon-hochformat-474 (9/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Audit-Mappe tient au téléphone en portrait [hoch474-auditmappe] ; Dokumentation tient au téléphone en portrait [hoch474-dokumentation] ; Verlauf tient au téléphone en portrait [hoch474-verlauf] ; System-Health tient au téléphone en portrait [hoch474-diagnose] ; Mein Konto tient au téléphone en portrait [hoch474-konto] ; Showroom tient au téléphone en portrait [hoch474-showroom] ; L'onglet heute du Mitarbeiter tient au téléphone en portrait [hoch474-ma-heute] ; L'onglet plan du Mitarbeiter tient au téléphone en portrait [hoch474-ma-plan] _(ancre hoch474-auditmappe, hoch474-dokumentation, hoch474-verlauf, hoch474-diagnose, hoch474-konto, hoch474-showroom, hoch474-ma-heute, hoch474-ma-plan)_

## 29.11. (dimanche) · acte CONSTRUIRE

### VT2609 Master · Wilfrid Nya

1. T13 ③ Le Tutorial de chaque profil se joue SUR LA DÉMONSTRATION, halos comptés, ZÉRO écriture serveur ; ses données de démo expliquent chaque écran _(T13·3 — ancre PROPOSÉE, à confirmer : tutorial)_
2. T14 ① Les onze contrôles du Gate Sweep sont joués AU BANC sur les 633 portes (mauvais acteur, droit en clair, mois clos, motif, version, double clic, idempotence, trace, cloche, chemin de retour) : c'est le banc qui les prouve, jamais l'écran porte par porte _(T14·1 — ancre gate-sweep)_
3. T14 ② Une porte nouvelle est poussée sous le MAUVAIS ACTEUR, une fois par famille nouvelle, et le refus NOMME son motif à l'écran _(T14·2 — ancre PROPOSÉE, à confirmer : master-gate-sweep)_
4. Couverture · assistent-heute : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Un ordre permanent dû se prépare et attend son oui [heute-r1] _(ancre heute-r1)_
5. Couverture · lage : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Une file non lue n'est pas une file vide [lage-r1] ; Les sept dimensions, nommées, chacune avec son compte ou le mot de son manque [lage-r2] ; Später reporte à demain six heures, et la tâche revient avec le matin [lage-r3] _(ancre lage-r1, lage-r2, lage-r3)_
6. Couverture · les vues du menu de ce profil (2/3) : chacune s'ouvre et rend son écran (jamais « Wird geladen » ni un écran vide) — material, unbest, lohnauto, lohn, loehne, projekte, stamm, bestaetigungen _(ancre PROPOSÉE, à confirmer : navg.material, navg.unbest, navg.lohnauto, navg.lohn, navg.loehne, navg.projekte, navg.stamm, navg.bestaetigungen)_

### VT2609 GF · Geschäftsführung

1. Couverture · Alle Aufgaben : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Aufgabe prüfen (abschließen ou renvoyer « unzureichend ») [chefin-aufgabe-pruefen] _(ancre chefin-aufgabe-pruefen)_
2. Couverture · Bestätigungen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — répondre stellvertretend (à la place du Mitarbeiter) [chefin-bestaetigung-stellvertretend] _(ancre chefin-bestaetigung-stellvertretend)_
3. Couverture · Kosten-Zuordnung / Kostenmodell : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Kosten-Zuordnung / Kostenmodell — lire et corriger la répartition [chefin-kosten-zuordnung] _(ancre chefin-kosten-zuordnung)_
4. Couverture · Lohn-Monat : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Export (CSV / DATEV / PDF / Excel) [chefin-lohn-export] _(ancre chefin-lohn-export)_
5. Couverture · Mitarbeiter-Ansicht : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — regarder par les yeux d'un salarié [chefin-ma-ansicht] _(ancre chefin-ma-ansicht)_
6. Couverture · Projekte : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Nachtrag genehmigen / ablehnen [chefin-nachtrag] _(ancre chefin-nachtrag)_
7. Couverture · Überwachung : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — radar des escalades [chefin-ueberwachung] _(ancre chefin-ueberwachung)_
8. Couverture · Ziele : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Ziel prüfen (jour/semaine) [chefin-ziel-pruefen] _(ancre chefin-ziel-pruefen)_

### VT2609 Teamleiter · Teamleitung

1. Wochenbericht KW 48 ; Ziele ajustés ; Aufgabe blockiert → Eskalation
2. Couverture · Alle Aufgaben : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — ＋ Aufgabe zuweisen [teamleiter-aufgabe-zuweisen] ; ligne d'une tâche — cycle de statut [teamleiter-aufgabe-statut] ; Abschließen (geprüft) / Unzureichend [teamleiter-aufgabe-pruefung] ; Prüfung aufheben [teamleiter-aufgabe-pruefung-aufheben] ; 🗑 (corbeille d'une tâche) [teamleiter-aufgabe-loeschen] ; 💬 Kommentare [teamleiter-aufgabe-kommentare] _(ancre teamleiter-aufgabe-zuweisen, teamleiter-aufgabe-statut, teamleiter-aufgabe-pruefung, teamleiter-aufgabe-pruefung-aufheben, teamleiter-aufgabe-loeschen, teamleiter-aufgabe-kommentare)_
3. Couverture · bericht-leser : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Le lecteur prend la page, et « Zurück » ne perd aucun filtre [bl-r1] ; Une pièce se joint, se relit et se retire — et l'état le dit [bl-r2] ; Une tâche née du rapport garde son lien, et un lien mort le DIT [bl-r3] ; « Gelesen » est un accusé, pas un état inventé [bl-r4] _(ancre bl-r1, bl-r2, bl-r3, bl-r4)_
4. Couverture · Koordinations-Cockpit : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — accueil) [teamleiter-koord-cockpit] _(ancre teamleiter-koord-cockpit)_
5. Couverture · Überwachung : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Organisation akzeptieren [teamleiter-aufgabe-organisation] ; Organisation zurücknehmen [teamleiter-aufgabe-organisation-zurueck] ; toutes les Abteilungen (tableau + clic-through) [teamleiter-ueberwachung-abteilungen] ; tâches assignées (avancée & Organisation) [teamleiter-ueberwachung-zugewiesen] _(ancre teamleiter-aufgabe-organisation, teamleiter-aufgabe-organisation-zurueck, teamleiter-ueberwachung-abteilungen, teamleiter-ueberwachung-zugewiesen)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B01 Frankfurt · 300 SAS · 06:00-18:00 · SONNTAG → SZ
2. Schicht M02 · VT2609-B05 Darmstadt · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
3. Schicht M03 · VT2609-B01 Frankfurt · 325 BÜP · 06:00-18:00 · SONNTAG → SZ
4. Schicht M04 · VT2609-B01 Frankfurt · 425 WS HFE · 06:00-18:00 · SONNTAG → SZ
5. Schicht M05 · VT2609-B07 Kaiserslautern · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
6. Schicht M06 · VT2609-B02 Mannheim · 325 BÜP · 06:00-18:00 · SONNTAG → SZ
7. Schicht M07 · VT2609-B06 Nürnberg · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
8. Schicht M08 · VT2609-B03 Karlsruhe · 325 BÜP · 06:00-18:00 · SONNTAG → SZ
9. Schicht M09 · VT2609-B02 Mannheim · 375 HIB · 06:00-18:00 · SONNTAG → SZ
10. Schicht M10 · VT2609-B03 Karlsruhe · 150 SA · 06:00-18:00 · SONNTAG → SZ
11. Schicht M11 · VT2609-B03 Karlsruhe · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
12. Schicht M12 · VT2609-B04 Saarbrücken · 300 SAS · 06:00-18:00 · SONNTAG → SZ
13. Schicht M13 · VT2609-B04 Saarbrücken · 325 BÜP · 06:00-18:00 · SONNTAG → SZ
14. Schicht M14 · VT2609-B06 Nürnberg · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
15. Schicht M15 · VT2609-B06 Nürnberg · 375 HIB · 06:00-18:00 · SONNTAG → SZ
16. Dimanche (SZ 50 %) : Reminder de Bestätigung, stellvertretend pour une Schicht
17. T13 ④ La loupe étendue, les favoris (groupe « Favoriten » en tête du menu) et le jeu court de raccourcis _(T13·4 — ancre PROPOSÉE, à confirmer : nav-lupe)_
18. Couverture · Abwesenheiten : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Einsatz-Freigabe — décider si l'homme sort de ses Schichten planifiées [einsatzleiter-freigabe-decider] ; Einsatz-Freigabe — reprendre une décision déjà tranchée [einsatzleiter-freigabe-zuruecknehmen] _(ancre einsatzleiter-freigabe-decider, einsatzleiter-freigabe-zuruecknehmen)_
19. Couverture · akte (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Ouvrir un Kasten du Wochenplan, puis « Akte » [akte-r1] ; Lire akte.identitaet [akte-r2] ; Lire akte.schichten [akte-r3] ; Cliquer le premier akte.dokument-oeffnen [akte-r4] ; Revenir, cliquer akte.checkliste-oeffnen [akte-r5] ; Lire akte.entscheidungen [akte-r6] ; À 375 px [akte-r7] ; Lire akte.audit-schirm sans rien cliquer [akte-r8] _(ancre akte-r1, akte-r2, akte-r3, akte-r4, akte-r5, akte-r6, akte-r7, akte-r8)_
20. Couverture · akte (2/2) : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Cliquer akte.audit-probe-starten [akte-r9] ; Lire akte.audit-maengel [akte-r10] ; Cliquer akte.audit-paket-vorbereiten [akte-r11] _(ancre akte-r9, akte-r10, akte-r11)_
21. Couverture · Anträge : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Anträge — décider une Krankmeldung (seule exception d'Anträge qu'elle tranche) [einsatzleiter-antr-krank-decider] ; Anträge — voir un Urlaub ou un Tausch (sans pouvoir décider) [einsatzleiter-antr-urlaub-voir] ; Anträge — saisir une absence signalée par téléphone (« Telefonisch gemeldet ») [einsatzleiter-antr-telephonique] ; Anträge — AU manquante encore visible (le dossier reste ouvert) [einsatzleiter-antr-au-fehlt] _(ancre einsatzleiter-antr-krank-decider, einsatzleiter-antr-urlaub-voir, einsatzleiter-antr-telephonique, einsatzleiter-antr-au-fehlt)_
22. Couverture · baustellen-checkliste : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Depuis akte.checkliste-oeffnen [baustellen-checkliste-r1] ; Sans AKTE [baustellen-checkliste-r2] ; Lire checkliste.auftrag [baustellen-checkliste-r3] ; Rapprochement ambigu [baustellen-checkliste-r4] ; Lire checkliste.personal [baustellen-checkliste-r5] ; Lire checkliste.offen [baustellen-checkliste-r6] ; Cliquer checkliste.entwurf-speichern [baustellen-checkliste-r7] ; À 375 px [baustellen-checkliste-r8] _(ancre baustellen-checkliste-r1, baustellen-checkliste-r2, baustellen-checkliste-r3, baustellen-checkliste-r4, baustellen-checkliste-r5, baustellen-checkliste-r6, baustellen-checkliste-r7, baustellen-checkliste-r8)_
23. Couverture · Baustellen-Postfach : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Baustellen-Postfach — ajouter/valider une photo de chantier [einsatzleiter-postfach-foto] _(ancre einsatzleiter-postfach-foto)_
24. Couverture · Bestätigungen : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Unbestätigt-Board — qui n'a pas confirmé [einsatzleiter-unbest-board-lecture] ; Bestätigungen — relancer tous les non-confirmés (⏰ Alle erinnern) [einsatzleiter-unbest-erinnern] ; Bestätigungen — saisir une réponse au nom du Mitarbeiter (stellvertretend) [einsatzleiter-unbest-rueckmeldung-erfassen] ; Bestätigungen — Validieren & übernehmen (appliquer une réponse recueillie) [einsatzleiter-unbest-valider] ; Bestätigungen — Verwerfen une réponse (écarter, motif obligatoire) [einsatzleiter-unbest-verwerfen] ; Bestätigungen — marquer un Planungs-Fall comme résolu [einsatzleiter-unbest-fall-erledigt] _(ancre einsatzleiter-unbest-board-lecture, einsatzleiter-unbest-erinnern, einsatzleiter-unbest-rueckmeldung-erfassen, einsatzleiter-unbest-valider, einsatzleiter-unbest-verwerfen, einsatzleiter-unbest-fall-erledigt)_
25. Couverture · Cockpit : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Heute im Einsatz / Warnungen) [einsatzleiter-cockpit-accueil] ; Cockpit — bestätigen/ablehnen des Ist-Zeiten hors tolérance [einsatzleiter-cockpit-ist-zeiten] _(ancre einsatzleiter-cockpit-accueil, einsatzleiter-cockpit-ist-zeiten)_
26. Couverture · dokument-ansicht (1/4) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Depuis akte.dokument-oeffnen [dokument-ansicht-r1] ; Lire dokument.offen [dokument-ansicht-r2] ; Lire dokument.vorschau [dokument-ansicht-r3] ; Cliquer dokument.pdf [dokument-ansicht-r4] ; Lire dokument.empfaenger [dokument-ansicht-r5] ; Lire dokument.synthese [dokument-ansicht-r6] ; Lire dokument.dimensionen [dokument-ansicht-r7] ; Avec une Pflichtangabe ouverte [dokument-ansicht-r8] _(ancre dokument-ansicht-r1, dokument-ansicht-r2, dokument-ansicht-r3, dokument-ansicht-r4, dokument-ansicht-r5, dokument-ansicht-r6, dokument-ansicht-r7, dokument-ansicht-r8)_
27. Couverture · dokument-ansicht (2/4) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Changer ensuite une cellule par le bouton de correction [dokument-ansicht-r9] ; Lire dokument.umlauf [dokument-ansicht-r10] ; Dans dokument.sammelverantwortlicher [dokument-ansicht-r11] ; Cliquer dokument.korrektur-anfordern [dokument-ansicht-r12] ; Avec une case obligatoire ouverte [dokument-ansicht-r13] ; Décocher un dokument.empfaenger-waehlen [dokument-ansicht-r14] ; Sur un document figé [dokument-ansicht-r15] ; Cliquer le dernier dokument.version-oeffnen [dokument-ansicht-r16] _(ancre dokument-ansicht-r9, dokument-ansicht-r10, dokument-ansicht-r11, dokument-ansicht-r12, dokument-ansicht-r13, dokument-ansicht-r14, dokument-ansicht-r15, dokument-ansicht-r16)_
28. Couverture · dokument-ansicht (3/4) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — À 375 px [dokument-ansicht-r17] ; Cliquer dokument.pdf-ansehen [dokument-ansicht-r18] ; Sur un Leistungsnachweis InfraGO reçu, ouvrir dokument.unterschrift-oeffnen de la zone SAK [dokument-ansicht-r19] ; Sur ce même document, avant toute signature, dokument.zurueck-an-manager est grisé ET son [dokument-ansicht-r20] ; Sur un Leistungsnachweis dont une Pflichtangabe manque, dokument.freigeben reste actif (dé [dokument-ansicht-r21] ; Puis changer une cellule par le bouton de correction [dokument-ansicht-r22] ; dokument.synthese porte quatre lignes au-dessus de l'aperçu [dokument-ansicht-r23] ; dokument.umlauf montre les QUATRE faits séparés ; celui qui n'a pas été observé porte « ni [dokument-ansicht-r24] _(ancre dokument-ansicht-r17, dokument-ansicht-r18, dokument-ansicht-r19, dokument-ansicht-r20, dokument-ansicht-r21, dokument-ansicht-r22, dokument-ansicht-r23, dokument-ansicht-r24)_
29. Couverture · dokument-ansicht (4/4) : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Dans la rangée d'envoi, dokument.sammelverantwortlicher propose la Sakra de chaque Schicht [dokument-ansicht-r25] ; Sur un Leistungsnachweis reçu, dokument.korrektur-anfordern exige un motif, pose la demand [dokument-ansicht-r26] _(ancre dokument-ansicht-r25, dokument-ansicht-r26)_
30. Couverture · Durchführung : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Durchführung — « Alle offenen als durchgeführt bestätigen » [einsatzleiter-durch-alle-bestaetigen] ; Durchführung — « Nicht durchgeführt » (Schicht non payée, motif obligatoire) [einsatzleiter-durch-nicht-durchgefuehrt] ; Durchführung — « Feststellung zurücknehmen » [einsatzleiter-durch-zuruecknehmen] ; Präsenz-Kontrolle — Plan ⇄ Realität [einsatzleiter-praesenz-kontrolle] ; Klärungen des LN-Managements — répondre [einsatzleiter-durch-klaerung-ln] ; Klärungen des Lohnbüros — répondre (Bloc 13) [einsatzleiter-durch-klaerung-lohn] _(ancre einsatzleiter-durch-alle-bestaetigen, einsatzleiter-durch-nicht-durchgefuehrt, einsatzleiter-durch-zuruecknehmen, einsatzleiter-praesenz-kontrolle, einsatzleiter-durch-klaerung-ln, einsatzleiter-durch-klaerung-lohn)_
31. Couverture · Fahrgemeinschaft : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Fahrgemeinschaft — valider ou refuser un Vorschlag de covoiturage [einsatzleiter-fg-vorschlag-valider] ; Fahrgemeinschaft — « Fahrer fehlt » (cascade automatique depuis la Durchführung) [einsatzleiter-fg-fahrer-fehlt] _(ancre einsatzleiter-fg-vorschlag-valider, einsatzleiter-fg-fahrer-fehlt)_
32. Couverture · Fuhrpark : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Fuhrpark — lire véhicules et Führerscheine en planifiant [einsatzleiter-plan-fuhrpark-lecture] _(ancre einsatzleiter-plan-fuhrpark-lecture)_
33. Couverture · import-vorschau : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Les quatre états, un par écran [iv-r1] ; La porte refuse et dit pourquoi [iv-r2] ; Les comptes s'alignent à droite [iv-r3] _(ancre iv-r1, iv-r2, iv-r3)_
34. Couverture · Lohn : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Lohn (automatisch) — suivi Büro/Baustelle, en lecture, jamais le taux (Q23) [einsatzleiter-lohn-suivi-lecture] _(ancre einsatzleiter-lohn-suivi-lecture)_
35. Couverture · Meine Aufgaben : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Meine Aufgaben — le coin todo (trois sources, répondre avec Frist) [einsatzleiter-todos-meine-aufgaben] ; Ziele & Bericht — lire ses objectifs, signaler un fait accompli, rendre compte [einsatzleiter-todos-ziele-bericht] _(ancre einsatzleiter-todos-meine-aufgaben, einsatzleiter-todos-ziele-bericht)_
36. Couverture · nachweis-panel : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Le statut du matériel en séjour [nw-r1] ; La colonne InfraGO est GSM-R, et GSM-R n'entre pas dans la remarque [nw-r2] ; Rien ne se ressaisit : le panneau lit le Kasten [nw-r3] ; Ce qui manque ne se tait pas [nw-r4] _(ancre nw-r1, nw-r2, nw-r3, nw-r4)_
37. Couverture · nav-lupe : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Les écrans du profil se trouvent par leur nom ou leur groupe [lupe-r1] ; Une personne s'ouvre sur sa Personalakte, et l'adresse ne porte pas son nom [lupe-r2] ; Quand rien ne répond, la phrase passe à Josan [lupe-r3] _(ancre lupe-r1, lupe-r2, lupe-r3)_
38. Couverture · navigation : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Chaque endroit a une adresse, et Retour y revient [nav-r1] ; Un rechargement rouvre le même endroit, et une adresse n'est pas un droit [nav-r2] ; « Link kopieren » donne l'adresse, sans nom [nav-r3] ; Le fil dit où l'on est, avec les mots du menu [faden-r1] ; Remonter d'un niveau referme la chose ouverte [faden-r2] ; Au téléphone, le seul parent, à hauteur de pouce [faden-r3] _(ancre nav-r1, nav-r2, nav-r3, faden-r1, faden-r2, faden-r3)_
39. Couverture · Unterkunft : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Unterkunft — assigner un lit pour une période (belegen) [einsatzleiter-uk-bett-zuweisen] ; Verträge & Zahlungen — suivre l'échéancier [einsatzleiter-uk-vertraege] _(ancre einsatzleiter-uk-bett-zuweisen, einsatzleiter-uk-vertraege)_
40. Couverture · Wochen-Übersicht & Wochenbilanz : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Wochen-Übersicht & Wochenbilanz — lecture, huit blocs sur neuf [einsatzleiter-quartal-bilanz-lecture] _(ancre einsatzleiter-quartal-bilanz-lecture)_
41. Couverture · Wochenplan (2/2) : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Wochenplan — copier la semaine (+7 jours) [einsatzleiter-plan-semaine-copier] ; Kasten — Material posé et colonne « mit Auto » [einsatzleiter-plan-material-auto] ; Kasten — bandeau Stellungnahme ouverte [einsatzleiter-plan-stellungnahme-banner] _(ancre einsatzleiter-plan-semaine-copier, einsatzleiter-plan-material-auto, einsatzleiter-plan-stellungnahme-banner)_
42. Couverture · wochenplan-zelle-zusatz : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — La bande se replie au pouce et le lien descend [wp-r1] _(ancre wp-r1)_

### VT2609 Lohn · Lohnbuchhaltung

1. Couverture · Klärung : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Fall anlegen (« Klärung erforderlich ») [lohn-klaerung-anlegen] ; poser la question à l'Einsatzleitung (« Frage gesendet ») [lohn-klaerung-fragen] ; trancher (« geklärt ») [lohn-klaerung-geklaert] ; libérer pour la paie (« für Lohn freigegeben ») [lohn-klaerung-freigeben] ; reprendre une libération (« für Lohn freigegeben » → « geklärt ») [lohn-klaerung-freigabe-zurueck] ; écarter un cas / le reprendre (corbeille) [lohn-klaerung-verwerfen] _(ancre lohn-klaerung-anlegen, lohn-klaerung-fragen, lohn-klaerung-geklaert, lohn-klaerung-freigeben, lohn-klaerung-freigabe-zurueck, lohn-klaerung-verwerfen)_
2. Couverture · Monatsabschluss : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — fermer le mois (photo) [lohn-abschluss-schliessen] ; fermer malgré des points ouverts (trotzdem schließen) [lohn-abschluss-erzwungen] ; rouvrir le mois (motif, point de restauration) [lohn-abschluss-oeffnen] _(ancre lohn-abschluss-schliessen, lohn-abschluss-erzwungen, lohn-abschluss-oeffnen)_

### VT2609 Verwaltung · Verwaltung

1. LES FONCTIONS D'UNE PERSONNE, PLUSIEURS À LA FOIS · à l'Unterlagenkasten, « Funktionen bearbeiten » porte PLUSIEURS fonctions sur le même homme (519), elles s'assignent EN UN SEUL GESTE et non une par clic (521), et la liste des préfixes offerte est celle que le CODE connaît, « réparer » comprise comme un geste à part entière (520). La Zuordnung se modifie ensuite à tout moment, fonction par fonction, et le Prüfungsschein de T6 ② relit la même matrice : une valeur, deux lecteurs _(ancre verwaltung-funktionen)_
2. Couverture · Datencenter : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — « Dokument prüfen » — Bearbeitungsstand & Notiz [verwaltung-datencenter-pruefen] ; « 📨 Dokument anfordern » — réclamer la pièce à celui qui l'a [verwaltung-datencenter-anfordern] _(ancre verwaltung-datencenter-pruefen, verwaltung-datencenter-anfordern)_
3. Couverture · Medizinische Unterlagen : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — « ＋ Hochladen » [verwaltung-medizinisch-hochladen] ; « 🔓 Öffnen (protokolliert) » [verwaltung-medizinisch-oeffnen] ; « 🗑 löschen » [verwaltung-medizinisch-loeschen] _(ancre verwaltung-medizinisch-hochladen, verwaltung-medizinisch-oeffnen, verwaltung-medizinisch-loeschen)_
4. Couverture · stammdaten-kombinationen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Le code s'aligne à droite, et une collision se lit dans sa pastille [ko-r1] _(ancre ko-r1)_

### VT2609 Material · Materialwirtschaft

1. Ausgabe par QR : 2 × VT2609 Verbrauchsmaterial → VT2609-B06 Nürnberg, destinataire M15
2. Ausgabe par QR : 8 × VT2609 Verbrauchsmaterial → VT2609-B07 Kaiserslautern, destinataire M05
3. Couverture · Cascade : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Cascade — un Mitarbeiter est retiré du Datencenter alors qu'il porte du matériel [material-mitarbeiter-entfernt] _(ancre material-mitarbeiter-entfernt)_
4. Couverture · Mitteilungen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Schwarzes Brett — publier / modifier / supprimer un Aushang [material-aushang-publier] _(ancre material-aushang-publier)_

### VT2609 Fuhrpark · Fuhrpark

1. Couverture · ADAC : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — ✎ Bearbeiten [fuhrpark-adac-bearbeiten] ; 📮 ADAC-Ausweis hochladen [fuhrpark-adac-postfach] _(ancre fuhrpark-adac-bearbeiten, fuhrpark-adac-postfach)_
2. Couverture · Fahrten je Fahrzeug : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Fahrten je Fahrzeug (Tag/Woche/Monat/Alle) [fuhrpark-fahrten] _(ancre fuhrpark-fahrten)_
3. Couverture · Kfz-Kosten : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — ＋ Kfz-Kosten [fuhrpark-kfzkosten-erfassen] ; 🗑 Kostenposition entfernen [fuhrpark-kfzkosten-loeschen] _(ancre fuhrpark-kfzkosten-erfassen, fuhrpark-kfzkosten-loeschen)_
4. Couverture · Versicherung : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — ＋ Versicherung / ✎ Bearbeiten [fuhrpark-versicherung-anlegen] ; 🗑 Vertrag löschen [fuhrpark-versicherung-loeschen] _(ancre fuhrpark-versicherung-anlegen, fuhrpark-versicherung-loeschen)_

### VT2609 Kraftstoff · Kraftstoff

1. Lohnabzug proposé pour M03 : 50 € ; le Lohn confirme
2. Beleg nr 4 contrôlé : 300 €
3. Beleg nr 6 contrôlé : 300 € (différence 100 €)
4. Beleg nr 14 contrôlé : 300 € (différence 50 €)
5. Beleg nr 25 contrôlé : 200 € (différence 25 €)
6. Couverture · Kraftstoff : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Auswertung (Wochen-Tabelle) › berechnen [kraftstoff-auswertung-berechnen] ; Auswertung › 📲 WhatsApp-Bericht (Woche / Monat) à la Chefin [kraftstoff-whatsapp-bericht] ; Auswertung › Adressen & Budget (Parameter) [kraftstoff-parametres] _(ancre kraftstoff-auswertung-berechnen, kraftstoff-whatsapp-bericht, kraftstoff-parametres)_
7. Couverture · Leitstand (3/3) : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Rückzahlungen › ↩ Rückzahlung wieder öffnen [kraftstoff-rueckzahlung-wieder-oeffnen] ; Zuordnung › 🛠 Zuordnen (rattacher un Tankbeleg à un chantier) [kraftstoff-zuordnung-manuell] ; Zuordnung › 🔗 Vorschlag übernehmen / Alle automatischen Vorschläge übernehmen [kraftstoff-zuordnung-auto] ; Zuordnung › ✕ Zuordnung aufheben [kraftstoff-zuordnung-aufheben] ; Bericht › Σ Bericht — Baustellen vs Besonderheiten [kraftstoff-bericht] ; Bericht › ⚖️ Kraftstoff — Abweichungen (Vorschlag ≠ gesendet) [kraftstoff-abweichungen] _(ancre kraftstoff-rueckzahlung-wieder-oeffnen, kraftstoff-zuordnung-manuell, kraftstoff-zuordnung-auto, kraftstoff-zuordnung-aufheben, kraftstoff-bericht, kraftstoff-abweichungen)_

### VT2609 Unterkunft · Unterkunft

1. Couverture · Mitteilungen : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Schwarzes Brett — Veröffentlichen [unterkunft-schwarzes-brett] ; fils « Allgemein » et « Problem » [unterkunft-msgs] _(ancre unterkunft-schwarzes-brett, unterkunft-msgs)_
2. Couverture · Unterkünfte (2/2) : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — × (Zahlung löschen, legacy) [unterkunft-zahlung-loeschen-legacy] _(ancre unterkunft-zahlung-loeschen-legacy)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 06:00 · Fahrer M03 (F-VT 2601) · Mitfahrer M04 · Treffpunkt Sammelplatz VT2609 Frankfurt
2. Fahrgemeinschaft VT2609-B02 Mannheim · 06:00 · Fahrer M09 (MA-VT 2602) · Mitfahrer M06 · Treffpunkt Sammelplatz VT2609 Mannheim
3. Fahrgemeinschaft VT2609-B03 Karlsruhe · 06:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
4. Fahrgemeinschaft VT2609-B04 Saarbrücken · 06:00 · Fahrer M13 (SB-VT 2604) · Mitfahrer M12 · Treffpunkt Sammelplatz VT2609 Saarbrücken
5. Fahrgemeinschaft VT2609-B06 Nürnberg · 06:00 · Fahrer M14 (N-VT 2606) · Mitfahrer M07, M15 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M15 meldet
6. Couverture · Fahrten : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — + Fahrt anlegen (manuelle) [fg-fahrt-anlegen] ; 🗑 Fahrt löschen [fg-fahrt-loeschen] ; Papierkorb › ↩ Wiederherstellen [fg-fahrt-wiederherstellen] ; Einsteigen [fg-einsteigen] ; Aussteigen [fg-aussteigen] _(ancre fg-fahrt-anlegen, fg-fahrt-loeschen, fg-fahrt-wiederherstellen, fg-einsteigen, fg-aussteigen)_
7. Couverture · Statistik : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Regeln einstellen [fg-regeln] _(ancre fg-regeln)_

### VT2609 Statistik · Statistik

1. Couverture · Kosten-Inventar : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Wirkung einer Kategorie ändern (Kosten-Zuordnung › panneau du haut) [statistiker-kostenmodell-aendern] ; Auf Standard zurücksetzen [statistiker-kostenmodell-standard] _(ancre statistiker-kostenmodell-aendern, statistiker-kostenmodell-standard)_
2. Couverture · Rentabilität : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — Rechnungen — Leistungszeitraum übernehmen / ändern [statistiker-leistungszeitraum] ; Rechnungen — Leistungszeitraum zurücksetzen [statistiker-leistungszeitraum-reset] ; Exports (PDF/Excel Premium, CSV, DATEV) [statistiker-rentab-export] ; « Analysieren » / « Details » (ouvrir la Defizit-Analyse d'un chantier) [statistiker-rentab-analysieren] _(ancre statistiker-leistungszeitraum, statistiker-leistungszeitraum-reset, statistiker-rentab-export, statistiker-rentab-analysieren)_

### VT2609 LN-Management · LN-Management

1. Tagesbericht / Wochenbericht LN
2. Couverture · Leistungsnachweise (2/3) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Zuordnung manuelle (période ajustée à la main) [lnb-box-manuell] ; Un LN sur PLUSIEURS chantiers (par période ou par A-Nummer) [lnb-zeitraum-multi] ; Zuordnung zurücknehmen (Leistungszeitraum confirmé, retiré) [lnb-box-zuordnung-aufheben] ; Réassignation d'une Baustellenbox à une AUTRE box [lnb-box-neu-zuordnen] ; Uploader lui-même un LN (3ᵉ source) [lnb-ln-hochladen] ; « per WhatsApp / analog erhalten » [lnb-als-erhalten] ; Écrire au Sakra / Relancer tous les manquants [lnb-sakra-anschreiben] ; LN anfordern (réclamation formelle, avec suivi) [lnb-ln-anfordern] _(ancre lnb-box-manuell, lnb-zeitraum-multi, lnb-box-zuordnung-aufheben, lnb-box-neu-zuordnen, lnb-ln-hochladen, lnb-als-erhalten, lnb-sakra-anschreiben, lnb-ln-anfordern)_
3. Couverture · ln-postfach (2/2) : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — La scène du §13, rejouée sur un monde inventé [lnp-r9] _(ancre lnp-r9)_
4. Couverture · Tankbelege : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Zuordnen (manuell / Zeitraum / A-Nr), freigeben / verwerfen, löschen [lnb-tankbeleg] _(ancre lnb-tankbeleg)_

### VT2609 Projektmanager · Projektmanagement

1. Couverture · Projekte / Nachträge : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Export PDF [pm-pdf-export] _(ancre pm-pdf-export)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M05 confirme sa Schicht (B07 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M06 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M07 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M08 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M09 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M10 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M11 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M12 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
13. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
14. M14 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M15 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
16. M03 dépose le Tankbeleg de l'Anfrage nr 2 : 300 €
17. M11 dépose le Tankbeleg de l'Anfrage nr 10 : 300 €
18. M14 dépose le Tankbeleg de l'Anfrage nr 21 : 400 €
19. T13 ⑤ Le menu en tiroir et la barre mobile du Mitarbeiter se lisent sous 430 px : pastilles CHIFFRÉES (jamais un tiret), barre du bas qui respire, étiquettes lisibles _(T13·5 — ancre PROPOSÉE, à confirmer : menue)_
20. Couverture · Chat : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Team-Chat par Schicht (groupe et privé) [mitarbeiter-chat-schicht] ; Disposition-Chat (par thème) [mitarbeiter-chat-dispo] ; Schwarzes Brett — lire et signer « gelesen & verstanden » [mitarbeiter-schwarzes-brett] _(ancre mitarbeiter-chat-schicht, mitarbeiter-chat-dispo, mitarbeiter-schwarzes-brett)_
21. Couverture · Hors ligne : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Hors ligne — la file d'attente qui ne perd rien [mitarbeiter-hors-ligne] _(ancre mitarbeiter-hors-ligne)_
22. Couverture · ma-dokument : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — La Sakra signe sa zone depuis sa Mappe, et le client signe sur son appareil [mad-r1] ; Une zone qui n'est pas la sienne reste fermée AVEC son motif [mad-r2] ; Le LN signé revient au Manager, et avant la signature le refus porte son motif (S38) [mad-r3] ; Trois manques, trois phrases — et jamais un panneau vide [mad-r4] _(ancre mad-r1, mad-r2, mad-r3, mad-r4)_
23. Couverture · Plan (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Schicht bestätigen / unsicher / ablehnen [mitarbeiter-schicht-bestaetigen] ; Ganze Woche bestätigen [mitarbeiter-ganze-woche] ; Ist-Zeit erfassen (et sa correction après clôture) [mitarbeiter-ist-zeit] ; Leistungsnachweis hochladen / digital erfasst / entfernen [mitarbeiter-ln] ; Anwesenheit melden (unterwegs / vor Ort / Feierabend) [mitarbeiter-anwesenheit] ; Team melden (Sakra) [mitarbeiter-sakra-team] ; Problem auf dieser Baustelle melden [mitarbeiter-problem-melden] ; « Kann nicht — Einsatzleitung informieren » (Absage) [mitarbeiter-kann-nicht] _(ancre mitarbeiter-schicht-bestaetigen, mitarbeiter-ganze-woche, mitarbeiter-ist-zeit, mitarbeiter-ln, mitarbeiter-anwesenheit, mitarbeiter-sakra-team, mitarbeiter-problem-melden, mitarbeiter-kann-nicht)_
24. Couverture · Stunden : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Verlauf & Urlaubskonto (lecture seule) [mitarbeiter-stunden] _(ancre mitarbeiter-stunden)_
25. Couverture · telefon-hochformat-474 (5/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Anträge tient au téléphone en portrait [hoch474-antr] ; Abwesenheiten tient au téléphone en portrait [hoch474-abwesenheiten] ; Meine Aufgaben tient au téléphone en portrait [hoch474-todos] ; Unterkunft tient au téléphone en portrait [hoch474-unterkunft] ; Fahrgemeinschaft tient au téléphone en portrait [hoch474-fahrgemeinschaft] ; Fahrzeugliste tient au téléphone en portrait [hoch474-fzliste] ; Auto und Mitarbeiter tient au téléphone en portrait [hoch474-fzzuord] ; Übergabe-Protokolle tient au téléphone en portrait [hoch474-fzprotokoll] _(ancre hoch474-antr, hoch474-abwesenheiten, hoch474-todos, hoch474-unterkunft, hoch474-fahrgemeinschaft, hoch474-fzliste, hoch474-fzzuord, hoch474-fzprotokoll)_
26. Couverture · telefon-hochformat-474 (10/10) : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — L'onglet stunden du Mitarbeiter tient au téléphone en portrait [hoch474-ma-stunden] ; L'onglet chat du Mitarbeiter tient au téléphone en portrait [hoch474-ma-chat] ; L'onglet material du Mitarbeiter tient au téléphone en portrait [hoch474-ma-material] ; L'onglet antr du Mitarbeiter tient au téléphone en portrait [hoch474-ma-antr] ; L'onglet profil du Mitarbeiter tient au téléphone en portrait [hoch474-ma-profil] _(ancre hoch474-ma-stunden, hoch474-ma-chat, hoch474-ma-material, hoch474-ma-antr, hoch474-ma-profil)_

## 30.11. (lundi) · acte CONSTRUIRE

### VT2609 Master · Wilfrid Nya

1. Diagnose : fin de l'acte 1 (intégrité)
2. T1 ⑪ Le Nachweis-Paket du Kasten se monte au Datencenter après ses signatures ; il n'est « vollständig » que sans lacune, et la lacune se NOMME _(T1·11 — ancre PROPOSÉE, à confirmer : datencenter-nachweis-paket)_
3. Couverture · bilanz : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — La première ouverture de la semaine pose la photo, une seule [bilanz-r1] ; Sans photo, aucun bilan inventé [bilanz-r2] _(ancre bilanz-r1, bilanz-r2)_
4. Couverture · bilanz-listen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Cinq listes, chacune lue ou dite non lue [bilanz-listen-r1] _(ancre bilanz-listen-r1)_
5. Couverture · les vues du menu de ce profil (3/3) : chacune s'ouvre et rend son écran (jamais « Wird geladen » ni un écran vide) — kosten _(ancre PROPOSÉE, à confirmer : navg.kosten)_

### VT2609 GF · Geschäftsführung

1. Krankmeldung (AU) de M06 : décision genehmigt
2. Vorschuss de M12 (150 €) genehmigt
3. Urlaubsantrag de M15 : décision genehmigt
4. T12 ⑧ La BILANZ et ses listes rendent les sept dimensions du SMART ; le Kompass n'est visible que de la Geschäftsführung _(T12·8 — ancre PROPOSÉE, à confirmer : bilanz)_
5. Couverture · Anträge : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Vorschuss genehmigen / ablehnen [chefin-vorschuss] _(ancre chefin-vorschuss)_
6. Couverture · Durchführung : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — corriger le constat d'une Schicht [chefin-durchfuehrung] _(ancre chefin-durchfuehrung)_
7. Couverture · Kraftstoff : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Anfrage freigeben (« Annehmen ») [chefin-fuel-annehmen] ; Anfrage ablehnen [chefin-fuel-ablehnen] _(ancre chefin-fuel-annehmen, chefin-fuel-ablehnen)_
8. Couverture · Lohnabrechnungen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Lohnabzüge — inscrire une retenue [chefin-lohn-abzuege] _(ancre chefin-lohn-abzuege)_
9. Couverture · Monat & Statistik : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Monat endgültig schließen [chefin-monat-schliessen] ; Monat wieder öffnen [chefin-monat-oeffnen] _(ancre chefin-monat-schliessen, chefin-monat-oeffnen)_
10. Couverture · Rentabilität je Baustelle / Defizit-Analyse : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Rentabilität je Baustelle / Defizit-Analyse — lecture [chefin-rentab-defizit] _(ancre chefin-rentab-defizit)_
11. Couverture · Urlaub : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Einsatz-Freigabe zurücknehmen [chefin-einsatzfreigabe-zurueck] _(ancre chefin-einsatzfreigabe-zurueck)_

### VT2609 Teamleiter · Teamleitung

1. Couverture · Bestätigungen : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Bestätigungen (unbest) — surveiller les confirmations, sans les signer [teamleiter-unbest-board] _(ancre teamleiter-unbest-board)_
2. Couverture · LN-Management : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Sakra-Kanal [teamleiter-sakra-kanal] ; réclamer un Nachweis (LN anfordern) — chasser, pas décider [teamleiter-ln-anfordern] _(ancre teamleiter-sakra-kanal, teamleiter-ln-anfordern)_
3. Couverture · Verlauf : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — lire le journal global de l'application [teamleiter-verlauf-lire] ; Richtigstellung d'une ligne [teamleiter-verlauf-richtigstellen] _(ancre teamleiter-verlauf-lire, teamleiter-verlauf-richtigstellen)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B01 Frankfurt · 325 BÜP · 06:00-18:00
2. Schicht M02 · VT2609-B05 Darmstadt · 375 HIB · 06:00-16:00 · 9 h netto → Reise/VMA
3. Schicht M03 · VT2609-B01 Frankfurt · 400 ATWS BED · 06:00-18:00
4. Schicht M04 · VT2609-B07 Kaiserslautern · 300 SAS · 06:00-18:44 · (Schicht justierbar : +44 min nettes, l'heure de fin ci-dessus en tient compte)
5. Schicht M05 · VT2609-B01 Frankfurt · 400 ATWS BED · 06:00-18:00
6. Schicht M07 · VT2609-B07 Kaiserslautern · 425 WS HFE · 06:00-17:44 · (Schicht justierbar : -16 min nettes, l'heure de fin ci-dessus en tient compte)
7. Schicht M08 · VT2609-B03 Karlsruhe · 400 ATWS BED · 06:00-16:00 · 9 h netto → Reise/VMA
8. Schicht M09 · VT2609-B04 Saarbrücken · 425 WS HFE · 06:00-17:48 · (Schicht justierbar : -12 min nettes, l'heure de fin ci-dessus en tient compte)
9. Schicht M10 · VT2609-B02 Mannheim · 150 SA · 06:00-18:20 · (Schicht justierbar : +20 min nettes, l'heure de fin ci-dessus en tient compte)
10. Schicht M11 · VT2609-B03 Karlsruhe · 400 ATWS BED · 06:00-18:00
11. Schicht M12 · VT2609-B04 Saarbrücken · 375 HIB · 06:00-17:55 · (Schicht justierbar : -5 min nettes, l'heure de fin ci-dessus en tient compte)
12. Schicht M13 · VT2609-B04 Saarbrücken · 425 WS HFE · 06:00-18:00
13. Schicht M14 · VT2609-B06 Nürnberg · 400 ATWS BED · 06:00-19:00 · 12 h netto — Tagesstunden (Klärung M14)
14. Kraftstoff-Anfrage nr 3 pour M05, VT2609-B01 Frankfurt, 250 € · OCR correct
15. Kraftstoff-Anfrage nr 18 pour M02, VT2609-B05 Darmstadt, 230 € · Beleg inférieur → Lohnabzug
16. Kraftstoff-Anfrage nr 27 pour M07, VT2609-B07 Kaiserslautern, 300 € · Umweg
17. Couverture · zeiterfassung (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — La grille, plan a cote du reel [U-ZE-01] ; La pastille, jamais le bouton [U-ZE-02] ; Tous presents — ce qui est saute est nomme [U-ZE-03] ; Heures du plan — une DECISION, pas un defaut [U-ZE-04] ; Annulation dans la session [U-ZE-05] ; La cloture refuse en NOMMANT [U-ZE-06] ; Clavier [U-ZE-07] ; Vue sakra — son equipe, son jour [U-ZE-08] _(ancre U-ZE-01, U-ZE-02, U-ZE-03, U-ZE-04, U-ZE-05, U-ZE-06, U-ZE-07, U-ZE-08)_

### VT2609 Lohn · Lohnbuchhaltung

1. Couverture · Abzüge : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — couper un Vorschuss au 15 (abziehen) [lohn-abzuege-vorschuss] ; reprendre une coupe de Vorschuss (abzugStornieren) [lohn-abzuege-vorschuss-storno] ; décider une retenue carburant (bestätigen/ablehnen) [lohn-abzuege-kraftstoff-decide] ; reprendre une retenue carburant confirmée (lohnabzugStornieren) [lohn-abzuege-kraftstoff-storno] _(ancre lohn-abzuege-vorschuss, lohn-abzuege-vorschuss-storno, lohn-abzuege-kraftstoff-decide, lohn-abzuege-kraftstoff-storno)_
2. Couverture · Konditionen : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Stundenlöhne — Grundlohn & Funktionszusatz [lohn-stundenloehne] ; Zuschlag-Sätze (règles + Lohnart DATEV) [lohn-zuschlag-saetze] ; Pausenregeln [lohn-pausenregeln] ; Absenzen × Lohn (payé/non payé par Vertragsart) [lohn-absenzen-lohn] ; Automatischer Lohn — réglages (v2) [lohn-konfig-auto] ; Nachweis-Sätze (ÜZ/NZ/SZ/FZ imprimés) [lohn-nachweis-saetze] _(ancre lohn-stundenloehne, lohn-zuschlag-saetze, lohn-pausenregeln, lohn-absenzen-lohn, lohn-konfig-auto, lohn-nachweis-saetze)_
3. Couverture · Nachweis : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — générer le Stundenzettel (PDF Vorlage) [lohn-nachweis-pdf] ; AZK Vormonat (la chaîne du compte-temps) [lohn-nachweis-azk] ; Baustelle/Büro — deux documents indépendants [lohn-nachweis-buero-baustelle] _(ancre lohn-nachweis-pdf, lohn-nachweis-azk, lohn-nachweis-buero-baustelle)_

### VT2609 Verwaltung · Verwaltung

1. Couverture · Dokumente & Scheine : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — « + Typ » — créer un Dokumenttyp [verwaltung-dokumenttyp-anlegen] ; les deux radars — « Wer ist nicht planbar » / « Läuft demnächst ab » [verwaltung-radare-dokumente] _(ancre verwaltung-dokumenttyp-anlegen, verwaltung-radare-dokumente)_
2. Couverture · pflichten-deckung : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Une pièce qui expire avant la vacation se lit « échue » pour cette vacation [pfl-r1] ; Le geste ouvre le formulaire sur LE type que la ligne nomme (S38) [pfl-r2] ; Une source non lue produit une limite lisible, jamais un faux zéro [pfl-r3] _(ancre pfl-r1, pfl-r2, pfl-r3)_
3. Couverture · Unterkunft : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — contrats & paiements — co-écriture [verwaltung-unterkunft-vertrag] _(ancre verwaltung-unterkunft-vertrag)_

### VT2609 Material · Materialwirtschaft

1. Ausgabe par QR : 1 × VT2609 Verbrauchsmaterial → VT2609-B03 Karlsruhe, destinataire M08
2. Ausgabe par QR : 4 × VT2609 Verbrauchsmaterial → VT2609-B04 Saarbrücken, destinataire M12
3. Ausgabe par QR : 5 × VT2609 Warnmittel → VT2609-B07 Kaiserslautern, destinataire M04
4. Nachbestellung ; Vorschlag nachbestellen ; Aushang
5. Couverture · Material (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Woche (bearbeiten) — éditer une position matérielle [material-woche-position-editer] ; Woche — « Bedarf aus der Historie » (prévision proposée) [material-bedarf-historie] ; Woche — message au jour à l'équipe (MatTeamMsg) [material-message-equipe-jour] ; Verlauf — consulter le journal du matériel (filtrable) [material-verlauf-filtrable] ; Bestand & Radar — « + Artikel » (créer une fiche d'inventaire) [material-artikel-anlegen] ; Bestand & Radar — modifier un article (formulaire ✎ / édition rapide) [material-artikel-modifier] ; Bestand & Radar — supprimer un article (🗑) [material-artikel-supprimer] ; Bestand & Radar — NACHBESTELL-RADAR (lecture) [material-nachbestell-radar] _(ancre material-woche-position-editer, material-bedarf-historie, material-message-equipe-jour, material-verlauf-filtrable, material-artikel-anlegen, material-artikel-modifier, material-artikel-supprimer, material-nachbestell-radar)_
6. Couverture · QR-Verfolgung (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Übersicht — « Ganze Position stornieren » & Journal › « ↩ Storno » [material-storno-position] ; Journal — « ↺ Storno aufheben » [material-storno-aufheben] ; Übersicht / Bericht — « ⇄ Transferieren » (Baustelle → Baustelle) [material-transferieren] ; Übersicht — Sammel-Rückgabe (retour par exception) [material-sammel-rueckgabe] ; Prüfung — « ✓ Freigeben » (une Rückgabe soumise par un Mitarbeiter) [material-rueckgabe-freigeben] ; Prüfung — « Ablehnen » (une Rückgabe soumise, refusée) [material-rueckgabe-ablehnen] ; Prüfung — « ↩ Entscheidung ändern » (démentir une Freigabe ou un refus) [material-rueckgabe-decision-changer] ; Vorschläge — accepter / refuser un Vorschlag du radar [material-vorschlaege-radar] _(ancre material-storno-position, material-storno-aufheben, material-transferieren, material-sammel-rueckgabe, material-rueckgabe-freigeben, material-rueckgabe-ablehnen, material-rueckgabe-decision-changer, material-vorschlaege-radar)_

### VT2609 Fuhrpark · Fuhrpark

1. Kfz-Kosten kfz_steuer · KA-VT 2603 · Kfz-Steuer · 80 €
2. Kfz-Kosten kfz_steuer · KL-VT 2607 · Kfz-Steuer · 40 €
3. Kfz-Kosten kfz_steuer · F-VT 2601 · Kfz-Steuer · 50 €
4. Kfz-Kosten kfz_steuer · DA-VT 2605 · Kfz-Steuer · 50 €
5. Kfz-Kosten kfz_steuer · AB-VT 2608 · Kfz-Steuer · 50 €
6. Kfz-Kosten kfz_steuer · SB-VT 2604 · Kfz-Steuer · 50 €
7. Kfz-Kosten kfz_steuer · N-VT 2606 · Kfz-Steuer · 50 €
8. Kfz-Kosten kfz_steuer · MA-VT 2602 · Kfz-Steuer · 50 €
9. T10 ② Les Kfz-Kosten du jour sont saisis (Leasing, Steuer, Versicherung) avec leur Baustelle _(T10·2 — ancre PROPOSÉE, à confirmer : fuhrpark-kosten)_
10. Couverture · Allgemein : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — ⚠ Panne melden [fuhrpark-panne-melden-ma] ; 🙋 Fahrzeug anfragen [fuhrpark-anfrage-ma] ; Übernahme / Rückgabe sans Manager [fuhrpark-qr-selfservice-ma] _(ancre fuhrpark-panne-melden-ma, fuhrpark-anfrage-ma, fuhrpark-qr-selfservice-ma)_
11. Couverture · Fahrzeugliste : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — ＋ Fahrzeug hinzufügen / ✎ Bearbeiten [fuhrpark-fahrzeug-anlegen] ; 🗑 Löschen [fuhrpark-fahrzeug-loeschen] ; EINSTELLUNGEN — Verbrauch (Auto & Bus) [fuhrpark-verbrauch-einstellungen] ; WAS DER FUHRPARK UNNÖTIG KOSTET [fuhrpark-unnoetige-kosten] _(ancre fuhrpark-fahrzeug-anlegen, fuhrpark-fahrzeug-loeschen, fuhrpark-verbrauch-einstellungen, fuhrpark-unnoetige-kosten)_
12. Couverture · TÜV & Wartung : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — TÜV FÄLLIG / DEMNÄCHST (radar) [fuhrpark-tuev-radar] ; cloches automatiques (FuhrparkWaechter) [fuhrpark-tuev-waechter] _(ancre fuhrpark-tuev-radar, fuhrpark-tuev-waechter)_
13. Couverture · Zuordnung : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — FÜHRERSCHEIN-DATENBANK [fuhrpark-fuehrerschein-datenbank] ; WELCHES FAHRZEUG (recommandation) [fuhrpark-welches-fahrzeug] ; Aktueller Fahrer (sofort) [fuhrpark-zuordnen-sofort] ; ➕ Neue Periode (von–bis) [fuhrpark-zuordnen-periode] ; Historie › ✎ Periode bearbeiten [fuhrpark-periode-bearbeiten] ; Historie › 🗑 Periode löschen [fuhrpark-periode-loeschen] _(ancre fuhrpark-fuehrerschein-datenbank, fuhrpark-welches-fahrzeug, fuhrpark-zuordnen-sofort, fuhrpark-zuordnen-periode, fuhrpark-periode-bearbeiten, fuhrpark-periode-loeschen)_

### VT2609 Kraftstoff · Kraftstoff

1. Beleg nr 2 contrôlé : 300 €
2. Anfrage nr 3 libérée : 250 €
3. Lohnabzug proposé pour M09 : 100 € ; le Lohn confirme
4. Beleg nr 10 contrôlé : 300 € (différence 35 €)
5. Lohnabzug proposé pour M13 : 50 € ; le Lohn confirme
6. Anfrage nr 18 libérée : 230 €
7. Beleg nr 21 contrôlé : 400 €
8. Lohnabzug proposé pour M05 : 25 € ; le Lohn confirme
9. Anfrage nr 27 libérée : 300 €
10. Tankbelege > 3 Tage : rappel
11. Couverture · Baustellen-Postfach : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — 📎 Tankbeleg hochladen (dépôt direct) [kraftstoff-postfach-hochladen] ; 🗑 Tankbeleg entfernen [kraftstoff-postfach-entfernen] _(ancre kraftstoff-postfach-hochladen, kraftstoff-postfach-entfernen)_
12. Couverture · kraftstoff-verbrauch-woche : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — La semaine estimée par Mitarbeiter, et la source de la consommation dite [kfv-r1] ; Un Tankgeld pour une Schicht se défalque, un motif hors planning compte à part [kfv-r2] ; Au-delà du seuil, l'alerte se lit, rien n'est bloqué [kfv-r3] _(ancre kfv-r1, kfv-r2, kfv-r3)_

### VT2609 Unterkunft · Unterkunft

1. Couverture · unterkunft-entscheidung : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Un cas de logement montre sa formule, sa source, son économie et son urgence, et dit ce qu'il n'a pas mesuré [ue-r1] ; Rien ne se réserve tout seul : la décision se tient avec sa raison, se reprend avec un motif, et une offre externe ne fabrique pas de maison [ue-r2] _(ancre ue-r1, ue-r2)_
2. Couverture · Verträge : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — + Vertrag anlegen [unterkunft-vertrag-anlegen] ; ⏹ Vertrag beenden [unterkunft-vertrag-beenden] ; ↺ Vertrag wieder öffnen [unterkunft-vertrag-wieder-oeffnen] ; Gezahlten Betrag korrigieren [unterkunft-zahlung-korrigieren] ; 🗑 Fälligkeit löschen [unterkunft-faelligkeit-loeschen] ; Regeln einstellen [unterkunft-regeln] _(ancre unterkunft-vertrag-anlegen, unterkunft-vertrag-beenden, unterkunft-vertrag-wieder-oeffnen, unterkunft-zahlung-korrigieren, unterkunft-faelligkeit-loeschen, unterkunft-regeln)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 06:00 · Fahrer M03 (F-VT 2601) · Mitfahrer M05 · Treffpunkt Sammelplatz VT2609 Frankfurt
2. Fahrgemeinschaft VT2609-B03 Karlsruhe · 06:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
3. Fahrgemeinschaft VT2609-B04 Saarbrücken · 06:00 · Fahrer M13 (SB-VT 2604) · Mitfahrer M12 · Treffpunkt Sammelplatz VT2609 Saarbrücken · Problem : M12 meldet
4. Couverture · Nicht optimiert : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — doublons, voitures vides, conflit Kraftstoff (lecture + relance) [fg-nicht-optimiert] _(ancre fg-nicht-optimiert)_
5. Couverture · Vorschläge (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Analyse aktualisieren (calcul des propositions) [fg-analyse] ; ✓ Bestätigen [fg-bestaetigen] ; ✗ Ablehnen [fg-ablehnen] ; ↩ Bestätigung zurücknehmen [fg-bestaetigung-aufheben] ; ↩ Ablehnung aufheben [fg-ablehnung-aufheben] ; 🔁 Fahrer wechseln [fg-fahrer-wechseln] ; ✏ ändern (Treffpunkt / Abfahrtszeit) [fg-treffpunkt-aendern] ; ⚠ Problem melden [fg-problem-melden-vorschlaege] _(ancre fg-analyse, fg-bestaetigen, fg-ablehnen, fg-bestaetigung-aufheben, fg-ablehnung-aufheben, fg-fahrer-wechseln, fg-treffpunkt-aendern, fg-problem-melden-vorschlaege)_

### VT2609 Statistik · Statistik

1. Affecte la position « Kfz-Steuer » (80 €) à VT2609-B03 Karlsruhe, manuell
2. Affecte la position « Kfz-Steuer » (40 €) à VT2609-B07 Kaiserslautern, manuell
3. Affecte la position « Kfz-Steuer » (50 €) à VT2609-B01 Frankfurt, manuell
4. Affecte la position « Kfz-Steuer » (50 €) à VT2609-B01 Frankfurt, manuell
5. Affecte la position « Kfz-Steuer » (50 €) à VT2609-B01 Frankfurt, manuell
6. Affecte la position « Kfz-Steuer » (50 €) à VT2609-B04 Saarbrücken, manuell
7. Affecte la position « Kfz-Steuer » (50 €) à VT2609-B04 Saarbrücken, manuell
8. Affecte la position « Kfz-Steuer » (50 €) à VT2609-B04 Saarbrücken, manuell
9. T10 ③ Le Statistiker AFFECTE les mêmes Kfz-Kosten le jour même, dans une VAGUE SÉPARÉE (ils doivent exister avant d'être affectés, leçon §7.18 du LAUF 2) _(T10·3 — ancre PROPOSÉE, à confirmer : statistik-zuordnung)_
10. Couverture · Kosten-Zuordnung : 4 fonction(s) de l'app jouées PAR LEUR ANCRE — un Vorschlag : annehmen / manuell zuordnen / ablehnen [statistiker-vorschlag-entscheiden] ; Alle offenen Vorschläge annehmen [statistiker-alle-annehmen] ; Auswahl ou Alle ablehnen → Pauschal-Umlage [statistiker-masse-ablehnen] ; Alle Zuordnungen zurücksetzen [statistiker-alle-zuruecksetzen] _(ancre statistiker-vorschlag-entscheiden, statistiker-alle-annehmen, statistiker-masse-ablehnen, statistiker-alle-zuruecksetzen)_
11. Couverture · Rentabilität / Defizit-Analyse : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Zeitraum wählen (Tag/Woche/Monat/Jahr) et trier [statistiker-periode] _(ancre statistiker-periode)_
12. Couverture · wirtschaft : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — La complétude se lit AVANT le verdict, et une base trouée ne dit jamais « bestätigt » [wi-r1] ; « Befund anlegen » refuse en le disant tant qu'une des cinq obligations manque [wi-r2] ; Le simulateur calcule au bouton et n'écrit rien [wi-r3] _(ancre wi-r1, wi-r2, wi-r3)_

### VT2609 LN-Management · LN-Management

1. Fin de l'Abschnitt 1 : 7 LN — états korrekt, digital, fehlt, falsch zugeordnet ; Klärung LN posée à l'Einsatzleitung
2. Couverture · Baustellen-Postfach : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Dokument hinzufügen (LN / Rechnung / Tankbeleg unifié) [lnb-postfach-dokument] _(ancre lnb-postfach-dokument)_
3. Couverture · Leistungsnachweise (3/3) : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — 🗑 Datei löschen / Wiederherstellen (corbeille) [lnb-datei-loeschen] ; Sakra-Qualität (taux de rejet, lecture) [lnb-sakra-qualitaet] _(ancre lnb-datei-loeschen, lnb-sakra-qualitaet)_
4. Couverture · lnw-bearbeiten : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Toutes les informations se corrigent, et chaque correction porte son origine [lnwb-r1] ; Ce qui ne se corrige pas porte son motif, et un enregistrement vide ne s'écrit pas [lnwb-r2] ; Une signature gèle le contenu : la correction passe par une version neuve [lnwb-r3] _(ancre lnwb-r1, lnwb-r2, lnwb-r3)_

### VT2609 Projektmanager · Projektmanagement

1. Couverture · Baustellen-Postfach : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Consulter (sans écrire) [pm-postfach-lecture] _(ancre pm-postfach-lecture)_
2. Couverture · Rentabilität je Baustelle : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Rentabilität je Baustelle (lecture, écran partagé avec le Statistiker) [pm-rentabilitaet] _(ancre pm-rentabilitaet)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 confirme sa Schicht (B05 06:00-16:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 confirme sa Schicht (B07 06:00-18:44), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M05 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M06 : Krankmeldung (AU) du 30.11.
7. M07 confirme sa Schicht (B07 06:00-17:44), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M08 confirme sa Schicht (B03 06:00-16:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M09 confirme sa Schicht (B04 06:00-17:48), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M10 confirme sa Schicht (B02 06:00-18:20), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M11 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M12 confirme sa Schicht (B04 06:00-17:55), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
13. M12 demande un Vorschuss de 150 €
14. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M14 confirme sa Schicht (B06 06:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
16. M15 : Urlaubsantrag du 30.11.
17. Premier anneau de Tausch accepté (Plan, Bestätigung, FG, Fuel, Durchführung, LN et Lohn bougent)
18. M01 écrit au chat d'équipe (B01 06:00-18:00) avec M03 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà
19. T5 ④ Au J+3 (30.11.) M10 TÉLÉVERSE son AU : le palier « ERINNERT · 3 TAGE » s'éteint, et le dossier se ferme _(T5·4 — ancre PROPOSÉE, à confirmer : mitarbeiter-au-upload — cloche chez verwaltung)_
20. T7 ① La Baustellenkontrolle se PRÉPARE la veille de son Einsatzzeitraum, sur bouton, une par chantier, datée de sa période _(T7·1 — ancre kontrolle-vorbereiten)_
21. Couverture · Cloche : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — Bestätigen/Ablehnen directement depuis la notification [mitarbeiter-cloche] _(ancre mitarbeiter-cloche)_
22. Couverture · kontrolle-vorbereiten (1/2) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Depuis akte.kontrolle-vorbereiten [kontrolle-vorbereiten-r1] ; Cliquer chaque kontrolle.umfang-waehlen [kontrolle-vorbereiten-r2] ; Sans jour choisi [kontrolle-vorbereiten-r3] ; Choisir un jour par kontrolle.tag-waehlen, puis kontrolle.vorbereiten [kontrolle-vorbereiten-r4] ; Lire kontrolle.manko [kontrolle-vorbereiten-r5] ; Sans droit d'écriture [kontrolle-vorbereiten-r6] ; À 375 px [kontrolle-vorbereiten-r7] ; Profil Teamleiter, Geschäftsführung ou Administrator, modèle non libéré [kontrolle-vorbereiten-r8] _(ancre kontrolle-vorbereiten-r1, kontrolle-vorbereiten-r2, kontrolle-vorbereiten-r3, kontrolle-vorbereiten-r4, kontrolle-vorbereiten-r5, kontrolle-vorbereiten-r6, kontrolle-vorbereiten-r7, kontrolle-vorbereiten-r8)_
23. Couverture · Material : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — QR-Code scannen & mitnehmen [mitarbeiter-material-qr] ; Zurückbringen (ins Lager) — Foto Pflicht [mitarbeiter-material-zurueck] ; Übergabe am Einsatzort bestätigen (annehmen / teilweise / ablehnen) [mitarbeiter-material-uebergabe] _(ancre mitarbeiter-material-qr, mitarbeiter-material-zurueck, mitarbeiter-material-uebergabe)_
24. Couverture · Plan (2/2) : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — PSA & Kleidung — case « vollständig » [mitarbeiter-psa] ; Notfall (112, GF anrufen, Standort senden) [mitarbeiter-notfall] ; Wecker laden (.ics) & Browser-Erinnerung [mitarbeiter-wecker] _(ancre mitarbeiter-psa, mitarbeiter-notfall, mitarbeiter-wecker)_
25. Couverture · telefon-hochformat-474 (1/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Au téléphone, la Dispo vient d'abord, repliée, la grille après (502) [hoch474-wochenplan-reihe] ; La barre de la semaine tient dans la largeur, ses deux flèches comprises [hoch474-wochenplan-woche] ; Lage tient au téléphone en portrait [hoch474-lage] ; Josan-Assistent tient au téléphone en portrait [hoch474-assistent] ; Entscheidungen tient au téléphone en portrait [hoch474-entscheidungen] ; Zahlen-Cockpit tient au téléphone en portrait [hoch474-gfcockpit] ; Berichte tient au téléphone en portrait [hoch474-berichte] ; Koordination tient au téléphone en portrait [hoch474-koord] _(ancre hoch474-wochenplan-reihe, hoch474-wochenplan-woche, hoch474-lage, hoch474-assistent, hoch474-entscheidungen, hoch474-gfcockpit, hoch474-berichte, hoch474-koord)_
26. Couverture · telefon-hochformat-474 (6/10) : 8 fonction(s) de l'app jouées PAR LEUR ANCRE — Fahrzeugpostfach tient au téléphone en portrait [hoch474-fzpostfach] ; Führerscheine tient au téléphone en portrait [hoch474-fzfuehrerschein] ; ADAC tient au téléphone en portrait [hoch474-fzadac] ; TÜV & Wartung tient au téléphone en portrait [hoch474-fzwartung] ; Ereignisse tient au téléphone en portrait [hoch474-fzereignis] ; Fahrten je Fahrzeug tient au téléphone en portrait [hoch474-fzfahrten] ; Versicherung tient au téléphone en portrait [hoch474-fzversicherung] ; Kfz-Kosten tient au téléphone en portrait [hoch474-fzkosten] _(ancre hoch474-fzpostfach, hoch474-fzfuehrerschein, hoch474-fzadac, hoch474-fzwartung, hoch474-fzereignis, hoch474-fzfahrten, hoch474-fzversicherung, hoch474-fzkosten)_

## 01.12. (mardi) · acte PERTURBER

### VT2609 Master · Wilfrid Nya

1. Couverture · nk-register : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — Un registre non lu n'est pas un registre vide [nk-r1] ; Les six étapes, dans l'ordre, et la clôture qui se refuse [nk-r2] ; Un geste que la matrice refuse est fermé, et il dit quel domaine le refuse [nk-r3] ; Celui qui ne peut que signaler ne voit que ce qu'il a signalé [nk-r4] ; L'efficacité se vérifie à part, et elle peut conclure que la mesure n'a pas agi [nk-r5] _(ancre nk-r1, nk-r2, nk-r3, nk-r4, nk-r5)_

### VT2609 GF · Geschäftsführung

1. Krankmeldung (AU) de M05 : décision genehmigt
2. Krankmeldung (AU) de M07 : décision genehmigt
3. Krankmeldung (AU) de M11 : décision genehmigt
4. Krankmeldung (AU) de M14 : décision genehmigt
5. Krankmeldung (AU) de M15 : décision genehmigt
6. Droit kraftstoff retiré en session vivante : Annehmen refusé sans reload ; droit restauré, la même action passe (AQ)
7. T14 ③ Un droit est RETIRÉ en session vivante : l'action refuse SANS rechargement ; le droit rendu, la même action passe _(T14·3 — ancre PROPOSÉE, à confirmer : rechte-live)_

### VT2609 Teamleiter · Teamleitung

1. Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung aufheben

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B05 Darmstadt · 100 SI · 06:00-18:00
2. Schicht M04 · VT2609-B07 Kaiserslautern · 225 ARB W · 06:00-18:00
3. Schicht M06 · VT2609-B02 Mannheim · 375 HIB · 06:00-18:00
4. Schicht M08 · VT2609-B03 Karlsruhe · 150 SA · 06:00-18:00
5. Schicht M09 · VT2609-B02 Mannheim · 175 SA W · 22:00-06:00 · NACHT → NZ
6. Schicht M10 · VT2609-B02 Mannheim · 300 SAS · 06:00-12:00 · double journée — matin
7. Schicht M10 · VT2609-B03 Karlsruhe · 325 BÜP · 13:00-19:00 · double journée — après-midi, l'autre chantier
8. Schicht M13 · VT2609-B04 Saarbrücken · 150 SA · 06:00-18:00
9. Kraftstoff-Anfrage nr 7 pour M06, VT2609-B02 Mannheim, 350 € · OCR erroné, montant saisi prioritaire
10. Kraftstoff-Anfrage nr 11 pour M08, VT2609-B03 Karlsruhe, 400 € · Beleg supérieur puis Betrag corrigé
11. Kraftstoff-Anfrage nr 26 pour M04, VT2609-B07 Kaiserslautern, 300 € · exact
12. T5 ⑤ L'Einsatzleitung DÉCIDE une Krankmeldung du 01.12. (la seule exception d'Anträge qu'elle tranche) _(T5·5 — ancre PROPOSÉE, à confirmer : einsatzleiter-antrag-krank)_
13. T5 ⑥ Le Planungsassistent propose un REMPLAÇANT pour la Schicht libérée ; le remplaçant s'écrit en « abgerechnet als », « gemeldet als » garde le nom annoncé _(T5·6 — ancre PROPOSÉE, à confirmer : planungsassistent.ersatz)_

### VT2609 Lohn · Lohnbuchhaltung

1. T3 ⑨ Le Prüfassistent du Lohn signale la même alerte de son côté, avec le responsable et le geste _(T3·9 — ancre PROPOSÉE, à confirmer : pruefassistent)_

### VT2609 Verwaltung · Verwaltung

1. Schulung de M02 enregistrée (8 h)
2. Schulung de M03 enregistrée (8 h)
3. Schulung de M12 enregistrée (8 h)
4. Dokument M06 à J-7 → nicht planbar → Dokument anfordern ; l'AU de M10 (Krankmeldung du 27.11.) est arrivée au J+3 le 30.11. : le dossier se ferme et le palier s'éteint

### VT2609 Material · Materialwirtschaft

1. Ausgabe par QR : 2 × VT2609 Signalmittel → VT2609-B07 Kaiserslautern, destinataire M04

### VT2609 Fuhrpark · Fuhrpark

1. Ereignis panne · N-VT 2606 Sprinter Nürnberg · Panne auf der Fahrt zur Baustelle B06 — Getriebe · 2200 €
2. Kfz-Kosten leasing · KA-VT 2603 · Leasingrate Dezember · 300 €
3. Kfz-Kosten versicherung · KA-VT 2603 · Kfz-Versicherung Q4 · 120 €
4. Kfz-Kosten leasing · DA-VT 2605 · Leasingrate Dezember · 300 €
5. Kfz-Kosten sonstiges · DA-VT 2605 · Reifenwechsel · 150 €
6. Kfz-Kosten leasing · F-VT 2601 · Leasingrate Dezember · 300 €
7. Kfz-Kosten versicherung · MA-VT 2602 · Kfz-Versicherung Q4 · 100 €
8. Kfz-Kosten versicherung · KL-VT 2607 · Kfz-Versicherung Q4 · 110 €
9. Kfz-Kosten versicherung · AB-VT 2608 · Kfz-Versicherung Q4 · 110 €
10. Kfz-Kosten versicherung · F-VT 2601 · Kfz-Versicherung Q4 · 100 €
11. Kfz-Kosten versicherung · DA-VT 2605 · Kfz-Versicherung Q4 · 100 €
12. Kfz-Kosten versicherung · SB-VT 2604 · Kfz-Versicherung Q4 · 100 €
13. Kfz-Kosten versicherung · N-VT 2606 · Kfz-Versicherung Q4 · 100 €
14. Panne B06 (Sprinter Nürnberg) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung
15. T10 ④ Une PANNE parcourt ses quatre états : gemeldet, geschätzt, an Leitung, erledigt ; chaque état se voit _(T10·4 — ancre PROPOSÉE, à confirmer : fuhrpark-ereignis — cloche chez gf)_

### VT2609 Kraftstoff · Kraftstoff

1. Anfrage nr 7 libérée : 350 €
2. Lohnabzug proposé pour M11 : 35 € ; le Lohn confirme
3. Anfrage nr 11 libérée : 400 €
4. Anfrage nr 26 libérée : 300 €

### VT2609 Unterkunft · Unterkunft

1. T3 ⑧ L'Unterkunft-Entscheidung compare la route tous les jours à un lit sur place : formule, source, économie, urgence ; les seuils 150 € / 2 jours et 400 € / 5 jours se lisent en clair, et le temps de volant n'est PAS compté comme un coût _(T3·8 — ancre unterkunft-entscheidung)_
2. T9 ④ La décision prise, un VERTRAG est posé pour le reste du mois ; une Unterkunft déjà utilisée près du chantier est proposée en premier avec son prix connu et sa source _(T9·4 — ancre PROPOSÉE, à confirmer : unterkunft-vertrag)_
3. T9 ⑤ Une Belegung en double sur le même lit AVERTIT, et ne s'écrit pas en silence _(T9·5 — ancre PROPOSÉE, à confirmer : unterkunft-belegung — cloche chez einsatzleiter)_
4. T9 ⑥ La Prüfung de l'Unterkunft-Entscheidung tourne TOUTE SEULE en arrière-plan (Wächter) : l'alerte est là sans que personne ait ouvert l'écran, et c'est le Wächter qui l'a posée, pas le rendu _(T9·6 — ancre PROPOSÉE, à confirmer : unterkunft.waechter)_

### VT2609 Statistik · Statistik

1. Affecte la position « Leasingrate Dezember » (300 €) à VT2609-B03 Karlsruhe, manuell
2. Affecte la position « Kfz-Versicherung Q4 » (120 €) à VT2609-B03 Karlsruhe, manuell
3. Affecte la position « Leasingrate Dezember » (300 €) à VT2609-B05 Darmstadt, manuell
4. Affecte la position « Reifenwechsel » (150 €) à VT2609-B05 Darmstadt, manuell
5. Affecte la position « Leasingrate Dezember » (300 €) à VT2609-B02 Mannheim, manuell
6. Affecte la position « Kfz-Versicherung Q4 » (100 €) à VT2609-B02 Mannheim, manuell
7. Affecte la position « Kfz-Versicherung Q4 » (110 €) à VT2609-B07 Kaiserslautern, manuell
8. Affecte la position « Kfz-Versicherung Q4 » (110 €) à VT2609-B07 Kaiserslautern, manuell
9. Affecte la position « Kfz-Versicherung Q4 » (100 €) à VT2609-B01 Frankfurt, manuell
10. Affecte la position « Kfz-Versicherung Q4 » (100 €) à VT2609-B01 Frankfurt, manuell
11. Affecte la position « Kfz-Versicherung Q4 » (100 €) à VT2609-B04 Saarbrücken, manuell
12. Affecte la position « Kfz-Versicherung Q4 » (100 €) à VT2609-B04 Saarbrücken, manuell

### VT2609 Qualitätsmanagement

1. T7 ③ Le Qualitätsmanager reçoit l'écart au registre des Abweichungen et Maßnahmen (R13) et ouvre son dossier ; son écran d'atterrissage est le Baustellen-Postfach _(T7·3 — ancre PROPOSÉE, à confirmer : nk-register)_
2. Couverture · qm-uebersicht : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Un monde non lu n est pas un monde vide [qm-ue-r1] ; Les six espaces du §8, dans l ordre du concept, avec leurs Aufgaben [qm-ue-r2] ; Un zero et un inconnu ne se disent pas avec la meme phrase [qm-ue-r3] ; Un espace hors de portee du profil se nomme, il ne se tait pas [qm-ue-r4] ; Ce que la file lui montre hors de ses six espaces, et les regles qu aucun espace ne range [qm-ue-r5] ; Un fait ouvert mene a l ecran ou il se traite [qm-ue-r6] _(ancre qm-ue-r1, qm-ue-r2, qm-ue-r3, qm-ue-r4, qm-ue-r5, qm-ue-r6)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 : Sicherheitsunterweisung (UP) du 01.12.
3. M03 : Sicherheitsunterweisung (UP) du 01.12.
4. M04 confirme sa Schicht (B07 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M05 : Krankmeldung (AU) du 01.12.
6. M06 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M07 : Krankmeldung (AU) du 01.12.
8. M08 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M09 confirme sa Schicht (B02 22:00-06:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M10 confirme sa Schicht (B02 06:00-12:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M10 confirme sa Schicht (B03 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M11 : Krankmeldung (AU) du 01.12.
13. M12 : Sicherheitsunterweisung (UP) du 01.12.
14. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M14 : Krankmeldung (AU) du 01.12.
16. M15 : Krankmeldung (AU) du 01.12.
17. M05 dépose le Tankbeleg de l'Anfrage nr 3 : 250 €
18. M02 dépose le Tankbeleg de l'Anfrage nr 18 : 200 €
19. M07 dépose le Tankbeleg de l'Anfrage nr 27 : 300 €
20. Krank + Arbeit : M05 est krank le 01.12. et pointe quand même → Klärung AH ; UP + Schicht : on tente d'assigner une Schicht à M03, en Sicherheitsunterweisung ce jour, et le plan refuse en NOMMANT ; Tausch (M09), Unterkunft Problem, Baustellenproblem, Notfall 112 testé, Standort senden, GPS indisponible
21. T3 ⑦ Une demande de Tankgeld sur PLUSIEURS jours est posée : l'app le signale d'elle-même avec le montant de la semaine _(T3·7 — ancre PROPOSÉE, à confirmer : tankgeld.alarm — cloche chez unterkunft)_
22. T5 ⑦ Urlaub, Sicherheitsunterweisung (UP) et Schulung sont demandés et décidés ; l'Urlaubskonto bouge du même nombre de jours _(T5·7 — ancre mitarbeiter-urlaub)_
23. T7 ② Un Mitarbeiter SIGNALE un écart (Abweichung melden) depuis son profil ; il ne voit QUE le sien, jamais celui d'un autre _(T7·2 — ancre PROPOSÉE, à confirmer : ma-abweichung — cloche chez qm)_
24. Couverture · ma-abweichung : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Le chantier de sa Schicht du jour est propose, et l ecran dit d ou il vient [ma-abw-r1] ; Un signalement entre par la porte du registre, et revient avec son etat [ma-abw-r2] ; Le bouton d envoi refuse, et il dit lequel de ses champs manque [ma-abw-r3] ; Il ne voit que ce qu il a signale lui-meme [ma-abw-r4] ; Une liste non lue n est pas une liste vide [ma-abw-r5] ; Le champ de la photo n existe que si l hote sait la ranger [ma-abw-r6] _(ancre ma-abw-r1, ma-abw-r2, ma-abw-r3, ma-abw-r4, ma-abw-r5, ma-abw-r6)_

## 02.12. (mercredi) · acte PERTURBER

### VT2609 Master · Wilfrid Nya

1. CAS : deux navigateurs, session A écrit, session B stale → aucun silent overwrite (Plan, Material, Fuel, Kosten, Unterkunft)
2. T14 ④ Deux navigateurs, session A écrit, session B périmée : aucun écrasement silencieux (Plan, Material, Fuel, Kosten, Unterkunft) _(T14·4 — ancre PROPOSÉE, à confirmer : cas-zwei-sitzungen)_

### VT2609 GF · Geschäftsführung

1. Krankmeldung (AU) de M02 : décision genehmigt
2. Krankmeldung (AU) de M08 : décision genehmigt
3. Krankmeldung (AU) de M09 : décision genehmigt
4. Krankmeldung (AU) de M12 : décision genehmigt

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M03 · VT2609-B01 Frankfurt · 150 SA · 06:00-18:00
2. Schicht M04 · VT2609-B07 Kaiserslautern · 250 BAE · 06:00-18:00
3. Schicht M05 · VT2609-B01 Frankfurt · 100 SI · 06:00-18:00
4. Schicht M07 · VT2609-B07 Kaiserslautern · 100 SI · 06:00-18:00
5. Schicht M10 · VT2609-B03 Karlsruhe · 150 SA · 06:00-18:20 · (Schicht justierbar : +20 min nettes, l'heure de fin ci-dessus en tient compte)
6. Kraftstoff-Anfrage nr 28 pour M05, VT2609-B01 Frankfurt · adresse invalide → refus
7. T2 ⑪ Une LIGNE de personne est effacée dans le Kasten, puis une BAUSTELLE entière est effacée partout (cascade par liste) : la confirmation NOMME ce qui part, le Verlauf le garde, et un retour reste possible _(T2·11 — ancre PROPOSÉE, à confirmer : kasten.loeschen)_
8. T6 ⑤ Le plan REFUSE une cellule pour M06 et DIT pourquoi, en nommant le document et sa date _(T6·5 — ancre PROPOSÉE, à confirmer : wochenplan.refus-dokument)_

### VT2609 Lohn · Lohnbuchhaltung

1. Fin de mois : Büro de novembre contrôlé par le Büro-Kalender (saisie par exception), Ist verrouillés ; Klärungen préparées

### VT2609 Verwaltung · Verwaltung

1. Schulung de M01 enregistrée (8 h)
2. Schulung de M06 enregistrée (8 h)
3. Schulung de M11 enregistrée (8 h)
4. Schulung de M13 enregistrée (8 h)
5. Schulung de M14 enregistrée (8 h)
6. Schulung de M15 enregistrée (8 h)
7. Dokument M06 EXPIRÉ (02.12.) : nicht planbar, Lohnfreigabe bloquée ; PSA-Kosten saisis (§5 P)
8. T6 ④ Le document de M06 EXPIRE pendant le lauf (02.12.) : la dokumentRegel le rend non planifiable, et la Lohnfreigabe se bloque _(T6·4 — ancre PROPOSÉE, à confirmer : dokument-regel — cloche chez einsatzleiter)_

### VT2609 Material · Materialwirtschaft

1. Verlust Werkzeugkoffer (B06), Funkgeräte (B04) ; Schaden ATWS-Set (B03) ; double scan < 10 s ; code inconnu ; caméra indisponible
2. T4 ⑤ Un Verlust est consigné avec son motif et son porteur ; le coût tombe sur la Baustelle de l'article _(T4·5 — ancre PROPOSÉE, à confirmer : material-verlust)_
3. T4 ⑥ Une DOUBLE Ausgabe (deux scans du même code sous dix secondes) est stornée : un seul mouvement reste, le stock n'a pas bougé deux fois _(T4·6 — ancre PROPOSÉE, à confirmer : material-storno)_

### VT2609 Kraftstoff · Kraftstoff

1. Beleg nr 3 contrôlé : 250 €
2. Beleg nr 18 contrôlé : 200 € (différence 30 €)
3. Beleg nr 27 contrôlé : 300 €
4. Anfrage nr 28 REFUSÉE : adresse invalide → refus

### VT2609 Unterkunft · Unterkunft

1. Konflikt de Belegung, Auszug, Auszug zurücknehmen ; Problem Mitarbeiter

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 06:00 · Fahrer M03 (F-VT 2601) · Mitfahrer M05 · Treffpunkt Sammelplatz VT2609 Frankfurt

### VT2609 Qualitätsmanagement

1. T7 ④ Le registre passe ses SIX étapes dans l'ordre ; une clôture tentée avant la sixième est REFUSÉE avec son motif _(T7·4 — ancre PROPOSÉE, à confirmer : nk-register.schritte)_
2. T7 ⑤ Une Maßnahme est posée, avec son responsable et sa Frist ; le QM PROPOSE, il n'ordonne pas _(T7·5 — ancre PROPOSÉE, à confirmer : nk-massnahme — cloche chez teamleiter)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 : Sicherheitsunterweisung (UP) du 02.12.
2. M02 : Krankmeldung (AU) du 02.12.
3. M03 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 confirme sa Schicht (B07 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M05 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M06 : Sicherheitsunterweisung (UP) du 02.12.
7. M07 confirme sa Schicht (B07 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M08 : Krankmeldung (AU) du 02.12.
9. M09 : Krankmeldung (AU) du 02.12.
10. M10 confirme sa Schicht (B03 06:00-18:20), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M11 : Sicherheitsunterweisung (UP) du 02.12.
12. M12 : Krankmeldung (AU) du 02.12.
13. M13 : Sicherheitsunterweisung (UP) du 02.12.
14. M14 : Sicherheitsunterweisung (UP) du 02.12.
15. M15 : Sicherheitsunterweisung (UP) du 02.12.
16. M06 dépose le Tankbeleg de l'Anfrage nr 7 : 350 €
17. M08 dépose le Tankbeleg de l'Anfrage nr 11 : 400 €
18. M04 dépose le Tankbeleg de l'Anfrage nr 26 : 300 €
19. Startpunkt change ; Krank offline (M12), logout ; M13 login : la queue de M12 ne part jamais comme M13 ; F5 ; double clic
20. M03 écrit au chat d'équipe (B01 06:00-18:00) avec M05 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà
21. T4 ④ Un Schaden est rendu (DEFEKT, photo) : ce n'est PAS un Verlust, et la valeur détruite se lit comme un Schaden _(T4·4 — ancre PROPOSÉE, à confirmer : material-schaden)_

## 03.12. (jeudi) · acte PERTURBER

### VT2609 Master · Wilfrid Nya

1. Diagnose : après Offline/CAS (synchro)

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B05 Darmstadt · 150 SA · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
2. Schicht M02 · VT2609-B05 Darmstadt · 100 SI · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
3. Schicht M03 · VT2609-B01 Frankfurt · 150 SA · 22:00-06:00 · NACHT → NZ
4. Schicht M04 · VT2609-B01 Frankfurt · 300 SAS · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
5. Schicht M05 · VT2609-B01 Frankfurt · 150 SA · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
6. Schicht M06 · VT2609-B02 Mannheim · 200 ARB · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
7. Schicht M07 · VT2609-B06 Nürnberg · 175 SA W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
8. Schicht M08 · VT2609-B03 Karlsruhe · 200 ARB · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
9. Schicht M10 · VT2609-B02 Mannheim · 150 SA · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
10. Schicht M11 · VT2609-B03 Karlsruhe · 175 SA W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
11. Schicht M12 · VT2609-B04 Saarbrücken · 100 SI · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
12. Schicht M13 · VT2609-B04 Saarbrücken · 175 SA W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
13. Schicht M14 · VT2609-B06 Nürnberg · 275 MO LF · 22:00-06:00 · NACHT → NZ
14. Schicht M15 · VT2609-B06 Nürnberg · 425 WS HFE · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
15. Kraftstoff-Anfrage nr 19 pour M01, VT2609-B05 Darmstadt, 200 € · illisible puis Beleg nachreichen
16. Kraftstoff-Anfrage nr 22 pour M07, VT2609-B06 Nürnberg, 250 € · exact
17. Kraftstoff-Anfrage nr 23 pour M07, VT2609-B06 Nürnberg, 250 € · Beleg multiple
18. Kraftstoff-Anfrage nr 29 pour M13, VT2609-B04 Saarbrücken · véhicule TÜV expiré → refus
19. Planungsassistent dans le monde perturbé de l'acte 2 (les Krankmeldungen du 01.12. et du 02.12., les Sicherheitsunterweisungen, M06 bloqué par son document expiré, le Kombi SB-VT 2604 immobilisé par son TÜV, un Tausch en cours, M10 chargé de deux cellules le 01.12.) ; les nuits de l'acte ; Ersatzplanung

### VT2609 Lohn · Lohnbuchhaltung

1. Bürotag M01 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
2. Bürotag M02 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
3. Bürotag M04 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
4. Bürotag M05 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
5. Bürotag M06 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
6. Bürotag M07 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
7. Bürotag M08 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
8. Bürotag M10 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
9. Bürotag M11 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
10. Bürotag M12 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
11. Bürotag M13 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
12. Bürotag M15 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
13. Monatswechsel : Lohn NOVEMBRE, 15 paies ; les 15 Klärungen ouvertes (AH) ; 30 Nachweise ; AZK Vormonat → Aufbau → Abbau → NEU ; Vorschuss-Abzug de décembre annoncé ; Freigabe bloquée par Pflichtdokument (M06) et par Klärung
14. Date d'effet d'un Lohnsatz au 01.12 (Konditionen : M03 monte de 45,60 à 48,00 €, M08 baisse de 45,60 à 44,40 €) : Konditionen → Lohnberechnung → Nachweis → DATEV → Statistik
15. T1 ⑫ Le Lohn-Monat November rend les mêmes heures pour la même Schicht (détail `tr.lm-det`), et le nom qu'il paie est l'« abgerechnet als » _(T1·12 — ancre PROPOSÉE, à confirmer : lohn-monat)_
16. T14 ⑤ La paie lit les sigles PAR CODE et non par leur nom : BAE (250) et ATWS BED (400) ont changé de nom le 07.10, et le montant n'a pas bougé d'un centime _(T14·5 — ancre PROPOSÉE, à confirmer : lohn-sigles)_
17. T3 ⑩ Le Lohn CONFIRME la retenue ; elle entre au Lohn-Monat du mois où le Kraftstoff l'a proposée, pas d'un autre _(T3·10 — ancre PROPOSÉE, à confirmer : lohn-abzuege)_
18. T5 ⑧ Le Lohn paie ou ne paie pas l'absence SELON LA VERTRAGSART, et la ligne dit laquelle ; les Zuschläge de l'absence payée se comptent à part _(T5·8 — ancre PROPOSÉE, à confirmer : lohn-absenzen)_
19. T8 ③ Le Lohn-Monat NOVEMBER est posé, puis VERROUILLÉ ; il ne porte que le LAUF 3, et la somme des deux mois vaut le Lohn total du lauf _(T8·3 — ancre PROPOSÉE, à confirmer : monatsabschluss.lohn)_
20. T8 ④ Le Büro-Monat de novembre est verrouillé avec lui _(T8·4 — ancre PROPOSÉE, à confirmer : monatsabschluss.buero)_
21. T8 ⑦ Un Lohnsatz à DATE D'EFFET au 01.12. (M03 de 45,60 à 48,00 €, M08 de 45,60 à 44,40 €) coupe au bon jour : novembre garde l'ancien taux, décembre prend le neuf _(T8·7 — ancre PROPOSÉE, à confirmer : lohn-konditionen)_

### VT2609 Verwaltung · Verwaltung

1. Schulung de M09 enregistrée (8 h)

### VT2609 Material · Materialwirtschaft

1. Verlust : 4 × VT2609 Funkgerät sur VT2609-B04 Saarbrücken, porteur M13, motif
2. Verlust : 1 × VT2609 Werkzeugkoffer sur VT2609-B06 Nürnberg, porteur M14, motif
3. Ausgabe par QR : 2 × VT2609 Absperrmaterial → VT2609-B05 Darmstadt, destinataire M02
4. Ausgabe par QR : 2 × VT2609 Warnmittel → VT2609-B06 Nürnberg, destinataire M14

### VT2609 Fuhrpark · Fuhrpark

1. TÜV du Kombi Saarbrücken (SB-VT 2604) expiré le 03.12. : Kraftstoff refuse (nr 29) ; Fahrzeug-Anfrage
2. T10 ⑤ Le TÜV du Kombi SB-VT 2604 expire le 03.12. : le radar l'annonce, le Wächter le voit sans qu'on ouvre l'écran, et le Kraftstoff REFUSE la demande nr 29 en nommant le TÜV _(T10·5 — ancre PROPOSÉE, à confirmer : fuhrpark-tuev)_

### VT2609 Kraftstoff · Kraftstoff

1. Beleg nr 7 contrôlé : 350 €
2. Beleg nr 11 contrôlé : 400 €
3. Lohnabzug proposé pour M02 : 30 € ; le Lohn confirme
4. Anfrage nr 19 libérée : 200 €
5. Anfrage nr 22 libérée : 250 €
6. Anfrage nr 23 libérée : 250 €
7. Beleg nr 26 contrôlé : 300 €
8. Anfrage nr 29 REFUSÉE : véhicule TÜV expiré → refus

### VT2609 Unterkunft · Unterkunft

1. T8 ⑥ La Monatssperre de l'Unterkunft est posée ; une Zahlung de novembre refuse avec son motif _(T8·6 — ancre PROPOSÉE, à confirmer : unterkunft.monatssperre)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 13:00 · Fahrer M05 (KL-VT 2607) · Mitfahrer M04 · Treffpunkt Sammelplatz VT2609 Frankfurt
2. Fahrgemeinschaft VT2609-B03 Karlsruhe · 13:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
3. Fahrgemeinschaft VT2609-B04 Saarbrücken · 13:00 · Fahrer M13 (SB-VT 2604) · Mitfahrer M12 · Treffpunkt Sammelplatz VT2609 Saarbrücken
4. Fahrgemeinschaft VT2609-B05 Darmstadt · 13:00 · Fahrer M01 (DA-VT 2605) · Mitfahrer M02 · Treffpunkt Sammelplatz VT2609 Darmstadt
5. Fahrgemeinschaft VT2609-B06 Nürnberg · 13:00 · Fahrer M07 (AB-VT 2608) · Mitfahrer M15 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M15 meldet

### VT2609 Statistik · Statistik

1. Umlage du Statistiker saisie en « aufteilen » à quatre décimales ; les sept modes KOSTEN_WIRKUNG passés en revue
2. T1 ⑬ La Statistik rend les mêmes heures et le même coût de main d'œuvre pour la même Baustelle _(T1·13 — ancre PROPOSÉE, à confirmer : statistik.kosten)_
3. T10 ⑥ La Statistik rend 4 910 € par la source fuhrpark, chaque position sur SA Baustelle _(T10·6 — ancre PROPOSÉE, à confirmer : statistik.fuhrpark)_
4. T3 ⑪ La Statistik rend Σ Belege à 8 400 € par la source kraftstoff ; le Leitstand rend Σ LIBÉRÉ, un autre chiffre, et les deux se lisent _(T3·11 — ancre PROPOSÉE, à confirmer : statistik.quellen)_
5. T4 ⑦ La Statistik rend 5 950 € par la source material, et la Kostenzuordnung dit par quelle Baustelle _(T4·7 — ancre PROPOSÉE, à confirmer : statistik.material)_
6. T8 ⑤ La Statistik et les Rechnungen de novembre se verrouillent ; une Kostenzuordnung de novembre refuse avec son motif _(T8·5 — ancre PROPOSÉE, à confirmer : monatsabschluss.statistik)_
7. T9 ⑦ La Statistik rend 6 500 € par la source unterkunft, par chantier _(T9·7 — ancre PROPOSÉE, à confirmer : statistik.unterkunft)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B05 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 confirme sa Schicht (B05 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 confirme sa Schicht (B01 22:00-06:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 confirme sa Schicht (B01 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M05 confirme sa Schicht (B01 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M06 confirme sa Schicht (B02 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M07 confirme sa Schicht (B06 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M08 confirme sa Schicht (B03 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M09 : Sicherheitsunterweisung (UP) du 03.12.
10. M10 confirme sa Schicht (B02 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M11 confirme sa Schicht (B03 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M12 confirme sa Schicht (B04 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
13. M13 confirme sa Schicht (B04 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
14. M14 confirme sa Schicht (B06 22:00-06:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M15 confirme sa Schicht (B06 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
16. M06 rend 1 × VT2609 BE-Set (B02) DEFEKT (Schaden), photo ; le Material accepte — la valeur est détruite
17. M11 rend 1 × VT2609 ATWS-Set (B03) DEFEKT (Schaden), photo ; le Material accepte — la valeur est détruite
18. M04 écrit au chat d'équipe (B01 13:00-19:00) avec M05 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà

## 04.12. (vendredi) · acte PERTURBER

### VT2609 Master · Wilfrid Nya

1. Couverture · datencenter-blicke-suche : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Les trois regards s'ouvrent, et le chemin les porte [dcb-r1] ; La recherche comprend les mots de la maison et dit ce qu'elle n'a pas lu [dcb-r2] _(ancre dcb-r1, dcb-r2)_
2. Couverture · datencenter-dossiers : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Un dossier par objet, la couverture d'une personne dite ou « nicht gemessen » [dcd-r1] ; Clause 451 : les pièces du système sont à part et restent lisibles [dcd-r2] _(ancre dcd-r1, dcd-r2)_
3. Couverture · datencenter-fiche : 1 fonction(s) de l'app jouées PAR LEUR ANCRE — La fiche s'ouvre même sans fichier, et son adresse se copie [dcf-r1] _(ancre dcf-r1)_
4. Couverture · datencenter-zu-klaeren : 3 fonction(s) de l'app jouées PAR LEUR ANCRE — Confirmer une proposition la retire de la file et la compte comme preuve [dcz-r1] ; Écarter exige un motif, et un profil hors du domaine est refusé avec le sien [dcz-r2] ; Une source absente se dit absente [dcz-r3] _(ancre dcz-r1, dcz-r2, dcz-r3)_

### VT2609 GF · Geschäftsführung

1. Krankmeldung (AU) de M01 : décision genehmigt
2. Krankmeldung (AU) de M03 : décision genehmigt
3. Krankmeldung (AU) de M13 : décision genehmigt

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M02 · VT2609-B05 Darmstadt · 175 SA W · 06:00-18:00
2. Schicht M06 · VT2609-B02 Mannheim · 225 ARB W · 06:00-18:00
3. Schicht M09 · VT2609-B02 Mannheim · 175 SA W · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
4. Schicht M11 · VT2609-B07 Kaiserslautern · 175 SA W · 08:00-16:00 · Ausgleich dérivé, 450 minutes nettes (cellule S)
5. Schicht M12 · VT2609-B04 Saarbrücken · 200 ARB · 06:00-18:00
6. Schicht M15 · VT2609-B06 Nürnberg · 150 SA · 08:00-15:38 · Ausgleich dérivé, 428 minutes nettes (cellule H)
7. Kraftstoff-Anfrage nr 15 pour M12, VT2609-B04 Saarbrücken, 300 € · véhicule changé
8. Kraftstoff-Anfrage nr 16 pour M12, VT2609-B04 Saarbrücken, 300 € · Startpunkt changé

### VT2609 Lohn · Lohnbuchhaltung

1. Bürotag M09 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)
2. Klärungen corrigées dans les modules source, Lohn recalculé ; double Freigabe refusée ; Freigabe zurücknehmen avec motif ; re-Freigabe ; DATEV novembre

### VT2609 Verwaltung · Verwaltung

1. Schulung de M04 enregistrée (8 h)
2. Schulung de M05 enregistrée (8 h)
3. Schulung de M07 enregistrée (8 h)
4. Schulung de M08 enregistrée (8 h)
5. Schulung de M10 enregistrée (8 h)
6. T6 ⑥ Le document de M06 est RENOUVELÉ : l'alerte de l'ancien se tait, la Deckung passe au vert le jour même, et M06 redevient planifiable _(T6·6 — ancre PROPOSÉE, à confirmer : verwaltung-dokument-erneuern)_
7. T6 ⑦ L'Akte de M06 porte la pièce neuve ; « Personalakte trennen » sépare le médical du reste (DSGVO) _(T6·7 — ancre PROPOSÉE, à confirmer : akte)_

### VT2609 Fuhrpark · Fuhrpark

1. Kfz-Kosten reparatur · N-VT 2606 · Reparatur nach Panne — Getriebe · 2200 €

### VT2609 Kraftstoff · Kraftstoff

1. Anfrage nr 15 libérée : 300 €
2. Anfrage nr 16 libérée : 300 €
3. OCR faux (nr 7), Beleg illisible puis nachgereicht (nr 19), Beleg multiple (nr 4, 23), Tankbeleg direct Postfach, detach Zuordnung, Papierkorb, recover ; wording « unwiderruflich » comparé

### VT2609 Statistik · Statistik

1. Affecte la position « Reparatur nach Panne — Getriebe » (2200 €) à VT2609-B06 Nürnberg, manuell

### VT2609 LN-Management · LN-Management

1. LN-Klärung répondue ; Sakra angefordert

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 : Krankmeldung (AU) du 04.12.
2. M02 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 : Krankmeldung (AU) du 04.12.
4. M04 : Sicherheitsunterweisung (UP) du 04.12.
5. M05 : Sicherheitsunterweisung (UP) du 04.12.
6. M06 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M07 : Sicherheitsunterweisung (UP) du 04.12.
8. M08 : Sicherheitsunterweisung (UP) du 04.12.
9. M09 confirme sa Schicht (B02 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M10 : Sicherheitsunterweisung (UP) du 04.12.
11. M12 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M13 : Krankmeldung (AU) du 04.12.
13. M01 dépose le Tankbeleg de l'Anfrage nr 19 : 200 €
14. M07 dépose le Tankbeleg de l'Anfrage nr 22 : 250 €
15. M07 dépose le Tankbeleg de l'Anfrage nr 23 : 250 €
16. 05:30, M05 (Fahrer, FG driver, Schicht confirmée, véhicule, Unterkunft, Fuel payé, Material en main) envoie sa Krankmeldung : l'événement T5 du bloc BD, vingt maillons
17. Sakra change (Stammdaten) ; renouvellement du document de M06 : l'alerte de l'ancien se tait
18. T13 ⑥ La MISE À JOUR de l'app arrive PENDANT une saisie : elle se fait seule, sans que personne l'accepte, et la saisie survit _(T13·6 — ancre PROPOSÉE, à confirmer : neue-version)_
19. T6 ⑧ Le Mitarbeiter LIT son Unterweisung depuis son Ma-Dokument, et l'Einführung Mitarbeiter se joue dans sa langue _(T6·8 — ancre ma-dokument)_

## 05.12. (samedi) · acte PERTURBER

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B05 Darmstadt · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
2. Schicht M02 · VT2609-B05 Darmstadt · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
3. Schicht M03 · VT2609-B01 Frankfurt · 200 ARB · 06:00-18:00 · Samstag (kein SZ)
4. Schicht M04 · VT2609-B07 Kaiserslautern · 425 WS HFE · 06:00-18:00 · Samstag (kein SZ)
5. Schicht M05 · VT2609-B01 Frankfurt · 275 MO LF · 06:00-18:00 · Samstag (kein SZ)
6. Schicht M06 · VT2609-B02 Mannheim · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
7. Schicht M07 · VT2609-B06 Nürnberg · 300 SAS · 06:00-18:00 · Samstag (kein SZ)
8. Schicht M08 · VT2609-B03 Karlsruhe · 275 MO LF · 06:00-18:00 · Samstag (kein SZ)
9. Schicht M09 · VT2609-B02 Mannheim · 225 ARB W · 06:00-18:00 · Samstag (kein SZ)
10. Schicht M10 · VT2609-B03 Karlsruhe · 200 ARB · 06:00-18:00 · Samstag (kein SZ)
11. Schicht M11 · VT2609-B03 Karlsruhe · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
12. Schicht M12 · VT2609-B04 Saarbrücken · 225 ARB W · 06:00-18:00 · Samstag (kein SZ)
13. Schicht M13 · VT2609-B04 Saarbrücken · 250 BAE · 06:00-18:00 · Samstag (kein SZ)
14. Schicht M14 · VT2609-B06 Nürnberg · 100 SI · 06:00-18:00 · Samstag (kein SZ)
15. Schicht M15 · VT2609-B06 Nürnberg · 150 SA · 06:00-18:00 · Samstag (kein SZ)
16. Kraftstoff-Anfrage nr 24 pour M15, VT2609-B06 Nürnberg, 500 € · OCR correct
17. Kraftstoff-Anfrage nr 30 pour M09, VT2609-B02 Mannheim · confirmed shift obligatoire → refus
18. Samedi 05.12. (sans majoration, aucun Feiertag dans la fenêtre) : douze hommes au travail, Durchführung, nicht durchgeführt, Ausfall de M13 sur sa Schicht du jour (B04, 06:00-18:00) avec sa Klärung AH

### VT2609 Verwaltung · Verwaltung

1. AU J+3 de M02 (Krankmeldung du 02.12.) relancée puis reçue

### VT2609 Kraftstoff · Kraftstoff

1. Beleg nr 19 contrôlé : 200 €
2. Beleg nr 22 contrôlé : 250 €
3. Beleg nr 23 contrôlé : 250 €
4. Anfrage nr 24 libérée : 500 €
5. Anfrage nr 30 REFUSÉE : confirmed shift obligatoire → refus
6. Confirmed shift obligatoire : refus (nr 30) ; Tankbelege > 3 Tage traités

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 06:00 · Fahrer M03 (F-VT 2601) · Mitfahrer M05 · Treffpunkt Sammelplatz VT2609 Frankfurt
2. Fahrgemeinschaft VT2609-B02 Mannheim · 06:00 · Fahrer M09 (MA-VT 2602) · Mitfahrer M06 · Treffpunkt Sammelplatz VT2609 Mannheim
3. Fahrgemeinschaft VT2609-B03 Karlsruhe · 06:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
4. Fahrgemeinschaft VT2609-B05 Darmstadt · 06:00 · Fahrer M01 (DA-VT 2605) · Mitfahrer M02 · Treffpunkt Sammelplatz VT2609 Darmstadt
5. Fahrgemeinschaft VT2609-B06 Nürnberg · 06:00 · Fahrer M14 (N-VT 2606) · Mitfahrer M07, M15 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M15 meldet

### VT2609 LN-Management · LN-Management

1. Fin de l'Abschnitt 2 : 7 LN — abgelehnt, deuxième refus, reopen, Sakra angefordert

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 confirme sa Schicht (B07 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M05 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M06 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M07 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M08 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M09 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M10 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M11 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M12 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
13. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
14. M14 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M15 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
16. M12 dépose le Tankbeleg de l'Anfrage nr 15 : 300 €
17. M12 dépose le Tankbeleg de l'Anfrage nr 16 : 300 €
18. M08 écrit au chat d'équipe (B03 06:00-18:00) avec M10 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà
19. T13 ⑦ La Mappe HORS LIGNE (Unterwegs) : le réseau coupé, un LN se signe, et RIEN ne dit « gespeichert » ; le réseau revient, la file part, un conflit se NOMME _(T13·7 — ancre ln-unterwegs)_
20. T13 ⑧ Le Mitarbeiter ÉCRIT à un service et reçoit la réponse ; les onglets WhatsApp et Bestätigungen ne se répètent plus et le message est complet _(T13·8 — ancre PROPOSÉE, à confirmer : ma-chat)_
21. Couverture · ln-unterwegs : 6 fonction(s) de l'app jouées PAR LEUR ANCRE — Avec réseau, la Mappe du jour est gardée sur l'appareil et le dit [uw-r1] ; Sans réseau, la Mappe vient de l'appareil avec sa date ; sans copie, « nicht gelesen » avec la cause [uw-r2] ; Signer sans réseau : « lokal erfasst, nicht bestätigt », l'heure du geste, rien de « gespeichert » [uw-r3] ; Le réseau revient : la signature part par la porte et se confirme [uw-r4] ; Un conflit est nommé, jamais écrasé : le document a changé pendant l'absence de réseau [uw-r5] ; Écarter demande un motif, et le geste revient du panier [uw-r6] _(ancre uw-r1, uw-r2, uw-r3, uw-r4, uw-r5, uw-r6)_

## 06.12. (dimanche) · acte EXPLIQUER ET CLÔTURER

### VT2609 Master · Wilfrid Nya

1. Le mois de novembre est ROUVERT avec motif par le Master, puis refermé — le seul chemin qui rouvre un mois clos ; Diagnose avant Lohnabschluss (lohn_cent)
2. T8 ⑨ Le Master ROUVRE le mois de novembre avec son motif, puis le referme — le seul chemin qui rouvre un mois clos _(T8·9 — ancre PROPOSÉE, à confirmer : master-monat-oeffnen)_
3. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 GF · Geschäftsführung

1. T11 ⑤ La Notation et la Schuldfrage sont posées sur un fait du lauf, avec la Stellungnahme de l'intéressé _(T11·5 — ancre PROPOSÉE, à confirmer : notation)_

### VT2609 Teamleiter · Teamleitung

1. Wochenbericht KW 49

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B05 Darmstadt · 300 SAS · 06:00-18:00 · SONNTAG → SZ
2. Schicht M02 · VT2609-B05 Darmstadt · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
3. Schicht M03 · VT2609-B01 Frankfurt · 275 MO LF · 06:00-18:00 · SONNTAG → SZ
4. Schicht M04 · VT2609-B07 Kaiserslautern · 175 SA W · 08:00-11:28 · Ausgleich dérivé, 208 minutes nettes (cellule S)
5. Schicht M05 · VT2609-B07 Kaiserslautern · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
6. Schicht M06 · VT2609-B02 Mannheim · 325 BÜP · 06:00-18:00 · SONNTAG → SZ
7. Schicht M07 · VT2609-B06 Nürnberg · 350 HBÜP · 06:00-18:00 · SONNTAG → SZ
8. Schicht M08 · VT2609-B03 Karlsruhe · 325 BÜP · 06:00-18:00 · SONNTAG → SZ
9. Schicht M09 · VT2609-B02 Mannheim · 250 BAE · 06:00-18:00 · SONNTAG → SZ
10. Schicht M10 · VT2609-B02 Mannheim · 300 SAS · 06:00-18:00 · SONNTAG → SZ
11. Schicht M11 · VT2609-B03 Karlsruhe · 275 MO LF · 06:00-18:00 · SONNTAG → SZ
12. Schicht M12 · VT2609-B04 Saarbrücken · 300 SAS · 06:00-18:00 · SONNTAG → SZ
13. Schicht M13 · VT2609-B04 Saarbrücken · 325 BÜP · 06:00-18:00 · SONNTAG → SZ
14. Schicht M14 · VT2609-B06 Nürnberg · 225 ARB W · 06:00-18:00 · SONNTAG → SZ
15. Schicht M15 · VT2609-B06 Nürnberg · 200 ARB · 06:00-18:00 · SONNTAG → SZ
16. Kraftstoff-Anfrage nr 12 pour M11, VT2609-B03 Karlsruhe, 500 € · Umweg
17. Kraftstoff-Anfrage nr 31 pour M03, VT2609-B01 Frankfurt · offline sans km → refus

### VT2609 Lohn · Lohnbuchhaltung

1. Correction du Monatsabschluss NOVEMBRE après coup : corrections tentées sur Ist, Büro, Lohnabzug, Statistik Kosten, Rechnung Zeitraum, Unterkunft, Fuhrpark → 0 changement, 0 faux Verlauf, 0 notification ; Freigabe retirée avec motif ; corriger ; recalcul ; Nachweise ; DATEV ; Statistik ; redonner la Freigabe ; refermer
2. T8 ⑧ Une correction APRÈS COUP : la Freigabe se retire AVEC SON MOTIF, la donnée se corrige dans son module source, la Freigabe se redonne _(T8·8 — ancre lohn-freigabe-zurueck)_
3. T8 ⑩ Le DATEV de novembre sort après la refermeture, et porte les mêmes montants que le Lohn-Monat _(T8·10 — ancre PROPOSÉE, à confirmer : lohn-datev)_
4. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Kraftstoff · Kraftstoff

1. Anfrage nr 12 libérée : 500 €
2. Beleg nr 15 contrôlé : 300 €
3. Beleg nr 16 contrôlé : 300 €
4. Anfrage nr 31 REFUSÉE : offline sans km → refus
5. Offline sans km : refus (nr 31)
6. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B02 Mannheim · 06:00 · Fahrer M09 (MA-VT 2602) · Mitfahrer M06, M10 · Treffpunkt Sammelplatz VT2609 Mannheim
2. Fahrgemeinschaft VT2609-B03 Karlsruhe · 06:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
3. Fahrgemeinschaft VT2609-B05 Darmstadt · 06:00 · Fahrer M01 (DA-VT 2605) · Mitfahrer M02 · Treffpunkt Sammelplatz VT2609 Darmstadt
4. Fahrgemeinschaft VT2609-B06 Nürnberg · 06:00 · Fahrer M14 (N-VT 2606) · Mitfahrer M07, M15 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M15 meldet

### VT2609 LN-Management · LN-Management

1. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Projektmanager · Projektmanagement

1. Nachträge eingereicht (Stunden über Soll, zusätzliches Fahrzeug, Material über geplant…) → GF

### VT2609 Qualitätsmanagement

1. T7 ⑥ La WIRKSAMKEIT de la Maßnahme se vérifie À PART de sa réalisation : une mesure faite n'est pas une mesure efficace _(T7·6 — ancre PROPOSÉE, à confirmer : nk-wirksamkeit)_
2. T7 ⑦ La Kontrolle jouée reçoit la QM-FREIGABE ; sans elle, rien ne se clôt _(T7·7 — ancre qm-freigabe)_
3. T7 ⑧ La QM-Übersicht rend l'état des écarts, des mesures et des contrôles ; un registre qu'on n'a pas lu n'est PAS un registre vide, et l'écran le dit _(T7·8 — ancre PROPOSÉE, à confirmer : qm-uebersicht)_
4. QM-ÜBERSICHT, HAUTEUR BORNÉE ET DÉFILEMENT INTÉRIEUR · les six colonnes et la file d'attente de l'Übersicht prennent une hauteur BORNÉE, et chacune défile DANS son cadre, son en-tête hors du défilement : la hauteur ne suit plus le nombre d'écarts. Mesuré sur l'écran plein de l'acte 3, après quatorze jours d'écarts, et jamais sur trois lignes _(ancre qm.schirm, qm.raeume)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M02 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
3. M03 confirme sa Schicht (B01 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M05 confirme sa Schicht (B07 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
5. M06 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M07 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M08 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M09 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M10 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M11 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M12 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
12. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
13. M14 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
14. M15 confirme sa Schicht (B06 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
15. M15 dépose le Tankbeleg de l'Anfrage nr 24 : 500 €

## 07.12. (lundi) · acte EXPLIQUER ET CLÔTURER

### VT2609 Master · Wilfrid Nya

1. Diagnose : après Austritt / Baustelle (dead refs)

### VT2609 GF · Geschäftsführung

1. Urlaubsantrag de M01 : décision genehmigt
2. Urlaubsantrag de M02 : décision genehmigt
3. Krankmeldung (AU) de M04 : décision genehmigt
4. Urlaubsantrag de M06 : décision genehmigt
5. Urlaubsantrag de M07 : décision genehmigt
6. Urlaubsantrag de M08 : décision genehmigt
7. Urlaubsantrag de M09 : décision genehmigt
8. Urlaubsantrag de M10 : décision genehmigt
9. Urlaubsantrag de M11 : décision genehmigt
10. Urlaubsantrag de M12 : décision genehmigt
11. Urlaubsantrag de M13 : décision genehmigt
12. Urlaubsantrag de M14 : décision genehmigt
13. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M03 · VT2609-B01 Frankfurt · 325 BÜP · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)
2. Schicht M05 · VT2609-B07 Kaiserslautern · 100 SI · 08:00-18:29 · Ausgleich dérivé, 569 minutes nettes (cellule S)

### VT2609 Lohn · Lohnbuchhaltung

1. Bürotag M03 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)

### VT2609 Verwaltung · Verwaltung

1. Austritt M15 (07.12.) : les cascades (Fuhrpark, Unterkunft, Material, FG) ; Personalakte, medizinisch / DSGVO, Archiv, Restore, Purge
2. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Fuhrpark · Fuhrpark

1. Ereignis tuev · KL-VT 2607 Kombi Kaiserslautern · TÜV-Nachuntersuchung
2. Kfz-Kosten reparatur · KL-VT 2607 · Bremsen hinten · 250 €
3. TÜV-Nachuntersuchung du Kombi Kaiserslautern (KL-VT 2607, TÜV au 07.12.) ; Effizienz Fahrzeug ; Übergabe / Rücknahme avec Signatur, Kilometer, Tank, Zustand
4. T10 ⑦ La TÜV-Nachuntersuchung du KL-VT 2607 (TÜV au 07.12.) est posée, et le véhicule redevient utilisable le jour même _(T10·7 — ancre PROPOSÉE, à confirmer : fuhrpark-nachuntersuchung)_
5. T10 ⑧ Le Fahrzeugpostfach reçoit la pièce ADAC ; les Fahrten par véhicule se lisent par jour, semaine, mois et tout _(T10·8 — ancre PROPOSÉE, à confirmer : fuhrpark-postfach)_

### VT2609 Kraftstoff · Kraftstoff

1. Beleg nr 24 contrôlé : 500 €

### VT2609 Unterkunft · Unterkunft

1. T9 ⑧ L'Auszug est posé, puis repris (Auszug zurücknehmen) ; l'économie RÉELLE se compare à l'économie prévue, et jamais « −0 » _(T9·8 — ancre PROPOSÉE, à confirmer : unterkunft-auszug)_
2. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Statistik · Statistik

1. Affecte la position « Bremsen hinten » (250 €) à VT2609-B07 Kaiserslautern, manuell
2. Defizit-Analyse B04 ; Simulation −1 000 € Fremdleistung et +2 500 € Mehrerlös sans toucher aux données réelles ; Entscheidung vorschlagen ; Wirtschafts-Regel 2 % vom Erlös (3 786 €) puis Haus-Standard restauré ; Kostenmodell ändern / Standard herstellen ; Sortierung, PeriodSwitch, PDF/Excel/CSV, DATEV Buchungen

### VT2609 LN-Management · LN-Management

1. Rechnung RE-VT2609-9005 (21000 €) rattachée à VT2609-B05 Darmstadt — Rechnung initialement absente : B05 est UNVOLLSTÄNDIG jusqu'au 07.12.
2. B07 : la Rechnung RE-VT2609-9007-S est POSÉE, puis STORNÉE avec son motif ; son rattachement à B07 est ensuite essayé et REFUSÉ (une pièce stornée ne porte pas un Erlös) ; B05 : la Rechnung absente est rattachée (B05 cesse d'être unvollständig)

### VT2609 Projektmanager · Projektmanagement

1. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Qualitätsmanagement

1. T7 ⑨ Le Qualitätsmanager LIT le Lohn (loehne, lohnauto) en lecture seule pour signaler ce qui manque, et n'écrit rien, ne valide rien, ne clôt rien _(T7·9 — ancre PROPOSÉE, à confirmer : qm-lohn-lesen)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M01 : Urlaubsantrag du 07.12.
2. M02 : Urlaubsantrag du 07.12.
3. M03 confirme sa Schicht (B01 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
4. M04 : Krankmeldung (AU) du 07.12.
5. M06 : Urlaubsantrag du 07.12.
6. M07 : Urlaubsantrag du 07.12.
7. M08 : Urlaubsantrag du 07.12.
8. M09 : Urlaubsantrag du 07.12.
9. M10 : Urlaubsantrag du 07.12.
10. M11 : Urlaubsantrag du 07.12.
11. M12 : Urlaubsantrag du 07.12.
12. M13 : Urlaubsantrag du 07.12.
13. M14 : Urlaubsantrag du 07.12.
14. M03 rend 2 × VT2609 Funkgerät (B01), intact, photo ; le Material accepte
15. M11 dépose le Tankbeleg de l'Anfrage nr 12 : 500 €

## 08.12. (mardi) · acte EXPLIQUER ET CLÔTURER

### VT2609 GF · Geschäftsführung

1. Urlaubsantrag de M03 : décision genehmigt
2. Urlaubsantrag de M04 : décision genehmigt
3. Urlaubsantrag de M05 : décision genehmigt
4. La direction tranche B04 : la mesure est exécutée par le profil opérationnel et suivie ; Nachträge genehmigt

### VT2609 Teamleiter · Teamleitung

1. Frist dépassée sur une Aufgabe ; Prüfung : Geprüft / Unzureichend → correction → Erledigt → nouvelle Prüfung ; Berichte archivés / restaurés / supprimés
2. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B01 Frankfurt · 100 SI · 08:00-11:10 · Ausgleich dérivé, 190 minutes nettes (cellule S)
2. Schicht M02 · VT2609-B05 Darmstadt · 375 HIB · 06:00-18:00
3. Schicht M06 · VT2609-B02 Mannheim · 375 HIB · 06:00-18:00
4. Schicht M07 · VT2609-B07 Kaiserslautern · 100 SI · 08:00-12:12 · Ausgleich dérivé, 252 minutes nettes (cellule S)
5. Schicht M08 · VT2609-B03 Karlsruhe · 400 ATWS BED · 06:00-18:00
6. Schicht M09 · VT2609-B04 Saarbrücken · 175 SA W · 08:00-14:30 · Ausgleich dérivé, 360 minutes nettes (cellule S)
7. Schicht M10 · VT2609-B03 Karlsruhe · 100 SI · 08:00-16:50 · Ausgleich dérivé, 500 minutes nettes (cellule S)
8. Schicht M11 · VT2609-B07 Kaiserslautern · 350 HBÜP · 06:00-17:59 · (Schicht justierbar : -1 min nettes, l'heure de fin ci-dessus en tient compte)
9. Schicht M12 · VT2609-B04 Saarbrücken · 375 HIB · 06:00-18:00
10. Schicht M13 · VT2609-B04 Saarbrücken · 425 WS HFE · 06:00-18:00
11. Schicht M14 · VT2609-B06 Nürnberg · 275 MO LF · 13:00-19:00 · Büro am Vormittag, Baustelle am Nachmittag (5,5 h)

### VT2609 Lohn · Lohnbuchhaltung

1. Bürotag M14 08:00-12:00, saisi puis CONTRÔLÉ (bloc 15)

### VT2609 Verwaltung · Verwaltung

1. Bestellung PSA livrée : stock ET Kostenposition ; « Lieferung zurücknehmen » défait exactement les deux

### VT2609 Material · Materialwirtschaft

1. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Fuhrpark · Fuhrpark

1. Kfz-Kosten sonstiges · AB-VT 2608 · Innenreinigung · 150 €

### VT2609 Kraftstoff · Kraftstoff

1. Beleg nr 12 contrôlé : 500 €

### VT2609 Unterkunft · Unterkunft

1. Zahlung, Teilzahlung, Restbetrag, Zahlung löschen/korrigieren ; Leerstand ; Monatsabschluss lock
2. T9 ⑨ La Zahlung du reste du mois est saisie : Teilzahlung, Restbetrag, correction et suppression ; le Leerstand se lit à part _(T9·9 — ancre PROPOSÉE, à confirmer : unterkunft-zahlung)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Statistik · Statistik

1. Affecte la position « Innenreinigung » (150 €) à VT2609-B07 Kaiserslautern, manuell

### VT2609 LN-Management · LN-Management

1. Rechnung RE-VT2609-9003-N1 (2600 €) rattachée à VT2609-B03 Karlsruhe — Nachtrag : Stunden über Soll + zusätzliches Fahrzeug
2. Rechnung RE-VT2609-9007 (18700 €) rattachée à VT2609-B07 Kaiserslautern — B07 : la Rechnung storniert RE-VT2609-9007-S est essayée le 07.12. et refusée (scénario d'écran) ; celle-ci est la bonne.
3. B07 : la bonne Rechnung est rattachée, B07 devient rentable ; le Nachtrag de B03 est facturé (RE-VT2609-9003-N1) → Statistik
4. T1 ⑭ La Rechnung de la Baustelle de référence porte le Leistungszeitraum qui contient la Schicht, et son montant se retrouve au DATEV _(T1·14 — ancre PROPOSÉE, à confirmer : lnb-rechnung)_
5. Couverture · erfahrung-karte : 5 fonction(s) de l'app jouées PAR LEUR ANCRE — Six dossiers passés du même client, quatre retours « Unterschrift fehlt » : la statistique le dit avec son périmètre [erf-r1] ; Sous trois cas, la carte compte et ne conclut pas [erf-r2] ; Le Teamleiter tient la leçon ; elle revient au dossier suivant avec son action, et ouvre sa source [erf-r3] ; Close avec motif, la leçon ne réapparaît plus ; rouverte avec motif, elle revient [erf-r4] ; Une portée qu'on ne peut pas vérifier ici n'est ni valable ni cachée ; sans droit, aucun geste [erf-r5] _(ancre erf-r1, erf-r2, erf-r3, erf-r4, erf-r5)_

### VT2609 Qualitätsmanagement

1. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M02 confirme sa Schicht (B05 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
2. M03 : Urlaubsantrag du 08.12.
3. M04 : Urlaubsantrag du 08.12.
4. M05 : Urlaubsantrag du 08.12.
5. M06 confirme sa Schicht (B02 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
6. M08 confirme sa Schicht (B03 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
7. M11 confirme sa Schicht (B07 06:00-17:59), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
8. M12 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
9. M13 confirme sa Schicht (B04 06:00-18:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
10. M14 confirme sa Schicht (B06 13:00-19:00), Check-in, Feierabend ; l'Einsatzleitung constate (Durchführung)
11. M09 rend 2 × VT2609 Funkgerät (B02), intact, photo ; le Material accepte
12. M14 rend 2 × VT2609 Warnmittel (B06), intact, photo ; le Material accepte
13. M14 : Kraftstoff-Anfrage nr 32 en BROUILLON, fermer/rouvrir l'app, jamais envoyée
14. M12 écrit au chat d'équipe (B04 06:00-18:00) avec M13 : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà

## 09.12. (mercredi) · acte EXPLIQUER ET CLÔTURER

### VT2609 Master · Wilfrid Nya

1. Gate Sweep des 633 portes × 11 contrôles lu à l'écran (rz-master-gate-sweep) ; registre de couverture des écrans régénéré ; Diagnose de fin ; feuille de validation (Annexe B). Ni Werksreset (décision 217) ni cleanup VT2609-* (concept §11 point 5) : les données du lauf restent
2. T12 ⑨ L'Assistant est interrogé sous CHAQUE profil, et la même valeur rend le même nombre sous les seize postes _(T12·9 — ancre PROPOSÉE, à confirmer : assistent.profile)_
3. T14 ⑥ Le Gate Sweep et le registre de couverture se LISENT À L'ÉCRAN sous le Master, une seule fois, sur le paquet servi ; le Verlauf et le Speicher se lisent aussi, et aucun protocole n'est effacé _(T14·6 — ancre PROPOSÉE, à confirmer : master-diagnose)_
4. SESSION DE 25 MINUTES · au TEMPS RÉEL, hors de l'horloge de test, une seule fois et seule sur le pool : une session ouverte reste inactive vingt-cinq minutes, l'avertissement de la dernière minute paraît, puis la session se ferme d'elle-même ; un mouvement de souris pendant l'attente la prolonge, et une horloge illisible ou qui recule ne déconnecte PAS _(ancre PROPOSÉE, à confirmer : sitzungswache)_
5. Couverture · datencenter-nachweis-paket : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Le paquet porte sa couverture, et « vollständig » ne s'allume que sans lacune [dcnp-r1] ; Sans choix, le bouton refuse en le disant [dcnp-r2] _(ancre dcnp-r1, dcnp-r2)_

### VT2609 GF · Geschäftsführung

1. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T10 4, T5 2) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

### VT2609 Teamleiter · Teamleitung

1. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T7 5) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

### VT2609 Einsatzleitung · Einsatzleitung

1. Schicht M01 · VT2609-B05 Darmstadt · 100 SI · 08:00-15:10 · Ausgleich dérivé, 400 minutes nettes (cellule H)
2. Schicht M02 · VT2609-B05 Darmstadt · 100 SI · 08:00-15:20 · Ausgleich dérivé, 410 minutes nettes (cellule H)
3. Schicht M03 · VT2609-B01 Frankfurt · 150 SA · 08:00-15:09 · Ausgleich dérivé, 399 minutes nettes (cellule H)
4. Schicht M04 · VT2609-B01 Frankfurt · 175 SA W · 08:00-12:54 · Ausgleich dérivé, 294 minutes nettes (cellule H)
5. Schicht M05 · VT2609-B01 Frankfurt · 100 SI · 08:00-15:09 · Ausgleich dérivé, 399 minutes nettes (cellule H)
6. Schicht M06 · VT2609-B02 Mannheim · 200 ARB · 08:00-16:02 · Ausgleich dérivé, 452 minutes nettes (cellule H)
7. Schicht M07 · VT2609-B06 Nürnberg · 100 SI · 08:00-14:14 · Ausgleich dérivé, 344 minutes nettes (cellule H)
8. Schicht M08 · VT2609-B03 Karlsruhe · 150 SA · 08:00-15:40 · Ausgleich dérivé, 430 minutes nettes (cellule H)
9. Schicht M09 · VT2609-B02 Mannheim · 175 SA W · 08:00-14:40 · Ausgleich dérivé, 370 minutes nettes (cellule H)
10. Schicht M10 · VT2609-B02 Mannheim · 100 SI · 08:00-09:07 · Ausgleich dérivé, 67 minutes nettes (cellule H)
11. Schicht M11 · VT2609-B03 Karlsruhe · 175 SA W · 08:00-14:40 · Ausgleich dérivé, 370 minutes nettes (cellule H)
12. Schicht M12 · VT2609-B04 Saarbrücken · 100 SI · 08:00-16:00 · Ausgleich dérivé, 450 minutes nettes (cellule H)
13. Schicht M13 · VT2609-B04 Saarbrücken · 150 SA · 08:00-14:37 · Ausgleich dérivé, 367 minutes nettes (cellule H)
14. Schicht M14 · VT2609-B06 Nürnberg · 100 SI · 08:00-14:03 · Ausgleich dérivé, 333 minutes nettes (cellule H)
15. T11 ⑦ Le Bautagebuch de l'Einsatzleitung porte les SEPT chantiers, la variante « für den Auftraggeber » sans données internes comprise _(T11·7 — ancre PROPOSÉE, à confirmer : dokumentation.bautagebuch)_
16. T11 ⑧ La Dokument-Ansicht montre le PDF avant de partir, avec ses QUATRE sorties (télécharger, imprimer, WhatsApp, envoyer dans l'app) ; l'envoi est ouvert à tous, et c'est celui qui a signé ou reçu qui le rend au manager _(T11·8 — ancre dokument-ansicht)_
17. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_
18. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T6 4, T9 5) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

### VT2609 Lohn · Lohnbuchhaltung

1. Vorschuss de M01 (300 €) retenu sur 2026-12 (n°115)
2. Vorschuss de M04 (200 €) retenu sur 2026-12 (n°115)
3. Vorschuss de M07 (250 €) retenu sur 2026-12 (n°115)
4. Vorschuss de M12 (150 €) retenu sur 2026-12 (n°115)
5. Vorschuss de M14 (400 €) retenu sur 2026-12 (n°115)
6. Lohn DÉCEMBRE (partiel), 30 Nachweise, DATEV ; Nachweis-Füllgrad ≥ 85 % par homme ; Kraftstoff-Abzüge de décembre (65 €, les 225 € de novembre étant déjà retenus, 290 € au total) et Vorschüsse (1 300 €) retenus
7. T11 ⑥ La Dokumentation du mois sort en CHRONIQUE par Abteilung : le Lohnbuch part au Teamleiter SANS MONTANTS et numéroté, les montants vont à la Geschäftsführung et à l'Administrator _(T11·6 — ancre PROPOSÉE, à confirmer : dokumentation)_
8. T5 ⑨ Les cinq Vorschüsse (1 300 €) sont RETENUS sur le Lohn de décembre, au mois que le sol nomme et pas un autre _(T5·9 — ancre PROPOSÉE, à confirmer : lohn-vorschuss-abzug)_
9. T8 ⑪ Décembre reprend le VORMONAT AZK de novembre (Aufbau, Abbau, NEU) ; le Lohn-Monat Dezember est partiel et le dit _(T8·11 — ancre PROPOSÉE, à confirmer : lohn-azk)_
10. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T3 6) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

### VT2609 Verwaltung · Verwaltung

1. Palier J+7 de M06 (Krankmeldung du 30.11.) mesuré par le temps piloté ; le radar annonce son J+14 au 14.12., hors fenêtre, et le dit comme une échéance à venir et non comme un manque
2. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T5 1, T5 4) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_
3. COMPTES · la Verwaltung INVITE un Mitarbeiter, et elle seule : `list`, `invite` et `reinvite` lui sont ouverts, `setRole`, `resetPassword`, `setActive` et `delete` lui sont REFUSÉS avec leur motif ; après un envoi groupé qui atteint la limite d'Auth, l'invitation redevient disponible au lieu de disparaître, et un bouton invite d'un coup tous les invitables. Si la fonction serveur admin-accounts n'est pas en ligne sur le staging (clause 409), le geste sort BLOCKED en la nommant _(ancre PROPOSÉE, à confirmer : verwaltung-einladen)_

### VT2609 Fuhrpark · Fuhrpark

1. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 Kraftstoff · Kraftstoff

1. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T3 1) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

### VT2609 Unterkunft · Unterkunft

1. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T3 7) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

### VT2609 Fahrgemeinschaft · Fahrgemeinschaft

1. Fahrgemeinschaft VT2609-B01 Frankfurt · 08:00 · Fahrer M03 (F-VT 2601) · Mitfahrer M04, M05 · Treffpunkt Sammelplatz VT2609 Frankfurt
2. Fahrgemeinschaft VT2609-B02 Mannheim · 08:00 · Fahrer M09 (MA-VT 2602) · Mitfahrer M06, M10 · Treffpunkt Sammelplatz VT2609 Mannheim
3. Fahrgemeinschaft VT2609-B03 Karlsruhe · 08:00 · Fahrer M11 (KA-VT 2603) · Mitfahrer M08 · Treffpunkt Sammelplatz VT2609 Karlsruhe
4. Fahrgemeinschaft VT2609-B05 Darmstadt · 08:00 · Fahrer M01 (DA-VT 2605) · Mitfahrer M02 · Treffpunkt Sammelplatz VT2609 Darmstadt
5. Fahrgemeinschaft VT2609-B06 Nürnberg · 08:00 · Fahrer M14 (N-VT 2606) · Mitfahrer M07 · Treffpunkt Sammelplatz VT2609 Nürnberg · Problem : M07 meldet

### VT2609 Statistik · Statistik

1. Erlös 189 300 € reconstruit par la chaîne (Plan → LN → Rechnung → Leistungszeitraum → Zuordnung → Nachtrag) ; Finance Gate ; Kosten 130 830 € par sept sources
2. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_

### VT2609 LN-Management · LN-Management

1. Fin de l'Abschnitt 3 : 7 LN — Klärung, akzeptiert, Rechnung zugeordnet ; les 21 cycles sont clos
2. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T1 9) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

### VT2609 Qualitätsmanagement

1. T7 ⑩ L'Audit-Mappe rend la dette NOMMÉE (ce qui est prouvé, ce qui ne l'est pas, et par quoi) _(T7·10 — ancre PROPOSÉE, à confirmer : audit-mappe)_
2. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T7 2) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_
3. Couverture · audit-mappe : 2 fonction(s) de l'app jouées PAR LEUR ANCRE — Un monde non lu n'est pas une Mappe vide [amp-r1] ; La Mappe choisie montre sa version et sa chaîne [amp-r2] _(ancre amp-r1, amp-r2)_

### VT2609 Mitarbeiter (les quinze comptes)

1. M11 rend 1 × VT2609 Werkzeugkoffer (B03), intact, photo ; le Material accepte
2. M02 rend 2 × VT2609 Absperrmaterial (B05), intact, photo ; le Material accepte
3. M04 rend 2 × VT2609 Signalmittel (B07), intact, photo ; le Material accepte
4. T13 ⑨ Le PUSH vers l'appareil se mesure AU TEMPS RÉEL, hors de l'horloge de test (le serveur y reste) _(T13·9 — ancre PROPOSÉE, à confirmer : push)_
5. EXPÉRIENCE · les écrans de ce profil sont mesurés à TROIS réglages, par les instruments de la maison et jamais à l'œil : téléphone vertical à 375 px, mode sombre (prefers-color-scheme), police au cran 140 %. La règle : aucun défilement horizontal de la page, aucun texte coupé ni chevauchant, aucune hauteur qui suit les données sans borne, chaque panneau défile dans son cadre avec son en-tête hors du défilement, et le menu reste tenu au cran 140 % _(ancre PROPOSÉE, à confirmer : erfahrung-karte)_
6. CLOCHES · ce profil relit les cloches que les maillons de chaîne lui ont envoyées (T1 1, T11 4) : chacune est ARRIVÉE, elle nomme son objet, elle s'ouvre sur lui, et elle se retire une fois lue. Une cloche attendue qui manque est un défaut, et une cloche arrivée chez le mauvais profil aussi _(ancre PROPOSÉE, à confirmer : glocke)_

