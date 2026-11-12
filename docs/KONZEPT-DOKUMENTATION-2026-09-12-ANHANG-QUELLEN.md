# Annexe A au concept « La documentation de la vie de l'app » (12.09.2026) : ce que l'app sait déjà, Abteilung par Abteilung

> **Statut.** Annexe technique au concept `docs/KONZEPT-DOKUMENTATION-2026-09-12.md`,
> qui reste seul juge du fond et porte les quinze décisions attendues de le propriétaire.
> Écrite en parallèle, dans la fenêtre de la campagne, sur l'ordre « occupe-toi
> de tout ce qui se passe en Hintergrund ». Elle sert la phase de réalisation :
> le concept exige que « rien ne se calcule deux fois » (§3) et qu'un
> « constructeur de chronique pur par Abteilung réutilise les collecteurs »
> (§9). Cette annexe nomme, Abteilung par Abteilung, les calculateurs et les
> magasins que la chronique doit RELIRE, la date métier de chaque fait
> (règle transversale 1 du concept), les faces Soll et Ist qui existent
> aujourd'hui et celles qui n'existent pas encore. Tout ce qui suit a été relevé
> dans le dépôt le 12.09.2026 (grep et lecture), pas supposé.

## 1. Les calculateurs communs à plusieurs chroniques

1. **La Schicht** : `lib/woche.js#weekEinsaetze(week)` rend pour chaque Schicht
   planifiée `tag`, `name` (Abgerechnet als, sinon Gemeldet), `gm`, `ab`,
   `funktion`, `von`, `bis`, `net` (minutes nettes), `baustelle`, `kunde`,
   `anr`, `tp`, `ap`, `pnr`, `sap`, `auto`, `ln`, `re`, `status`, `kritisch`,
   `uhrzeit`, et `wirk` (ce que la Schicht vaut : compte, payée, Zuschläge).
   La date métier est `dayDate(week.monday, e.tag)`. C'est la face Soll de
   l'Einsatzleitung, de la Lohn et de la Statistik ; personne ne la recompose.
2. **La Wochenbilanz** : neuf blocs 01 à 09 par profil (`lib/roles.js#BILANZ_SECS`,
   `bilanzAbschnitte`). Le bloc 04 est le seul qui montre des euros et il ne
   s'ouvre qu'au Kraftstoff et au Fuhrpark ; la chronique de chaque profil
   suit la même matrice de lecture.
3. **Le dossier par chantier** : `modules/dateien/logic.js` compose déjà un
   dossier par Baustelle : `postfachTeam` (l'équipe dédupliquée avec fonction),
   `postfachLn` (par jour LN et RE, totaux, `ohneLn`, `ohneRe`),
   `postfachKraftstoff` (km, litres, euros, Anfragen, Belege rattachés au
   Kasten via `kraftstoffProBaustelle`), `postfachMaterial` (le matériel
   planifié dans `week.blocks[bi].mat` contre les mouvements),
   `postfachEreignisse` (les statuts de Schicht et les Stellungnahmen). La
   Baustellen-Chronik du concept (§4.1) est ce dossier étendu au jour et au
   Soll/Ist ; elle n'en réécrit rien.
4. **La paie** : `modules/lohn/logic.js#berechneLohnMonat` (heures, Zuschläge,
   catégories par homme et par mois), `abzuegeJeMitarbeiter` (retenues
   carburant et Anträge), `datevZeilen` ; `modules/lohn/nachweis.js#nachweisMonat`,
   `azkVormonatAuto`, `kategorienAusDaten` (un jour, une catégorie :
   Büro, Feiertag, Krank, UP, Urlaub).
5. **L'économie par chantier** : `modules/statistik/logic.js#rentabilitaetJeBaustelle`
   (Erlös, Kosten par poste, Gewinn, marge ; `baustellenBasis` agrège les
   Schichten avec `lohnBy`, `fuelBy`, `erloes` ; `verteileKostenPositionen`
   applique les décisions ; `defizitAnalyse`).
6. **Les absences** : `modules/abwesenheit/logic.js` (`abwesenheitsListe`,
   `krankOhneAU` et ses Mahnstufen, `verfPerioden`, `urlaubstageImKrank`).
7. **Le journal** : `lib/verlauf.js` (`verlaufListe`, `verlaufArchiv`) et
   `modules/verlauf/aktionen.js#aktionLabel` ; le collecteur actuel
   `dokumentation/repository.js#verlaufFuer` fusionne fenêtre vive et
   archives et compte `ausArchiv`. Il devient le Vorgangsprotokoll en annexe.

## 2. La date métier de chaque fait

Le concept impose « Geschäftsdatum vor Erfassungsdatum ». Voici où chaque
magasin la porte aujourd'hui, et où il ne la porte pas.

| Fait | Magasin | Date métier | Remarque |
|---|---|---|---|
| Schicht planifiée | `planungRepository.readWeek(tag)` | `week.monday` + `tag` | jamais `ts` |
| Bestätigung | `state:conf2` (`bestaetigung/repository.js#CONF2_KEY`) | la Schicht confirmée (`schichtKey`), `ts` = quand l'homme a répondu | les deux dates comptent (délai de réponse) |
| Durchführung, Präsenz | `state:durchfuehrung`, `state:anwesen` | la Schicht (`dsKey` : bloc, jour, position) ; `ts` = quand le constat a été posé | `grundId` parmi `AUSFALL_GRUENDE` |
| Heures Ist | `state:ist` | le jour de la Schicht | vide en production au 11.09 (mesuré) |
| Kraftstoff Anfrage, Freigabe, Auszahlung | `state:fuelreq` (`anfragen`, `transaktionen`) | `ts` de chaque étape | chaque étape a sa propre date ; le Vorgang s'étale |
| Tankbeleg | `state:fuelreq.belege` | `ts` du dépôt ; `von`/`bis` pour un Beleg direct ; `kmStand`, `tankstelle`, `belegBetrag`, `ocrBetrag`, parfois `liter` | la date de la Tankung elle-même n'est pas saisie séparément : à décider (OCR ou saisie) |
| Lohnabzug, Rückzahlung, Belegverlust | `state:fuelreq.lohnabzuege`, `.rueckzahlungen`, `.belegverluste` | `monat` pour la retenue, `ts` pour l'acte | |
| Beleg rattaché à un Kasten | `state:tankbelegzuordnung` | la Baustelle (`weekTag`, `bi`) | |
| Mouvement de matériel | `state:material.bewegungen` | `ts` (l'acte est le fait) ; `geplantFuer` pour une sortie planifiée | `typ`, `zustand`, `annahme`, `uebergabeArt`, `einheitNr`, `fotoId`, `abweichungGrund` |
| Rückgabe | `state:material.rueckgaben` | `ts` | `status`, `zustand`, `wer` |
| Stock | calculé : `material/logic.js#artikelStand(artikel, bewegungen)` | à une date : rejouer les mouvements jusqu'à cette date | `imLager`, dehors ; `offeneRueckgabeMenge`, `uebergabeUnterwegsMenge`, `positionsTraeger` |
| Véhicule | `state:fuhrpark.fahrzeuge` | `tuevBis`, `adacBis` | `kennzeichen`, `name`, `typ` (auto, bus), `status` |
| Zuordnung véhicule | `state:fuhrpark.zuordnungen` | `von`, `bis` | un intervalle : paraît dans chaque période touchée |
| Protokoll | `state:fuhrpark.protokolle` | `ts` | `art` (Übergabe, Abgabe), `km`, `tank`, `zustand`, `widerrufen`, `widerrufGrund` |
| Ereignis, Kfz-Kosten | `state:fuhrpark.ereignisse`, `.kfzKosten` | `datum` | `typ`, `kosten`, `betrag` |
| Consommation réglée | `state:fuhrpark.einstellungen` | | `verbrauchAuto`, `verbrauchBus` en l/100 km : base de l'estimation `fuelBy` |
| Unterkunft | `state:unterkunft` (maisons, `belegungen`, `zahlungen`), `state:unterkunft_zuordnungen`, `_vertraege`, `_zahlungen`, `_regeln` | `von`/`bis` (intervalles), `bezahltAm`, `datum` d'échéance, `monat` | |
| Fahrgemeinschaft | `state:fahrgemeinschaft.fahrten`, `state:fahrgemeinschaften`, `_vorschlaege`, `_probleme` | `datum` de la Fahrt ; `ts` du problème | |
| Paie | calculée par mois (`monat`) ; `state:lohnfreigabe`, `state:lohnklaerung`, `state:monatsabschluss`, `state:bueroabschluss`, `state:lohnexporte`, `state:lohnsaetze`, `state:buero` | `monat` ; `ts` des Freigaben et clôtures | Büro : magasin et clôture séparés (Wortlaut 143) |
| Verwaltung | `state:verwaltung` (`maDokumente`, `schulungen`, `kostenPositionen`, `psaBestellungen`, `medizinischZugriffe`), `state:qualis`, `state:antraege`, `state:sonstige_antraege`, `state:personalakte` | `ablauf`, `gueltigBis`, `datum` ; Anträge : `von`/`bis` demandés, `ts` de la décision | |
| LN | `state:ln`, `state:lnanfragen`, `state:lnklaerung`, `state:sakrakanal`, `state:rechnreg`, `state:rechnungzuordnung` | `von`/`bis` du Nachweis ; `createdAt`, `erledigtAm` des Anfragen ; Leistungszeitraum de la facture | |
| Statistik | `state:statistik` (`eigeneKosten`, `zuordnungen`), `state:statistik_entscheidungen`, `state:statistik_wirtschaftregeln` | `datum` de la position ; `ts` de la décision | |
| Projekte | `state:projekte`, `state:nachtraege`, `state:kundenkataloge` | `ts` | pas d'intervalle de projet aujourd'hui : à vérifier au module |
| Koordination | `state:koordination` (`todos`, `ziele`, `berichte`), `state:anschlaege`, `state:anschlag_lesungen`, `state:notation`, `state:todo` | `faellig`, `zeitraum`, `bis` ; `ts` | |

## 3. Abteilung par Abteilung : Soll et Ist disponibles, et ce qui manque

1. **Einsatzleitung.** Soll : `weekEinsaetze`. Zusage : `state:conf2` et
   `bestaetigung/logic.js#wochenBilanz`. Ist : `durchfuehrung/logic.js`
   (`arbeitsliste`, `bilanz`, `statusVon`, Präsenz et Sakra), `state:ist`.
   Begleitend : le dossier par chantier (§1.3), `state:baustellenfotos`,
   `state:notation`, `state:sonstige_antraege` (Tausch, Vertretung), absences
   (§1.6), Zuordnungen et Protokolle du Fuhrpark, Fahrten, Zuordnungen
   Unterkunft. Manque aujourd'hui : les heures Ist sont rarement saisies
   (`state:ist` vide en production) ; la Chronik dira « Ist nicht erfasst »
   plutôt que d'égaler Ist à Soll.
2. **Kraftstoff.** Le Vorgang se recolle par `anfrageId` et `transaktionId`
   entre `anfragen`, `transaktionen`, `belege`, `lohnabzuege`,
   `rueckzahlungen`, `belegverluste` ; les statuts sont `eingereicht`,
   `angenommen`, `abgelehnt`, `beleg_erhalten`, `geprueft`, `abgeschlossen`,
   `storniert`, `fehlt`, `vorgeschlagen`, `bestaetigt`, `erledigt`. Soll de
   la semaine : l'estimation `fuelBy` (km × l/100 km × prix) quand elle a été
   lancée. Manque : la date de la Tankung distincte du dépôt, et les litres
   sur la plupart des Belege.
3. **Material.** Stock à une date : `artikelStand` rejoué ; sorties et
   retours : `bewegungen`, `rueckgaben` ; planifié : `week.blocks[bi].mat` et
   `geplantFuer` ; porteur : `positionsTraeger`, `meinMaterial`. Manque :
   aucun stock figé au premier jour ; il se rejoue depuis les mouvements
   (coût acceptable, mais à mesurer sur une année).
4. **Fuhrpark.** Tout est là (§2) ; les kilomètres de la période se lisent
   entre deux Protokolle du même véhicule. Manque : un km par Schicht n'existe
   que par l'estimation de l'Einsatzsteuerung.
5. **Lohn.** Tout est calculé (§1.4) ; la chronique relit `berechneLohnMonat`
   et `nachweisMonat` par homme et par mois. Le Soll en heures est
   `weekEinsaetze` (`net`), l'Ist est ce que la paie retient.
6. **Verwaltung.** Tout est en magasin (§2) ; les Pflicht par fonction viennent
   du registre des Prüfungsscheine (clause 190).
7. **LN.** `postfachLn` donne déjà par chantier et par jour LN et RE attendus
   contre présents.
8. **Unterkunft, Fahrgemeinschaft, Statistik, Projekte, Koordination.** Tout
   est en magasin (§2) ; la rentabilité se relit (§1.5), jamais ne se refait.

## 4. Le banc : deux mondes, un oracle

1. **La démo hors ligne** : `src/__tests__/demo-welt-deckung.test.js#demoSpielen`
   joue les vingt semis et le semis du reste en mémoire (`setDemo(true)`) ;
   chaque chronique doit se construire dessus sans jeter et rendre des
   sections pleines pour les clés que la démo remplit.
2. **Le monde de la campagne VT2609** : générateur
   `src/__tests__/vt2609/welt/generieren.mjs`, sol `docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json`
   (15 hommes, 7 chantiers, 24.09 au 07.10.2026), oracle fermé au centime :
   Erlös 189 300 €, Kosten 130 830 €, Gewinn 58 470 €, 30 Nachweise à delta
   zéro. Le Wirtschaftsbuch d'octobre 2026 et le Lohnbuch de septembre et
   d'octobre doivent rendre ces nombres ; la Baustellen-Chronik doit compter
   les 210 Schichten du Drehbuch et les 45 absences obligatoires.
3. **La preuve d'écran** : recettes `rz-dok-*` sur le staging
   (`scripts/v10/schirm/proben/`), déjà en place pour l'écran actuel, à
   reprendre sur la nouvelle feuille.

## 5. Quatre compléments, repris dans le concept comme décisions 11 à 15

1. **Les euros dans la Baustellen-Chronik.** La Wochenbilanz ferme le bloc 04
   à l'Einsatzleitung ; proposition : aucun euro dans sa chronique, les coûts
   du chantier n'apparaissent que dans le Wirtschaftsbuch de la Statistik et
   pour la Geschäftsführung.
2. **La page de la Geschäftsführung.** Pour Master et Geschäftsführung, qui ont
   toutes les Abteilungen, un Unternehmensbuch de la période : une page par
   Abteilung (Auf einen Blick, Auffälligkeiten, Offene Posten), puis les
   chroniques complètes en annexe. Proposition de chiffres en tête : Schichten
   faites et tombées, heures, carburant en euros, matériel dehors en euros, LN
   manquants, hommes freigegeben, Erlös, Kosten et Gewinn du mois, points
   ouverts par Abteilung.
3. **Le Mitarbeiter lui-même.** La décision 10 du concept parle d'une
   Mitarbeiter-Chronik pour la direction ; question distincte : l'homme
   peut-il tirer la sienne (ses Schichten, heures, Anträge, carburants,
   matériel, véhicule, logement, documents) depuis son écran ?
4. **Les pièces dans le PDF.** Le concept prévoit le ZIP « mit Belegen » ; les
   petites images (Tankbelege, photos de remise) pourraient aussi entrer dans
   le PDF même, pour qu'une pièce envoyée se lise sans archive.
