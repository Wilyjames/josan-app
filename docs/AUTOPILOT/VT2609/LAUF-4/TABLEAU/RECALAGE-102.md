# RECALAGE DES CITATIONS — GEL 41, REMESURÉ

M6.DIAG, 15.11.2026. Tête : 41 `bb7243cce7` (instrument du Sweep, gate-sweep.json et fiche faktenGesehen posés, prénoms remplacés par le rôle) + bloc rueckweg d’einsteigen. Outil : `scripts/v10/lauf4/recalage-par-motif.mjs`, sur le registre régénéré.

Ce tableau remplace le brouillon `RECALAGE-102.md` mesuré le 14.11 sur `7b3ddd1fdf` (101 repointées, 102 refusées), puis les « 28 couples » mesurés à blanc sur `2d5d6d13f8` (bus …eza2). Il est REMESURÉ ici, pas recopié.

## 1 · CE QUE L'OUTIL A ÉCRIT (`--ecrire`)

- 1er passage, avant les jours : **117 citations repointées** (607 fiches lues ; un seul emplacement possible pour le motif dans le corps de SA porte).
- 2e passage, après le point fixe jours ↔ gate-sweep : **0** de plus (« 607 fiches · 0 a repointer · 97 a trancher »).
- Aucune citation n'est tranchée à la main (décision M6 0coc / CTRL ynsy : option (a)).

<details><summary>Les 117 repointages (porte · ancienne citation → nouvelle ligne)</summary>

- fuhrparkAbzugTuer.abzugVorschlagen · src/modules/fuhrpark/bussgeld.js:148 → 151
- fuhrparkAbzugTuer.abzugVorschlagen · src/modules/fuhrpark/bussgeld.js:144 → 147
- fuhrparkAbzugTuer.abzugVorschlagen · src/modules/fuhrpark/bussgeld.js:144 → 147
- bestaetigungRepository.zuruecknehmen · src/modules/bestaetigung/repository.js:443 → 444
- distanzRepository.entfernenWo · src/modules/einsatzsteuerung/repository.js:399 → 434
- dokumentAblage.akzeptieren · src/lib/dokument/ablage.js:1625 → 1649
- dokumentAblage.akzeptieren · src/lib/dokument/ablage.js:1625 → 1649
- dokumentAblage.anManagerZurueck · src/lib/dokument/ablage.js:1345 → 1369
- dokumentAblage.anManagerZurueck · src/lib/dokument/ablage.js:1347 → 1371
- dokumentAblage.archivieren · src/lib/dokument/ablage.js:1750 → 1774
- dokumentAblage.archivieren · src/lib/dokument/ablage.js:1750 → 1774
- dokumentAblage.archivieren · src/lib/dokument/ablage.js:1746 → 1770
- dokumentAblage.korrekturAnfordern · src/lib/dokument/ablage.js:1151 → 1175
- dokumentAblage.korrekturAnfordern · src/lib/dokument/ablage.js:1151 → 1175
- dokumentAblage.versionAnlegen · src/lib/dokument/ablage.js:1687 → 1711
- dokumentAblage.versionAnlegen · src/lib/dokument/ablage.js:1687 → 1711
- dokumentAblage.zuordnen · src/lib/dokument/ablage.js:1422 → 1446
- dokumentationRepository.erstellen · src/modules/dokumentation/logic.js:315 → 316
- dokumentationRepository.senden · src/modules/dokumentation/logic.js:315 → 316
- fahrgemeinschaftenRepository.stornoKaskade · src/data/repositories/planung.js:722 → 723
- fahrgemeinschaftenRepository.stornoKaskade · src/data/repositories/planung.js:722 → 723
- fuhrparkRepository.fahrzeugAnfrageStellen · src/modules/fuhrpark/repository.js:1205 → 1223
- kraftstoffRepository.anfrageWiederOeffnen · src/modules/kraftstoff/repository.js:1657 → 1697
- kraftstoffRepository.anfrageWiederOeffnen · src/modules/kraftstoff/repository.js:1657 → 1697
- kraftstoffRepository.belegverlustErfassen · src/modules/kraftstoff/plausibilitaet.js:231 → 232
- kraftstoffRepository.belegverlustZuruecknehmen · src/modules/kraftstoff/repository.js:2260 → 2342
- kraftstoffRepository.belegverlustZuruecknehmen · src/modules/kraftstoff/repository.js:2260 → 2342
- kraftstoffRepository.bewegungStornieren · src/modules/kraftstoff/repository.js:2215 → 2297
- kraftstoffRepository.bewegungStornieren · src/modules/kraftstoff/repository.js:2215 → 2297
- kraftstoffRepository.lohnabzugAblehnen · src/modules/kraftstoff/repository.js:2012 → 2096
- kraftstoffRepository.lohnabzugAblehnen · src/modules/kraftstoff/repository.js:2012 → 2096
- kraftstoffRepository.lohnabzugStornieren · src/modules/kraftstoff/repository.js:2075 → 2158
- kraftstoffRepository.lohnabzugStornieren · src/modules/kraftstoff/repository.js:2075 → 2158
- kraftstoffRepository.lohnabzugVorschlagen · src/modules/kraftstoff/repository.js:1871 → 1954
- kraftstoffRepository.lohnabzugVorschlagen · src/modules/kraftstoff/repository.js:1871 → 1954
- kraftstoffRepository.lohnabzugVorschlagen · src/modules/kraftstoff/repository.js:1871 → 1954
- kraftstoffRepository.pruefungWiederOeffnen · src/modules/kraftstoff/repository.js:2141 → 2224
- kraftstoffRepository.pruefungWiederOeffnen · src/modules/kraftstoff/repository.js:2141 → 2224
- kraftstoffRepository.rueckzahlungAnfordern · src/modules/kraftstoff/repository.js:2771 → 2853
- kraftstoffRepository.rueckzahlungAnfordern · src/modules/kraftstoff/repository.js:2771 → 2853
- kraftstoffRepository.rueckzahlungAnfordern · src/modules/kraftstoff/repository.js:2771 → 2853
- kraftstoffRepository.rueckzahlungWiederOeffnen · src/modules/kraftstoff/repository.js:2256 → 2377
- kraftstoffRepository.rueckzahlungWiederOeffnen · src/modules/kraftstoff/repository.js:2299 → 2382
- kraftstoffRepository.rueckzahlungWiederOeffnen · src/modules/kraftstoff/repository.js:2299 → 2382
- kraftstoffRepository.rueckzahlungWiederOeffnen · src/modules/kraftstoff/repository.js:2256 → 2377
- kraftstoffRepository.tankbelegWiederherstellen · src/modules/kraftstoff/repository.js:1019 → 1045
- kraftstoffRepository.tankbelegWiederherstellen · src/modules/kraftstoff/repository.js:1019 → 1045
- kraftstoffRepository.vorschussFehlend · src/modules/kraftstoff/repository.js:1551 → 1590
- kraftstoffRepository.vorschussFehlend · src/modules/kraftstoff/repository.js:1552 → 1591
- kraftstoffRepository.wegToleranzSpeichern · src/modules/kraftstoff/repository.js:1151 → 1177
- kraftstoffRepository.wochenBegruendungSpeichern · src/modules/kraftstoff/repository.js:1194 → 1219
- kraftstoffRepository.ausgabeKlassieren · src/modules/kraftstoff/repository.js:1212 → 1237
- lohnKlaerungRepository.antworten · src/modules/lohn/klaerung.js:578 → 580
- lohnKlaerungRepository.antworten · src/modules/lohn/klaerung.js:578 → 580
- lohnKlaerungRepository.fallVerwerfen · src/modules/lohn/klaerung.js:705 → 707
- lohnKlaerungRepository.fallVerwerfen · src/modules/lohn/klaerung.js:709 → 711
- lohnKlaerungRepository.fallVerwerfen · src/modules/lohn/klaerung.js:709 → 711
- lohnKlaerungRepository.freigabeZuruecknehmen · src/modules/lohn/klaerung.js:647 → 649
- lohnKlaerungRepository.freigabeZuruecknehmen · src/modules/lohn/klaerung.js:651 → 653
- lohnKlaerungRepository.freigabeZuruecknehmen · src/modules/lohn/klaerung.js:651 → 653
- lohnKlaerungRepository.freigeben · src/modules/lohn/klaerung.js:627 → 629
- lohnKlaerungRepository.freigeben · src/modules/lohn/klaerung.js:627 → 629
- lohnKlaerungRepository.verwerfenZuruecknehmen · src/modules/lohn/klaerung.js:745 → 747
- lohnKlaerungRepository.verwerfenZuruecknehmen · src/modules/lohn/klaerung.js:749 → 751
- lohnKlaerungRepository.verwerfenZuruecknehmen · src/modules/lohn/klaerung.js:749 → 751
- lohnRepository.freigabeZuruecknehmen · src/modules/lohn/repository.js:652 → 657
- lohnRepository.freigabeZuruecknehmen · src/modules/lohn/repository.js:656 → 661
- lohnRepository.freigabeZuruecknehmen · src/modules/lohn/repository.js:656 → 661
- lohnRepository.freigeben · src/modules/lohn/repository.js:609 → 614
- lohnRepository.freigeben · src/modules/lohn/repository.js:609 → 614
- lohnRepository.konditionenZuruecknehmen · src/modules/lohn/repository.js:937 → 941
- lohnRepository.konditionenZuruecknehmen · src/modules/lohn/repository.js:941 → 945
- lohnRepository.konditionenZuruecknehmen · src/modules/lohn/repository.js:941 → 945
- materialRepository.ausgabeStornieren · src/modules/material/repository.js:1729 → 1785
- materialRepository.bewegungLoeschen · src/modules/material/repository.js:1177 → 1186
- materialRepository.bewegungenLeeren · src/modules/material/repository.js:1199 → 1215
- materialRepository.fehlschlagVerbuchen · src/modules/material/repository.js:1405 → 1439
- materialRepository.nichtErhaltenZuruecknehmen · src/modules/material/nichterhalten.js:56 → 57
- materialRepository.stornoAufheben · src/modules/material/repository.js:2402 → 2478
- materialRepository.transferBuchen · src/modules/material/repository.js:1643 → 1688
- materialRepository.transferBuchen · src/modules/material/repository.js:1632 → 1677
- materialRepository.uebergabeBestaetigen · src/modules/material/repository.js:1253 → 1281
- rechnungRepository.ablehnen · src/modules/ln/rechnungRepository.js:295 → 298
- rechnungRepository.aufheben · src/modules/ln/rechnungRepository.js:361 → 364
- rueckRepository.validieren · src/modules/bestaetigung/monatSperre.js:20 → 19
- sonstigeAntraegeRepository.genehmigungZuruecknehmen · src/modules/antraege/repository.js:983 → 985
- sonstigeAntraegeRepository.genehmigungZuruecknehmen · src/modules/antraege/repository.js:983 → 985
- sonstigeAntraegeRepository.tauschKollegeAntwort · src/modules/antraege/repository.js:469 → 471
- sonstigeAntraegeRepository.tauschKollegeAntwort · src/modules/antraege/repository.js:469 → 471
- sonstigeAntraegeRepository.tauschKollegeAntwort · src/modules/antraege/repository.js:472 → 474
- sonstigeAntraegeRepository.tauschZurueckziehen · src/modules/antraege/repository.js:1072 → 1074
- unterkunftEntscheidungRepository.entscheidungZuruecknehmen · src/modules/unterkunft/repository.js:2270 → 2337
- unterkunftEntscheidungRepository.entscheidungZuruecknehmen · src/modules/unterkunft/repository.js:2275 → 2342
- unterkunftEntscheidungRepository.entscheidungZuruecknehmen · src/modules/unterkunft/repository.js:2275 → 2342
- unterkunftEntscheidungRepository.kandidatEntfernen · src/modules/unterkunft/repository.js:2077 → 2144
- unterkunftEntscheidungRepository.kandidatEntfernen · src/modules/unterkunft/repository.js:2084 → 2151
- unterkunftEntscheidungRepository.kandidatEntfernen · src/modules/unterkunft/repository.js:2084 → 2151
- unterkunftEntscheidungRepository.kandidatHinzufuegen · src/modules/unterkunft/repository.js:2016 → 2108
- unterkunftEntscheidungRepository.rueckblickSetzen · src/modules/unterkunft/repository.js:2108 → 2175
- unterkunftRepository.belegungWiederOeffnen · src/modules/unterkunft/repository.js:749 → 811
- unterkunftRepository.loeschen · src/modules/unterkunft/repository.js:189 → 237
- unterkunftRepository.zahlungLoeschen · src/modules/unterkunft/repository.js:676 → 722
- unterkunftVertragRepository.stornieren · src/modules/unterkunft/repository.js:1630 → 1688
- unterkunftVertragRepository.wiederOeffnen · src/modules/unterkunft/repository.js:1512 → 1593
- unterkunftZahlungRepository.korrigieren · src/modules/unterkunft/repository.js:1825 → 1907
- unterkunftZahlungRepository.loeschen · src/modules/unterkunft/repository.js:1903 → 1960
- unterkunftZuordnungRepository.wiederOeffnen · src/modules/unterkunft/repository.js:1384 → 1465
- abwesenheitTor.zurueckziehen · src/modules/abwesenheit/repository.js:213 → 230
- abwesenheitTor.ausDurchfuehrungErledigen · src/modules/abwesenheit/repository.js:258 → 274
- zeitbefundRepository.kastenNachPlanZuruecknehmen · src/modules/zeitbefund/repository.js:1356 → 1392
- backup.backupWiederherstellen · src/lib/backup.js:1887 → 1888
- unterkunft.problemMelden · src/modules/unterkunft/repository.js:2480 → 2579
- rueckRepository.zuruecknehmen · src/modules/bestaetigung/monatSperre.js:20 → 19
- materialRepository.annahmeKorrigieren · src/modules/material/repository.js:2248 → 2315
- dokumentAblage.akzeptanzZuruecknehmen · src/lib/dokument/ablage.js:1662 → 1686
- dokumentAblage.akzeptanzZuruecknehmen · src/lib/dokument/ablage.js:1668 → 1692
- dokumentAblage.akzeptanzZuruecknehmen · src/lib/dokument/ablage.js:1668 → 1692

</details>

## 2 · CE QUI RESTE ROUGE À ⑦ (`kontrollen.test.js` ⑦, rouge connu du gel 41)

**22 couples (source, motif)**, tous de classe **B** : le motif existe dans le fichier, mais hors de la fenêtre de la ligne citée (aide partagée, table de messages, garde commune). Aucun de classe A (motif disparu du fichier). Le décompte de 28 du 15.11 au matin tombe à 22 : les cerises du 41 et le recalage en ont fermé.

Trancher l'un d'eux, c'est CHOISIR : citer l'aide (la citation sort de la porte) ou citer la ligne de la porte qui l'appelle. Ce choix est au porteur du domaine, pas à l'outil.

| # | porte(s) | citation | motif (fragment absent de la fenêtre) | occurrences dans le fichier |
|---|---|---|---|---|
| 1 | `abwesenheitAenderungTor.aenderungEntscheiden` | `src/modules/abwesenheit/repository.js:399` | « ok: false » | 15 |
| 2 | `kraftstoffRepository.ablehnen` | `src/modules/kraftstoff/repository.js:1591` | « Ablehnungsgrund ist Pflicht » | 1 |
| 3 | `kraftstoffRepository.anfrageWiederOeffnen`, `kraftstoffRepository.freigabeKorrigieren` | `src/modules/kraftstoff/repository.js:1653` | « Grund ist Pflicht » | 11 |
| 4 | `kraftstoffRepository.belegPruefen` | `src/modules/kraftstoff/repository.js:1802` | « Tankbeleg nicht prüfbar (Status » | 1 |
| 5 | `kraftstoffRepository.lohnabzugBestaetigen` | `src/modules/kraftstoff/repository.js:1924` | « Lohnabzug bereits bearbeitet » | 2 |
| 6 | `kraftstoffRepository.lohnabzugStornieren` | `src/modules/kraftstoff/repository.js:2071` | « Grund ist Pflicht » | 11 |
| 7 | `kraftstoffRepository.bewegungStornieren` | `src/modules/kraftstoff/repository.js:2203` | « Grund ist Pflicht » | 11 |
| 8 | `kraftstoffRepository.doppelbelegFreigeben` | `src/modules/kraftstoff/repository.js:3541` | « Über diesen Tankbeleg ist bereits entschieden » | 2 |
| 9 | `kraftstoffRepository.doppelbelegFreigeben` | `src/modules/kraftstoff/repository.js:3550` | « Grund für den zweiten Beleg fehlt » | 2 |
| 10 | `kraftstoffRepository.doppelVersuchVerwerfen` | `src/modules/kraftstoff/repository.js:3578` | « Über diesen Tankbeleg ist bereits entschieden » | 2 |
| 11 | `kraftstoffRepository.doppelVersuchVerwerfen` | `src/modules/kraftstoff/repository.js:3579` | « Grund für das Verwerfen fehlt » | 1 |
| 12 | `kraftstoffRepository.tankbelegDirektLoeschen` | `src/modules/kraftstoff/repository.js:931` | « Grund ist Pflicht » | 11 |
| 13 | `abwesenheitTor.ausDurchfuehrungErledigen`, `abwesenheitTor.zurueckziehen` | `src/modules/lohn/repository.js:476` | « Der Monat » | 2 |
| 14 | `lohnRepository.freigabeZuruecknehmen`, `lohnRepository.freigeben`, `lohnRepository.konditionenSetzen`, `lohnRepository.konditionenZuruecknehmen`, `lohnRepository.vmaRegelSetzen` | `src/modules/lohn/repository.js:476` | « Der Monat » | 2 |
| 15 | `materialRepository.fehlschlagAufheben` | `src/modules/material/repository.js:1519` | « Der Grund der Aufhebung ist Pflicht » | 3 |
| 16 | `materialRepository.rueckgabeNeuEntscheiden` | `src/modules/material/repository.js:2026` | « Der Grund der Aufhebung ist Pflicht » | 3 |
| 17 | `materialRepository.inventarLoeschen` | `src/modules/material/repository.js:874` | « Grund der Löschung ist Pflicht » | 2 |
| 18 | `unterkunftVertragRepository.stornieren` | `src/modules/unterkunft/logic.js:1988` | « Vertrag ist bereits storniert. » | 1 |
| 19 | `unterkunftEntscheidungRepository.entscheidungFesthalten`, `unterkunftEntscheidungRepository.entscheidungZuruecknehmen`, `unterkunftEntscheidungRepository.rueckblickSetzen`, `unterkunftEntscheidungRepository.schrittSetzen`, `unterkunftRepository.aendern`, `unterkunftRepository.belegen`, `unterkunftRepository.belegungAendern`, `unterkunftRepository.belegungWiederOeffnen`, `unterkunftRepository.loeschen`, `unterkunftRepository.tagSetzen`, `unterkunftRepository.zahlungErfassen`, `unterkunftRepository.zahlungLoeschen`, `unterkunftVertragRepository.aendern`, `unterkunftVertragRepository.anlegen`, `unterkunftVertragRepository.beenden`, `unterkunftVertragRepository.stornieren`, `unterkunftVertragRepository.wiederOeffnen`, `unterkunftZahlungRepository.erfassen`, `unterkunftZahlungRepository.korrigieren`, `unterkunftZahlungRepository.loeschen`, `unterkunftZahlungRepository.planAbgleichen`, `unterkunftZahlungRepository.planErzeugen`, `unterkunftZahlungRepository.planen`, `unterkunftZuordnungRepository.aendern`, `unterkunftZuordnungRepository.anlegen`, `unterkunftZuordnungRepository.beenden`, `unterkunftZuordnungRepository.wiederOeffnen` | `src/modules/unterkunft/repository.js:70` | « ist geschlossen — » | 1 |
| 20 | `zeitbefundRepository.abrechnungZuruecknehmen` | `src/modules/zeitbefund/repository.js:1351` | « Diese Abrechnung gibt es nicht oder sie ist bereits zurückgenommen » | 1 |
| 21 | `zeitbefundRepository.abrechnungSetzen`, `zeitbefundRepository.abrechnungZuruecknehmen` | `src/modules/zeitbefund/repository.js:1355` | « Der Monat ist abgeschlossen — abgerechnete Stunden ändern sich danach nur noch per Nachtrag der Geschäftsführung » | 1 |
| 22 | `zeitbefundRepository.abwesenheitZuruecknehmen` | `src/modules/zeitbefund/repository.js:1357` | « Diesen Abwesenheits-Eintrag des Büros gibt es nicht » | 1 |

## 3 · À SAVOIR

- `KOLLISION_QUELLE` (kontrollen.mjs l.77) dit `src/supabase.js:386` ; la ligne `new Error("Kollision: " + k)` est aujourd'hui à **388** (cerises de lenteur du 15.11). La fenêtre de ⑦ (lignes 383 à 389 pour une citation à 386) la couvre encore : ⑦ reste juste. À recaler à la prochaine fiche qui touche ce bloc, pas ici (pas de recalage à la main).
- Mesure reproductible : relancer l'outil sans `--ecrire` sur la tête donne « 0 a repointer » ; la liste du §2 se refait par la clause ⑦ elle-même.
