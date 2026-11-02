# Les lots de gabarits : ce qui a été produit, et ce qui attend un prérequis

> **REDATÉ LE 14.10.2026 (CET, tête `93e776a0f`, train 60).** Le titre de ce fichier disait « encore à produire » :
> plus aucun lot n'attend. W33-W35 y étaient « EN MAIN » et W36-W38 « pas commencés » alors que S2 les avait
> rendus, relus et posés (paquets 20 à 24), puis R1, R2 et FAM. L'état des SESSIONS, lui, n'est PAS redaté :
> il reste ce qu'il est, et six d'entre elles n'ont jamais été confirmées par l'utilisateur.

À produire selon `BRIEF.md` (ce dossier), en Sonnet 5 ou Opus 5 (clause 548), sous `GABARITS-EN-REVUE/<fenêtre>/<lot>/` sur la branche de la fenêtre qui les prend ; CET relit, mesure et pose seul dans le catalogue. W21 à W26 sont faits (S2). Chaque lot : 12 portes, un `_registre.txt` et un `_fini.txt`.

## État des LOTS

| Lots | Fait par | Hash | État |
|---|---|---|---|
| W24, W25, W26 | S2 (claude-sonnet-5) | branche lauf4-cet-gabarits-s2 1f82f9f1 / 97566d5a ; posés par CET c5a22c16e, f316c34cc, 3b837d66d | FAITS, relus, posés |
| W21, W22, W23 | S2 (réattribués le 13.10 à 02:15 par la coordination) | branche lauf4-cet-gabarits-s2 a5ad9fe9 / 3bdece24 / 347e0ab1 ; 4 posés par CET au paquet 10 | FAITS, relus ; 4 posés, 3 renvoyés |
| Les 3 renvoyés de W21 à W23 : `zeitbefundRepository.abrechnungNachtragen`, `fahrgemeinschaftRepository.anlegen`, `lohnKlaerungRepository.anlegen` | S2 | branche lauf4-cet-gabarits-s2 29f7631e9 ; posés par CET au paquet 11 | FAITS, relus, posés |
| W27 | S2 | branche lauf4-cet-gabarits-s2 8bf12e501 ; 3 posés par CET au paquet 12 | FAIT, relu ; 3 posés, 2 renvoyés (senden, archivMitBelegen), 1 écarté (monatArchivieren) |
| W28 | S2 | branche lauf4-cet-gabarits-s2 06143ccc ; 1 posé par CET au paquet 13 | FAIT, relu ; 1 posé (kettenRepository.vorbereiten), 1 renvoyé (rueckRepository.erinnern) |
| W29 | S2 | branche lauf4-cet-gabarits-s2 ed3c06689 ; 2 posés par CET au paquet 14 | FAIT, relu ; 2 posés, 1 renvoyé (entscheidungFesthalten) |
| W30 | S2 | branche lauf4-cet-gabarits-s2 1f62eb8d | FAIT, relu : 0 gabarit, les 12 portes bloquées (causes vérifiées par CET) |
| W31 | S2 | branche lauf4-cet-gabarits-s2 38339e935 ; 6 posés par CET au paquet 16 | FAIT, relu : 6 gabarits (famille auditMappe), 6 portes bloquées (dokumentregisterZeiger) |
| W32 | S2 | branche lauf4-cet-gabarits-s2 2d788dfa ; 3 posés par CET au paquet 17 | FAIT, relu : 3 gabarits (bestaetigung), 9 portes bloquées dont bloeckeVerschieben par dessein |
| Le durcissement de `bestaetigungRepository.wocheBestaetigen` (régler la semaine) | S2 | branche lauf4-cet-gabarits-s2 2b238758 ; posé par CET au paquet 18 | FAIT : la semaine est réglée sur ${eingabe.tag}, 0 geste changé |
| W33, W34, W35 | S2 | branche lauf4-cet-gabarits-s2 ; posés par CET aux paquets 20 à 23 | FAITS, relus, posés |
| W36, W37, W38 | S2 | branche lauf4-cet-gabarits-s2 (jusqu'à f5117205) ; 5 posés par CET au paquet 24 | FAITS, relus ; la séquence W33-W38 est CLOSE (CET, 13.10 12:06) |
| R1 | S2 | branche lauf4-cet-gabarits-s2 447009137, commits par porte ; 19 posés par CET au paquet 25 | FAIT, relu, posé — le paquet le plus gros de la campagne, +91 gestes jouables, 0 devenu fautif |
| R2 | S2 | branche lauf4-cet-gabarits-s2 ; 11 posés par CET au paquet 26 | FAIT, relu, posé — +60 gestes jouables, 0 devenu fautif, 0 reclassé |
| FAM | S2 | branche lauf4-cet-gabarits-s2 a76494e95 | FAIT, relu : 0 gabarit, et c'est un CONSTAT — « pas de gabarit générique possible » pour `rz-lohn-vorschuss-abziehen` (maId -> nom est un lookup, pas un chemin de propriété). Le lot a rendu autre chose : cinq FAUX VERTS du drehbuch du 09.12, trouvés par S2 et vérifiés par CET |
| `lnPostfachRepository.erwartungZuruecknehmen` (hors lot) | — | — | NON ATTRIBUÉE : la SEULE porte de la fenêtre qui n’était dans aucun lot (relevé de CET, 13.10). Bloquée par son eingabe (cause ii), chemin d’écran prouvé par sa sœur : à placer dès que K4 lui donne datum et baustelleKey |
| Les reprises de W27, W28, W29 | S2 | branche lauf4-cet-gabarits-s2 e9ad9df15, cd604c604 ; 2 posés par CET au paquet 15 | FAITES : senden et erinnern posés ; archivMitBelegen et entscheidungFesthalten retirés par S2 et actés au registre (causes ii et i) |
| `rechte.schreibrechtSetzen`, `abschlussRepository.oeffnen`, `verwaltungRepository.standardTypenSicherstellen`, `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` | **K6A, PAS CET** | branche lauf4-k6a-tage `435f7c13f` ; fondue au socle par la coordination au train 56 | POSÉS AU CATALOGUE SANS PASSER PAR L'ÉCRIVAIN DU CATALOGUE. Relus ancre par ancre par CET le 14.10 : les ancres tiennent, +98 gestes jouables, 0 devenu fautif (`_outils/regress.mjs`). Deux réserves au registre (citations datées ; garde d'état absente sur la bascule de la Rechte-Matrix). La règle du seul écrivain est posée en question à la coordination — ligne BLOQUÉ de TABLEAU/CET.md |

## État des SESSIONS

Un lot fait par une autre fenêtre ne rend pas la session d'origine confirmée : la question qu'elle a posée reste sans réponse, et ce tableau le dit.

| Session | Id | Lots d'origine | État de la session |
|---|---|---|---|
| S1 | session_01QsPGFFptWHQCrXszesbBZb | W21-W23 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:16 Berlin), attend la confirmation d'authenticité de Wilfrid ; ses lots ont été réattribués à S2 sans que la question soit tranchée |
| S2 | session_013eQac4bwswE6U2yuCpQLcv | W24-W26 | a accepté son brief au lancement ; active (W21 à W26 rendus ; sur les 3 renvoyés, puis W27 à W29) |
| S3 | session_019bpqJPCAhQXBE7FTSBkuha | W27-W29 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) ; ses lots ont été donnés à S2 sans que la question soit tranchée |
| S4 | session_0184JM5BDtujELYeDRXxagXt | W30-W32 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) |
| S5 | session_013zD84q9TByT5G7VFCv7TY7 | W33-W35 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) |
| S6 | session_013ozgdGvjoNQkFyz756zmWS | W36-W38, FAM | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) |
| S7 | session_01V4A9gdgixoGjaSnUoS3VyP | R1, R2 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:26 Berlin) |

CET n'archive une session que sur un mot de Wilfrid ; à l'archivage, son état reste écrit « jamais confirmée par l'utilisateur », jamais « lots repris ailleurs ». Quand S2 se libère, elle prend le lot suivant de la file, dans l'ordre de ce fichier, sur décision de la coordination, et CET l'écrit ici.

**LA FILE EST VIDE, ET C'EST POUR CELA QUE CE FICHIER N'EST PLUS L'OUTIL DE TRAVAIL (CET, 14.10).** Tous les lots
de ce tableau — W21 à W38, R1, R2, FAM — sont rendus, relus et posés ou actés. Il ne reste AUCUN lot attribuable :
les 378 portes à combler ne se découpent plus en lots de douze, parce qu'aucune n'est libre. Le plan qui les porte
est `PLAN-COMBLEMENT.md`, groupé par PRÉREQUIS et non par lots, et c'est lui qu'il faut lire pour savoir ce qui se
produit et quand. Ce fichier-ci garde deux rôles et deux seulement : l'HISTOIRE de ce qui a été produit, et l'ÉTAT
DES SESSIONS ci-dessous, qui reste ouvert tant que Wilfrid n'a pas tranché.

La forme « douze portes, un lot, une fenêtre » reprendra telle quelle LE JOUR OÙ UN PRÉREQUIS TOMBE — c'est la
leçon de R1 (19 portes écrites en un paquet le jour de l'interpolation de K9) et celle de `rechte.schreibrechtSetzen`
(82 fautes tombées le jour où l'app a posé l'ancre). Les lots à écrire d'avance sont dans `PLAN-COMBLEMENT.md`.

## Les portes de chaque lot

- **W21** : `zeitbefundRepository.abrechnungNachtragen`, `zeitbefundRepository.abrechnungZuruecknehmen`, `zeitbefundRepository.melden`, `zeitbefundRepository.abwesenheitEintragen`, `zeitbefundRepository.korrekturAlsGelesen`, `chatRepository.nachrichtZuruecknehmen`, `chatRepository.nachrichtBearbeiten`, `chatRepository.bloeckeVerschieben`, `chatRepository.archivieren`, `chatRepository.reaktivieren`, `chatRepository.alsGelesen`, `chatRepository.senden`
- **W22** : `chatRepository.lesungZuruecknehmen`, `chatRepository.abteilungPosteingang`, `lohnKlaerungRepository.fragen`, `lohnKlaerungRepository.freigabeZuruecknehmen`, `lohnKlaerungRepository.anlegen`, `lohnKlaerungRepository.geklaert`, `lohnKlaerungRepository.fallVerwerfen`, `lohnKlaerungRepository.verwerfenZuruecknehmen`, `lohnKlaerungRepository.antworten`, `lohnKlaerungRepository.freigeben`, `fahrgemeinschaftRepository.aendern`, `fahrgemeinschaftRepository.fahrerAusgefallen`
- **W23** : `fahrgemeinschaftRepository.aussteigen`, `fahrgemeinschaftRepository.fahrerZurueck`, `fahrgemeinschaftRepository.loeschen`, `fahrgemeinschaftRepository.wiederherstellen`, `fahrgemeinschaftRepository.anlegen`, `fahrgemeinschaftRepository.einsteigen`, `fahrgemeinschaftRepository.mitarbeiterEntfernt`, `notificationsRepository.sende`, `notificationsRepository.letzteLesemarkierungZuruecknehmen`, `notificationsRepository.zurueckziehen`, `notificationsRepository.ablehnungGrundKorrigieren`, `notificationsRepository.erinnern`
- **W27** : `lohnRepository.konditionenZuruecknehmen`, `lohnRepository.freigeben`, `lohnRepository.nachweisErzeugt`, `dokumentationRepository.archivieren`, `dokumentationRepository.regelnSpeichern`, `dokumentationRepository.archivMitBelegen`, `dokumentationRepository.erstellen`, `dokumentationRepository.postfachArchiv`, `dokumentationRepository.senden`, `dokumentationRepository.monatArchivieren`, `rueckRepository.verwerfen`, `rueckRepository.erfassen`
- **W28** : `rueckRepository.fallErledigt`, `rueckRepository.abwesenheitAbgleichen`, `rueckRepository.erinnern`, `rueckRepository.validieren`, `rueckRepository.zuruecknehmen`, `kettenRepository.schrittZurueckziehen`, `kettenRepository.abbrechen`, `kettenRepository.schrittAusfuehren`, `kettenRepository.schrittWiederholen`, `kettenRepository.starten`, `kettenRepository.vorbereiten`, `kettenRepository.freigeben`
- **W29** : `unterkunftEntscheidungRepository.schrittSetzen`, `unterkunftEntscheidungRepository.rueckblickSetzen`, `unterkunftEntscheidungRepository.entscheidungZuruecknehmen`, `unterkunftEntscheidungRepository.kandidatHinzufuegen`, `unterkunftEntscheidungRepository.kandidatEntfernen`, `unterkunftEntscheidungRepository.entscheidungFesthalten`, `anschlaegeRepository.aendern`, `anschlaegeRepository.loeschen`, `anschlaegeRepository.migriereVomLegacy`, `anschlaegeRepository.lesungZuruecknehmen`, `anschlaegeRepository.erstellen`, `anschlaegeRepository.alsGelesen`
- **W30** : `unterkunftZahlungRepository.klaerung`, `unterkunftZahlungRepository.korrigieren`, `unterkunftZahlungRepository.loeschen`, `unterkunftZahlungRepository.erfassen`, `unterkunftZahlungRepository.planen`, `unterkunftZahlungRepository.planErzeugen`, `befundRepository.aufgabeTrennen`, `befundRepository.befundWiedereroeffnen`, `befundRepository.befundAbschliessen`, `befundRepository.befundZuruecknehmen`, `befundRepository.aufgabeVerknuepfen`, `befundRepository.befundAnlegen`
- **W31** : `dokumentregisterZeigerRepository.zeigerSchliessen`, `dokumentregisterZeigerRepository.vorschlagVerwerfen`, `dokumentregisterZeigerRepository.zeigerWiederOeffnen`, `dokumentregisterZeigerRepository.zeigerSetzenViele`, `dokumentregisterZeigerRepository.vorschlagBestaetigen`, `dokumentregisterZeigerRepository.zeigerSetzen`, `auditMappeRepository.befundSetzen`, `auditMappeRepository.gleisSetzen`, `auditMappeRepository.umfangSetzen`, `auditMappeRepository.zurueckziehen`, `auditMappeRepository.anlegen`, `auditMappeRepository.wiederherstellen`
- **W32** : `projekteRepository.nachtragStatus`, `projekteRepository.varianteVerwerfen`, `projekteRepository.nachtragErfassen`, `projekteRepository.varianteAnnehmen`, `projekteRepository.varianteSpeichern`, `bestaetigungRepository.zuruecknehmen`, `bestaetigungRepository.zeileEntfernt`, `bestaetigungRepository.bloeckeVerschieben`, `bestaetigungRepository.antwort`, `bestaetigungRepository.wocheBestaetigen`, `rechnungRepository.aufheben`, `rechnungRepository.bestaetigen`
- **W33** : `rechnungRepository.ablehnen`, `rechnungRepository.zeitraumZuordnen`, `rechnungRepository.vorschlagWiederherstellen`, `unterkunftZuordnungRepository.beenden`, `unterkunftZuordnungRepository.wiederOeffnen`, `unterkunftZuordnungRepository.aendern`, `unterkunftZuordnungRepository.anlegen`, `unterkunftVertragRepository.beenden`, `unterkunftVertragRepository.wiederOeffnen`, `unterkunftVertragRepository.aendern`, `unterkunftVertragRepository.anlegen`, `durchfuehrungRepository.setzen`
- **W34** : `durchfuehrungRepository.alleDurchgefuehrt`, `durchfuehrungRepository.sakraMeldung`, `fgProblemRepository.geklaert`, `fgProblemRepository.wiederOeffnen`, `fgProblemRepository.melden`, `dokumentregisterRepository.ficheZuruecknehmen`, `dokumentregisterRepository.ablegen`, `dokumentregisterRepository.ablegenViele`, `klaerungRepository.abschliessen`, `klaerungRepository.antworten`, `klaerungRepository.fragen`, `kanalRepository.pinnen`
- **W35** : `kanalRepository.senden`, `kanalRepository.alsGelesen`, `lnRepository.einreichen`, `lnRepository.entfernen`, `ln.sakraAnschreiben`, `lehrenRepository.lehreSchliessen`, `lehrenRepository.lehreWiederoeffnen`, `lehrenRepository.lehreSchreiben`, `lnDossierRepository.phaseSetzen`, `lnDossierRepository.phaseZuruecknehmen`, `wirtschaftRegelnRepository.zuruecksetzen`, `wirtschaftRegelnRepository.setzen`
- **W36** : `lnAnfrageRepository.erledigen`, `lnAnfrageRepository.anfordern`, `faelleRepository.entfernenWo`, `faelleRepository.antworten`, `aktenRepository.setzen`, `aktenRepository.konsolidieren`, `todoRepository.aufgabeErinnerungenZuruecknehmen`, `todoRepository.aufgabeErinnerungenSenden`, `datencenterRepository.einstellungenSpeichern`, `datencenterRepository.unterlageAnfordern`, `entscheidungRepository.korrigieren`, `entscheidungRepository.vorschlagen`
- **W37** : `fgVorschlagRepository.entfernen`, `fgVorschlagRepository.speichern`, `abschlussRepository.oeffnen`, `abschlussRepository.schliessen`, `qmFreigabeRepository.freigabeZurueckziehen`, `qmFreigabeRepository.freigabeErteilen`, `global.globalDemoDeaktivieren`, `global.globalDemoAktivieren`, `kontrolleRepository.setzen`, `lohnExportRepository.hinterlegen`, `baremRepository.wechseln`, `bilanzRepository.wochenbildVormerken`
- **W38** : `lohnkostenRepository.hinterlegen`, `fgRegelnRepository.setzen`, `unterkunftEntscheidungRegelnRepository.parameterSetzen`, `unterkunftRegelnRepository.setzen`, `distanzRepository.adresseGeaendert`, `dokumentkatalogRepository.katalogBeobachten`, `verlaufRepository.richtigstellen`, `logEreignis (src/lib/verlauf.js)`

## Reprise des portes que l'interpolation de K9 débloque (lisent leur recette dans `scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`)

- **R1** (seul obstacle : l'interpolation) : `woerterbuchRepository.annehmen`, `woerterbuchRepository.ablehnen`, `dokumentAblage.archivieren`, `dokumentAblage.versionAnlegen`, `dokumentAblage.geoeffnet`, `verwaltungRepository.schulungWiederherstellen`, `funktionenRepository.funktionenZuruecknehmen`, `verwaltungRepository.psaLieferungStornieren`, `verwaltungRepository.psaArtikelWiederherstellen`, `verwaltungRepository.psaBestellungWiederherstellen`, `lnManagementRepository.zeitraumAlleZuordnen`, `materialRepository.nichtErhaltenMelden`, `koordinationRepository.entscheidungSchliessen`, `koordinationRepository.entscheidungVertagen`, `nichtkonformitaetenRepository.korrekturMelden`, `nichtkonformitaetenRepository.wiedereroeffnen`, `notationRepository.regelnSpeichern`, `fahrgemeinschaftenRepository.ablehnen`, `fahrgemeinschaftenRepository.bestaetigen`, `zeitbefundRepository.abrechnungSetzen`, `dokumentAblage.anManagerZurueck`
- **R2** (interpolation et objet sans ancre) : `zeitbefundRepository.korrigieren`, `dokumentAblage.korrigieren`, `lnManagementRepository.neuZuordnen`, `lnManagementRepository.ablehnen`, `lnManagementRepository.entkoppeln`, `lnManagementRepository.boxNeuZuordnen`, `lnManagementRepository.boxAkzeptieren`, `lnManagementRepository.alsErhalten`, `lnManagementRepository.tankbelegZuordnungFreigeben`, `lnManagementRepository.dateiWiederherstellen`, `notationRepository.schuldEntscheiden`, `notationRepository.bewertungLoeschen`, `notationRepository.stellungnahmeLoeschen`, `sonstigeAntraegeRepository.checkinBuchen`, `sonstigeAntraegeRepository.genehmigungZuruecknehmen`, `sonstigeAntraegeRepository.antragWiederherstellen`, `sonstigeAntraegeRepository.tauschUmsetzen`, `statistikRepository.rechnungZeitraumZuruecksetzen`

## Famille

- **FAM** : le gabarit de famille `rz-lohn-vorschuss-abziehen` (5 gestes du 09.12 la nomment ; recette de la maison `scripts/v10/schirm/proben/rz-lohn-vorschuss-abziehen.schirm.mjs` ; pas de `toren`).

## À ne pas toucher

**`rechte.schreibrechtSetzen` N'EST PLUS À NE PAS TOUCHER — LA MENTION EST RETIRÉE LE 14.10, SUR DEMANDE DE LA
COORDINATION, ET SA RAISON EST REDATÉE PLUTÔT QUE RECOPIÉE.** Elle tenait sur deux manques, et les DEUX sont comblés,
vérifiés sur la tête `271759dd9` : ① l'ANCRE D'APP, qui devait venir de K14 — posée depuis `b4c3025db` (13.10),
`data-anker={"schreibrecht."+b+"."+r}` sur chaque case (`src/legacy/App.jsx:19157`, sous
`<Sec anker="stammdaten.schreibrechte">` l.19139) ; ② la CELLULE DANS L'EINGABE, qui devait venir de K4 — les six
gestes jouables portent `zelle` (« schreibrecht.abwesenheit.fahrgemeinschaft ») ET `vorher` (« checked » / « unchecked »),
relevé geste par geste. La porte est ÉCRITE et comptée au registre, son gabarit est adopté et durci par CET (la garde
d'état de la bascule, qui manquait), et ce qui reste sur elle n'est plus un lot mais rien du tout.

Restent interdites : toute porte `mitarbeiterEntfernt` (Austritt irréversible), toute porte déjà déclarée par un `.json` du catalogue.
