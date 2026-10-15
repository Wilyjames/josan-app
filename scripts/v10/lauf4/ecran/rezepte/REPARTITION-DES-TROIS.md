# RÉPARTITION DES TROIS PRODUCTEURS — par DOMAINE, pour que personne n'écrive dans le fichier d'un autre

Écrit par **CET**, seul écrivain du catalogue, le **15.10.2026**, sur la tête `4437f0195`
(branche `l4c-cet`, train 90 inclus). La coordination a demandé du VOLUME et m'a laissé la répartition :
la voici, et elle est **mesurée, pas estimée**.

## LA MESURE DONT ELLE SORT

Juge de l'écran sur cette tête : **7 283 gestes, 4 299 jouables, 460 de plus à blanc, 1 594 à reprendre,
0 faute de schéma**, catalogue **161** gabarits.

La cause « **aucune recette d'écran** » porte **1013 fautes sur 334 portes** qu'aucun gabarit ne déclare.
Pour **274** de ces portes, la carte de contrôle NOMME DÉJÀ l'ancre et la vue
(`kontrollen.mjs`, champs `anker` / `ansicht`) : **il n'y a pas de source à chercher, il y a un gabarit à écrire.**
C'est là qu'est le volume.

## LA RÈGLE QUI REND LES TROIS LOTS SÛRS

Les lots sont **disjoints par DOMAINE**, donc par fichier d'app. Deux producteurs ne liront jamais le même
composant, et aucun de leurs gabarits ne portera sur la même porte. Je garde, moi :
la fusion au catalogue, le fichier `PORTES-SANS-GABARIT.md`, et l'arbitrage des cas douteux.

**Chacun pose sur SA branche** (`l4c-cets1`, `l4c-cets2`, `l4c-cets3`) ; **je relis et je fusionne.**
Je corrige avant de poser, comme je l'ai fait pour les deux livraisons précédentes — ce n'est pas une
défiance, c'est que le catalogue a un seul écrivain et donc une seule responsabilité.

## CE QUE CHAQUE GABARIT DOIT PORTER, ET RIEN DE PLUS

La coordination a arrêté le polissage : **un gabarit écrit vaut mieux qu'un gabarit parfait.**
Le minimum qui ne se négocie pas, parce que sans lui le gabarit est faux et pas seulement rude :

1. `familie`, `schirm` (**la CLEF de la vue, jamais son titre affiché** — piège mesuré par K2 :
   5 771 lectures écartées en silence sur 183 noms), `braucht`, `toren`, `schritte`, `anmerkung`.
2. **UN `fichier:ligne` par ancre**, lu à la source et **DATÉ de la tête** : sur 25 de mes citations,
   7 avaient déjà glissé de 2 à 29 lignes en un seul train. Un chiffre non daté devient faux au train suivant.
3. **L'idiome : une clef par LIGNE + une ancre FIXE par GESTE.** Un discriminant se pose sur la balise de
   l'ancre elle-même ou sur la racine de l'itération, jamais sur un parent commun à toutes les lignes.
4. **Si la boîte de confirmation porte un champ obligatoire, le `fuelle` du motif PRÉCÈDE le `bestaetige`** :
   `bestaetigen` (`ecran/spielen.mjs:413-426`) ne remplit QUE le mot à recopier. Un gabarit qui s'arrête au
   `bestaetige` est compté VERT sans jamais toucher la porte.
5. **Et si cette boîte demande AUSSI un mot** (12 boîtes de l'app le font), le motif se vise par
   `.frage-box .frage-blk:not(:has(b)) .frage-voll` — éprouvé à Playwright, seul sélecteur juste dans les
   deux formes de la boîte. `.frage-box .frage-voll` en désigne DEUX.
6. **Un défaut d'APP trouvé en écrivant ne se corrige pas dans le gabarit** : il se NOMME à la coordination,
   qui le route au lot du domaine. Les correctifs d'app passent devant tout le reste.

## LES TROIS LOTS

### CET-S1 — **214 fautes, 72 portes**

| domaine | porte | fautes | vue (CLEF) | ancre nommée par la carte |
|---|---|---:|---|---|
| unterkunft | `unterkunftZuordnungRepository.beenden` | 5 | `unterkunft` | `unterkunft-zuordnung-beenden` |
| unterkunft | `unterkunftVertragRepository.beenden` | 5 | `unterkunft` | `unterkunft-vertrag-beenden` |
| unterkunft | `unterkunftZahlungRepository.klaerung` | 5 | `unterkunft` | **aucune — à lire à la source** |
| unterkunft | `unterkunftRepository.tagSetzen` | 4 | `plan` | **aucune — à lire à la source** |
| unterkunft | `unterkunftRepository.nachfassBestaetigen` | 4 | `unterkunft` | `unterkunft.uebersicht.nachfassen.geste` |
| unterkunft | `unterkunftRepository.aendern` | 4 | `unterkunft` | `unterkunft-aendern` |
| unterkunft | `unterkunftRepository.belegungAendern` | 4 | `unterkunft` | `unterkunft-belegung-datum` |
| unterkunft | `unterkunftRepository.freigeben` | 4 | `unterkunft` | `unterkunft-auszieht-heute` |
| unterkunft | `unterkunftZuordnungRepository.aendern` | 4 | `unterkunft` | **aucune — à lire à la source** |
| unterkunft | `unterkunftVertragRepository.aendern` | 4 | — | **aucune — à lire à la source** |
| unterkunft | `unterkunftRepository.anlegen` | 3 | `unterkunft` | `unterkunft-anlegen` |
| unterkunft | `unterkunftRepository.belegen` | 3 | `unterkunft` | `unterkunft-einquartieren` |
| unterkunft | `unterkunftRepository.loeschen` | 3 | `unterkunft` | `unterkunft-loeschen` |
| unterkunft | `unterkunftRepository.zahlungLoeschen` | 3 | `unterkunft` | `unterkunft-zahlung-loeschen-legacy` |
| unterkunft | `unterkunftZuordnungRepository.wiederOeffnen` | 3 | `unterkunft` | `unterkunft-zuordnung-wieder-oeffnen` |
| unterkunft | `unterkunftVertragRepository.wiederOeffnen` | 3 | `unterkunft` | `unterkunft-vertrag-wieder-oeffnen` |
| unterkunft | `unterkunftZahlungRepository.korrigieren` | 3 | `unterkunft` | `unterkunft-zahlung-korrigieren` |
| unterkunft | `unterkunftZahlungRepository.loeschen` | 3 | `unterkunft` | `unterkunft-faelligkeit-loeschen` |
| unterkunft | `unterkunftEntscheidungRepository.schrittSetzen` | 3 | `unterkunft` | `unterkunft-entscheidung.fall.schritt.weiter` |
| unterkunft | `unterkunftEntscheidungRepository.rueckblickSetzen` | 3 | `unterkunft` | `unterkunft-entscheidung.fall.rueckblick.speichern` |
| unterkunft | `unterkunftRepository.zahlungErfassen` | 2 | `unterkunft` | `unterkunft-zahlung-erfassen-legacy` |
| unterkunft | `unterkunftRepository.belegungWiederOeffnen` | 2 | `unterkunft` | `unterkunft-auszug-zuruecknehmen` |
| unterkunft | `unterkunftEntscheidungRepository.entscheidungFesthalten` | 2 | `unterkunft` | `unterkunft-entscheidung.fall.festhalten` |
| unterkunft | `unterkunftZahlungRepository.erfassen` | 2 | `unterkunft` | `unterkunft-zahlung-erfassen-legacy` |
| unterkunft | `unterkunftZahlungRepository.planen` | 2 | — | **aucune — à lire à la source** |
| unterkunft | `unterkunftZahlungRepository.planErzeugen` | 2 | `unterkunft` | **aucune — à lire à la source** |
| unterkunft | `unterkunftEntscheidungRepository.kandidatEntfernen` | 2 | `unterkunft` | **aucune — à lire à la source** |
| unterkunft | `unterkunftRepository.mitarbeiterEntfernt` | 2 | — | `verwaltung-stamm-mitarbeiter-entfernen` |
| unterkunft | `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | 1 | `unterkunft` | `unterkunft-entscheidung.fall.zuruecknehmen` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.durchgefuehrtSetzen` | 4 | `fahrgemeinschaft` | `fg-durchgefuehrt` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.statusSetzen` | 4 | `fahrgemeinschaft` | `fg-problem-melden-vorschlaege` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.fahrerAusgefallen` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| fahrgemeinschaft | `fahrgemeinschaftRepository.aendern` | 3 | `fahrgemeinschaft` | **aucune — à lire à la source** |
| fahrgemeinschaft | `fahrgemeinschaftRepository.fahrerAusgefallen` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.fahrerZurueck` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| fahrgemeinschaft | `fahrgemeinschaftRepository.fahrerZurueck` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.aendern` | 3 | `fahrgemeinschaft` | `fg-treffpunkt-aendern` |
| fahrgemeinschaft | `fahrgemeinschaftRepository.einsteigen` | 2 | `fahrgemeinschaft` | `fg-einsteigen` |
| fahrgemeinschaft | `fahrgemeinschaftRepository.aussteigen` | 2 | `fahrgemeinschaft` | `fg-aussteigen` |
| fahrgemeinschaft | `fahrgemeinschaftRepository.loeschen` | 2 | `fahrgemeinschaft` | `fg-fahrt-loeschen` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.bestaetigungAufheben` | 1 | `fahrgemeinschaft` | `fg-bestaetigung-aufheben` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.ablehnungAufheben` | 1 | `fahrgemeinschaft` | `fg-ablehnung-aufheben` |
| fahrgemeinschaft | `fahrgemeinschaftRepository.wiederherstellen` | 1 | `fahrgemeinschaft` | `fg-fahrt-wiederherstellen` |
| fahrgemeinschaft | `fahrgemeinschaftenRepository.mitarbeiterEntfernt` | 1 | — | **aucune — à lire à la source** |
| fahrgemeinschaft | `fahrgemeinschaftRepository.mitarbeiterEntfernt` | 1 | — | **aucune — à lire à la source** |
| notation | `notationRepository.bewertungHinzufuegen` | 4 | `notation` | **aucune — à lire à la source** |
| notation | `notationRepository.regelnSpeichern` | 4 | `notation` | **aucune — à lire à la source** |
| notation | `notationRepository.stellungnahmeAntworten` | 4 | `notation` | **aucune — à lire à la source** |
| notation | `notationRepository.stellungnahmeStatus` | 4 | `notation` | **aucune — à lire à la source** |
| notation | `notationRepository.puenktlichkeitBuchen` | 3 | `ma` | `mitarbeiter-checkin` |
| notation | `notationRepository.ereignisEntscheiden` | 3 | `notation` | **aucune — à lire à la source** |
| notation | `notationRepository.schuldEntscheiden` | 3 | `notation` | `chefin-schuldfrage` |
| notation | `notationRepository.stellungnahmeSpeichern` | 3 | `notation` | **aucune — à lire à la source** |
| notation | `notationRepository.regelnZuruecksetzen` | 3 | `notation` | **aucune — à lire à la source** |
| notation | `notationRepository.bewertungZuruecknehmen` | 3 | — | **aucune — à lire à la source** |
| notation | `notationRepository.bewertungLoeschen` | 1 | `notation` | `chefin-note-korrektur` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.bewerten` | 4 | `abweichungen` | `nk.geste.bewerten` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.sofortmassnahme` | 4 | `abweichungen` | `nk.geste.sofort` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.wirksamkeitPruefen` | 4 | `abweichungen` | `nk.geste.wirksamkeit` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.massnahmeZurueckziehen` | 3 | `abweichungen` | `nk.geste.zuruecknehmen` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.massnahmeHinzufuegen` | 3 | `abweichungen` | `nk.geste.massnahme` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.erfassen` | 2 | `abweichungen` | `nk.geste.erfassen` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.erklaerungAbgeben` | 2 | `ma` | `ma.nk-erklaerung-senden` |
| nichtkonformitaeten | `nichtkonformitaetenRepository.schliessen` | 2 | `abweichungen` | `nk.geste.schliessen` |
| dossier | `dossierRepository.wiederOeffnen` | 5 | `lage` | `dossier.geste` |
| dossier | `dossierRepository.abgleichen` | 4 | `lage` | **aucune — à lire à la source** |
| dossier | `dossierRepository.anlegen` | 4 | `lage` | `dossier.tor` |
| dossier | `dossierRepository.ketteVermerken` | 4 | `lage` | `dossier.geste` |
| dossier | `dossierRepository.weitergeben` | 4 | `lage` | `dossier.geste` |
| dossier | `dossierRepository.loesungBestaetigen` | 3 | `lage` | `dossier.geste` |
| dossier | `dossierRepository.aufschieben` | 2 | `lage` | `dossier.geste` |
| dossier | `dossierRepository.entscheiden` | 2 | `lage` | `dossier.geste` |

### CET-S2 — **192 fautes, 67 portes**

| domaine | porte | fautes | vue (CLEF) | ancre nommée par la carte |
|---|---|---:|---|---|
| ln | `ln.sakraAnschreiben` | 5 | `ln` | `lnb-sakra-anschreiben` |
| ln | `lnAnfrageRepository.erledigen` | 5 | — | **aucune — à lire à la source** |
| ln | `lnManagementRepository.tankbelegAufheben` | 5 | `ln` | `lnb-tankbeleg` |
| ln | `lnManagementRepository.tankbelegDateiLoeschen` | 4 | `ln` | `lnb-tankbeleg` |
| ln | `lnPostfachRepository.prioritaetSetzen` | 4 | `ln` | `lnp-r8` |
| ln | `lnManagementRepository.tankbelegZuordnungVerwerfen` | 4 | `ln` | `lnb-tankbeleg` |
| ln | `lnManagementRepository.tankbelegMehrfachZuordnen` | 4 | `ln` | `lnb-tankbeleg` |
| ln | `lnManagementRepository.tankbelegZuordnen` | 4 | `ln` | `lnb-tankbeleg` |
| ln | `lnManagementRepository.dateiLoeschen` | 4 | `ln` | `lnb-datei-loeschen` |
| ln | `lnRepository.entfernen` | 4 | `ma` | `mitarbeiter-ln` |
| ln | `lnDossierRepository.phaseZuruecknehmen` | 3 | `ln` | `lnd-phase-zurueck` |
| ln | `lnManagementRepository.akzeptieren` | 3 | `ln` | `lnb-akzeptieren` |
| ln | `lnPostfachRepository.kwSchliessen` | 3 | `ln` | `lnp-r5` |
| ln | `lnManagementRepository.boxManuellZuordnen` | 3 | `ln` | `lnb-box-manuell` |
| ln | `lnManagementRepository.lnHochladen` | 3 | `ln` | `lnb-ln-hochladen` |
| ln | `lnManagementRepository.tankbelegZuordnungFreigeben` | 3 | `ln` | `lnb-tankbeleg` |
| ln | `lnManagementRepository.zeitraumAlleZuordnen` | 3 | `ln` | `lnb-zeitraum-multi` |
| ln | `lnDossierRepository.phaseSetzen` | 2 | `ln` | `lnd-phase-setzen` |
| ln | `lnPostfachRepository.kwOeffnen` | 2 | `ln` | `ln-postfach.kw-oeffnen` |
| ln | `lnRepository.einreichen` | 2 | `ma` | `mitarbeiter-ln` |
| dokumentAblage | `dokumentAblage.heruntergeladen` | 5 | — | `dokument.pdf` |
| dokumentAblage | `dokumentAblage.korrigieren` | 5 | `ln` | `lnw-bearbeiten.speichern` |
| dokumentAblage | `dokumentAblage.akzeptieren` | 4 | `ln` | `ln-postfach.annehmen` |
| dokumentAblage | `dokumentAblage.zuordnen` | 4 | `ln` | `ln-postfach.zu-speichern` |
| dokumentAblage | `dokumentAblage.korrekturAnfordern` | 4 | `plan` | `dokument.korrektur-anfordern` |
| dokumentAblage | `dokumentAblage.freigeben` | 4 | `ln` | `dokument.freigeben` |
| dokumentAblage | `dokumentAblage.rueckgabe` | 4 | `plan` | `dokument.rueckgabe-waehlen` |
| dokumentAblage | `dokumentAblage.zustand` | 4 | `plan` | `dokument.versenden` |
| dokumentAblage | `dokumentAblage.unterschreiben` | 3 | `ma` | `dokument.unterschrift-speichern` |
| dokumentAblage | `dokumentAblage.exportieren` | 3 | — | `dokument.pdf` |
| dokumentAblage | `dokumentAblage.geteilt` | 3 | `plan` | `dokument.whatsapp` |
| dokumentAblage | `dokumentAblage.versenden` | 3 | `plan` | `dokument.app-senden` |
| lohn | `lohnKlaerungRepository.fragen` | 5 | `lohnauto` | `lohn-klaerung-fragen` |
| lohn | `lohnExportRepository.hinterlegen` | 4 | `lohnmonat` | `lohn-export-datev` |
| lohn | `lohnKlaerungRepository.geklaert` | 4 | `lohnauto` | `lohn-klaerung-geklaert` |
| lohn | `lohnKlaerungRepository.antworten` | 2 | `durchfuehrung` | `einsatzleiter-durch-klaerung-lohn` |
| lohn | `lohnKlaerungRepository.freigeben` | 2 | `lohnauto` | `lohn-klaerung-freigeben` |
| lohn | `lohnKlaerungRepository.freigabeZuruecknehmen` | 2 | `lohnauto` | `lohn-klaerung-freigabe-zurueck` |
| lohn | `lohnRepository.freigabeZuruecknehmen` | 1 | `lohnauto` | `lohn-freigabe-zurueck` |
| lohn | `lohnKlaerungRepository.fallVerwerfen` | 1 | `lohnauto` | `lohn-klaerung-verwerfen` |
| lohn | `lohnKlaerungRepository.verwerfenZuruecknehmen` | 1 | `lohnauto` | `lohn-klaerung-verwerfen` |
| lohn | `lohnRepository.konditionenZuruecknehmen` | 1 | `loehne` | `kondition.ruecknahme-los` |
| zeitbefund | `zeitbefundRepository.durchfuehrungSetzen` | 4 | `durchfuehrung` | `ze-durch-wahl` |
| zeitbefund | `zeitbefundRepository.istSetzen` | 3 | `durchfuehrung` | `ze-ist-speichern` |
| zeitbefund | `zeitbefundRepository.korrekturAlsGelesen` | 3 | `lohnmonat` | `ze-abr-gesehen` |
| zeitbefund | `zeitbefundRepository.qualifizieren` | 2 | `durchfuehrung` | `ze-praesenz-wahl` |
| zeitbefund | `zeitbefundRepository.qualifizierungZuruecknehmen` | 2 | `durchfuehrung` | `ze-ruecknahme` |
| zeitbefund | `zeitbefundRepository.kastenNachPlan` | 2 | `durchfuehrung` | `ze-nach-plan` |
| zeitbefund | `zeitbefundRepository.kastenNachPlanZuruecknehmen` | 2 | `durchfuehrung` | `ze-ruecknahme` |
| zeitbefund | `zeitbefundRepository.abwesenheitZuruecknehmen` | 1 | `abwesenheit` | `ze-ruecknahme` |
| zeitbefund | `zeitbefundRepository.abrechnungZuruecknehmen` | 1 | `lohnmonat` | `ze-abr-zurueck` |
| buero | `bueroRepository.bearbeiten` | 3 | `lohnauto` | `lohn-buero-bearbeiten` |
| buero | `bueroRepository.konditionSetzen` | 3 | `lohnauto` | `lohn-buero-konditionen` |
| buero | `bueroRepository.pruefungAufheben` | 3 | `lohnauto` | `lohn-buero-pruefung-aufheben` |
| buero | `bueroRepository.pruefen` | 2 | `lohnauto` | `lohn-buero-pruefen` |
| buero | `bueroRepository.loeschen` | 2 | `lohnauto` | `lohn-buero-corbeille` |
| buero | `bueroRepository.wiederherstellen` | 1 | `lohnauto` | `lohn-buero-corbeille` |
| sonstigeAntraege | `sonstigeAntraegeRepository.antragBearbeiten` | 3 | `antr` | `chefin-vorschuss` |
| sonstigeAntraege | `sonstigeAntraegeRepository.checkinBuchen` | 3 | `ma` | `mitarbeiter-checkin` |
| sonstigeAntraege | `sonstigeAntraegeRepository.antragLoeschen` | 3 | — | **aucune — à lire à la source** |
| sonstigeAntraege | `sonstigeAntraegeRepository.checkinKorrigieren` | 2 | `antr` | **aucune — à lire à la source** |
| sonstigeAntraege | `sonstigeAntraegeRepository.antragWiederherstellen` | 2 | `antr` | **aucune — à lire à la source** |
| sonstigeAntraege | `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | 2 | `antr` | **aucune — à lire à la source** |
| sonstigeAntraege | `sonstigeAntraegeRepository.vorschussAbziehen` | 1 | `lohnauto` | `lohn-abzuege-vorschuss` |
| sonstigeAntraege | `sonstigeAntraegeRepository.abzugStornieren` | 1 | `lohnauto` | `lohn-abzuege-vorschuss-storno` |
| sonstigeAntraege | `sonstigeAntraegeRepository.tauschKollegeAntwort` | 1 | `ma` | `mitarbeiter-tausch-antwort` |
| sonstigeAntraege | `sonstigeAntraegeRepository.tauschZurueckziehen` | 1 | `antr` | **aucune — à lire à la source** |

### CET-S3 — **237 fautes, 80 portes**

| domaine | porte | fautes | vue (CLEF) | ancre nommée par la carte |
|---|---|---:|---|---|
| material | `materialRepository.rueckgabeNeuEntscheiden` | 5 | `matverfolgung` | `material-rueckgabe-decision-changer` |
| material | `materialRepository.qrEinzelKategorieSetzen` | 4 | `matverfolgung` | `material-etiketten-qr-einzel` |
| material | `materialRepository.verbrauchsartSetzen` | 4 | `material` | **aucune — à lire à la source** |
| material | `materialRepository.bewegungLoeschen` | 4 | `matverfolgung` | `material-journal-supprimer-ligne` |
| material | `materialRepository.rueckgabeEntscheiden` | 4 | `matverfolgung` | `material-rueckgabe-freigeben` |
| material | `materialRepository.inventarFeld` | 4 | `material` | **aucune — à lire à la source** |
| material | `materialRepository.transferBuchen` | 4 | `matverfolgung` | `material-transferieren` |
| material | `materialRepository.vorschlagEntscheiden` | 4 | `matverfolgung` | `material-vorschlaege-radar` |
| material | `materialRepository.bewegungBuchen` | 3 | `matverfolgung` | `material-ausgeben-direkt` |
| material | `materialRepository.fehlschlagVerbuchen` | 3 | `matverfolgung` | `material-nicht-angekommen` |
| material | `materialRepository.verlustBuchen` | 3 | `matverfolgung` | `material-verlust-melden` |
| material | `materialRepository.ausgabeStornieren` | 3 | `matverfolgung` | `material-storno-position` |
| material | `materialRepository.bewegungenLeeren` | 3 | `matverfolgung` | `material-journal-supprimer-ligne` |
| material | `materialRepository.fehlschlagAufheben` | 3 | `matverfolgung` | `material-fehlschlag-aufheben` |
| material | `materialRepository.rueckgabeEinreichen` | 3 | `ma` | `mitarbeiter-material-zurueck` |
| material | `materialRepository.uebergabeBestaetigen` | 3 | `ma` | `mitarbeiter-material-uebergabe` |
| material | `materialRepository.inventarLoeschen` | 3 | `material` | `material-artikel-supprimer` |
| material | `materialRepository.bewegungMengeKorrigieren` | 2 | `matverfolgung` | `material-menge-korrigieren` |
| material | `materialRepository.stornoAufheben` | 2 | `matverfolgung` | `material-storno-aufheben` |
| material | `materialRepository.verbrauchBuchen` | 2 | `material` | `mlv-neu-buchen` |
| material | `materialRepository.verbrauchZuruecknehmen` | 2 | `material` | **aucune — à lire à la source** |
| material | `materialRepository.annahmeKorrigieren` | 1 | — | **aucune — à lire à la source** |
| material | `materialRepository.mitarbeiterEntfernt` | 1 | — | `material-mitarbeiter-entfernt` |
| kraftstoff | `kraftstoffRepository.erinnern` | 4 | `fuel` | `kraftstoff-erinnern` |
| kraftstoff | `kraftstoffRepository.belegverlustZuruecknehmen` | 4 | `fuel` | `kraftstoff-belegverlust-zuruecknehmen` |
| kraftstoff | `kraftstoffRepository.aufrechnungFreischalten` | 4 | `fuel` | `kraftstoff-aufrechnung` |
| kraftstoff | `kraftstoffRepository.chatSenden` | 4 | `fuel` | **aucune — à lire à la source** |
| kraftstoff | `kraftstoffRepository.lohnabzugAblehnen` | 4 | `lohnauto` | `lohn-abzuege-kraftstoff-decide` |
| kraftstoff | `kraftstoffRepository.tankbelegDirektLoeschen` | 4 | `postfach` | `kraftstoff-postfach-entfernen` |
| kraftstoff | `kraftstoffRepository.freigabeKorrigieren` | 3 | `fuel` | `kraftstoff-freigabe-korrigieren` |
| kraftstoff | `kraftstoffRepository.tuevAbweisen` | 3 | `ma` | `mitarbeiter-kraftstoff-anfrage` |
| kraftstoff | `kraftstoffRepository.rueckzahlungErledigen` | 3 | `fuel` | `kraftstoff-rueckzahlung-erledigen` |
| kraftstoff | `kraftstoffRepository.belegverlustErfassen` | 2 | `fuel` | `kraftstoff-belegverlust` |
| kraftstoff | `kraftstoffRepository.einreichen` | 2 | `ma` | `mitarbeiter-kraftstoff-anfrage` |
| kraftstoff | `kraftstoffRepository.ablehnen` | 2 | `fuel` | `kraftstoff-ablehnen` |
| kraftstoff | `kraftstoffRepository.anfrageWiederOeffnen` | 2 | `fuel` | `kraftstoff-wieder-oeffnen` |
| kraftstoff | `kraftstoffRepository.belegErgaenzen` | 2 | `ma` | `mitarbeiter-kraftstoff-beleg` |
| kraftstoff | `kraftstoffRepository.vorschussFehlend` | 2 | `fuel` | `kraftstoff-nicht-zurueckgezahlt` |
| kraftstoff | `kraftstoffRepository.bewegungStornieren` | 2 | `fuel` | `kraftstoff-buchung-zuruecknehmen` |
| kraftstoff | `kraftstoffRepository.pruefungWiederOeffnen` | 2 | `fuel` | `kraftstoff-pruefung-wieder-oeffnen` |
| kraftstoff | `kraftstoffRepository.rueckzahlungWiederOeffnen` | 2 | `fuel` | `kraftstoff-rueckzahlung-wieder-oeffnen` |
| kraftstoff | `kraftstoffRepository.lohnabzugStornieren` | 2 | `lohnauto` | `lohn-abzuege-kraftstoff-storno` |
| kraftstoff | `kraftstoffRepository.tankbelegDirektAnlegen` | 2 | `postfach` | `kraftstoff-postfach-hochladen` |
| kraftstoff | `kraftstoffRepository.tankbelegWiederherstellen` | 2 | `fuel` | `kraftstoff-tankbeleg-papierkorb` |
| kraftstoff | `kraftstoffRepository.annehmen` | 1 | `fuel` | `kraftstoff-annehmen` |
| kraftstoff | `kraftstoffRepository.belegEinreichen` | 1 | `ma` | `mitarbeiter-kraftstoff-beleg` |
| kraftstoff | `kraftstoffRepository.belegPruefen` | 1 | `fuel` | `kraftstoff-tankbeleg-pruefen` |
| kraftstoff | `kraftstoffRepository.lohnabzugBestaetigen` | 1 | `lohnauto` | `lohn-abzuege-kraftstoff-decide` |
| verwaltung | `verwaltungRepository.urlaubStornieren` | 5 | `antr` | `teamleiter-antrag-urlaub` |
| verwaltung | `verwaltungRepository.mitarbeiterEntfernt` | 5 | `stamm` | `verwaltung-stamm-mitarbeiter-entfernen` |
| verwaltung | `verwaltungRepository.dokumentPruefen` | 4 | `dokumente` | `verwaltung-dokument-pruefen` |
| verwaltung | `verwaltungRepository.dokumentTypPflichtUmschalten` | 4 | `dokumente` | `verwaltung-dokumenttyp-pflicht` |
| verwaltung | `verwaltungRepository.einsatzFreigabeAnfordern` | 4 | `antr` | `teamleiter-antrag-urlaub` |
| verwaltung | `verwaltungRepository.urlaubJahrUebernehmen` | 4 | `urlaubverw` | **aucune — à lire à la source** |
| verwaltung | `verwaltungRepository.urlaubSpeichern` | 4 | `urlaubverw` | `verwaltung-urlaubskonto-bearbeiten` |
| verwaltung | `verwaltungRepository.dokumentAnfordern` | 4 | `verwaltung` | `verwaltung.dokument-anfordern` |
| verwaltung | `verwaltungRepository.dokumentSpeichern` | 3 | `dokumente` | `verwaltung-dokument-hinzufuegen` |
| verwaltung | `verwaltungRepository.psaArtikelSpeichern` | 3 | `psakleidung` | `verwaltung-psa-artikel` |
| verwaltung | `verwaltungRepository.uebertragVerfallBuchen` | 3 | `urlaubverw` | **aucune — à lire à la source** |
| verwaltung | `verwaltungRepository.dokumentLoeschen` | 3 | `dokumente` | `verwaltung-dokument-entfernen-retour` |
| verwaltung | `verwaltungRepository.medizinischOeffnen` | 3 | `medizinisch` | `verwaltung-medizinisch-oeffnen` |
| verwaltung | `verwaltungRepository.urlaubVerbuchen` | 3 | `antr` | `teamleiter-antrag-urlaub` |
| verwaltung | `verwaltungRepository.psaBestellungSpeichern` | 2 | `psakleidung` | `verwaltung-psa-bestellung-anlegen` |
| verwaltung | `verwaltungRepository.schulungSpeichern` | 2 | `schulungen` | `verwaltung-schulung-anlegen` |
| verwaltung | `verwaltungRepository.kostenLoeschen` | 2 | `kosten` | `verwaltung-kosten-loeschen-retour` |
| verwaltung | `verwaltungRepository.einsatzFreigabeEntscheiden` | 2 | `abwesenheiten` | `einsatzleiter-freigabe-decider` |
| verwaltung | `verwaltungRepository.einsatzFreigabeZurueckziehen` | 1 | `abwesenheiten` | `einsatzleiter-freigabe-zuruecknehmen` |
| projekte | `projekteRepository.nachtragStatus` | 5 | `projekte` | `pm-nachtrag-circuit` |
| projekte | `projekteRepository.nachtragErfassen` | 4 | `projekte` | `pm-nachtrag-candidat` |
| projekte | `projekteRepository.aendern` | 4 | `projekte` | `pm-projekt-bearbeiten` |
| projekte | `projekteRepository.varianteVerwerfen` | 4 | `projekte` | `machbarkeit.verwerfen-0` |
| projekte | `projekteRepository.varianteSpeichern` | 3 | `projekte` | `machbarkeit.variante.speichern` |
| projekte | `projekteRepository.varianteAnnehmen` | 2 | `projekte` | `machbarkeit.annehmen-0` |
| dateien | `dateienRepository.baustelleArchivieren` | 4 | — | **aucune — à lire à la source** |
| dateien | `dateienRepository.fotoVerschieben` | 4 | `postfach` | **aucune — à lire à la source** |
| dateien | `dateienRepository.statusSetzen` | 4 | `datencenter` | `verwaltung-datencenter-pruefen` |
| dateien | `dateienRepository.fotoHinzufuegen` | 3 | `postfach` | `einsatzleiter-postfach-foto` |
| dateien | `dateienRepository.fotoLoeschen` | 3 | `postfach` | **aucune — à lire à la source** |
| dateien | `dateienRepository.statusEntfernen` | 3 | `datencenter` | **aucune — à lire à la source** |
| dateien | `dateienRepository.fotoWiederherstellen` | 2 | `postfach` | **aucune — à lire à la source** |

### CET (moi) — **179 fautes, 55 portes**

| domaine | porte | fautes | vue (CLEF) | ancre nommée par la carte |
|---|---|---:|---|---|
| fuhrpark | `fuhrparkRepository.fahrzeugAnfrageErledigen` | 5 | `fzprotokoll` | `fuhrpark-anfrage-beantworten` |
| fuhrpark | `fuhrparkRepository.fuehrerscheinSetzen` | 4 | `fzfuehrerschein` | `fuhrpark-fuehrerschein-datenbank` |
| fuhrpark | `fuhrparkRepository.panneStatusSetzen` | 4 | `fzereignis` | `fuhrpark-panne-leitung` |
| fuhrpark | `fuhrparkRepository.fahrzeugDokumentLoeschen` | 4 | `fzpostfach` | `fuhrpark-postfach-loeschen` |
| fuhrpark | `fuhrparkRepository.zuordnungPeriodeBearbeiten` | 4 | `fzzuord` | `fuhrpark-periode-bearbeiten` |
| fuhrpark | `fuhrparkRepository.zuordnungPeriodeSpeichern` | 4 | `fzzuord` | `fuhrpark-zuordnen-periode` |
| fuhrpark | `fuhrparkRepository.protokollAnlegen` | 3 | `fzprotokoll` | `fuhrpark-protokoll-unterschreiben` |
| fuhrpark | `fuhrparkRepository.zuordnen` | 3 | `fzzuord` | `fuhrpark-zuordnen-sofort` |
| fuhrpark | `fuhrparkRepository.protokollWiderrufen` | 3 | `fzprotokoll` | `fuhrpark-protokoll-widerrufen` |
| fuhrpark | `fuhrparkRepository.fahrzeugDokumentAnlegen` | 3 | `fzpostfach` | `fuhrpark-postfach-hochladen` |
| fuhrpark | `fuhrparkRepository.speichern` | 3 | `fzliste` | `fuhrpark-fahrzeug-anlegen` |
| fuhrpark | `fuhrparkRepository.versicherungSpeichern` | 3 | `fzversicherung` | `fuhrpark-versicherung-anlegen` |
| fuhrpark | `fuhrparkRepository.versicherungLoeschen` | 3 | `fzversicherung` | `fuhrpark-versicherung-loeschen` |
| fuhrpark | `fuhrparkRepository.zuordnungPeriodeLoeschen` | 3 | `fzzuord` | `fuhrpark-periode-loeschen` |
| fuhrpark | `fuhrparkRepository.mitarbeiterEntfernt` | 3 | — | `verwaltung-stamm-mitarbeiter-entfernen` |
| koordination | `koordinationRepository.berichtWiederherstellen` | 6 | `berichte` | `chefin-bericht-wiederherstellen` |
| koordination | `koordinationRepository.zielStatus` | 5 | `ziele` | `teamleiter-ziel-pruefung` |
| koordination | `koordinationRepository.todoOrganisation` | 4 | `todos` | `einsatzleiter-todos-meine-aufgaben` |
| koordination | `koordinationRepository.todoNachricht` | 4 | `todosall` | `teamleiter-aufgabe-kommentare` |
| koordination | `koordinationRepository.berichtGelesen` | 3 | `koord` | `bericht-leser` |
| koordination | `koordinationRepository.todoOrganisationAkzeptieren` | 3 | `ueberwachung` | `teamleiter-aufgabe-organisation` |
| koordination | `koordinationRepository.berichtLoeschen` | 3 | `berichte` | `chefin-bericht-loeschen` |
| koordination | `koordinationRepository.todoOrganisationZurueckziehen` | 3 | `ueberwachung` | `chefin-organisation-zuruecknehmen` |
| koordination | `koordinationRepository.zielLoeschen` | 3 | `ziele` | `teamleiter-ziel-loeschen` |
| koordination | `koordinationRepository.berichtArchivieren` | 3 | `berichte` | `chefin-bericht-archivieren` |
| koordination | `koordinationRepository.entscheidungAufschubZuruecknehmen` | 3 | `entscheidungen` | `dossier.tor` |
| koordination | `koordinationRepository.berichtAnlageNachreichen` | 3 | `koord` | `bericht-leser-anlage-senden` |
| koordination | `koordinationRepository.berichtAnlageEntfernen` | 3 | `todos` | `einsatzleiter-todos-ziele-bericht` |
| koordination | `koordinationRepository.todoLoeschen` | 2 | `todosall` | `teamleiter-aufgabe-loeschen` |
| koordination | `koordinationRepository.zielRueckmelden` | 2 | `todos` | `einsatzleiter-todos-ziele-bericht` |
| koordination | `koordinationRepository.entscheidungZuruecknehmen` | 2 | `entscheidungen` | `dossier.tor` |
| koordination | `koordinationRepository.todoPruefungAufheben` | 2 | `todosall` | `koordination.koordination.todo-pruefung-aufheben` |
| chat | `chatRepository.nachrichtBearbeiten` | 4 | `ma` | `mitarbeiter-chat-schicht` |
| chat | `chatRepository.nachrichtZuruecknehmen` | 4 | `ma` | `mitarbeiter-chat-schicht` |
| chat | `chatRepository.bloeckeVerschieben` | 4 | `plan` | `einsatzleiter-plan-kasten-dupliquer` |
| chat | `chatRepository.alsGelesen` | 3 | `ma` | `mitarbeiter-chat-schicht` |
| chat | `chatRepository.senden` | 3 | `ma` | `mitarbeiter-chat-schicht` |
| chat | `chatRepository.lesungZuruecknehmen` | 3 | `ma` | `mitarbeiter-chat-schicht` |
| statistik | `statistikRepository.kostenmodellSetzen` | 4 | `statzuord` | `statistiker-kostenmodell-aendern` |
| statistik | `statistikRepository.rechnungZeitraumSetzen` | 3 | `rentab` | `statistiker-leistungszeitraum` |
| statistik | `statistikRepository.zuordnungSetzen` | 3 | `statzuord` | `statistiker-vorschlag-entscheiden` |
| statistik | `statistikRepository.eigeneKostenSpeichern` | 2 | `statkosten` | `statistiker-eigene-kosten-erfassen` |
| statistik | `statistikRepository.eigeneKostenLoeschen` | 2 | `statkosten` | `statistiker-eigene-kosten-loeschen` |
| statistik | `statistikRepository.kostenmodellZuruecksetzen` | 2 | `statzuord` | `statistiker-kostenmodell-standard` |
| statistik | `statistikRepository.zuordnungenEntscheiden` | 2 | `statzuord` | `statistiker-masse-ablehnen` |
| statistik | `statistikRepository.zuordnungenZuruecksetzen` | 2 | `statzuord` | `statistiker-alle-zuruecksetzen` |
| statistik | `statistikRepository.eigeneKostenWiederherstellen` | 1 | `statkosten` | `statistiker-eigene-kosten-wiederherstellen` |
| planung | `planungRepository.writeWeek` | 5 | `plan` | **aucune — à lire à la source** |
| planung | `planungRepository.writeWeekZusammengefuehrt` | 4 | `plan` | `einsatzleiter-plan-kasten-poser` |
| planung | `planungRepository.vormerkenWeek` | 3 | `plan` | **aucune — à lire à la source** |
| planung | `planungRepository.writeIndex` | 3 | `plan` | **aucune — à lire à la source** |
| distanz | `distanzRepository.setzen` | 5 | `plan` | **aucune — à lire à la source** |
| distanz | `distanzRepository.setzenViele` | 5 | `plan` | **aucune — à lire à la source** |
| distanz | `distanzRepository.entfernenWo` | 3 | `plan` | **aucune — à lire à la source** |
| distanz | `distanzRepository.adresseGeaendert` | 3 | `plan` | `einsatzleiter-plan-kasten-nommer` |

## CE QUI N'EST DANS AUCUN LOT, ET POURQUOI JE LE DIS

**191 fautes sur 60 portes** dans 27 domaines plus petits : `dokumentregisterZeiger` (14), `fgProblem` (12), `entscheidung` (12), `backup` (12), `ketten` (12), `dokumentation` (12), `anschlaege` (9), `klaerung` (9), `lehren` (9), `notifications` (8), `datencenter` (8), `befund` (8), `global` (7), `rechnung` (7), `bestaetigung` (7), `dokumentregister` (6), `funktionen` (5), `todo` (5).
Je ne les attribue pas d'avance : trois lots déjà chargés valent mieux que quatre lots dilués.
**Le premier des trois qui vide le sien vient les prendre, et me le dit** — je tiens ce fichier à jour
à chaque train, et le compte de la cause « aucune recette d'écran » descend à chaque tête.

## CE QUE JE NE PROMETS PAS

Ces 334 portes ne donneront PAS 1013 gestes jouables. Une porte peut n'avoir **aucun bouton à viser** —
elle est écrite par un EFFET à l'ouverture de l'écran (j'en ai trois déjà nommées : `lohnkostenRepository.hinterlegen`,
`planungRepository.praesenzVerlassen`, `chatRepository.abteilungPosteingang`). Celles-là reçoivent un **MOTIF ÉCRIT**
au registre, pas un gabarit de complaisance. **Ma mesure du 14.10 donne l'attente honnête : une porte sur trois**
résiste. C'est un plancher sûr, pas un plafond, et je publierai l'écart plutôt que de le laisser découvrir.

## LOT K2 — **191 fautes, 60 portes, 27 domaines** (tranché le 15.10.2026 à 21 h 40)

K2 rejoint la production sur ordre du boss, en second chantier derrière sa cadence de rejeu, et la coordination
m'a laissé trancher sa part. **Je lui donne les domaines qui n'étaient dans aucun lot** : c'est la seule part
**sans collision par construction** — aucun des quatre autres lots ne lit ces fichiers — et elle est assez grosse
pour tenir un second chantier sans le disputer à personne.

**LE PROTOCOLE ANTI-DOUBLON, en trois lignes, et il vaut pour les cinq producteurs :**

1. **Un gabarit porte le nom de sa porte** (`tor-<repository>-<methode>.json`). Deux producteurs ne peuvent donc
   pas écrire le même fichier sans s'en apercevoir, et `rezeptFuerGeste` refuse d'apparier quand deux gabarits
   déclarent la même porte — **le juge attrape le doublon avant moi**.
2. **Chacun pose sur SA branche** et ne touche ni `PORTES-SANS-GABARIT.md`, ni `SOURCES-DES-GABARITS.md`, ni ce
   fichier : ces trois-là sont à moi, je les tiens à chaque train.
3. **Avant d'écrire hors de son lot, on me le dit.** Je réponds par ce fichier, qui est la seule carte à jour.

| domaine | porte | fautes | vue (CLEF) | ancre nommée par la carte |
|---|---|---:|---|---|
| dokumentregisterZeiger | `dokumentregisterZeigerRepository.vorschlagBestaetigen` | 3 | `datencenter` | `datencenter.vorschlag.bestaetigen` |
| dokumentregisterZeiger | `dokumentregisterZeigerRepository.zeigerSchliessen` | 3 | — | **aucune — à lire à la source** |
| dokumentregisterZeiger | `dokumentregisterZeigerRepository.zeigerSetzen` | 3 | `datencenter` | `datencenter.vorschlaege.suchen` |
| dokumentregisterZeiger | `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | 3 | — | **aucune — à lire à la source** |
| dokumentregisterZeiger | `dokumentregisterZeigerRepository.vorschlagVerwerfen` | 2 | `datencenter` | `datencenter.vorschlag.verwerfen` |
| fgProblem | `fgProblemRepository.geklaert` | 5 | `fahrgemeinschaft` | `fg-problem-klaeren` |
| fgProblem | `fgProblemRepository.wiederOeffnen` | 4 | `fahrgemeinschaft` | `fg-problem-wieder-oeffnen` |
| fgProblem | `fgProblemRepository.melden` | 3 | `ma` | `mitarbeiter-fahrgemeinschaft` |
| entscheidung | `entscheidungRepository.statusSetzen` | 5 | `rentab` | `teamleiter-entscheidung-umsetzen` |
| entscheidung | `entscheidungRepository.wirkungErfassen` | 4 | `rentab` | **aucune — à lire à la source** |
| entscheidung | `entscheidungRepository.korrigieren` | 3 | `rentab` | `statistiker-entscheidung-korrigieren` |
| backup | `backup.adminProtokolleLoeschen` | 4 | `diagnose` | `master-protokolle-leeren` |
| backup | `backup.backupWiederherstellen` | 4 | `diagnose` | `master-backup-mois-reouvert` |
| backup | `backup.dashboardsZuruecksetzen` | 4 | `diagnose` | `master-dashboards-zuruecksetzen` |
| ketten | `kettenRepository.freigeben` | 3 | `plan` | `kette.schritt-bestaetigung_anfordern` |
| ketten | `kettenRepository.starten` | 3 | `plan` | `kette.start` |
| ketten | `kettenRepository.schrittZurueckziehen` | 3 | `plan` | `kette.schritt-bestaetigung_anfordern` |
| ketten | `kettenRepository.schrittAusfuehren` | 2 | `plan` | `kette.schritt-bestaetigung_anfordern` |
| ketten | `kettenRepository.abbrechen` | 1 | — | **aucune — à lire à la source** |
| dokumentation | `dokumentationRepository.archivieren` | 7 | `dokumentation` | **aucune — à lire à la source** |
| dokumentation | `dokumentationRepository.archivMitBelegen` | 3 | `dokumentation` | **aucune — à lire à la source** |
| dokumentation | `dokumentationRepository.monatArchivieren` | 2 | `dokumentation` | **aucune — à lire à la source** |
| anschlaege | `anschlaegeRepository.aendern` | 4 | `msgs` | `pm-aushang-suivi` |
| anschlaege | `anschlaegeRepository.alsGelesen` | 3 | `ma` | `mitarbeiter-schwarzes-brett` |
| anschlaege | `anschlaegeRepository.lesungZuruecknehmen` | 2 | `ma` | `mitarbeiter-schwarzes-brett` |
| klaerung | `klaerungRepository.abschliessen` | 5 | `ln` | `lnb-klaerung-reponse-cloture` |
| klaerung | `klaerungRepository.antworten` | 4 | `durchfuehrung` | `einsatzleiter-durch-klaerung-ln` |
| lehren | `lehrenRepository.lehreSchliessen` | 3 | `ln` | `erfahrung.lehre-schliessen` |
| lehren | `lehrenRepository.lehreSchreiben` | 3 | `ln` | `erfahrung.festhalten-speichern` |
| lehren | `lehrenRepository.lehreWiederoeffnen` | 3 | `ln` | `erfahrung.lehre-wiederoeffnen` |
| notifications | `notificationsRepository.sende` | 3 | — | **aucune — à lire à la source** |
| notifications | `notificationsRepository.ablehnungGrundKorrigieren` | 3 | `ma` | `schale-glocke-panel` |
| notifications | `notificationsRepository.erinnern` | 2 | — | `schale-glocke-panel` |
| datencenter | `datencenterRepository.einstellungenSpeichern` | 4 | `datencenter` | **aucune — à lire à la source** |
| datencenter | `datencenterRepository.unterlageAnfordern` | 4 | `datencenter` | `verwaltung-datencenter-anfordern` |
| befund | `befundRepository.befundAnlegen` | 2 | `defizit` | `wi-r2` |
| befund | `befundRepository.aufgabeVerknuepfen` | 2 | `defizit` | `wirtschaft.befund.aufgabe` |
| befund | `befundRepository.befundAbschliessen` | 2 | `defizit` | `wirtschaft.befund.abschliessen` |
| befund | `befundRepository.aufgabeTrennen` | 1 | — | **aucune — à lire à la source** |
| befund | `befundRepository.befundWiedereroeffnen` | 1 | — | **aucune — à lire à la source** |
| global | `global.globalDemoDeaktivieren` | 4 | `diagnose` | `master-demo-globale-off` |
| global | `global.globalDemoAktivieren` | 3 | `diagnose` | `master-demo-globale-on` |
| rechnung | `rechnungRepository.aufheben` | 4 | `ln` | `lnb-rechnung-manuel-zeitraum-anr` |
| rechnung | `rechnungRepository.bestaetigen` | 3 | `ln` | `lnb-rechnung-abgleich` |
| bestaetigung | `bestaetigungRepository.bloeckeVerschieben` | 4 | `plan` | `einsatzleiter-plan-kasten-dupliquer` |
| bestaetigung | `bestaetigungRepository.zeileEntfernt` | 3 | `plan` | `kasten.person-loeschen` |
| dokumentregister | `dokumentregisterRepository.ablegen` | 3 | — | **aucune — à lire à la source** |
| dokumentregister | `dokumentregisterRepository.ficheZuruecknehmen` | 3 | — | **aucune — à lire à la source** |
| funktionen | `funktionenRepository.funktionenBestaetigen` | 5 | `stamm` | `stammdaten.funktionen` |
| todo | `todoRepository.aufgabeErinnerungenZuruecknehmen` | 3 | — | **aucune — à lire à la source** |
| todo | `todoRepository.aufgabeErinnerungenSenden` | 2 | — | **aucune — à lire à la source** |
| kontrolle | `kontrolleRepository.setzen` | 4 | `durchfuehrung` | `teamleiter-praesenz-kontrolle` |
| kanal | `kanalRepository.pinnen` | 4 | `ln` | `lnb-sakra-kanal` |
| faelle | `faelleRepository.entfernenWo` | 4 | `plan` | **aucune — à lire à la source** |
| rueck | `rueckRepository.erfassen` | 4 | `unbest` | `einsatzleiter-unbest-rueckmeldung-erfassen` |
| durchfuehrung | `durchfuehrungRepository.sakraMeldung` | 4 | `ma` | `mitarbeiter-sakra-team` |
| baustelleCascade | `baustelleCascade.verwaisteBaustellendatenBereinigen` | 3 | `diagnose` | `master-baustellen-waisen` |
| dokumentkatalog | `dokumentkatalogRepository.katalogBeobachten` | 3 | `datencenter` | `datencenter.nachweis-paket.vorbereiten` |
| wirtschaftRegeln | `wirtschaftRegelnRepository.zuruecksetzen` | 2 | `rentab` | `statistiker-wirtschaftsregeln-reset` |
| akten | `aktenRepository.setzen` | 1 | — | **aucune — à lire à la source** |

**ET UNE MISE EN GARDE QUI VAUT POUR ELLE AUTANT QUE POUR LES TROIS** : parmi ces portes, certaines n'ont
**aucune ancre nommée par la carte de contrôle** (colonne de droite). Celles-là se lisent à la source avant
d'écrire une ligne, et si l'écran n'offre **aucun bouton** — la porte étant écrite par un effet à l'ouverture —
**le rendu est un MOTIF ÉCRIT, pas un gabarit**. Un gabarit qui ne fait qu'arriver est compté par le juge
(« la recette ne fait qu'ARRIVER ») et son geste n'est PASS qu'avec une trace mesurée sur le fil : il coûte
au lieu de rapporter. J'en tiens six au catalogue, tous nommés, et je n'en veux pas un septième de complaisance.
