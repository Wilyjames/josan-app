# Les lots de gabarits : ce qui a été produit, et ce qui attend un prérequis

> **REDATÉ LE 14.10.2026 (CET, tête `93e776a0f`, train 60).** Le titre de ce fichier disait « encore à produire » :
> plus aucun lot n'attend. W33-W35 y étaient « EN MAIN » et W36-W38 « pas commencés » alors que S2 les avait
> rendus, relus et posés (paquets 20 à 24), puis R1, R2 et FAM. L'état des SESSIONS, lui, n'est PAS redaté :
> il reste ce qu'il est, et six d'entre elles n'ont jamais été confirmées par l'utilisateur.

À produire selon `BRIEF.md` (ce dossier), en Sonnet 5 ou Opus 5 (clause 548), sous `GABARITS-EN-REVUE/<fenêtre>/<lot>/` sur la branche de la fenêtre qui les prend ; CET relit, mesure et pose seul dans le catalogue. W21 à W26 sont faits (S2). Chaque lot : 12 portes, un `_registre.txt` et un `_fini.txt`.

## VAGUE 2 — LES PAQUETS DISJOINTS DE CET-S1, S2, S3 (CET, 07.11.2026, tête `39f14f7cc`, train 24 déployé)

**Ceci remplace, pour la vague 2, la répartition du 15.10 (`REPARTITION-DES-TROIS.md`, tête `4437f0195`).** Mesuré, pas
repris : le juge de l'écran exécuté sur `39f14f7cc` avec le catalogue du jour (254 gabarits) rend **7 869 gestes, 5 347
jouables, 555 à blanc, 1 390 à reprendre, 0 faute de schéma**. `_outils/portes.mjs` : **766 portes, 250 écrites, 20 par
dessein, 262 à combler au registre** (V 49, IV 84, II 88, III 14, I 24, VI 3). Des 359 du registre, 97 ont donc reçu un
gabarit depuis ; mais **51 portes hors registre** portent des fautes et entrent dans les paquets.

Le compte qui fait foi : **302 portes** ont au moins un geste « aucun gabarit ne déclare la porte » (915 fautes).
- **291** vont aux quatre paquets ci-dessous ;
- **11** sont « par dessein » : motif déjà écrit, aucun paquet (liste en fin de section) ;
- et **22** portes « à combler » du registre ne portent plus aucune faute : motif mesuré, aucun paquet.

**La règle du partage** (`_outils/paquets/partage-t24.mjs`, puis `partage-t24-md.mjs`) :
- un domaine entier par paquet, donc des fichiers d'app disjoints ;
- un domaine garde le lot qu'il avait le 15.10 (continuité de lecture) ;
- les domaines du lot K2 de l'époque et les domaines neufs (marqués « repris de ») vont au paquet le moins chargé en fautes.

Écart obtenu : 221 à 224 fautes par paquet.

**Ce que chaque producteur porte**, sans négocier, c'est le §« CE QUE CHAQUE GABARIT DOIT PORTER » de
`REPARTITION-DES-TROIS.md` (six points : `schirm` = la CLEF de la vue, un `fichier:ligne` daté par ancre, une ancre fixe
par geste, le `fuelle` du motif avant le `bestaetige`, `.frage-blk:not(:has(b)) .frage-voll`, un défaut d'app NOMMÉ et
jamais corrigé dans le gabarit). Chacun pose sur SA branche, et CET relit, mesure (`pruefen.mjs --rezepte`) et pose seule
au catalogue. Une porte qu'on ne peut pas écrire reçoit un MOTIF, une ligne au registre, avec sa cause (i) à (vi).
Fini quand chaque porte de son paquet a un gabarit ou un motif.

**La chaîne pour la rejouer**, depuis la racine, `$S` étant un dossier de travail :
1. `node scripts/v10/lauf4/ecran/pruefen.mjs --rezepte scripts/v10/lauf4/ecran/rezepte --still > $S/pr.log 2>&1` ;
2. `grep -o 'aucun gabarit ne déclare la porte [A-Za-z0-9_.]*' $S/pr.log | sed 's/.* //' | sort | uniq -c > $S/sans.txt` ;
3. `node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/portes.mjs --json $S/portes.json` ;
4. `old-assign.txt` (lot, porte, domaine), tiré des tables de `REPARTITION-DES-TROIS.md` §LES TROIS LOTS et §LOT K2 ;
5. `repo-file.txt` (dépôt, fichier `src/`) ;
6. puis `partage-t24.mjs $S` et `partage-t24-md.mjs $S`.

### LES NOMS DE FAMILLE DONNÉS À K4 (groupe III)

- **sakraMeldung → familles : `tor-durchfuehrungRepository-sakraMeldung`, et aucune autre** (CET, 07.11.2026, tête `60c25514e`). Mesuré sur la tête :
  - les 6 gestes de `durchfuehrungRepository.sakraMeldung` suivent UN SEUL chemin d'écran : `ma:plan`, ancre `mitarbeiter-sakra-team`, `.mc-team-row:has-text(name) button.anw:has-text(status)` ;
  - le gabarit de porte (`toren`) les sert tous, sans `rezept.familie`, et aucun ne porte la faute « aucune recette ».
  - Il n'y a donc pas de famille par variante à écrire. Si K4 nomme quand même `rezept.familie`, c'est ce nom exact : un nom absent du catalogue fait refuser le geste.
  - Seul reste, côté FAKTEN : `2026-11-29|statistiker|falscher-akteur`, `eingabe.basis` absent.

### PAQUET CET (le premier, en main chez CET) — 66 portes, 224 fautes

Domaines (entiers, à personne d'autre) : `koordination`, `dispoteam` (repris de neuf), `fuhrpark`, `distanz`, `planung`, `statistik`, `datencenter` (repris de K2), `chat`, `dokumentregisterZeiger` (repris de K2), `lehren` (repris de K2), `kanal` (repris de K2), `dokumentkatalog` (repris de K2).  
Migrations : sous-plage 20261108204000-204499 (aucune attendue : un gabarit n'en demande pas). Branche : coord/l4-cet-t24.

| Porte | Domaine | Prérequis | Fautes | Cause au registre |
|---|---|---|---:|---|
| `koordinationRepository.todoOrganisation` | koordination | IV | 5 | ii+iv+vi |
| `koordinationRepository.todoNachricht` | koordination | IV | 5 | ii+iv |
| `koordinationRepository.berichtWiederherstellen` | koordination | II | 5 | i+ii+iii |
| `koordinationRepository.zielStatus` | koordination | IV | 4 | iii+iv |
| `koordinationRepository.todoOrganisationAkzeptieren` | koordination | IV | 4 | ii+iv |
| `koordinationRepository.entscheidungAblehnen` | koordination | V | 4 | v |
| `koordinationRepository.berichtArchivieren` | koordination | IV | 4 | ii+iv |
| `koordinationRepository.zielRueckmelden` | koordination | IV | 3 | ii+iv |
| `koordinationRepository.zielLoeschen` | koordination | IV | 3 | ii+iv |
| `koordinationRepository.todoLoeschen` | koordination | IV | 3 | ii+iv |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | koordination | II | 3 | i+ii+iii |
| `koordinationRepository.berichtAnlageEntfernen` | koordination | IV | 3 | ii+iv |
| `koordinationRepository.todoPruefungAufheben` | koordination | IV | 2 | ii+iv |
| `koordinationRepository.todoOrganisationZurueckziehen` | koordination | II | 2 | i+ii |
| `koordinationRepository.entscheidungZuruecknehmen` | koordination | II | 2 | i+ii |
| `dispoGruppeRepository.reagieren` | dispoteam | hors-registre | 5 |  |
| `dispoNachrichtenRepository.zustellen` | dispoteam | hors-registre | 4 |  |
| `dispoNachrichtenRepository.uebernehmen` | dispoteam | V | 4 | iii, v |
| `dispoNachrichtenRepository.reagieren` | dispoteam | hors-registre | 4 |  |
| `dispoNachrichtenRepository.gelesen` | dispoteam | V | 4 | v |
| `dispoNachrichtenRepository.aufgabeVermerken` | dispoteam | V | 4 | ii, v |
| `dispoNachrichtenRepository.aufgabeErledigt` | dispoteam | hors-registre | 4 |  |
| `dispoNachrichtenRepository.aufgabeAbgelehnt` | dispoteam | hors-registre | 4 |  |
| `dispoNachrichtenRepository.antworten` | dispoteam | hors-registre | 4 |  |
| `dispoNachrichtenRepository.zuruecknehmen` | dispoteam | V | 3 | i, ii, v |
| `dispoNachrichtenRepository.senden` | dispoteam | V | 3 | ii, v |
| `dispoNachrichtenRepository.erinnerungAbsagen` | dispoteam | hors-registre | 3 |  |
| `fuhrparkRepository.zuordnungPeriodeBearbeiten` | fuhrpark | IV | 4 | i+ii+iv+vi |
| `fuhrparkRepository.protokollAnlegen` | fuhrpark | IV | 4 | i+iv+vi |
| `fuhrparkRepository.panneStatusSetzen` | fuhrpark | II | 4 | ii+iii |
| `fuhrparkRepository.fahrzeugDokumentAnlegen` | fuhrpark | I | 4 | i+vi |
| `fuhrparkRepository.fahrzeugAnfrageErledigen` | fuhrpark | II | 4 | ii+iii |
| `fuhrparkRepository.zuordnungPeriodeLoeschen` | fuhrpark | IV | 3 | i+ii+iv+vi |
| `fuhrparkRepository.versicherungSpeichern` | fuhrpark | VI | 3 | vi |
| `fuhrparkRepository.fahrzeugDokumentLoeschen` | fuhrpark | IV | 3 | ii+iii+iv+vi |
| `fuhrparkRepository.versicherungLoeschen` | fuhrpark | IV | 2 | i+iv+vi |
| `fuhrparkRepository.protokollWiderrufen` | fuhrpark | IV | 2 | ii+iii+iv+vi |
| `distanzRepository.setzen` | distanz | IV | 5 | iv |
| `distanzRepository.setzenViele` | distanz | V | 4 | v |
| `distanzRepository.adresseGeaendert` | distanz | IV | 4 | iv |
| `distanzRepository.entfernenWo` | distanz | V | 3 | v |
| `planungRepository.writeWeek` | planung | III | 5 | iii |
| `planungRepository.writeWeekZusammengefuehrt` | planung | IV | 4 | iii+iv |
| `planungRepository.writeIndex` | planung | III | 3 | iii (gabarit écarté) |
| `planungRepository.vormerkenWeek` | planung | V | 3 | v |
| `statistikRepository.kostenmodellSetzen` | statistik | II | 4 | i+ii+iii |
| `statistikRepository.zuordnungSetzen` | statistik | IV | 3 | i+ii+iii+iv |
| `statistikRepository.zuordnungenEntscheiden` | statistik | IV | 2 | i+ii+iii+iv |
| `statistikRepository.kostenmodellZuruecksetzen` | statistik | IV | 2 | i+ii+iv |
| `statistikRepository.eigeneKostenLoeschen` | statistik | IV | 2 | i+ii+iv |
| `statistikRepository.eigeneKostenWiederherstellen` | statistik | IV | 1 | i+ii+iv |
| `datencenterRepository.unterlageAnfordern` | datencenter | II | 4 | ii |
| `datencenterRepository.einstellungenSpeichern` | datencenter | I | 4 | i |
| `datencenterRepository.dokumentSetzen` | datencenter | hors-registre | 3 |  |
| `datencenterRepository.bearbStatusSetzen` | datencenter | hors-registre | 3 |  |
| `chatRepository.dispoSenden` | chat | hors-registre | 4 |  |
| `chatRepository.bloeckeVerschieben` | chat | IV | 4 | iv |
| `chatRepository.direktOeffnen` | chat | hors-registre | 3 |  |
| `dokumentregisterZeigerRepository.zeigerWiederOeffnen` | dokumentregisterZeiger | V | 3 | v |
| `dokumentregisterZeigerRepository.vorschlagBestaetigen` | dokumentregisterZeiger | I | 3 | i |
| `dokumentregisterZeigerRepository.zeigerSchliessen` | dokumentregisterZeiger | V | 2 | v |
| `dokumentregisterZeigerRepository.vorschlagVerwerfen` | dokumentregisterZeiger | I | 2 | i |
| `lehrenRepository.lehreWiederoeffnen` | lehren | II | 3 | ii |
| `lehrenRepository.lehreSchliessen` | lehren | II | 3 | ii |
| `kanalRepository.pinnen` | kanal | II | 4 | ii |
| `dokumentkatalogRepository.katalogBeobachten` | dokumentkatalog | IV | 3 | iv |

### PAQUET CET-S1 — 75 portes, 221 fautes

Domaines (entiers, à personne d'autre) : `unterkunft`, `fahrgemeinschaft`, `notation`, `dossier`, `todo` (repris de K2), `dokumentation` (repris de K2), `audit` (repris de neuf), `rueck` (repris de K2), `akten` (repris de K2).  
Migrations : sous-plage 20261108204500-204999 (aucune attendue : un gabarit n'en demande pas). Branche : (B l'ouvre).

| Porte | Domaine | Prérequis | Fautes | Cause au registre |
|---|---|---|---:|---|
| `unterkunftZahlungRepository.klaerung` | unterkunft | II | 5 | ii |
| `unterkunftElMarkeRepository.setzen` | unterkunft | hors-registre | 5 |  |
| `unterkunftVertragRepository.beenden` | unterkunft | II | 4 | ii |
| `unterkunftRepository.nachfassBestaetigen` | unterkunft | II | 4 | ii |
| `unterkunftZuordnungRepository.aendern` | unterkunft | II | 3 | ii |
| `unterkunftZahlungRepository.loeschen` | unterkunft | II | 3 | ii |
| `unterkunftZahlungRepository.erfassen` | unterkunft | II | 3 | ii |
| `unterkunftVertragRepository.stornieren` | unterkunft | hors-registre | 3 |  |
| `unterkunftVertragRepository.aendern` | unterkunft | II | 3 | ii |
| `unterkunftRepository.zahlungErfassen` | unterkunft | IV | 3 | i+ii+iv+vi |
| `unterkunftRepository.tagSetzen` | unterkunft | IV | 3 | i+ii+iv |
| `unterkunftRepository.freigeben` | unterkunft | II | 3 | i+ii+iii+vi |
| `unterkunftRepository.belegungAendern` | unterkunft | V | 3 | i+ii+iii+v |
| `unterkunftRepository.belegen` | unterkunft | IV | 3 | i+ii+iv |
| `unterkunftRepository.aendern` | unterkunft | IV | 3 | i+ii+iii+iv |
| `unterkunftEntscheidungRepository.schrittSetzen` | unterkunft | II | 3 | ii |
| `unterkunftEntscheidungRepository.rueckblickSetzen` | unterkunft | II | 3 | ii |
| `aufenthaltRepository.aufenthaltEntfernen` | unterkunft | hors-registre | 3 |  |
| `unterkunftZahlungRepository.planen` | unterkunft | V | 2 | v |
| `unterkunftZahlungRepository.planErzeugen` | unterkunft | II | 2 | ii |
| `unterkunftZahlungRepository.planAbgleichen` | unterkunft | hors-registre | 2 |  |
| `unterkunftZahlungRepository.korrigieren` | unterkunft | II | 2 | ii |
| `unterkunftVertragRepository.wiederOeffnen` | unterkunft | II | 2 | ii |
| `unterkunftRepository.zahlungLoeschen` | unterkunft | IV | 2 | ii+iii+iv |
| `unterkunftRepository.loeschen` | unterkunft | IV | 2 | i+ii+iv |
| `unterkunftRepository.belegungWiederOeffnen` | unterkunft | II | 2 | i+ii |
| `unterkunftEntscheidungRepository.kandidatEntfernen` | unterkunft | II | 2 | ii |
| `unterkunftEntscheidungRepository.entscheidungFesthalten` | unterkunft | I | 2 | i (gabarit écarté) |
| `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | unterkunft | II | 1 | ii |
| `fahrgemeinschaftenRepository.statusSetzen` | fahrgemeinschaft | IV | 4 | i+ii+iii+iv |
| `fahrgemeinschaftenRepository.fahrerAusgefallen` | fahrgemeinschaft | IV | 4 | i+iv+vi |
| `fahrgemeinschaftRepository.fahrerAusgefallen` | fahrgemeinschaft | IV | 4 | iv |
| `fahrgemeinschaftenRepository.fahrerWechseln` | fahrgemeinschaft | hors-registre | 3 |  |
| `fahrgemeinschaftenRepository.durchgefuehrtSetzen` | fahrgemeinschaft | IV | 3 | i+ii+iii+iv |
| `fahrgemeinschaftenRepository.aendern` | fahrgemeinschaft | IV | 3 | i+ii+iv |
| `fahrgemeinschaftRepository.einsteigen` | fahrgemeinschaft | II | 3 | ii |
| `fahrgemeinschaftRepository.aendern` | fahrgemeinschaft | II | 3 | ii |
| `fahrgemeinschaftenRepository.fahrerZurueck` | fahrgemeinschaft | IV | 2 | i+iii+iv+vi |
| `fahrgemeinschaftRepository.loeschen` | fahrgemeinschaft | II | 2 | ii |
| `fahrgemeinschaftRepository.fahrerZurueck` | fahrgemeinschaft | IV | 2 | iv |
| `fahrgemeinschaftenRepository.bestaetigungAufheben` | fahrgemeinschaft | IV | 1 | i+ii+iv |
| `fahrgemeinschaftenRepository.ablehnungAufheben` | fahrgemeinschaft | IV | 1 | i+ii+iv |
| `fahrgemeinschaftRepository.wiederherstellen` | fahrgemeinschaft | II | 1 | ii |
| `fahrgemeinschaftRepository.aussteigen` | fahrgemeinschaft | II | 1 | ii |
| `notationRepository.stellungnahmeAntworten` | notation | IV | 4 | i+iii+iv |
| `notationRepository.regelnSpeichern` | notation | I | 4 | i |
| `notationRepository.bewertungHinzufuegen` | notation | IV | 4 | i+iii+iv |
| `notationRepository.stellungnahmeStatus` | notation | IV | 3 | i+iii+iv |
| `notationRepository.stellungnahmeSpeichern` | notation | I | 3 | i+vi |
| `notationRepository.puenktlichkeitBuchen` | notation | V | 3 | v |
| `notationRepository.bewertungZuruecknehmen` | notation | V | 3 | iii+v |
| `notationRepository.schuldEntscheiden` | notation | IV | 2 | i+iv |
| `notationRepository.ereignisEntscheiden` | notation | IV | 2 | i+ii+iv |
| `notationRepository.bewertungLoeschen` | notation | IV | 1 | i+iv |
| `dossierRepository.weitergeben` | dossier | II | 4 | ii |
| `dossierRepository.loesungBestaetigen` | dossier | II | 4 | ii |
| `dossierRepository.ketteVermerken` | dossier | II | 4 | ii |
| `dossierRepository.anlegen` | dossier | V | 4 | v |
| `dossierRepository.abgleichen` | dossier | V | 4 | v |
| `dossierRepository.entscheiden` | dossier | II | 3 | ii |
| `dossierRepository.aufschieben` | dossier | II | 3 | ii |
| `dossierRepository.wiederOeffnen` | dossier | II | 2 | ii+iii |
| `todoRepository.vorschlagUebernehmen` | todo | hors-registre | 3 |  |
| `todoRepository.todoStatus` | todo | hors-registre | 3 |  |
| `todoRepository.todoSpeichern` | todo | hors-registre | 3 |  |
| `todoRepository.todoOrganisation` | todo | hors-registre | 3 |  |
| `todoRepository.todoNachricht` | todo | hors-registre | 3 |  |
| `todoRepository.aufgabeErinnerungenSenden` | todo | V | 3 | v |
| `todoRepository.todoLoeschen` | todo | hors-registre | 2 |  |
| `todoRepository.aufgabeErinnerungenZuruecknehmen` | todo | V | 2 | v |
| `dokumentationRepository.archivieren` | dokumentation | III | 7 | iii |
| `dokumentationRepository.archivMitBelegen` | dokumentation | II | 3 | ii (gabarit écarté) |
| `nachfassenRepository.nachfassen` | audit | hors-registre | 6 |  |
| `rueckRepository.erfassen` | rueck | I | 4 | i |
| `aktenRepository.punktGeprueft` | akten | hors-registre | 4 |  |

### PAQUET CET-S2 — 77 portes, 221 fautes

Domaines (entiers, à personne d'autre) : `ln`, `notifications` (repris de K2), `lohn`, `dokumentAblage`, `zeitbefund`, `sonstigeAntraege`, `ketten` (repris de K2), `anschlaege` (repris de K2), `buero`, `kontrolle` (repris de K2), `befund` (repris de K2).  
Migrations : sous-plage 20261108205000-205499 (aucune attendue : un gabarit n'en demande pas). Branche : (B l'ouvre).

| Porte | Domaine | Prérequis | Fautes | Cause au registre |
|---|---|---|---:|---|
| `lnAnfrageRepository.erledigen` | ln | I | 6 | i |
| `lnRepository.entfernen` | ln | I | 4 | i |
| `lnPostfachRepository.prioritaetSetzen` | ln | IV | 4 | iv |
| `lnPostfachRepository.kwSchliessen` | ln | I | 4 | i |
| `lnPostfachRepository.kwOeffnen` | ln | I | 4 | i |
| `ln.sakraAnschreiben` | ln | I | 4 | i |
| `lnRepository.einreichen` | ln | IV | 3 | iv |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | ln | IV | 3 | ii+iv+vi |
| `lnManagementRepository.lnHochladen` | ln | III | 3 | i+iii+vi |
| `lnDossierRepository.phaseSetzen` | ln | I | 3 | i |
| `erloesSchichtRepository.zuordnen` | ln | hors-registre | 3 |  |
| `erloesSchichtRepository.entfernen` | ln | hors-registre | 3 |  |
| `lnDossierRepository.phaseZuruecknehmen` | ln | I | 2 | i |
| `notificationsRepository.savePushSubscription` | notifications | hors-registre | 4 |  |
| `notificationsRepository.pushProbeAnfordern` | notifications | hors-registre | 4 |  |
| `notificationsRepository.pushGeraetAbgleichen` | notifications | hors-registre | 4 |  |
| `notificationsRepository.markUngelesen` | notifications | hors-registre | 4 |  |
| `notificationsRepository.markGelesen` | notifications | hors-registre | 4 |  |
| `notificationsRepository.deletePushSubscription` | notifications | hors-registre | 4 |  |
| `notificationsRepository.bestaetigen` | notifications | hors-registre | 4 |  |
| `notificationsRepository.sende` | notifications | III | 3 | iii |
| `notificationsRepository.quittungZuruecknehmen` | notifications | hors-registre | 3 |  |
| `notificationsRepository.ablehnen` | notifications | hors-registre | 3 |  |
| `lohnKlaerungRepository.geklaert` | lohn | II | 4 | ii |
| `lohnKlaerungRepository.fragen` | lohn | II | 4 | ii |
| `lohnExportRepository.hinterlegen` | lohn | I | 4 | i |
| `lohnKlaerungRepository.freigeben` | lohn | II | 3 | ii |
| `lohnKlaerungRepository.antworten` | lohn | II | 3 | ii |
| `azkEinstellungenRepository.entscheiden` | lohn | hors-registre | 3 |  |
| `sonderfallRepository.setzen` | lohn | hors-registre | 2 |  |
| `sonderfallRepository.aufheben` | lohn | hors-registre | 2 |  |
| `lohnSammelRepository.sammelFreigeben` | lohn | hors-registre | 2 |  |
| `azkEinstellungenRepository.setzen` | lohn | hors-registre | 2 |  |
| `lohnRepository.konditionenZuruecknehmen` | lohn | I | 1 | i |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | lohn | II | 1 | ii |
| `lohnKlaerungRepository.freigabeZuruecknehmen` | lohn | II | 1 | ii |
| `lohnKlaerungRepository.fallVerwerfen` | lohn | II | 1 | ii |
| `azkKorrekturRepository.zuruecknehmen` | lohn | hors-registre | 1 |  |
| `azkEinstellungenRepository.zuruecknehmen` | lohn | hors-registre | 1 |  |
| `dokumentAblage.korrigieren` | dokumentAblage | IV | 5 | i+iv |
| `dokumentAblage.heruntergeladen` | dokumentAblage | V | 5 | v |
| `dokumentAblage.zustand` | dokumentAblage | III | 4 | i+iii |
| `dokumentAblage.rueckgabe` | dokumentAblage | I | 4 | i+vi |
| `dokumentAblage.versenden` | dokumentAblage | III | 3 | i+iii |
| `dokumentAblage.geteilt` | dokumentAblage | I | 3 | i+vi |
| `dokumentAblage.exportieren` | dokumentAblage | V | 3 | v |
| `dokumentAblage.akzeptanzZuruecknehmen` | dokumentAblage | hors-registre | 2 |  |
| `zeitbefundRepository.durchfuehrungSetzen` | zeitbefund | III | 4 | i+iii |
| `zeitbefundRepository.korrekturAlsGelesen` | zeitbefund | II | 3 | ii |
| `zeitbefundRepository.istSetzen` | zeitbefund | III | 3 | i+iii |
| `zeitbefundRepository.qualifizierungZuruecknehmen` | zeitbefund | VI | 2 | vi |
| `zeitbefundRepository.qualifizieren` | zeitbefund | III | 2 | i+iii |
| `zeitbefundRepository.kastenNachPlanZuruecknehmen` | zeitbefund | VI | 2 | vi |
| `zeitbefundRepository.kastenNachPlan` | zeitbefund | IV | 2 | ii+iv |
| `zeitbefundRepository.abwesenheitZuruecknehmen` | zeitbefund | II | 1 | ii+vi |
| `zeitbefundRepository.abrechnungZuruecknehmen` | zeitbefund | II | 1 | ii |
| `sonstigeAntraegeRepository.schichtenAbgleichen` | sonstigeAntraege | hors-registre | 5 |  |
| `sonstigeAntraegeRepository.schichtStorniert` | sonstigeAntraege | hors-registre | 3 |  |
| `sonstigeAntraegeRepository.antragLoeschen` | sonstigeAntraege | V | 3 | v |
| `sonstigeAntraegeRepository.antragBearbeiten` | sonstigeAntraege | III | 3 | iii |
| `sonstigeAntraegeRepository.checkinKorrigieren` | sonstigeAntraege | IV | 2 | ii+iii+iv+vi |
| `sonstigeAntraegeRepository.antragWiederherstellen` | sonstigeAntraege | IV | 2 | i+iv |
| `kettenRepository.starten` | ketten | I | 3 | i |
| `kettenRepository.schrittAusfuehren` | ketten | I | 3 | i |
| `kettenRepository.freigeben` | ketten | I | 3 | i |
| `kettenRepository.schrittZurueckziehen` | ketten | I | 2 | i |
| `kettenRepository.abbrechen` | ketten | V | 1 | v |
| `anschlaegeRepository.aendern` | anschlaege | II | 4 | ii |
| `anschlaegeRepository.alsGelesen` | anschlaege | II | 3 | ii |
| `anschlaegeRepository.lesungZuruecknehmen` | anschlaege | II | 2 | ii |
| `bueroRepository.bearbeiten` | buero | IV | 3 | ii+iv |
| `bueroRepository.loeschen` | buero | IV | 2 | ii+iv |
| `bueroRepository.wiederherstellen` | buero | IV | 1 | ii+iv |
| `bueroRepository.pruefungAufheben` | buero | IV | 1 | ii+iv |
| `kontrolleRepository.setzen` | kontrolle | III | 4 | iii |
| `befundRepository.befundAbschliessen` | befund | II | 2 | ii |
| `befundRepository.aufgabeVerknuepfen` | befund | II | 2 | ii |

### PAQUET CET-S3 — 73 portes, 223 fautes

Domaines (entiers, à personne d'autre) : `kraftstoff`, `verwaltung`, `material`, `dateien`, `projekte`, `entscheidung` (repris de K2), `klaerung` (repris de K2), `dokumentregister` (repris de K2), `fgProblem` (repris de K2), `faelle` (repris de K2).  
Migrations : sous-plage 20261108205500-205999 (aucune attendue : un gabarit n'en demande pas). Branche : (B l'ouvre).

| Porte | Domaine | Prérequis | Fautes | Cause au registre |
|---|---|---|---:|---|
| `kraftstoffRepository.lohnabzugAblehnen` | kraftstoff | II | 4 | ii |
| `kraftstoffRepository.chatSenden` | kraftstoff | II | 4 | ii |
| `kraftstoffRepository.belegverlustZuruecknehmen` | kraftstoff | II | 4 | ii+iii |
| `kraftstoffRepository.aufrechnungFreischalten` | kraftstoff | II | 4 | ii |
| `kraftstoffRepository.tuevAbweisen` | kraftstoff | V | 3 | v |
| `kraftstoffRepository.tankbelegDirektLoeschen` | kraftstoff | II | 3 | ii |
| `kraftstoffRepository.rueckzahlungErledigen` | kraftstoff | II | 3 | ii |
| `kraftstoffRepository.freigabeKorrigieren` | kraftstoff | II | 3 | ii |
| `kraftstoffRepository.erinnern` | kraftstoff | II | 3 | ii |
| `kraftstoffRepository.einreichen` | kraftstoff | IV | 3 | ii+iii+iv |
| `kraftstoffRepository.vorschussFehlend` | kraftstoff | II | 2 | ii |
| `kraftstoffRepository.tankbelegWiederherstellen` | kraftstoff | IV | 2 | ii+iv |
| `kraftstoffRepository.tankbelegDirektAnlegen` | kraftstoff | II | 2 | ii+vi |
| `kraftstoffRepository.rueckzahlungWiederOeffnen` | kraftstoff | IV | 2 | ii+iv |
| `kraftstoffRepository.pruefungWiederOeffnen` | kraftstoff | IV | 2 | ii+iv |
| `kraftstoffRepository.lohnabzugStornieren` | kraftstoff | IV | 2 | ii+iv |
| `kraftstoffRepository.doppelbelegFreigeben` | kraftstoff | hors-registre | 2 |  |
| `kraftstoffRepository.doppelVersuchVerwerfen` | kraftstoff | hors-registre | 2 |  |
| `kraftstoffRepository.bewegungStornieren` | kraftstoff | IV | 2 | ii+iv |
| `kraftstoffRepository.belegverlustErfassen` | kraftstoff | IV | 2 | i+ii+iii+iv |
| `kraftstoffRepository.belegErgaenzen` | kraftstoff | IV | 2 | ii+iv |
| `kraftstoffRepository.anfrageWiederOeffnen` | kraftstoff | II | 2 | ii |
| `kraftstoffRepository.ablehnen` | kraftstoff | IV | 2 | i+ii+iii+iv |
| `kraftstoffRepository.lohnabzugBestaetigen` | kraftstoff | IV | 1 | ii+iv |
| `kraftstoffRepository.belegPruefen` | kraftstoff | II | 1 | ii |
| `kraftstoffRepository.belegEinreichen` | kraftstoff | IV | 1 | ii+iv |
| `kraftstoffRepository.annehmen` | kraftstoff | IV | 1 | i+ii+iii+iv |
| `verwaltungRepository.dokumentSpeichern` | verwaltung | II | 5 | ii+iii |
| `verwaltungRepository.dokumentLoeschen` | verwaltung | IV | 5 | ii+iv |
| `verwaltungRepository.urlaubSpeichern` | verwaltung | IV | 4 | ii+iv |
| `verwaltungRepository.urlaubJahrUebernehmen` | verwaltung | V | 4 | v+vi |
| `verwaltungRepository.einsatzFreigabeAnfordern` | verwaltung | V | 4 | ii+v |
| `verwaltungRepository.dokumentTypPflichtUmschalten` | verwaltung | IV | 4 | ii+iv |
| `verwaltungRepository.dokumentPruefen` | verwaltung | IV | 4 | i+ii+iv |
| `verwaltungRepository.dokumentAnfordern` | verwaltung | IV | 4 | i+ii+iv |
| `verwaltungRepository.medizinischOeffnen` | verwaltung | II | 3 | i+ii |
| `verwaltungRepository.kostenLoeschen` | verwaltung | IV | 2 | ii+iv |
| `verwaltungRepository.einsatzFreigabeEntscheiden` | verwaltung | IV | 2 | i+ii+iv |
| `verwaltungRepository.einsatzFreigabeZurueckziehen` | verwaltung | IV | 1 | ii+iv |
| `materialRepository.vorschlagEntscheiden` | material | III | 4 | i+iii |
| `materialRepository.transferBuchen` | material | II | 4 | i+ii |
| `materialRepository.inventarFeld` | material | V | 4 | v |
| `baustellenQrRepository.baustellenQrErzeugen` | material | hors-registre | 4 |  |
| `baustellenQrRepository.baustellenQrEntziehen` | material | hors-registre | 4 |  |
| `materialRepository.verlustBuchen` | material | II | 3 | i+ii+iii |
| `materialRepository.uebergabeBestaetigen` | material | IV | 3 | ii+iii+iv |
| `materialRepository.rueckgabeEntscheiden` | material | V | 3 | ii+iii+iv+v |
| `materialRepository.rueckgabeEinreichen` | material | II | 3 | ii+vi |
| `materialRepository.qrEinzelKategorieSetzen` | material | II | 3 | i+ii |
| `materialRepository.verbrauchZuruecknehmen` | material | II | 2 | i+ii |
| `materialRepository.verbrauchBuchen` | material | II | 2 | ii |
| `dateienRepository.statusSetzen` | dateien | IV | 5 | iv |
| `dateienRepository.fotoVerschieben` | dateien | II | 4 | ii |
| `dateienRepository.wiederherstellen` | dateien | hors-registre | 3 |  |
| `dateienRepository.statusEntfernen` | dateien | II | 3 | ii |
| `dateienRepository.fotoLoeschen` | dateien | IV | 3 | iv |
| `dateienRepository.fotoHinzufuegen` | dateien | IV | 3 | iv |
| `dateienRepository.fotoWiederherstellen` | dateien | II | 2 | ii |
| `projekteRepository.nachtragStatus` | projekte | II | 5 | ii |
| `projekteRepository.varianteVerwerfen` | projekte | II | 4 | ii |
| `projekteRepository.nachtragErfassen` | projekte | II | 4 | ii |
| `projekteRepository.aendern` | projekte | II | 4 | ii |
| `projekteRepository.varianteSpeichern` | projekte | II | 3 | ii |
| `projekteRepository.varianteAnnehmen` | projekte | II | 2 | ii |
| `entscheidungRepository.statusSetzen` | entscheidung | II | 5 | ii |
| `entscheidungRepository.wirkungErfassen` | entscheidung | IV | 4 | iv |
| `entscheidungRepository.korrigieren` | entscheidung | II | 3 | ii |
| `klaerungRepository.abschliessen` | klaerung | II | 5 | ii |
| `klaerungRepository.antworten` | klaerung | II | 4 | ii |
| `dokumentregisterRepository.ficheZuruecknehmen` | dokumentregister | V | 3 | v |
| `dokumentregisterRepository.ablegen` | dokumentregister | V | 3 | v |
| `fgProblemRepository.melden` | fgProblem | II | 3 | ii |
| `faelleRepository.antwortZuruecknehmen` | faelle | hors-registre | 3 |  |

### LES 22 PORTES « À COMBLER » DU REGISTRE QUI NE PORTENT PLUS AUCUNE FAUTE

Motif mesuré : le juge ne leur rend plus aucun geste en « aucune recette » ni en « essai interdit sans ancre ». Elles ne vont à aucun paquet ; CET les sort du registre au prochain balayage, une par une, avec ce motif.

`aktenRepository.setzen` (V), `anschlaegeRepository.migriereVomLegacy` (V), `befundRepository.aufgabeTrennen` (V), `befundRepository.befundWiedereroeffnen` (V), `befundRepository.befundZuruecknehmen` (V), `dokumentAblage.entwurfAnlegen` (V), `dokumentAblage.speichern` (V), `dokumentregisterRepository.ablegenViele` (V), `dokumentregisterZeigerRepository.zeigerSetzenViele` (V), `durchfuehrungRepository.setzen` (III), `fahrgemeinschaftenRepository.stornoKaskade` (V), `fgVorschlagRepository.entfernen` (I), `kettenRepository.schrittWiederholen` (V), `materialRepository.nichtErhaltenZuruecknehmen` (V), `notationRepository.bewertungEinmalig` (V), `notationRepository.puenktlichkeitStornieren` (IV), `notificationsRepository.sendeAlle` (V), `notificationsRepository.zurueckziehen` (V), `notificationsRepository.zurueckziehenAlle` (V), `rueckRepository.abwesenheitAbgleichen` (V), `verwaltungRepository.dokumentAblaufMelden` (V), `woerterbuchRepository.vorschlagen` (V)

### LES 11 PORTES « PAR DESSEIN » QUI PORTENT ENCORE DES FAUTES

Elles ont déjà leur motif au registre (non jouables par dessein) : aucun paquet ne les prend. Leurs 26 fautes sont des gestes du Drehbuch qui visent une porte qu'on ne joue pas à l'écran ; c'est au Drehbuch (K9) de les marquer, pas au catalogue.

`dateienRepository.baustelleArchivieren` (4), `bestaetigungRepository.bloeckeVerschieben` (4), `notationRepository.regelnZuruecksetzen` (3), `fuhrparkRepository.mitarbeiterEntfernt` (3), `faelleRepository.entfernenWo` (3), `unterkunftRepository.mitarbeiterEntfernt` (2), `statistikRepository.zuordnungenZuruecksetzen` (2), `dokumentationRepository.monatArchivieren` (2), `materialRepository.mitarbeiterEntfernt` (1), `fahrgemeinschaftenRepository.mitarbeiterEntfernt` (1), `fahrgemeinschaftRepository.mitarbeiterEntfernt` (1)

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
| S1 | session_01QsPGFFptWHQCrXszesbBZb | W21-W23 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:16 Berlin), attend la confirmation d'authenticité de le propriétaire ; ses lots ont été réattribués à S2 sans que la question soit tranchée |
| S2 | session_013eQac4bwswE6U2yuCpQLcv | W24-W26 | a accepté son brief au lancement ; active (W21 à W26 rendus ; sur les 3 renvoyés, puis W27 à W29) |
| S3 | session_019bpqJPCAhQXBE7FTSBkuha | W27-W29 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) ; ses lots ont été donnés à S2 sans que la question soit tranchée |
| S4 | session_0184JM5BDtujELYeDRXxagXt | W30-W32 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) |
| S5 | session_013zD84q9TByT5G7VFCv7TY7 | W33-W35 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) |
| S6 | session_013ozgdGvjoNQkFyz756zmWS | W36-W38, FAM | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:18 Berlin) |
| S7 | session_01V4A9gdgixoGjaSnUoS3VyP | R1, R2 | JAMAIS CONFIRMÉE PAR L'UTILISATEUR — bloquée depuis son lancement (13.10, 01:26 Berlin) |

CET n'archive une session que sur un mot de le propriétaire ; à l'archivage, son état reste écrit « jamais confirmée par l'utilisateur », jamais « lots repris ailleurs ». Quand S2 se libère, elle prend le lot suivant de la file, dans l'ordre de ce fichier, sur décision de la coordination, et CET l'écrit ici.

**LA FILE EST VIDE, ET C'EST POUR CELA QUE CE FICHIER N'EST PLUS L'OUTIL DE TRAVAIL (CET, 14.10).** Tous les lots
de ce tableau — W21 à W38, R1, R2, FAM — sont rendus, relus et posés ou actés. Il ne reste AUCUN lot attribuable :
les 378 portes à combler ne se découpent plus en lots de douze, parce qu'aucune n'est libre. Le plan qui les porte
est `PLAN-COMBLEMENT.md`, groupé par PRÉREQUIS et non par lots, et c'est lui qu'il faut lire pour savoir ce qui se
produit et quand. Ce fichier-ci garde deux rôles et deux seulement : l'HISTOIRE de ce qui a été produit, et l'ÉTAT
DES SESSIONS ci-dessous, qui reste ouvert tant que le propriétaire n'a pas tranché.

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
