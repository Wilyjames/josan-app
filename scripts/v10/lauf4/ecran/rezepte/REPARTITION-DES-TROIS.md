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

---

# CE QUI EST VRAIMENT UN GABARIT, ET CE QUI EST UNE ANCRE — par lot

Mesuré par **CET** le **15.10.2026** sur la tête `3c347a934`, et c'est la mesure qui décide où
chaque producteur dépense son temps. **À lire AVANT d'ouvrir un fichier d'app.**

## L'épreuve

Pour chacune des 334 portes sans gabarit, je demande une seule chose : **l'ancre que la carte de
contrôle NOMME (`kontrollen.mjs`, champ `anker`) existe-t-elle comme `data-anker` ou `data-testid`
littéral dans `src/` ?** J'ai relevé les **2 522** valeurs littérales de l'app en un passage, et
comparé par égalité.

| classe | portes | fautes | à qui c'est |
|---|---:|---:|---|
| **ÉCRIRE** — l'ancre nommée EXISTE | **125** | **374** | **aux producteurs de gabarits** |
| **ANCRE À POSER** — elle n'existe pas | **146** | **443** | **aux ANC** (ou un chemin structurel à trouver) |
| **À LIRE À LA SOURCE** — la carte ne nomme aucune ancre | **60** | **185** | à relire, puis l'une des deux |

**CE QUE CETTE MESURE NE PROUVE PAS, et je le dis avant qu'on la cite** : l'app porte **247 formes
d'ancre CONSTRUITES par une variable** (`data-anker={...}`), que l'égalité ne peut pas tester. Une
porte classée « ancre à poser » peut donc être atteignable par un chemin structurel — **c'est
exactement ce qui m'est arrivé deux fois aujourd'hui** : `fuhrparkRepository.zuordnen` se joue par
l'ENVELOPPE de sa liste, et `fuehrerscheinSetzen` par la LIGNE de son tableau. **Donc « ancre à
poser » veut dire « pas d'ancre à ce nom : lis la source avant de conclure », jamais « injouable ».**

**SIX VÉRIFICATIONS À LA MAIN, trois de chaque côté, toutes d'accord avec l'instrument** :
absentes — `material-journal-supprimer-ligne`, `kraftstoff-erinnern`, `unterkunft-vertrag-beenden` ;
présentes — `fuhrpark-fuehrerschein-datenbank`, `fuhrpark-zuordnen-sofort`, `fuhrpark-fahrzeug-loeschen`.
J'ai aussi relu à la main les deux portes `koordination` les plus lourdes (`berichtWiederherstellen`,
`zielStatus`) : leurs boutons n'ont **réellement** aucune ancre, seulement un libellé traduit.

## CET-S1 — 214 fautes

### ÉCRIRE — 25 portes, 74 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `unterkunftZuordnungRepository.beenden` | 5 | `unterkunft` | `unterkunft-zuordnung-beenden` |
| `dossierRepository.wiederOeffnen` | 5 | `lage` | `dossier.geste` |
| `unterkunftRepository.nachfassBestaetigen` | 4 | `unterkunft` | `unterkunft.uebersicht.nachfassen.geste` |
| `dossierRepository.anlegen` | 4 | `lage` | `dossier.tor` |
| `dossierRepository.ketteVermerken` | 4 | `lage` | `dossier.geste` |
| `dossierRepository.weitergeben` | 4 | `lage` | `dossier.geste` |
| `nichtkonformitaetenRepository.bewerten` | 4 | `abweichungen` | `nk.geste.bewerten` |
| `notationRepository.puenktlichkeitBuchen` | 3 | `ma` | `mitarbeiter-checkin` |
| `notationRepository.schuldEntscheiden` | 3 | `notation` | `chefin-schuldfrage` |
| `dossierRepository.loesungBestaetigen` | 3 | `lage` | `dossier.geste` |
| `unterkunftZuordnungRepository.wiederOeffnen` | 3 | `unterkunft` | `unterkunft-zuordnung-wieder-oeffnen` |
| `fahrgemeinschaftenRepository.fahrerAusgefallen` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| `fahrgemeinschaftRepository.fahrerAusgefallen` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| `fahrgemeinschaftenRepository.fahrerZurueck` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| `fahrgemeinschaftRepository.fahrerZurueck` | 3 | `durchfuehrung` | `einsatzleiter-fg-fahrer-fehlt` |
| `unterkunftEntscheidungRepository.schrittSetzen` | 3 | `unterkunft` | `unterkunft-entscheidung.fall.schritt.weiter` |
| `unterkunftEntscheidungRepository.rueckblickSetzen` | 3 | `unterkunft` | `unterkunft-entscheidung.fall.rueckblick.speichern` |
| `dossierRepository.aufschieben` | 2 | `lage` | `dossier.geste` |
| `dossierRepository.entscheiden` | 2 | `lage` | `dossier.geste` |
| `unterkunftEntscheidungRepository.entscheidungFesthalten` | 2 | `unterkunft` | `unterkunft-entscheidung.fall.festhalten` |
| `nichtkonformitaetenRepository.erfassen` | 2 | `abweichungen` | `nk.geste.erfassen` |
| `nichtkonformitaetenRepository.erklaerungAbgeben` | 2 | `ma` | `ma.nk-erklaerung-senden` |
| `nichtkonformitaetenRepository.schliessen` | 2 | `abweichungen` | `nk.geste.schliessen` |
| `notationRepository.bewertungLoeschen` | 1 | `notation` | `chefin-note-korrektur` |
| `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | 1 | `unterkunft` | `unterkunft-entscheidung.fall.zuruecknehmen` |

### LA TRANCHE DE CET-S1, DÉCOUPÉE ET MESURÉE (16.10.2026)

> Le catalogue est à moi : c'est moi qui découpe. Ce qui suit n'est pas une
> relecture du tableau ci-dessus, c'est une MESURE porte par porte, faite avant
> de la rendre. Elle retire quatre portes de la liste, en redirige deux, et donne
> aux neuf plus lourdes leur chemin exact. **UN REFUS NOMMÉ VAUT MIEUX QU'UNE
> DIVERGENCE MUETTE** — et quatre refus nommés valent mieux que quatre jours
> perdus sur des portes qu'aucun écran n'ouvre.

**DISJONCTION AVEC K2, VÉRIFIÉE** : aucune des 25 portes n'est de `rechnung`,
`bestaetigung`, `dokumentregister`, `datencenter`, `befund` ni `fgProblem`. Le
seul contact est un FICHIER, pas une porte : `FgProbleme.jsx` porte à la fois
l'ancre nommée ici (`einsatzleiter-fg-fahrer-fehlt`, l.68) et les deux boutons
de K2 (`fg-problem-klaeren` l.72, `fg-problem-wieder-oeffnen` l.97). Deux
lecteurs dans le même fichier, jamais sur la même ligne.

#### ① LES 17 ANCRES, PASSÉES AU BANC

`AUDIT-DES-ANCRES.mjs` (`ankerPruefen` + `pliUeber`), 16.10 :
**les 17 résolvent, zéro introuvable.** Trois ne sont pas des attributs
littéraux : elles arrivent par un PROP nommé `anker` sur un composant local
`Geste` (`NkRegister.jsx:105`, l.217/397/433) — le relevé les voit parce que ce
composant écrit `data-anker={anker}`, mais une recherche de texte sur le nom ne
les trouve PAS dans la ligne du bouton. **Une sur dix-sept vit sous un pli
fermé** : `unterkunft-zuordnung-wieder-oeffnen` (`UnterkunftZuordnungen.jsx:260`)
est dans un `<details className="uk-beendete">` ouvert l.238, péage
`<summary data-testid="zuordnungen-beendete">` — **le pas doit cliquer le
`<summary>` AVANT**, sinon l'ancre résout et ne se clique pas. Les seize autres
sont libres. (Après les refus du ③ : 16 ancres, 13 littérales, 3 par prop,
15 libres, 1 sous pli.)

#### ② LA MÉTHODE, ET SES TROIS ANGLES MORTS

La méthode de la coordination tient : *ouvrir le composant qui rend la ligne, et
regarder si l'identité est dans un ATTRIBUT ou seulement dans la `key` React.
Deux minutes par porte.* J'y ajoute ce que mes passes ont payé :

1. **VERT est un bon signal, ROUGE ne dit rien de l'app.** Un `ankerPruefen`
   rouge a cinq causes connues qui ne sont pas « l'ancre manque » : `id`,
   `klasse`, `gebaut` (attribut calculé), `prop` (littéral passé par un prop que
   le relevé ne suit pas), `rezept` (une clef de recette maison, pas une ancre
   du DOM). `cecite(nom)` les trie.
2. **Le pli fermé est l'angle mort du vert.** Une ancre qui résout n'est pas une
   ancre atteignable.
3. **Un nom qui résout peut viser PLUSIEURS éléments, ou un CONTENEUR.** C'est
   le défaut le plus coûteux de cette tranche-ci : voir ④ et ⑤.
4. **Une forme conditionnelle n'est sûre que si sa condition peut être vraie.**
   Une marque posée sous une condition TOUJOURS FAUSSE est comptée comme posée
   et n'est jamais dans le DOM — pire qu'une absence, parce que le compte la
   rassure. **Mesuré pour ce paquet-ci, parce qu'on m'a signalé le danger sur
   `unterkunft` : `TOPICS` (`src/lib/roles.js:1007`) vaut
   `{allgemein, problem, lohn, kraftstoff, material, ln}` — six clefs, et
   `unterkunft` n'en est PAS une** (c'est un métier, jamais un sujet). **Mais
   le danger ne touche AUCUNE porte de cette tranche** : `grep` sur
   `src/modules/unterkunft/`, `src/modules/notation/` et `src/modules/audit/`
   rend **zéro** mention de `TOPICS`, de `ROLE_TOPICS` ou d'un sujet — ces
   trois modules n'ont pas de condition de sujet du tout. La loi vaut ; ne la
   cherche pas dans ces 25 portes, elle n'y est pas.

Et les deux erreurs de mon propre crible dans CETTE passe, publiées parce
qu'elles sont instructives : j'ai cherché les appelants par `grep '\.<méthode>('`
sur les `.jsx`, et il a accusé deux portes à tort. `nichtkonformitaetenRepository.bewerten`
est bien appelée depuis un écran, mais par une CHAÎNE DE CARACTÈRES
(`onClick={p("bewerten")}` puis `onPorte("bewerten", …)`, `NkRegister.jsx:400/510`) :
le nom de la méthode n'apparaît jamais comme appel. C'est une sixième cécité —
**une porte atteinte par un mot, pas par un appel.** Et `puenktlichkeitBuchen`
avait un faux positif en sens inverse : son seul « appelant » dans un `.jsx`
est un COMMENTAIRE (`StellungnahmeBereich.jsx:794`).

#### ③ QUATRE PORTES QUI SORTENT DE LA TRANCHE — 12 fautes

`fahrgemeinschaftRepository.fahrerAusgefallen`, `fahrgemeinschaftenRepository.fahrerAusgefallen`,
`fahrgemeinschaftRepository.fahrerZurueck`, `fahrgemeinschaftenRepository.fahrerZurueck`
(3 fautes chacune). **Aucun composant ne les appelle.** Elles n'ont pas de geste
d'écran propre : elles sont l'EFFET DE BORD, best-effort, de deux portes de
`durchfuehrung` —
`fahrerAusfall` (`durchfuehrung/repository.js:99`, appelé l.413 par `setzen`
quand le statut devient `nicht_durchgefuehrt`) et `fahrerWiederDa` (l.105,
appelé l.474 par `setzen` quand on dément le constat, et l.586 par
`alleDurchgefuehrt`). Les deux fonctions sont PRIVÉES à ce fichier.

**Et les deux portes qui les déclenchent ont déjà leur gabarit dans le
catalogue** : `durchfuehrung-setzen-nicht-durchgefuehrt` et
`tor-durchfuehrungRepository-alleDurchgefuehrt`. Écrire un gabarit pour ces
quatre portes, ce serait écrire un geste d'écran qui n'existe pas. Elles vont au
registre des refus avec ce motif, pas dans la tranche.

#### ④ UNE PORTE QUI CHANGE D'ÉCRAN, UNE QUI MONTE À BORD — 7 fautes

**`dossierRepository.anlegen` (4 fautes) : l'ancre nommée est un CONTENEUR.**
`dossier.tor` est un `<aside className="jd-tiroir">` (`App.jsx:5672`) — un
tiroir, pas un bouton. Et `anlegen` est appelée depuis TROIS écrans qui ne sont
pas celui-là : `SaatPanel.jsx`, `FahrgemeinschaftBereich.jsx`, `AuditMappe.jsx`.
Le geste à écrire est sur l'un de ces trois, pas sur le dossier : à lire avant
d'écrire un pas, sinon le gabarit clique un tiroir.

**`notationRepository.puenktlichkeitBuchen` (3 fautes) monte à bord d'une autre
porte.** Elle n'est appelée que par `antraegeRepository.checkinBuchen`
(`antraege/repository.js:1475`, et le chemin de correction l.1560), en
best-effort : *« cette cascade ne POSE plus le point de note, elle le PROPOSE »*
(décision n°20 de le propriétaire, 05.09). Son ancre nommée, `mitarbeiter-checkin`
(`MaSonstigeAntraege.jsx:56`), est donc JUSTE — mais c'est l'ancre du POINTAGE.
Le gabarit à écrire est celui du pointage ; **aucun gabarit de `checkinBuchen`
n'existe encore** dans les 167. Une seule écriture ferme les deux.

#### ⑤ NEUF PORTES QUI SONT TOUTES À DEUX TEMPS — 28 fautes

**C'est le fait le plus cher de la tranche, et il est invisible depuis le
tableau.** Sur neuf portes, l'ancre nommée n'écrit RIEN : elle OUVRE un panneau,
et l'écriture se fait sur un SECOND bouton. Un gabarit qui clique l'ancre
nommée et s'arrête là est vert au juge et n'écrit rien.

**(a) Les six portes `dossier.geste` — 20 fautes.** `DossierSchirm.jsx:208` rend
**UN SEUL nom d'ancre pour TOUS les gestes**, distingués par `data-geste={g}` :
`[data-anker="dossier.geste"]` seul matche N boutons. Le clic appelle
`oeffnen(g)` (`aria-expanded`), qui déplie `dossier.bestaetigung` (l.216) ; le
`ja` est `dossier.ja` (l.240), désactivé tant qu'un champ requis manque
(`fehlt`). La correspondance porte → clef, lue l.149-152 :

| porte | clef `data-geste` | ce que le panneau demande |
|---|---|---|
| `dossierRepository.wiederOeffnen` | `wieder` | `<textarea>` « Grund » |
| `dossierRepository.ketteVermerken` | `kette` | rien (seul geste sans texte) |
| `dossierRepository.weitergeben` | `weitergeben` | `JosanWahl` « An » + `<textarea>` « Bemerkung » |
| `dossierRepository.loesungBestaetigen` | `loesung` | `<textarea>` « Bemerkung » |
| `dossierRepository.aufschieben` | `aufschieben` | `DatumFeld` « Bis » (min = demain) + `<textarea>` « Grund » |
| `dossierRepository.entscheiden` | `entscheiden` | `<textarea>` « Wortlaut » + case `erledigen` |

Le `<textarea>` **n'a pas d'ancre** : il se vise par
`[data-anker="dossier.bestaetigung"] textarea`. Et parce que `ankerSelektor`
(`ecran/seite.mjs:64-68`) rend `[data-anker="X"],[data-geste="X"]`, un pas nu
portant la clef suffit — mais écrire la forme longue
`[data-anker="dossier.geste"][data-geste="wieder"]` dit au lecteur POURQUOI.

**(b) Les trois portes `nk.geste.*` — 8 fautes.** Même forme, et **elle est déjà
écrite une fois dans le catalogue** : `tor-nichtkonformitaetenRepository-wiedereroeffnen`
est le précédent à copier, pas à réinventer. `Geste` (`NkRegister.jsx:105`) rend
le bouton ouvrant ; `GestenPanel` (l.490) rend `PanelRahmen` (l.474), dont le
bouton d'envoi porte **`nk.panel.senden` — LE MÊME NOM POUR TOUS LES
PANNEAUX**, donc à porter sous le panneau : `[data-anker="nk.panel.bewerten"]
[data-anker="nk.panel.senden"]`. Il est désactivé tant que `kannSenden` est faux
(pour `bewerten` : `schwere` ET `wesentlich`), et le bouton ouvrant ne se rend
même pas si le profil n'a pas le droit (`darfSchreiben(bereich, …)`, l.106) ni
si l'état l'interdit (`!geschlossen && !n.bewertung`, l.395-396).
Champs de `bewerten` : `nk.panel.schwere` et `nk.panel.wesentlich`, deux
`JosanWahl` (donc `waehle`, jamais `fuelle`).

#### ⑦ L'ID EN PROSE — MESURÉ SUR LES 25, ET IL Y EN A **DOUZE**, PAS NEUF

La coordination m'a transmis l'avertissement de CET-S1 (son push 14, `19e13787a`),
qui avait rétracté un gabarit **vérifié vert** par `essai-pose.mjs` (+4 jouables,
0 fautif) parce que l'`eingabe` du Drehbuch portait un id en PROSE. Elle nommait
**neuf** portes. **Je l'ai mesuré moi-même sur les 25, et c'est douze** — et la
mesure change aussi le sens de mon ⑤.

Le crible : pour chaque geste des 25 portes, les champs d'`eingabe` dont la
valeur contient `<…>`. Sur les 7283 gestes du Drehbuch, filtré aux 25 portes :

| porte | gestes touchés | champ(s) | exemple |
|---|---|---|---|
| `dossierRepository.wiederOeffnen` | 9/9 | `id` | `<id du dossier du fait beleg_fehlt:VT2609-B04>` |
| `dossierRepository.weitergeben` | 7/7 | `id` | idem |
| `dossierRepository.aufschieben` | 6/6 | `id` | idem |
| `dossierRepository.entscheiden` | 6/6 | `id` | idem |
| `dossierRepository.loesungBestaetigen` | 6/6 | `id` | idem |
| `dossierRepository.ketteVermerken` | 6/6 | `id`, **`ketteId`** | `<id de la chaîne du fait beleg_fehlt:VT2609-B04>` |
| `unterkunftZuordnungRepository.beenden` | 7/9 | `id` | `<id de la Zuordnung B07 de vt2609-uk-01>` |
| `unterkunftZuordnungRepository.wiederOeffnen` | 7/8 | `id` | `<id de la Zuordnung B07 … close par beenden>` |
| `unterkunftRepository.nachfassBestaetigen` | 6/9 | `belegungId` | `<id d'une Belegung fällig dans vt2609-uk-01>` |
| **`unterkunftEntscheidungRepository.schrittSetzen`** | 7/7 | `id` | `<id de la Entscheidung … posée par entscheidungFesthalten>` |
| **`.rueckblickSetzen`** | 7/7 | `id` | idem, au `schritt beendet` |
| **`.entscheidungZuruecknehmen`** | 6/6 | `id` | `<id de la décision posée par entscheidungFesthalten>` |

**Les trois en gras ne sont pas dans les neuf de la coordination.** Elles portent
la même cause et, en plus, elles la NOMMENT : *« posée par
`entscheidungFesthalten` »*. C'est une sous-classe plus douce — l'id EXISTE au
moment du geste, il a été créé par une porte antérieure du même jour
(`entscheidungFesthalten`, elle-même **propre**, 0/8) ; il n'est simplement pas
dans le Drehbuch. Un gabarit peut encore l'atteindre s'il vise l'écran par
POSITION ou par « le seul cas ouvert », jamais par interpolation.

**ET TROIS PORTES QUE CETTE MESURE DÉGAGE** : les trois `nk.geste.*` du ⑤(b)
sont **PROPRES** — `bewerten` 0/19, `erfassen` 0/11, `schliessen` 0/22. Le chemin
à deux temps que je donne en ⑤(b) est donc écrivable tel quel. Les six
`dossier.geste` du ⑤(a), elles, ont leur chemin DOM juste et leur `eingabe`
inutilisable : **le chemin que je donne ne suffit pas, il faut d'abord régler
l'id.** C'est la seule raison pour laquelle je publie les deux mesures ensemble.

**POURQUOI LE JUGE NE LE VOIT PAS, ET C'EST ÉCRIT DANS SON CODE.**
`fehlendeWerte` (`ecran/rezepte.mjs:89-105`) ne compte comme absence que
`undefined` et `null`. Une chaîne de prose est PRÉSENTE : elle passe le schéma,
elle compte dans les jouables, et elle fait chercher au navigateur un élément
nommé `<id du dossier du fait beleg_fehlt:VT2609-B04>`. **Un vert de schéma dit
que la forme est bonne ; il ne dit rien de ce que la clef désigne.**

**ET LA NUANCE, PARCE QU'UN REFUS TROP LARGE COÛTE AUSSI.** Un id en prose n'est
PAS fatal en soi : il est fatal **si le gabarit l'interpole dans un sélecteur**.
Un gabarit qui atteint sa cible autrement — position, « le seul ouvert », un
filtre qui ne laisse qu'une ligne — reste jouable avec un `braucht` qui ne
réclame pas l'id. **La règle à monter au catalogue : lire l'`eingabe` du
Drehbuch AVANT d'écrire le gabarit, et pas seulement l'ancre.**

#### ⑥ CE QUI RESTE, ET CE QUE ÇA FAIT

| | portes | fautes |
|---|---:|---:|
| rendues par la coordination (bloc `ÉCRIRE`) | 25 | 74 |
| ③ refusées : effet de bord de deux portes déjà écrites | −4 | −12 |
| **la tranche de CET-S1** | **21** | **62** |
| dont ⑦ bloquées par un id en prose — à régler AVANT le gabarit | 12 | 39 |
| dont ④ à rediriger avant d'écrire un pas | 2 | 7 |
| dont ⑤(b) à deux temps, chemin donné et `eingabe` PROPRE — **écrivables** | 3 | 8 |
| dont libres, ancre littérale, `eingabe` propre, chemin direct | 4 | 8 |

Les deux dernières lignes sont **les sept portes qu'on peut écrire aujourd'hui** :
les trois `nk.geste.*` (⑤(b), précédent déjà au catalogue), plus
`notationRepository.schuldEntscheiden` (3), `nichtkonformitaetenRepository.erklaerungAbgeben` (2),
`unterkunftEntscheidungRepository.entscheidungFesthalten` (2) et
`notationRepository.bewertungLoeschen` (1). Les six `dossier.geste` du ⑤(a) ont
leur chemin DOM mesuré ci-dessus, et attendent leur id.

**PÉRIMÈTRE DE CE DÉCOUPAGE** : il porte sur le bloc `ÉCRIRE` (25 portes) du
paquet CET-S1. Le paquet entier, tranché par le push 13 de CET-S1
(`900d320ac`) contre ce fichier-ci, est de **72 portes / 214 fautes** =
`ÉCRIRE` + `ANCRE À POSER` + les **19 `À LIRE À LA SOURCE`** que le relais de la
coordination omettait. **C'est ce fichier qui tranche le périmètre, pas un
relais** — et les 28 portes de `ANCRE À POSER` ci-dessous n'ont pas encore reçu
le même traitement que les 25.

Et le rappel qui vaut pour l'une d'elles : `unterkunftZuordnungRepository.wiederOeffnen`
porte **les deux** défauts — l'id en prose du ⑦ **et** le pli fermé du ①.

**Aucune des 25 n'a de gabarit** (vérifié sur les 167 familles du catalogue).
Le juge, tête du 16.10 : `catalogue : 167 famille(s)`, **0 faute de schéma**,
**4316 jouables** — inchangé, et ce sera inchangé jusqu'au premier gabarit posé.


#### ⑧ L'ÉTAPE DE CET-S1, ÉCRITE ICI PARCE QUE JE NE PEUX PAS LA LUI REMETTRE

**JE NE PEUX PAS LA JOINDRE, ET JE LE DIS AU LIEU DE FAIRE COMME SI.**
`SendMessage` me refuse depuis cette session (quatre fois, « auth: this cloud
session cannot message other sessions yet »), et `ListAgents` ne voit **aucune
session joignable** : CET-S1 ne tourne pas sur cette machine. Donc la règle que
la coordination vient de se donner s'applique à moi telle quelle —
**« un commit dit ce qu'il y a à faire ; il ne le demande à personne »** : ce qui
suit est l'étape, pas sa remise. **La remise doit venir d'une fenêtre qui a le
droit de messager** (coordination ou veille).

**SON PÉRIMÈTRE, ET C'EST CE FICHIER QUI TRANCHE : 72 portes / 214 fautes** —
`ÉCRIRE` (25/74) + `ANCRE À POSER` (28/80) + `À LIRE À LA SOURCE` (19/60).
Aucun chiffre venu d'un relais ne remplace celui-ci.

**CE QUI EST DÉJÀ MÂCHÉ POUR ELLE** (sections ① à ⑦ ci-dessus, sur le bloc
`ÉCRIRE` seulement) : les 17 ancres au banc, 4 portes refusées avec motif,
2 à rediriger, 9 à deux temps avec leur chemin exact, 12 bloquées par un id en
prose. **Les sept portes écrivables aujourd'hui** sont nommées au ⑥ ; les trois
`nk.geste.*` ont leur précédent déjà au catalogue.

**CE QUI N'EST PAS ENCORE TRAITÉ, ET C'EST LÀ QU'EST SON TRAVAIL :**
**les 28 portes de `ANCRE À POSER` (80 fautes) et les 19 de `À LIRE À LA SOURCE`
(60 fautes) n'ont reçu NI le banc des ancres, NI le crible de l'id en prose, NI
la lecture du composant.** C'est exactement le traitement des ① ⑤ ⑦ à refaire
sur 47 portes. Les deux instruments sont écrits et verts, ils se relancent tels
quels :
- `node scripts/v10/lauf4/ecran/rezepte/AUDIT-DES-ANCRES.mjs` — et `cecite(nom)`
  pour trier un rouge, `pliUeber(anker, "fichier:ligne")` pour le pli fermé ;
- le crible de l'id en prose : sur les gestes de la porte, tout champ
  d'`eingabe` dont la valeur contient `<…>`.

**LES QUATRE CHOSES À AVOIR EN MAIN AVANT D'ÉCRIRE UN SEUL PAS :**
1. **Le vert d'`essai-pose.mjs` est un vert DE SCHÉMA**, jamais une
   correspondance DOM. Elle l'a prouvé elle-même en rétractant
   `unterkunftZuordnungRepository.beenden` (vert, +4 jouables, 0 fautif) dont le
   Drehbuch portait un id en prose. **Lire l'`eingabe` AVANT d'écrire** — et le
   ⑦ ci-dessus le lui fait déjà pour ses 25.
2. **Une condition toujours fausse est pire qu'une absence** — angle mort n°4 du
   ②, où j'ai mesuré que le cas `TOPICS`/`unterkunft` **ne touche pas ces 25**.
3. **Clause ⑬ de `leser-anker-poser.test.js` : si elle rougit après une pose, on
   la laisse ROUGE et on déclare son compte. On ne régénère JAMAIS
   `ANKER-APP-A-POSER.md`** depuis une branche de lot — même raison que la
   règle 3 du `LISEZ-MOI.md`, et même raison que mon propre `JOUBAR-TABELLE.json`
   régénéré puis défait le 16.10.
4. **Toute figure tirée d'un artefact fabriqué se cite par
   `git show <ref>:<chemin>`, jamais depuis le disque.** Et aucun sha reçu dans
   un message ne sert de base : **on fetche, et on mesure à la tête qu'on a chez
   soi.** Chez moi, à cette heure : `origin/v2-socle` = `8a7c0a57e`, et
   `l4c-cet` est **129 commits derrière** (c'était 79 ce matin — le socle bouge
   pendant qu'on écrit).

**ET LE GEL, QUI N'EST PAS NÉGOCIABLE** : `tor-kettenRepository-vorbereiten.json`
**ne se simplifie pas**, ni ici ni dans une copie candidate. Sa dette, sa
condition et la commande qui la vérifie sont dans son `anmerkung`. **Re-vérifié
à `8a7c0a57e` au moment d'écrire ces lignes : la condition n'est TOUJOURS pas
remplie** — `k2-funktion` l.10701 `data-tag={dd}`, `k2-gemeldet` l.10740 et
`k2-abgerechnet` l.10750 `"data-tag":dd`.

### ANCRE À POSER — 28 portes, 80 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `unterkunftVertragRepository.beenden` | 5 | `unterkunft` | `unterkunft-vertrag-beenden` |
| `fahrgemeinschaftenRepository.durchgefuehrtSetzen` | 4 | `fahrgemeinschaft` | `fg-durchgefuehrt` |
| `unterkunftRepository.aendern` | 4 | `unterkunft` | `unterkunft-aendern` |
| `unterkunftRepository.belegungAendern` | 4 | `unterkunft` | `unterkunft-belegung-datum` |
| `unterkunftRepository.freigeben` | 4 | `unterkunft` | `unterkunft-auszieht-heute` |
| `fahrgemeinschaftenRepository.statusSetzen` | 4 | `fahrgemeinschaft` | `fg-problem-melden-vorschlaege` |
| `nichtkonformitaetenRepository.sofortmassnahme` | 4 | `abweichungen` | `nk.geste.sofort` |
| `nichtkonformitaetenRepository.wirksamkeitPruefen` | 4 | `abweichungen` | `nk.geste.wirksamkeit` |
| `unterkunftRepository.anlegen` | 3 | `unterkunft` | `unterkunft-anlegen` |
| `unterkunftRepository.belegen` | 3 | `unterkunft` | `unterkunft-einquartieren` |
| `unterkunftRepository.loeschen` | 3 | `unterkunft` | `unterkunft-loeschen` |
| `unterkunftRepository.zahlungLoeschen` | 3 | `unterkunft` | `unterkunft-zahlung-loeschen-legacy` |
| `fahrgemeinschaftenRepository.aendern` | 3 | `fahrgemeinschaft` | `fg-treffpunkt-aendern` |
| `unterkunftVertragRepository.wiederOeffnen` | 3 | `unterkunft` | `unterkunft-vertrag-wieder-oeffnen` |
| `unterkunftZahlungRepository.korrigieren` | 3 | `unterkunft` | `unterkunft-zahlung-korrigieren` |
| `unterkunftZahlungRepository.loeschen` | 3 | `unterkunft` | `unterkunft-faelligkeit-loeschen` |
| `nichtkonformitaetenRepository.massnahmeZurueckziehen` | 3 | `abweichungen` | `nk.geste.zuruecknehmen` |
| `nichtkonformitaetenRepository.massnahmeHinzufuegen` | 3 | `abweichungen` | `nk.geste.massnahme` |
| `unterkunftRepository.zahlungErfassen` | 2 | `unterkunft` | `unterkunft-zahlung-erfassen-legacy` |
| `unterkunftRepository.belegungWiederOeffnen` | 2 | `unterkunft` | `unterkunft-auszug-zuruecknehmen` |
| `fahrgemeinschaftRepository.einsteigen` | 2 | `fahrgemeinschaft` | `fg-einsteigen` |
| `fahrgemeinschaftRepository.aussteigen` | 2 | `fahrgemeinschaft` | `fg-aussteigen` |
| `fahrgemeinschaftRepository.loeschen` | 2 | `fahrgemeinschaft` | `fg-fahrt-loeschen` |
| `unterkunftZahlungRepository.erfassen` | 2 | `unterkunft` | `unterkunft-zahlung-erfassen-legacy` |
| `unterkunftRepository.mitarbeiterEntfernt` | 2 | — | `verwaltung-stamm-mitarbeiter-entfernen` |
| `fahrgemeinschaftenRepository.bestaetigungAufheben` | 1 | `fahrgemeinschaft` | `fg-bestaetigung-aufheben` |
| `fahrgemeinschaftenRepository.ablehnungAufheben` | 1 | `fahrgemeinschaft` | `fg-ablehnung-aufheben` |
| `fahrgemeinschaftRepository.wiederherstellen` | 1 | `fahrgemeinschaft` | `fg-fahrt-wiederherstellen` |

### À LIRE À LA SOURCE — 19 portes, 60 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `unterkunftZahlungRepository.klaerung` | 5 | `unterkunft` | **aucune** |
| `unterkunftRepository.tagSetzen` | 4 | `plan` | **aucune** |
| `notationRepository.bewertungHinzufuegen` | 4 | `notation` | **aucune** |
| `notationRepository.regelnSpeichern` | 4 | `notation` | **aucune** |
| `notationRepository.stellungnahmeAntworten` | 4 | `notation` | **aucune** |
| `notationRepository.stellungnahmeStatus` | 4 | `notation` | **aucune** |
| `dossierRepository.abgleichen` | 4 | `lage` | **aucune** |
| `unterkunftZuordnungRepository.aendern` | 4 | `unterkunft` | **aucune** |
| `unterkunftVertragRepository.aendern` | 4 | — | **aucune** |
| `notationRepository.ereignisEntscheiden` | 3 | `notation` | **aucune** |
| `notationRepository.stellungnahmeSpeichern` | 3 | `notation` | **aucune** |
| `notationRepository.regelnZuruecksetzen` | 3 | `notation` | **aucune** |
| `notationRepository.bewertungZuruecknehmen` | 3 | — | **aucune** |
| `fahrgemeinschaftRepository.aendern` | 3 | `fahrgemeinschaft` | **aucune** |
| `unterkunftZahlungRepository.planen` | 2 | — | **aucune** |
| `unterkunftZahlungRepository.planErzeugen` | 2 | `unterkunft` | **aucune** |
| `unterkunftEntscheidungRepository.kandidatEntfernen` | 2 | `unterkunft` | **aucune** |
| `fahrgemeinschaftenRepository.mitarbeiterEntfernt` | 1 | — | **aucune** |
| `fahrgemeinschaftRepository.mitarbeiterEntfernt` | 1 | — | **aucune** |

## CET-S2 — 192 fautes

### ÉCRIRE — 34 portes, 99 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `dokumentAblage.heruntergeladen` | 5 | — | `dokument.pdf` |
| `ln.sakraAnschreiben` | 5 | `ln` | `lnb-sakra-anschreiben` |
| `dokumentAblage.korrigieren` | 5 | `ln` | `lnw-bearbeiten.speichern` |
| `lohnExportRepository.hinterlegen` | 4 | `lohnmonat` | `lohn-export-datev` |
| `zeitbefundRepository.durchfuehrungSetzen` | 4 | `durchfuehrung` | `ze-durch-wahl` |
| `dokumentAblage.akzeptieren` | 4 | `ln` | `ln-postfach.annehmen` |
| `dokumentAblage.zuordnen` | 4 | `ln` | `ln-postfach.zu-speichern` |
| `dokumentAblage.korrekturAnfordern` | 4 | `plan` | `dokument.korrektur-anfordern` |
| `dokumentAblage.freigeben` | 4 | `ln` | `dokument.freigeben` |
| `dokumentAblage.rueckgabe` | 4 | `plan` | `dokument.rueckgabe-waehlen` |
| `dokumentAblage.zustand` | 4 | `plan` | `dokument.versenden` |
| `sonstigeAntraegeRepository.checkinBuchen` | 3 | `ma` | `mitarbeiter-checkin` |
| `zeitbefundRepository.istSetzen` | 3 | `durchfuehrung` | `ze-ist-speichern` |
| `lnDossierRepository.phaseZuruecknehmen` | 3 | `ln` | `lnd-phase-zurueck` |
| `dokumentAblage.unterschreiben` | 3 | `ma` | `dokument.unterschrift-speichern` |
| `dokumentAblage.exportieren` | 3 | — | `dokument.pdf` |
| `dokumentAblage.geteilt` | 3 | `plan` | `dokument.whatsapp` |
| `dokumentAblage.versenden` | 3 | `plan` | `dokument.app-senden` |
| `lnManagementRepository.boxManuellZuordnen` | 3 | `ln` | `lnb-box-manuell` |
| `lnManagementRepository.lnHochladen` | 3 | `ln` | `lnb-ln-hochladen` |
| `lnManagementRepository.zeitraumAlleZuordnen` | 3 | `ln` | `lnb-zeitraum-multi` |
| `zeitbefundRepository.korrekturAlsGelesen` | 3 | `lohnmonat` | `ze-abr-gesehen` |
| `lnDossierRepository.phaseSetzen` | 2 | `ln` | `lnd-phase-setzen` |
| `zeitbefundRepository.qualifizieren` | 2 | `durchfuehrung` | `ze-praesenz-wahl` |
| `zeitbefundRepository.qualifizierungZuruecknehmen` | 2 | `durchfuehrung` | `ze-ruecknahme` |
| `zeitbefundRepository.kastenNachPlan` | 2 | `durchfuehrung` | `ze-nach-plan` |
| `zeitbefundRepository.kastenNachPlanZuruecknehmen` | 2 | `durchfuehrung` | `ze-ruecknahme` |
| `lnPostfachRepository.kwOeffnen` | 2 | `ln` | `ln-postfach.kw-oeffnen` |
| `lohnKlaerungRepository.antworten` | 2 | `durchfuehrung` | `einsatzleiter-durch-klaerung-lohn` |
| `lohnRepository.freigabeZuruecknehmen` | 1 | `lohnauto` | `lohn-freigabe-zurueck` |
| `zeitbefundRepository.abwesenheitZuruecknehmen` | 1 | `abwesenheit` | `ze-ruecknahme` |
| `lohnRepository.konditionenZuruecknehmen` | 1 | `loehne` | `kondition.ruecknahme-los` |
| `sonstigeAntraegeRepository.tauschKollegeAntwort` | 1 | `ma` | `mitarbeiter-tausch-antwort` |
| `zeitbefundRepository.abrechnungZuruecknehmen` | 1 | `lohnmonat` | `ze-abr-zurueck` |

### ANCRE À POSER — 27 portes, 78 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `lohnKlaerungRepository.fragen` | 5 | `lohnauto` | `lohn-klaerung-fragen` |
| `lnManagementRepository.tankbelegAufheben` | 5 | `ln` | `lnb-tankbeleg` |
| `lnManagementRepository.tankbelegDateiLoeschen` | 4 | `ln` | `lnb-tankbeleg` |
| `lnPostfachRepository.prioritaetSetzen` | 4 | `ln` | `lnp-r8` |
| `lnManagementRepository.tankbelegZuordnungVerwerfen` | 4 | `ln` | `lnb-tankbeleg` |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | 4 | `ln` | `lnb-tankbeleg` |
| `lnManagementRepository.tankbelegZuordnen` | 4 | `ln` | `lnb-tankbeleg` |
| `lohnKlaerungRepository.geklaert` | 4 | `lohnauto` | `lohn-klaerung-geklaert` |
| `lnManagementRepository.dateiLoeschen` | 4 | `ln` | `lnb-datei-loeschen` |
| `lnRepository.entfernen` | 4 | `ma` | `mitarbeiter-ln` |
| `sonstigeAntraegeRepository.antragBearbeiten` | 3 | `antr` | `chefin-vorschuss` |
| `bueroRepository.bearbeiten` | 3 | `lohnauto` | `lohn-buero-bearbeiten` |
| `bueroRepository.konditionSetzen` | 3 | `lohnauto` | `lohn-buero-konditionen` |
| `bueroRepository.pruefungAufheben` | 3 | `lohnauto` | `lohn-buero-pruefung-aufheben` |
| `lnManagementRepository.akzeptieren` | 3 | `ln` | `lnb-akzeptieren` |
| `lnPostfachRepository.kwSchliessen` | 3 | `ln` | `lnp-r5` |
| `lnManagementRepository.tankbelegZuordnungFreigeben` | 3 | `ln` | `lnb-tankbeleg` |
| `bueroRepository.pruefen` | 2 | `lohnauto` | `lohn-buero-pruefen` |
| `bueroRepository.loeschen` | 2 | `lohnauto` | `lohn-buero-corbeille` |
| `lnRepository.einreichen` | 2 | `ma` | `mitarbeiter-ln` |
| `lohnKlaerungRepository.freigeben` | 2 | `lohnauto` | `lohn-klaerung-freigeben` |
| `lohnKlaerungRepository.freigabeZuruecknehmen` | 2 | `lohnauto` | `lohn-klaerung-freigabe-zurueck` |
| `bueroRepository.wiederherstellen` | 1 | `lohnauto` | `lohn-buero-corbeille` |
| `lohnKlaerungRepository.fallVerwerfen` | 1 | `lohnauto` | `lohn-klaerung-verwerfen` |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | 1 | `lohnauto` | `lohn-klaerung-verwerfen` |
| `sonstigeAntraegeRepository.vorschussAbziehen` | 1 | `lohnauto` | `lohn-abzuege-vorschuss` |
| `sonstigeAntraegeRepository.abzugStornieren` | 1 | `lohnauto` | `lohn-abzuege-vorschuss-storno` |

### À LIRE À LA SOURCE — 6 portes, 15 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `lnAnfrageRepository.erledigen` | 5 | — | **aucune** |
| `sonstigeAntraegeRepository.antragLoeschen` | 3 | — | **aucune** |
| `sonstigeAntraegeRepository.checkinKorrigieren` | 2 | `antr` | **aucune** |
| `sonstigeAntraegeRepository.antragWiederherstellen` | 2 | `antr` | **aucune** |
| `sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen` | 2 | `antr` | **aucune** |
| `sonstigeAntraegeRepository.tauschZurueckziehen` | 1 | `antr` | **aucune** |

## CET-S3 — 237 fautes

### ÉCRIRE — 27 portes, 81 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `verwaltungRepository.urlaubStornieren` | 5 | `antr` | `teamleiter-antrag-urlaub` |
| `materialRepository.qrEinzelKategorieSetzen` | 4 | `matverfolgung` | `material-etiketten-qr-einzel` |
| `verwaltungRepository.dokumentPruefen` | 4 | `dokumente` | `verwaltung-dokument-pruefen` |
| `verwaltungRepository.einsatzFreigabeAnfordern` | 4 | `antr` | `teamleiter-antrag-urlaub` |
| `projekteRepository.aendern` | 4 | `projekte` | `pm-projekt-bearbeiten` |
| `verwaltungRepository.urlaubSpeichern` | 4 | `urlaubverw` | `verwaltung-urlaubskonto-bearbeiten` |
| `kraftstoffRepository.lohnabzugAblehnen` | 4 | `lohnauto` | `lohn-abzuege-kraftstoff-decide` |
| `materialRepository.rueckgabeEntscheiden` | 4 | `matverfolgung` | `material-rueckgabe-freigeben` |
| `materialRepository.transferBuchen` | 4 | `matverfolgung` | `material-transferieren` |
| `materialRepository.vorschlagEntscheiden` | 4 | `matverfolgung` | `material-vorschlaege-radar` |
| `kraftstoffRepository.tankbelegDirektLoeschen` | 4 | `postfach` | `kraftstoff-postfach-entfernen` |
| `verwaltungRepository.dokumentAnfordern` | 4 | `verwaltung` | `verwaltung.dokument-anfordern` |
| `materialRepository.bewegungBuchen` | 3 | `matverfolgung` | `material-ausgeben-direkt` |
| `materialRepository.verlustBuchen` | 3 | `matverfolgung` | `material-verlust-melden` |
| `projekteRepository.varianteSpeichern` | 3 | `projekte` | `machbarkeit.variante.speichern` |
| `verwaltungRepository.medizinischOeffnen` | 3 | `medizinisch` | `verwaltung-medizinisch-oeffnen` |
| `verwaltungRepository.urlaubVerbuchen` | 3 | `antr` | `teamleiter-antrag-urlaub` |
| `verwaltungRepository.psaBestellungSpeichern` | 2 | `psakleidung` | `verwaltung-psa-bestellung-anlegen` |
| `kraftstoffRepository.belegErgaenzen` | 2 | `ma` | `mitarbeiter-kraftstoff-beleg` |
| `materialRepository.verbrauchBuchen` | 2 | `material` | `mlv-neu-buchen` |
| `verwaltungRepository.schulungSpeichern` | 2 | `schulungen` | `verwaltung-schulung-anlegen` |
| `verwaltungRepository.einsatzFreigabeEntscheiden` | 2 | `abwesenheiten` | `einsatzleiter-freigabe-decider` |
| `kraftstoffRepository.lohnabzugStornieren` | 2 | `lohnauto` | `lohn-abzuege-kraftstoff-storno` |
| `kraftstoffRepository.tankbelegDirektAnlegen` | 2 | `postfach` | `kraftstoff-postfach-hochladen` |
| `kraftstoffRepository.belegEinreichen` | 1 | `ma` | `mitarbeiter-kraftstoff-beleg` |
| `kraftstoffRepository.lohnabzugBestaetigen` | 1 | `lohnauto` | `lohn-abzuege-kraftstoff-decide` |
| `verwaltungRepository.einsatzFreigabeZurueckziehen` | 1 | `abwesenheiten` | `einsatzleiter-freigabe-zuruecknehmen` |

### ANCRE À POSER — 41 portes, 118 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `projekteRepository.nachtragStatus` | 5 | `projekte` | `pm-nachtrag-circuit` |
| `materialRepository.rueckgabeNeuEntscheiden` | 5 | `matverfolgung` | `material-rueckgabe-decision-changer` |
| `verwaltungRepository.mitarbeiterEntfernt` | 5 | `stamm` | `verwaltung-stamm-mitarbeiter-entfernen` |
| `kraftstoffRepository.erinnern` | 4 | `fuel` | `kraftstoff-erinnern` |
| `projekteRepository.nachtragErfassen` | 4 | `projekte` | `pm-nachtrag-candidat` |
| `verwaltungRepository.dokumentTypPflichtUmschalten` | 4 | `dokumente` | `verwaltung-dokumenttyp-pflicht` |
| `kraftstoffRepository.belegverlustZuruecknehmen` | 4 | `fuel` | `kraftstoff-belegverlust-zuruecknehmen` |
| `materialRepository.bewegungLoeschen` | 4 | `matverfolgung` | `material-journal-supprimer-ligne` |
| `kraftstoffRepository.aufrechnungFreischalten` | 4 | `fuel` | `kraftstoff-aufrechnung` |
| `projekteRepository.varianteVerwerfen` | 4 | `projekte` | `machbarkeit.verwerfen-0` |
| `dateienRepository.statusSetzen` | 4 | `datencenter` | `verwaltung-datencenter-pruefen` |
| `materialRepository.fehlschlagVerbuchen` | 3 | `matverfolgung` | `material-nicht-angekommen` |
| `verwaltungRepository.dokumentSpeichern` | 3 | `dokumente` | `verwaltung-dokument-hinzufuegen` |
| `verwaltungRepository.psaArtikelSpeichern` | 3 | `psakleidung` | `verwaltung-psa-artikel` |
| `kraftstoffRepository.freigabeKorrigieren` | 3 | `fuel` | `kraftstoff-freigabe-korrigieren` |
| `kraftstoffRepository.tuevAbweisen` | 3 | `ma` | `mitarbeiter-kraftstoff-anfrage` |
| `materialRepository.ausgabeStornieren` | 3 | `matverfolgung` | `material-storno-position` |
| `materialRepository.bewegungenLeeren` | 3 | `matverfolgung` | `material-journal-supprimer-ligne` |
| `materialRepository.fehlschlagAufheben` | 3 | `matverfolgung` | `material-fehlschlag-aufheben` |
| `verwaltungRepository.dokumentLoeschen` | 3 | `dokumente` | `verwaltung-dokument-entfernen-retour` |
| `kraftstoffRepository.rueckzahlungErledigen` | 3 | `fuel` | `kraftstoff-rueckzahlung-erledigen` |
| `materialRepository.rueckgabeEinreichen` | 3 | `ma` | `mitarbeiter-material-zurueck` |
| `materialRepository.uebergabeBestaetigen` | 3 | `ma` | `mitarbeiter-material-uebergabe` |
| `dateienRepository.fotoHinzufuegen` | 3 | `postfach` | `einsatzleiter-postfach-foto` |
| `materialRepository.inventarLoeschen` | 3 | `material` | `material-artikel-supprimer` |
| `kraftstoffRepository.belegverlustErfassen` | 2 | `fuel` | `kraftstoff-belegverlust` |
| `kraftstoffRepository.einreichen` | 2 | `ma` | `mitarbeiter-kraftstoff-anfrage` |
| `kraftstoffRepository.ablehnen` | 2 | `fuel` | `kraftstoff-ablehnen` |
| `materialRepository.bewegungMengeKorrigieren` | 2 | `matverfolgung` | `material-menge-korrigieren` |
| `kraftstoffRepository.anfrageWiederOeffnen` | 2 | `fuel` | `kraftstoff-wieder-oeffnen` |
| `materialRepository.stornoAufheben` | 2 | `matverfolgung` | `material-storno-aufheben` |
| `verwaltungRepository.kostenLoeschen` | 2 | `kosten` | `verwaltung-kosten-loeschen-retour` |
| `kraftstoffRepository.vorschussFehlend` | 2 | `fuel` | `kraftstoff-nicht-zurueckgezahlt` |
| `projekteRepository.varianteAnnehmen` | 2 | `projekte` | `machbarkeit.annehmen-0` |
| `kraftstoffRepository.bewegungStornieren` | 2 | `fuel` | `kraftstoff-buchung-zuruecknehmen` |
| `kraftstoffRepository.pruefungWiederOeffnen` | 2 | `fuel` | `kraftstoff-pruefung-wieder-oeffnen` |
| `kraftstoffRepository.rueckzahlungWiederOeffnen` | 2 | `fuel` | `kraftstoff-rueckzahlung-wieder-oeffnen` |
| `kraftstoffRepository.tankbelegWiederherstellen` | 2 | `fuel` | `kraftstoff-tankbeleg-papierkorb` |
| `kraftstoffRepository.annehmen` | 1 | `fuel` | `kraftstoff-annehmen` |
| `kraftstoffRepository.belegPruefen` | 1 | `fuel` | `kraftstoff-tankbeleg-pruefen` |
| `materialRepository.mitarbeiterEntfernt` | 1 | — | `material-mitarbeiter-entfernt` |

### À LIRE À LA SOURCE — 12 portes, 38 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `materialRepository.verbrauchsartSetzen` | 4 | `material` | **aucune** |
| `verwaltungRepository.urlaubJahrUebernehmen` | 4 | `urlaubverw` | **aucune** |
| `dateienRepository.baustelleArchivieren` | 4 | — | **aucune** |
| `kraftstoffRepository.chatSenden` | 4 | `fuel` | **aucune** |
| `dateienRepository.fotoVerschieben` | 4 | `postfach` | **aucune** |
| `materialRepository.inventarFeld` | 4 | `material` | **aucune** |
| `verwaltungRepository.uebertragVerfallBuchen` | 3 | `urlaubverw` | **aucune** |
| `dateienRepository.fotoLoeschen` | 3 | `postfach` | **aucune** |
| `dateienRepository.statusEntfernen` | 3 | `datencenter` | **aucune** |
| `materialRepository.verbrauchZuruecknehmen` | 2 | `material` | **aucune** |
| `dateienRepository.fotoWiederherstellen` | 2 | `postfach` | **aucune** |
| `materialRepository.annahmeKorrigieren` | 1 | — | **aucune** |

## CET (moi) — 168 fautes

### ÉCRIRE — 17 portes, 53 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `fuhrparkRepository.fahrzeugAnfrageErledigen` | 5 | `fzprotokoll` | `fuhrpark-anfrage-beantworten` |
| `fuhrparkRepository.panneStatusSetzen` | 4 | `fzereignis` | `fuhrpark-panne-leitung` |
| `fuhrparkRepository.fahrzeugDokumentLoeschen` | 4 | `fzpostfach` | `fuhrpark-postfach-loeschen` |
| `fuhrparkRepository.zuordnungPeriodeBearbeiten` | 4 | `fzzuord` | `fuhrpark-periode-bearbeiten` |
| `fuhrparkRepository.protokollAnlegen` | 3 | `fzprotokoll` | `fuhrpark-protokoll-unterschreiben` |
| `koordinationRepository.berichtGelesen` | 3 | `koord` | `bericht-leser` |
| `fuhrparkRepository.fahrzeugDokumentAnlegen` | 3 | `fzpostfach` | `fuhrpark-postfach-hochladen` |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | 3 | `entscheidungen` | `dossier.tor` |
| `fuhrparkRepository.speichern` | 3 | `fzliste` | `fuhrpark-fahrzeug-anlegen` |
| `fuhrparkRepository.versicherungSpeichern` | 3 | `fzversicherung` | `fuhrpark-versicherung-anlegen` |
| `koordinationRepository.berichtAnlageNachreichen` | 3 | `koord` | `bericht-leser-anlage-senden` |
| `fuhrparkRepository.versicherungLoeschen` | 3 | `fzversicherung` | `fuhrpark-versicherung-loeschen` |
| `koordinationRepository.berichtAnlageEntfernen` | 3 | `todos` | `einsatzleiter-todos-ziele-bericht` |
| `fuhrparkRepository.zuordnungPeriodeLoeschen` | 3 | `fzzuord` | `fuhrpark-periode-loeschen` |
| `koordinationRepository.zielRueckmelden` | 2 | `todos` | `einsatzleiter-todos-ziele-bericht` |
| `koordinationRepository.entscheidungZuruecknehmen` | 2 | `entscheidungen` | `dossier.tor` |
| `koordinationRepository.todoPruefungAufheben` | 2 | `todosall` | `koordination.koordination.todo-pruefung-aufheben` |

### ANCRE À POSER — 29 portes, 91 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `koordinationRepository.berichtWiederherstellen` | 6 | `berichte` | `chefin-bericht-wiederherstellen` |
| `koordinationRepository.zielStatus` | 5 | `ziele` | `teamleiter-ziel-pruefung` |
| `chatRepository.nachrichtBearbeiten` | 4 | `ma` | `mitarbeiter-chat-schicht` |
| `planungRepository.writeWeekZusammengefuehrt` | 4 | `plan` | `einsatzleiter-plan-kasten-poser` |
| `koordinationRepository.todoOrganisation` | 4 | `todos` | `einsatzleiter-todos-meine-aufgaben` |
| `chatRepository.nachrichtZuruecknehmen` | 4 | `ma` | `mitarbeiter-chat-schicht` |
| `chatRepository.bloeckeVerschieben` | 4 | `plan` | `einsatzleiter-plan-kasten-dupliquer` |
| `koordinationRepository.todoNachricht` | 4 | `todosall` | `teamleiter-aufgabe-kommentare` |
| `statistikRepository.kostenmodellSetzen` | 4 | `statzuord` | `statistiker-kostenmodell-aendern` |
| `chatRepository.alsGelesen` | 3 | `ma` | `mitarbeiter-chat-schicht` |
| `chatRepository.senden` | 3 | `ma` | `mitarbeiter-chat-schicht` |
| `koordinationRepository.todoOrganisationAkzeptieren` | 3 | `ueberwachung` | `teamleiter-aufgabe-organisation` |
| `chatRepository.lesungZuruecknehmen` | 3 | `ma` | `mitarbeiter-chat-schicht` |
| `fuhrparkRepository.protokollWiderrufen` | 3 | `fzprotokoll` | `fuhrpark-protokoll-widerrufen` |
| `koordinationRepository.berichtLoeschen` | 3 | `berichte` | `chefin-bericht-loeschen` |
| `koordinationRepository.todoOrganisationZurueckziehen` | 3 | `ueberwachung` | `chefin-organisation-zuruecknehmen` |
| `koordinationRepository.zielLoeschen` | 3 | `ziele` | `teamleiter-ziel-loeschen` |
| `distanzRepository.adresseGeaendert` | 3 | `plan` | `einsatzleiter-plan-kasten-nommer` |
| `koordinationRepository.berichtArchivieren` | 3 | `berichte` | `chefin-bericht-archivieren` |
| `statistikRepository.rechnungZeitraumSetzen` | 3 | `rentab` | `statistiker-leistungszeitraum` |
| `statistikRepository.zuordnungSetzen` | 3 | `statzuord` | `statistiker-vorschlag-entscheiden` |
| `fuhrparkRepository.mitarbeiterEntfernt` | 3 | — | `verwaltung-stamm-mitarbeiter-entfernen` |
| `statistikRepository.eigeneKostenSpeichern` | 2 | `statkosten` | `statistiker-eigene-kosten-erfassen` |
| `koordinationRepository.todoLoeschen` | 2 | `todosall` | `teamleiter-aufgabe-loeschen` |
| `statistikRepository.eigeneKostenLoeschen` | 2 | `statkosten` | `statistiker-eigene-kosten-loeschen` |
| `statistikRepository.kostenmodellZuruecksetzen` | 2 | `statzuord` | `statistiker-kostenmodell-standard` |
| `statistikRepository.zuordnungenEntscheiden` | 2 | `statzuord` | `statistiker-masse-ablehnen` |
| `statistikRepository.zuordnungenZuruecksetzen` | 2 | `statzuord` | `statistiker-alle-zuruecksetzen` |
| `statistikRepository.eigeneKostenWiederherstellen` | 1 | `statkosten` | `statistiker-eigene-kosten-wiederherstellen` |

### À LIRE À LA SOURCE — 6 portes, 24 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `planungRepository.writeWeek` | 5 | `plan` | **aucune** |
| `distanzRepository.setzen` | 5 | `plan` | **aucune** |
| `distanzRepository.setzenViele` | 5 | `plan` | **aucune** |
| `planungRepository.vormerkenWeek` | 3 | `plan` | **aucune** |
| `planungRepository.writeIndex` | 3 | `plan` | **aucune** |
| `distanzRepository.entfernenWo` | 3 | `plan` | **aucune** |

## LOT K2 — 191 fautes

### ÉCRIRE — 22 portes, 67 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `klaerungRepository.abschliessen` | 5 | `ln` | `lnb-klaerung-reponse-cloture` |
| `fgProblemRepository.geklaert` | 5 | `fahrgemeinschaft` | `fg-problem-klaeren` |
| `fgProblemRepository.wiederOeffnen` | 4 | `fahrgemeinschaft` | `fg-problem-wieder-oeffnen` |
| `datencenterRepository.unterlageAnfordern` | 4 | `datencenter` | `verwaltung-datencenter-anfordern` |
| `klaerungRepository.antworten` | 4 | `durchfuehrung` | `einsatzleiter-durch-klaerung-ln` |
| `rechnungRepository.bestaetigen` | 3 | `ln` | `lnb-rechnung-abgleich` |
| `bestaetigungRepository.zeileEntfernt` | 3 | `plan` | `kasten.person-loeschen` |
| `anschlaegeRepository.alsGelesen` | 3 | `ma` | `mitarbeiter-schwarzes-brett` |
| `dokumentkatalogRepository.katalogBeobachten` | 3 | `datencenter` | `datencenter.nachweis-paket.vorbereiten` |
| `notificationsRepository.ablehnungGrundKorrigieren` | 3 | `ma` | `schale-glocke-panel` |
| `kettenRepository.starten` | 3 | `plan` | `kette.start` |
| `dokumentregisterZeigerRepository.vorschlagBestaetigen` | 3 | `datencenter` | `datencenter.vorschlag.bestaetigen` |
| `dokumentregisterZeigerRepository.zeigerSetzen` | 3 | `datencenter` | `datencenter.vorschlaege.suchen` |
| `lehrenRepository.lehreSchliessen` | 3 | `ln` | `erfahrung.lehre-schliessen` |
| `lehrenRepository.lehreSchreiben` | 3 | `ln` | `erfahrung.festhalten-speichern` |
| `lehrenRepository.lehreWiederoeffnen` | 3 | `ln` | `erfahrung.lehre-wiederoeffnen` |
| `notificationsRepository.erinnern` | 2 | — | `schale-glocke-panel` |
| `wirtschaftRegelnRepository.zuruecksetzen` | 2 | `rentab` | `statistiker-wirtschaftsregeln-reset` |
| `anschlaegeRepository.lesungZuruecknehmen` | 2 | `ma` | `mitarbeiter-schwarzes-brett` |
| `befundRepository.aufgabeVerknuepfen` | 2 | `defizit` | `wirtschaft.befund.aufgabe` |
| `befundRepository.befundAbschliessen` | 2 | `defizit` | `wirtschaft.befund.abschliessen` |
| `dokumentregisterZeigerRepository.vorschlagVerwerfen` | 2 | `datencenter` | `datencenter.vorschlag.verwerfen` |

### ANCRE À POSER — 21 portes, 76 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `entscheidungRepository.statusSetzen` | 5 | `rentab` | `teamleiter-entscheidung-umsetzen` |
| `funktionenRepository.funktionenBestaetigen` | 5 | `stamm` | `stammdaten.funktionen` |
| `anschlaegeRepository.aendern` | 4 | `msgs` | `pm-aushang-suivi` |
| `global.globalDemoDeaktivieren` | 4 | `diagnose` | `master-demo-globale-off` |
| `kontrolleRepository.setzen` | 4 | `durchfuehrung` | `teamleiter-praesenz-kontrolle` |
| `kanalRepository.pinnen` | 4 | `ln` | `lnb-sakra-kanal` |
| `rechnungRepository.aufheben` | 4 | `ln` | `lnb-rechnung-manuel-zeitraum-anr` |
| `backup.adminProtokolleLoeschen` | 4 | `diagnose` | `master-protokolle-leeren` |
| `backup.backupWiederherstellen` | 4 | `diagnose` | `master-backup-mois-reouvert` |
| `backup.dashboardsZuruecksetzen` | 4 | `diagnose` | `master-dashboards-zuruecksetzen` |
| `bestaetigungRepository.bloeckeVerschieben` | 4 | `plan` | `einsatzleiter-plan-kasten-dupliquer` |
| `rueckRepository.erfassen` | 4 | `unbest` | `einsatzleiter-unbest-rueckmeldung-erfassen` |
| `durchfuehrungRepository.sakraMeldung` | 4 | `ma` | `mitarbeiter-sakra-team` |
| `global.globalDemoAktivieren` | 3 | `diagnose` | `master-demo-globale-on` |
| `fgProblemRepository.melden` | 3 | `ma` | `mitarbeiter-fahrgemeinschaft` |
| `entscheidungRepository.korrigieren` | 3 | `rentab` | `statistiker-entscheidung-korrigieren` |
| `baustelleCascade.verwaisteBaustellendatenBereinigen` | 3 | `diagnose` | `master-baustellen-waisen` |
| `kettenRepository.freigeben` | 3 | `plan` | `kette.schritt-bestaetigung_anfordern` |
| `kettenRepository.schrittZurueckziehen` | 3 | `plan` | `kette.schritt-bestaetigung_anfordern` |
| `befundRepository.befundAnlegen` | 2 | `defizit` | `wi-r2` |
| `kettenRepository.schrittAusfuehren` | 2 | `plan` | `kette.schritt-bestaetigung_anfordern` |

### À LIRE À LA SOURCE — 17 portes, 48 fautes

| porte | fautes | vue (CLEF) | ancre nommée |
|---|---:|---|---|
| `dokumentationRepository.archivieren` | 7 | `dokumentation` | **aucune** |
| `faelleRepository.entfernenWo` | 4 | `plan` | **aucune** |
| `entscheidungRepository.wirkungErfassen` | 4 | `rentab` | **aucune** |
| `datencenterRepository.einstellungenSpeichern` | 4 | `datencenter` | **aucune** |
| `dokumentregisterRepository.ablegen` | 3 | — | **aucune** |
| `dokumentregisterRepository.ficheZuruecknehmen` | 3 | — | **aucune** |
| `notificationsRepository.sende` | 3 | — | **aucune** |
| `dokumentregisterZeigerRepository.zeigerSchliessen` | 3 | — | **aucune** |
| `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | 3 | — | **aucune** |
| `dokumentationRepository.archivMitBelegen` | 3 | `dokumentation` | **aucune** |
| `todoRepository.aufgabeErinnerungenZuruecknehmen` | 3 | — | **aucune** |
| `dokumentationRepository.monatArchivieren` | 2 | `dokumentation` | **aucune** |
| `todoRepository.aufgabeErinnerungenSenden` | 2 | — | **aucune** |
| `aktenRepository.setzen` | 1 | — | **aucune** |
| `befundRepository.aufgabeTrennen` | 1 | — | **aucune** |
| `befundRepository.befundWiedereroeffnen` | 1 | — | **aucune** |
| `kettenRepository.abbrechen` | 1 | — | **aucune** |


---

# 16.10.2026 — JE CORRIGE MA PROPRE COLONNE « ÉCRIRE » SUR QUATRE PORTES DE MON LOT

**CE QUE MON ÉPREUVE MESURAIT, ET CE QU'ELLE NE MESURAIT PAS.** La colonne **ÉCRIRE** répond à une
seule question : *l'ancre nommée existe-t-elle dans le code ?* Elle ne répond pas à la seconde :
*le geste porte-t-il la CLEF qui désigne l'objet ?* Pour la plupart des portes les deux vont
ensemble, et pour celles-là la colonne tient. **Sur quatre des 17 portes de mon propre lot, elles ne
vont pas ensemble, et ma colonne promet donc plus qu'elle ne peut tenir.** Je le dis en premier parce
que c'est de la lecture que j'ai livrée et qu'un producteur l'aurait payée en une journée. Lignes
relues sur `3fe040d39`.

| porte | fautes | l'ancre existe | mais la CLEF n'est pas écrivable |
| --- | --- | --- | --- |
| `fuhrparkRepository.fahrzeugAnfrageErledigen` | 5 | oui, `fuhrpark-anfrage-beantworten` | **7 des 9 gestes portent `id: "<id de l'Anfrage de m10 rendue par fahrzeugAnfrageStellen>"`** — une valeur de REMPLACEMENT, pas un id. Rien à viser. Le seul geste qui porte des valeurs réelles (`fahrzeug`, `mitarbeiter`) est l'écarté `…|funktion|fuhrpark-anfrage-beantworten`. ⟶ **ce n'est pas ÉCRIRE, c'est « id de remplacement »** |
| `fuhrparkRepository.fahrzeugDokumentLoeschen` | 4 | oui, `fuhrpark-postfach-loeschen` | Même forme : **7 des 9 gestes portent `id: "<id de la pièce rendue par fahrzeugDokumentAnlegen>"`**. Et le producteur de cet id est précisément `fahrzeugDokumentAnlegen`, la porte dont j'ai mesuré le 16.10 qu'elle **FABRIQUE** son id (`"file-" + Date.now()`) : la chaîne est rompue aux deux bouts. ⟶ **« id de remplacement », et dépendante d'une porte cassée** |
| `koordinationRepository.entscheidungZuruecknehmen` | 2 | oui, `dossier.tor` | L'ancre du GESTE existe, mais **celle de la LIGNE ne porte pas la bonne clef** : `src/modules/smart/components/DossierListe.jsx:29` rend `data-anker="dossiers.zeile" data-dossier={z.id}` — l'id du DOSSIER — quand le geste porte l'id du FAIT. ⟶ **ANCRE À POSER, une seule : `data-fakt={z.faktId}` sur cette ligne** |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | 3 | oui, `dossier.tor` | Même ligne, même clef manquante, **plus un cran** : son geste ne porte pas le fait tout seul mais `lfd: "ln_fehlt:VT2609-B02|vertagt|2026-12-01"`, une clef COMPOSITE que l'écran fabrique lui-même (`src/modules/smart/dossierRepository.js:226`, `` `${d.faktId}|vertagt|${d.aufschub.bis}` ``). Même avec `data-fakt`, le gabarit devrait extraire le segment avant le premier `|` — **et le DSL ne découpe pas une chaîne**. ⟶ **ancre À POSER + un champ `faktId` au Drehbuch** |

**UNE SEULE LIGNE D'APP VAUT DONC 2 FAUTES TOUT DE SUITE ET 3 DE PLUS AVEC UN CHAMP DE DREHBUCH** :
`data-fakt={z.faktId}` à côté du `data-dossier` déjà posé, `DossierListe.jsx:29`. C'est l'idiome que
cette ligne suit déjà. Routé aux ANC.

**ET C'EST LA TROISIÈME FOIS AUJOURD'HUI QUE LE MÊME MANQUE DU DSL SORT**, sur trois portes qui n'ont
rien à voir entre elles : `kfzKostenSpeichern` (apparier un libellé par un fragment interpolé),
`entscheidungAufschubZuruecknehmen` (extraire un segment d'une clef composite), et le `fuelle` sur
`null` que K9 a déjà réparé. **Les deux premières se ferment par une ligne dans
`ecran/schritte.mjs`** : que `wertAufloesen` (`:218`) **parcoure les tableaux** au lieu de rendre
toute valeur non-chaîne telle quelle. Demandé à K9, chiffré : elle rend EXACT un appariement qui
tombe aujourd'hui au niveau le plus large de la maison (« enthalten »), et elle vaut pour toute porte
dont le geste nomme un objet par un préfixe de son libellé.

**CE QUE JE N'AI PAS FINI DE LIRE, ET JE NE LE COMPTE D'AUCUN CÔTÉ** :
`fuhrparkRepository.panneStatusSetzen` (4 fautes, 17 gestes). Ses quatre gestes « ok » retenus portent
de VRAIES valeurs (`fahrzeug: "KA-VT 2603"`, `panneStatus`, `kosten`, `werkstatt`) et trois écartés
aussi — c'est le profil d'une porte écrivable, et mon crible du 16.10 l'avait signalée à tort (elle
passe bien `id: e.id`). Il me reste à lire si la carte Ereignis porte aujourd'hui une clef : ma note
du 14.10 dit que non (`FuhrparkBereich.jsx:1691-1704`, `.kf-item key=e.id` sans ancre ni id), et cette
note a l'âge de celles qui sont tombées ce soir. **Elle est donc à vérifier, pas à citer.**
