# LAUF 4 · la deuxième famille du juge d'écran : « essai interdit sans ancre d'action »

Relevé du lot K12 le 12.10.2026, sur `origin/v2-socle` à `3b96d032b`, par
`TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs`. 1 461 gestes fautifs, 505 portes.

## Ce que la mesure change à la façon de s'y prendre

**Les 1 461 fautifs sont TOUS des essais engendrés** (leur id porte `#kontrolle`) : aucun geste de
scénario écrit à la main n'est en cause. Deux familles de contrôle en font 955 à elles seules :
`falscher-akteur` (491) et `recht-entzogen` (464) ; viennent ensuite `monat-zu` (150),
`ohne-grund` (120) et `veraltet` (119).

**Le levier n'est pas une ancre par porte.** Groupées par porte, les fautes se répartissent à plat :
505 portes pour 1 461 fautes, au plus CINQ par porte. Poser une ancre par porte fermerait donc
trois gestes en moyenne, pour 505 ouvrages.

**Le levier est l'HÉRITAGE, et il ferme les deux tiers d'un coup.** Pour 328 de ces 505 portes,
l'ancre EXISTE DÉJÀ : un geste de scénario du même Drehbuch joue la même porte et porte son
`rezept.anker`, ses `rezept.schritte` ou sa `rezept.familie`. L'essai interdit, lui, ne l'hérite
pas. Six portes de plus ont leur ancre au registre de couverture, par la fonction qui les nomme.

| Ce qu'il y a à faire | Portes | Gestes qui tombent | Où |
|---|---|---|---|
| **Rien à poser : faire HÉRITER l'essai engendré de l'ancre du geste de scénario qui joue la même porte** | 328 | **959** | le générateur des essais (lot K4) |
| Faire hériter de l'ancre de la fonction du registre qui nomme la porte | 6 | 12 | le même générateur, seconde source |
| Ancre à poser pour de bon : aucune n'existe nulle part | 171 | 490 | les lots des jours, par module |

**971 des 1 461 (66 %) se ferment donc sans toucher à un seul écran**, par une règle d'héritage
écrite une fois dans le générateur. Les 490 qui restent sont du vrai travail, et les voici rangés
par module pour qu'un lot en prenne un d'un coup.

## Les 171 portes sans aucune ancre connue, par module

| Module | Portes | Gestes | Jours touchés |
|---|---|---|---|
| `verwaltung` | 12 | 41 | 7 |
| `zeitbefund` | 8 | 29 | 7 |
| `koordination` | 8 | 23 | 5 |
| `notation` | 9 | 21 | 4 |
| `notifications` | 6 | 18 | 2 |
| `fahrgemeinschaften` | 6 | 17 | 7 |
| `unterkunftEntscheidung` | 4 | 17 | 4 |
| `nichtkonformitaeten` | 5 | 17 | 6 |
| `dossier` | 8 | 16 | 1 |
| `ketten` | 6 | 16 | 1 |
| `auditMappe` | 5 | 16 | 1 |
| `sonstigeAntraege` | 4 | 15 | 4 |
| `dokument` | 7 | 15 | 4 |
| `dokumentregisterZeiger` | 5 | 15 | 2 |
| `befund` | 4 | 15 | 2 |
| `material` | 4 | 13 | 6 |
| `dateien` | 4 | 12 | 3 |
| `lnManagement` | 5 | 12 | 5 |
| `lnPostfach` | 3 | 11 | 2 |
| `chat` | 5 | 10 | 3 |
| `dokumentation` | 5 | 10 | 1 |
| `lnDossier` | 2 | 9 | 3 |
| `buero` | 2 | 9 | 2 |
| `distanz` | 4 | 9 | 2 |
| `dokumentregister` | 3 | 8 | 2 |
| `fahrgemeinschaft` | 3 | 8 | 4 |
| `lohn` | 2 | 8 | 3 |
| `unterkunftZahlung` | 3 | 8 | 3 |
| `anschlaege` | 2 | 7 | 2 |
| `todo` | 2 | 7 | 1 |
| `rechnung` | 2 | 6 | 4 |
| `woerterbuch` | 3 | 6 | 1 |
| `faelle` | 2 | 5 | 2 |
| `lohnKlaerung` | 1 | 5 | 2 |
| `rueck` | 2 | 4 | 2 |
| `lehren` | 2 | 4 | 1 |
| `fgVorschlag` | 1 | 3 | 3 |
| `projekte` | 1 | 3 | 3 |
| `planung` | 1 | 2 | 2 |
| `barem` | 1 | 2 | 2 |
| `kanal` | 1 | 2 | 1 |
| `unterkunft` | 1 | 2 | 6 |
| `bestaetigung` | 1 | 2 | 3 |
| `datencenter` | 1 | 2 | 3 |
| `unterkunftZuordnung` | 1 | 2 | 3 |
| `durchfuehrung` | 1 | 2 | 4 |
| `lnAnfrage` | 1 | 2 | 1 |
| `dokumentkatalog` | 1 | 2 | 2 |
| `unterkunftVertrag` | 1 | 2 | 3 |

## Les portes, nommées

**verwaltung** (41 gestes) : verwaltungRepository.dokumentAnfordern, verwaltungRepository.dokumentTypEndgueltigLoeschen, verwaltungRepository.dokumentTypWiederherstellen, verwaltungRepository.dokumentWiederherstellen, verwaltungRepository.kostenWiederherstellen, verwaltungRepository.psaArtikelLoeschen, verwaltungRepository.psaArtikelWiederherstellen, verwaltungRepository.psaBestellungWiederherstellen, verwaltungRepository.schulungWiederherstellen, verwaltungRepository.uebertragVerfallBuchen, verwaltungRepository.urlaubStornieren, verwaltungRepository.urlaubVorlageEntfernen

**zeitbefund** (29 gestes) : zeitbefundRepository.abrechnungSetzen, zeitbefundRepository.abrechnungZuruecknehmen, zeitbefundRepository.abwesenheitEintragen, zeitbefundRepository.abwesenheitZuruecknehmen, zeitbefundRepository.durchfuehrungSetzen, zeitbefundRepository.korrekturAlsGelesen, zeitbefundRepository.korrigieren, zeitbefundRepository.qualifizierungZuruecknehmen

**koordination** (23 gestes) : koordinationRepository.berichtAnlageEntfernen, koordinationRepository.berichtGelesen, koordinationRepository.berichtStatusSetzen, koordinationRepository.entscheidungAblehnen, koordinationRepository.entscheidungAufschubZuruecknehmen, koordinationRepository.entscheidungSchliessen, koordinationRepository.entscheidungVertagen, koordinationRepository.entscheidungZuruecknehmen

**notation** (21 gestes) : notationRepository.bewertungEinmalig, notationRepository.bewertungZuruecknehmen, notationRepository.ereignisEntscheiden, notationRepository.puenktlichkeitBuchen, notationRepository.puenktlichkeitStornieren, notationRepository.regelnSpeichern, notationRepository.regelnZuruecksetzen, notationRepository.stellungnahmeLoeschen, notationRepository.stellungnahmeStatus

**notifications** (18 gestes) : notificationsRepository.ablehnungGrundKorrigieren, notificationsRepository.erinnern, notificationsRepository.letzteLesemarkierungZuruecknehmen, notificationsRepository.markAlleGelesen, notificationsRepository.zurueckziehen, notificationsRepository.zurueckziehenAlle

**fahrgemeinschaften** (17 gestes) : fahrgemeinschaftenRepository.aktualitaetPruefen, fahrgemeinschaftenRepository.fahrerAusgefallen, fahrgemeinschaftenRepository.fahrerZurueck, fahrgemeinschaftenRepository.mitarbeiterEntfernt, fahrgemeinschaftenRepository.statusSetzen, fahrgemeinschaftenRepository.stornoKaskade

**unterkunftEntscheidung** (17 gestes) : unterkunftEntscheidungRepository.entscheidungZuruecknehmen, unterkunftEntscheidungRepository.kandidatEntfernen, unterkunftEntscheidungRepository.rueckblickSetzen, unterkunftEntscheidungRepository.schrittSetzen

**nichtkonformitaeten** (17 gestes) : nichtkonformitaetenRepository.erklaerungAnfordern, nichtkonformitaetenRepository.erklaerungZurueckziehen, nichtkonformitaetenRepository.korrekturMelden, nichtkonformitaetenRepository.massnahmeZurueckziehen, nichtkonformitaetenRepository.wiedereroeffnen

**dossier** (16 gestes) : dossierRepository.abgleichen, dossierRepository.anlegen, dossierRepository.aufschieben, dossierRepository.entscheiden, dossierRepository.ketteVermerken, dossierRepository.loesungBestaetigen, dossierRepository.weitergeben, dossierRepository.wiederOeffnen

**ketten** (16 gestes) : kettenRepository.freigeben, kettenRepository.schrittAusfuehren, kettenRepository.schrittWiederholen, kettenRepository.schrittZurueckziehen, kettenRepository.starten, kettenRepository.vorbereiten

**auditMappe** (16 gestes) : auditMappeRepository.befundSetzen, auditMappeRepository.gleisSetzen, auditMappeRepository.umfangSetzen, auditMappeRepository.wiederherstellen, auditMappeRepository.zurueckziehen

**sonstigeAntraege** (15 gestes) : sonstigeAntraegeRepository.antragLoeschen, sonstigeAntraegeRepository.antragWiederherstellen, sonstigeAntraegeRepository.genehmigungZuruecknehmen, sonstigeAntraegeRepository.tauschKollegeAntwortZuruecknehmen

**dokument** (15 gestes) : dokumentAblage.entwurfAnlegen, dokumentAblage.exportieren, dokumentAblage.geteilt, dokumentAblage.rueckgabe, dokumentAblage.speichern, dokumentAblage.versionAnlegen, dokumentAblage.zustand

**dokumentregisterZeiger** (15 gestes) : dokumentregisterZeigerRepository.vorschlagVerwerfen, dokumentregisterZeigerRepository.zeigerSchliessen, dokumentregisterZeigerRepository.zeigerSetzen, dokumentregisterZeigerRepository.zeigerSetzenViele, dokumentregisterZeigerRepository.zeigerWiederOeffnen

**befund** (15 gestes) : befundRepository.aufgabeVerknuepfen, befundRepository.befundAbschliessen, befundRepository.befundWiedereroeffnen, befundRepository.befundZuruecknehmen

**material** (13 gestes) : materialRepository.bewegungenLeeren, materialRepository.verbrauchBuchen, materialRepository.verbrauchZuruecknehmen, materialRepository.verbrauchsartSetzen

**dateien** (12 gestes) : dateienRepository.fotoLoeschen, dateienRepository.fotoVerschieben, dateienRepository.fotoWiederherstellen, dateienRepository.statusSetzen

**lnManagement** (12 gestes) : lnManagementRepository.dateiWiederherstellen, lnManagementRepository.tankbelegDateiLoeschen, lnManagementRepository.tankbelegMehrfachZuordnen, lnManagementRepository.tankbelegZuordnungFreigeben, lnManagementRepository.tankbelegZuordnungVerwerfen

**lnPostfach** (11 gestes) : lnPostfachRepository.ausnahmeSetzen, lnPostfachRepository.ausnahmeZuruecknehmen, lnPostfachRepository.erwartungZuruecknehmen

**chat** (10 gestes) : chatRepository.abteilungPosteingang, chatRepository.archivieren, chatRepository.bloeckeVerschieben, chatRepository.lesungZuruecknehmen, chatRepository.reaktivieren

**dokumentation** (10 gestes) : dokumentationRepository.archivMitBelegen, dokumentationRepository.archivieren, dokumentationRepository.monatArchivieren, dokumentationRepository.postfachArchiv, dokumentationRepository.senden

**lnDossier** (9 gestes) : lnDossierRepository.phaseSetzen, lnDossierRepository.phaseZuruecknehmen

**buero** (9 gestes) : bueroRepository.konditionEntfernen, bueroRepository.wiederherstellen

**distanz** (9 gestes) : distanzRepository.adresseGeaendert, distanzRepository.entfernenWo, distanzRepository.setzen, distanzRepository.setzenViele

**dokumentregister** (8 gestes) : dokumentregisterRepository.ablegen, dokumentregisterRepository.ablegenViele, dokumentregisterRepository.ficheZuruecknehmen

**fahrgemeinschaft** (8 gestes) : fahrgemeinschaftRepository.aendern, fahrgemeinschaftRepository.fahrerZurueck, fahrgemeinschaftRepository.mitarbeiterEntfernt

**lohn** (8 gestes) : lohnRepository.konditionenZuruecknehmen, lohnRepository.vmaRegelSetzen

**unterkunftZahlung** (8 gestes) : unterkunftZahlungRepository.klaerung, unterkunftZahlungRepository.planErzeugen, unterkunftZahlungRepository.planen

**anschlaege** (7 gestes) : anschlaegeRepository.lesungZuruecknehmen, anschlaegeRepository.loeschen

**todo** (7 gestes) : todoRepository.aufgabeErinnerungenSenden, todoRepository.aufgabeErinnerungenZuruecknehmen

**rechnung** (6 gestes) : rechnungRepository.ablehnen, rechnungRepository.vorschlagWiederherstellen

**woerterbuch** (6 gestes) : woerterbuchRepository.ablehnen, woerterbuchRepository.annehmen, woerterbuchRepository.vorschlagen

**faelle** (5 gestes) : faelleRepository.antworten, faelleRepository.entfernenWo

**lohnKlaerung** (5 gestes) : lohnKlaerungRepository.verwerfenZuruecknehmen

**rueck** (4 gestes) : rueckRepository.abwesenheitAbgleichen, rueckRepository.zuruecknehmen

**lehren** (4 gestes) : lehrenRepository.lehreSchreiben, lehrenRepository.lehreWiederoeffnen

**fgVorschlag** (3 gestes) : fgVorschlagRepository.entfernen

**projekte** (3 gestes) : projekteRepository.varianteVerwerfen

**planung** (2 gestes) : planungRepository.vormerkenWeek

**barem** (2 gestes) : baremRepository.wechseln

**kanal** (2 gestes) : kanalRepository.pinnen

**unterkunft** (2 gestes) : unterkunftRepository.tagSetzen

**bestaetigung** (2 gestes) : bestaetigungRepository.bloeckeVerschieben

**datencenter** (2 gestes) : datencenterRepository.einstellungenSpeichern

**unterkunftZuordnung** (2 gestes) : unterkunftZuordnungRepository.aendern

**durchfuehrung** (2 gestes) : durchfuehrungRepository.sakraMeldung

**lnAnfrage** (2 gestes) : lnAnfrageRepository.erledigen

**dokumentkatalog** (2 gestes) : dokumentkatalogRepository.katalogBeobachten

**unterkunftVertrag** (2 gestes) : unterkunftVertragRepository.aendern

## La règle d'héritage, écrite une fois

Un essai engendré sur la porte P est une variante d'un geste qui joue P : le mauvais acteur, le
droit retiré, le mois clos et le motif manquant passent tous par LE MÊME bouton que le bon acteur.
Son ancre d'action est donc celle du geste de scénario de P, et elle ne se redevine pas. Deux
sources, dans cet ordre :

1. le Drehbuch du LAUF 4 : le premier geste non engendré dont `tor` vaut P, et son
   `rezept.anker`, sinon ses `rezept.schritte`, sinon sa `rezept.familie` ;
2. le registre de couverture `src/diagnose/seiten-abdeckung.json` : la fonction dont la colonne
   `tore` contient P, et son `anker`.

Ce que l'essai NE peut pas hériter, et qui reste à écrire pour lui : `eingabe.basis` (la table ou
la rpc pour l'essai par la base), que le juge réclame séparément dans sa propre famille.
