# Catalogue des Abläufe rassemblé (ABL, 16.12.2026)

> GÉNÉRÉ par `scripts/ablaeufe-1216/rassembler.mjs` — ne pas modifier à la main. Format du catalogue : `docs/ablaeufe-1216/FORMAT.md`.

Dissections rassemblées : **D1, D2, D3, D4, D5, D6**. Pas encore livrées : aucune — leur part du code reste couverte par le scan (quelle « scanner »).

## Totaux

|  | nombre |
|---|---|
| gestes des dissections (ids uniques) | 1804 |
| Schritte du catalogue (un geste = un Schritt) | 1380 |
| … dont tirés d'une dissection | 1329 |
| … dont tirés du scan | 51 |
| Schritte de paie (titre seul, gris) | 16 |
| Abläufe (un profil chacun) | 539 |
| gestes du système (pas un Schritt) | 196 |
| gestes sans écran de l'app (pas un Schritt) | 262 |
| préférences d'appareil (techniques, pas un Schritt) | 1 |
| reprises d'un geste par un second Ablauf (citées, pas recopiées) | 176 |

## Décompte par profil

| profil | Schritte | Abläufe |
|---|---|---|
| master | 17 | 9 |
| chefin | 138 | 70 |
| teamleiter | 80 | 30 |
| einsatzleiter | 371 | 146 |
| statistiker | 27 | 9 |
| kraftstoff | 57 | 13 |
| fuhrpark | 25 | 5 |
| verwaltung | 139 | 59 |
| lohn | 16 | 9 |
| material | 47 | 12 |
| lnb | 82 | 26 |
| projektmanager | 40 | 14 |
| unterkunft | 50 | 11 |
| fahrgemeinschaft | 22 | 6 |
| qm | 31 | 13 |
| mitarbeiter | 247 | 100 |
| jedes | 7 | 7 |

## Par source

| source | Schritte |
|---|---|
| D1 | 459 |
| D2 | 225 |
| D3 | 208 |
| D4 | 379 |
| D5 | 57 |
| D6 | 1 |
| scanner | 51 |

## Écarts scanner ↔ dissections (tranchés)

Le scan voit 457 gestes. **370** sont repris par une dissection (une ligne de leur fonction est citée).

### Du scan, classés techniques ou lectures par une dissection : 36 — TRANCHÉ : hors catalogue (la dissection a lu le code et dit pourquoi)

| geste du scan | fonction | dissection | raison de la dissection |
|---|---|---|---|
| `src/legacy/App.jsx:1808` | abgleichen | D1 | mécanisme partagé d'écriture KV (sSet + gestion de collision ; projectionStillNeuLegen réécrit en silence une clé de projection après collision) — le geste métier est chez l'écran appelant |
| `src/legacy/App.jsx:2086` | setAnwesen | D1 | setter state:anwesen (unitaire → zeitbefundRepository ; sinon spiegelSchreiben) — geste chez l'appelant |
| `src/modules/anschlaege/repository.js:441` | migriereVomLegacy | D2 | Migration unique et idempotente de state:brett/state:brettack vers les Anschläge au démarrage (src/legacy/App.jsx:1517 bootVorab, après le profil par aufAkteur l.465) avec Verlauf legacy_migriert : a… |
| `src/modules/antraege/repository.js:1248` | antragLoeschen | D4 | porte sans appelant : aucun écran n'appelle sa.antragLoeschen (git grep) — écriture morte, la corbeille ne se remplit jamais |
| `src/modules/bestaetigung/repository.js:1126` | vor | D1 | semis démo (seedeDemoBestaetigung) : conf2, warueck, planungsfaelle, erinner |
| `src/modules/dateien/repository.js:743` | seedeDemoDateien | D4 | seedeDemoDateien : binaires, photos et statuts de DÉMO (idempotent), pas un geste métier. |
| `src/modules/datencenter/registerRepository.js:230` | ablegen | D4 | porte partagée du registre ; son seul appelant d'app est hors lot (src/modules/projektierung/ablage.js:264) |
| `src/modules/einsatzsteuerung/repository.js:255` | entfernenWo | D1 | démo/prüfdaten : purge du semis (faelleRepository.entfernenWo, distanzRepository.entfernenWo : seuls appelants) (mot tapé PURGIEREN), master seul |
| `src/modules/einsatzsteuerung/repository.js:432` | entfernenWo | D1 | démo/prüfdaten : purge du semis (faelleRepository.entfernenWo, distanzRepository.entfernenWo : seuls appelants) (mot tapé PURGIEREN), master seul |
| `src/modules/einsatzsteuerung/saat.js:626` | personalakteSaen | D1 | démo/prüfdaten : pièce Personalakte au format ancien (semis/purge), master seul |
| `src/modules/einsatzsteuerung/saat.js:644` | personalaktePurgieren | D1 | démo/prüfdaten : pièce Personalakte au format ancien (semis/purge), master seul |
| `src/modules/koordination/repository.js:2092` | vor | D1 | démo : seedeDemoKoordination écrit les todos/ziele/berichte de démonstration (App.jsx:1473/3009) |
| `src/modules/ln/kanalRepository.js:184` | alsGelesen | D2 | Marque « lu » (gelesenVon) à l'ouverture du canal : alimente le badge non-lus, préférence d'affichage par lecteur. |
| `src/modules/ln/klaerung.js:67` | fragen | D2 | Écriture de state:lnklaerung et Verlauf klaerung_gefragt : porte du geste ln.klaerungFragen (lot ln1, EintragKarte.jsx:287). |
| `src/modules/ln/klaerung.js:117` | antworten | D2 | Écriture de la réponse et Verlauf klaerung_beantwortet : porte du geste durchfuehrung.klaerungAntworten (Einsatzleitung, DurchfuehrungBoard), garde torWache je antworten → durchfuehrung (klaerung.js:… |
| `src/modules/ln/klaerung.js:146` | abschliessen | D2 | Écriture de la décision finale et Verlauf klaerung_abgeschlossen : porte du geste ln.klaerungAbschliessen (lot ln1, EintragKarte.jsx:267). |
| `src/modules/ln/klaerung.js:187` | vor | D2 | Semis de démonstration de deux Klärungen (une ouverte, une close). |
| `src/modules/ln/managementRepository.js:1511` | t | D2 | Semis de démonstration (state:ln, aperçus file:, Tankbelege state:fuelreq/state:tankbelegzuordnung, Verlauf de démo, canal Sakra) : aucune valeur métier. |
| `src/modules/ln/repository.js:436` | spiegleLnRec | D2 | Miroir best-effort du rec v1 vers leistungsnachweise.v2kv/status (Supabase .update) en backend tables ; appelé par einreichen/entfernen, managementRepository, lnDrehen : aucune valeur métier propre, … |
| `src/modules/ln/repository.js:500` | tagVon | D2 | Seed démo (seedLnVorschau file:<id>, seedeDemoLn state:ln) appelé par src/legacy/App.jsx:1464 et :3000 en mode démo : aucune valeur métier. |
| `src/modules/notifications/repository.js:853` | entfernen | D4 |  |
| `src/modules/notifications/repository.js:899` | schreiben | D4 |  |
| `src/modules/notifications/repository.js:977` | schreiben | D4 |  |
| `src/modules/notifications/repository.js:1038` | schreiben | D4 |  |
| `src/modules/projekte/repository.js:381` | aendern | D2 | aendern(id, patch) : porte partagée de state:projekte (patch fonction de l'état relu, refus des prix/Soll < 0, rien si identique, Verlauf projekt_geaendert l.400). Les gestes sont chez les appelants … |
| `src/modules/projektierung/repository.js:311` | speichern | D2 | Porte speichern partagée (sSet dossier puis index, logEreignis Verlauf projektierung) ; le geste est chez l'appelant projektierung.dossierSpeichern (lot projektierung2, ProjektierungBereich.jsx:290).… |
| `src/modules/projektierung/repository.js:367` | loeschen | D2 | Porte loeschen partagée (dossier vidé puis index) ; geste chez l'appelant projektierung.dossierLoeschen (lot projektierung2, ProjektierungBereich.jsx:716). |
| `src/modules/projektierung/repository.js:402` | indexNeuAufbauen | D2 | Porte indexNeuAufbauen (réparation dérivée de l'index) ; appelée par la technique projektierung.tech.indexNeuAufbauen (lot projektierung2, ProjektierungBereich.jsx:720). |
| `src/modules/projektierung/repository.js:432` | regelwerkSpeichern | D2 | Portes regelwerkSpeichern / regelwerkZuruecksetzen (Hausregeln, KV) ; geste chez l'appelant projektierung.hausregelnAendern (lot projektierung2, ProjektierungBereich.jsx:729/743/750 et :734). |
| `src/modules/projektierung/repository.js:459` | regelwerkZuruecksetzen | D2 | Portes regelwerkSpeichern / regelwerkZuruecksetzen (Hausregeln, KV) ; geste chez l'appelant projektierung.hausregelnAendern (lot projektierung2, ProjektierungBereich.jsx:729/743/750 et :734). |
| `src/modules/smart/woerterbuchRepository.js:82` | vorschlagen | D4 | vorschlagen : écriture définie mais sans appelant dans l'app (seulement le jeu de démo src/lib/demo/smart.demodata.js:185) ; aucun bouton ne propose un mot |
| `src/modules/tagesbericht/dialogRepository.js:101` | punkteOffen | D2 | tagesbericht_gf_punkte_offen : liste des points ouverts, lue à l'ouverture de NurLesen.jsx:19 et de « Offene Punkte » (hooks.js usePunkteOffen) ; la RPC est volatile (dialog.sql:908) parce qu'elle ra… |
| `src/modules/tagesbericht/repository.js:204` | stammSchreiben | D2 | Porte partagée tagesbericht_stamm_schreiben (useStamm.schreiben) : le geste est chez l'appelant, tagesbericht.stammSpeichern (StammEditor.jsx:165, lot tagesbericht2) ; aussi utilisée par vertretungRa… |
| `src/modules/tagesbericht/repository.js:308` | auftragAnlegen | D2 | Porte partagée des Aufträge (tagesbericht_auftrag_anlegen / _uebernehmen) : les gestes sont chez les appelants du lot tagesbericht1 — tagesbericht.auftragSenden (auftragDienst.js:64-65), tagesbericht… |
| `src/modules/tagesbericht/repository.js:327` | meinZwillingProfilLesen | D2 | zwilling_mein_zwilling_spiegeln (supabase/migrations/20261213731000_q2_mein_zwilling_profil.sql:267) : miroir des faits (zwilling_fakten) juste avant la lecture de Mein Zwilling — projection techniqu… |
| `src/modules/tagesbericht/repository.js:337` | auftragUebernehmen | D2 | Porte partagée des Aufträge (tagesbericht_auftrag_anlegen / _uebernehmen) : les gestes sont chez les appelants du lot tagesbericht1 — tagesbericht.auftragSenden (auftragDienst.js:64-65), tagesbericht… |

### Du scan, dans le périmètre d'une dissection livrée mais absents d'elle : 14 — TRANCHÉ : gardés tels que le scan les donne (quelle « scanner »), rien ne se perd

| geste du scan | fonction | écran | profil (scan) | dissection |
|---|---|---|---|---|
| `src/lib/erfahrung/repository.js:186` | lehreSchliessen | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:501` | teamleiter | D5 |
| `src/lib/erfahrung/repository.js:217` | lehreWiederoeffnen | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:507` | teamleiter | D5 |
| `src/lib/ketten/repository.js:773` | freigeben | `src/modules/ketten/components/ErsatzKetteHost.jsx:243` | einsatzleiter | D5 |
| `src/lib/ketten/repository.js:836` | starten | `src/modules/ketten/components/ErsatzKetteHost.jsx:279` | einsatzleiter | D5 |
| `src/lib/ketten/repository.js:969` | schrittWiederholen | `src/modules/ketten/components/ErsatzKetteHost.jsx:241` | einsatzleiter | D5 |
| `src/lib/ketten/repository.js:1088` | abbrechen | `src/modules/ketten/components/ErsatzKetteHost.jsx:267` | einsatzleiter | D5 |
| `src/modules/antraege/repository.js:1855` | seedeDemoSonstigeAntraege | `src/legacy/App.jsx:1475` | verwaltung | D4 |
| `src/modules/kraftstoff/lexofficeStatus.js:225` | lexofficeWiederBereit | `src/modules/kraftstoff/components/LexofficeStatus.jsx:185` | kraftstoff | D3 |
| `src/modules/kraftstoff/lexofficeStatus.js:241` | lexofficeBearbeiten | `src/modules/kraftstoff/components/LexofficeStatus.jsx:155` | kraftstoff | D3 |
| `src/modules/material/repository.js:3782` | lesen | `src/legacy/App.jsx:4434` | material | D3 |
| `src/modules/notifications/repository.js:2583` | senden | `src/modules/dispoteam/komm/MaFaden.jsx:78` | mitarbeiter | D4 |
| `src/modules/tagesbericht/netzVorschlaege.js:423` | verlauf | `src/modules/tagesbericht/components/AutopilotTeile1215.jsx:19` | jedes | D2 |
| `src/modules/unterkunft/papierkorb1224.js:44` | hausInDenKorb | `src/modules/einsatzsteuerung/components/SaatPanel.jsx:247` | unterkunft | D3 |
| `src/modules/zwillingRegler/verhalten/vorhersageRepository.js:36` | festhalten | `src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx:32` | master | D5 |

### Du scan, hors des dissections livrées : 37 — TRANCHÉ : gardés du scan jusqu'à la dissection qui les couvre

| en attente de | gestes |
|---|---|
| hors périmètre | 37 |

### Des dissections, absents du scan : 1344 — TRANCHÉ : gardés (la dissection a lu le code ; le scan est mécanique)

| geste | fichier:ligne | dissection | pourquoi le scan ne le voit pas | dans le catalogue |
|---|---|---|---|---|
| app.wocheAnlegen | `src/legacy/App.jsx:2598` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.wocheKopieren | `src/legacy/App.jsx:2666` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.sharepointImportieren | `src/legacy/App.jsx:2937` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.einsatzplanungEntfernen | `src/legacy/App.jsx:2949` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichttauschEintragen | `src/legacy/App.jsx:5049` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.passwortAendern | `src/legacy/App.jsx:3602` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.dossierWiederOeffnen | `src/legacy/App.jsx:4936` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.assistentPlanSchreiben | `src/legacy/App.jsx:5989` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.assistentPlanZuruecknehmen | `src/legacy/App.jsx:5994` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.assistentMeldungSenden | `src/legacy/App.jsx:5977` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.woerterbuchAnnehmen | `src/legacy/App.jsx:6009` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.woerterbuchAblehnen | `src/legacy/App.jsx:6010` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.josanTuerHandeln | `src/legacy/App.jsx:6171` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.josanFragePlanTuer | `src/legacy/App.jsx:11217` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.wocheAbrechnen | `src/legacy/App.jsx:6418` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.istZeitBestaetigen | `src/legacy/App.jsx:6441` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.istZeitAblehnen | `src/legacy/App.jsx:6451` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kastenAnlegen | `src/legacy/App.jsx:8143` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kastenAmTagAnlegen | `src/legacy/App.jsx:8350` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.baustellenNameSetzen | `src/legacy/App.jsx:8753` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.baustellenAdresseSetzen | `src/legacy/App.jsx:8775` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.rechnungsNrSetzen | `src/legacy/App.jsx:10001` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kastenHinweisSetzen | `src/legacy/App.jsx:9995` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kastenEigentumSetzen | `src/legacy/App.jsx:9274` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.tagAktivieren | `src/legacy/App.jsx:8833` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtenAnlegen | `src/legacy/App.jsx:8329` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.sollbesetzungSpeichern | `src/legacy/App.jsx:8343` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.tagesMarkeSetzen | `src/legacy/App.jsx:8349` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zeileVerschieben | `src/legacy/App.jsx:9443` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtFeldSetzen | `src/legacy/App.jsx:9327` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kundeMerken | `src/legacy/App.jsx:7154` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtStatusSetzen | `src/legacy/App.jsx:9327` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.personenZeileHinzufuegen | `src/legacy/App.jsx:9494` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtZelleSetzen | `src/legacy/App.jsx:9788` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kontingentFreigeben | `src/legacy/App.jsx:9712` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.arbzgAusnahmeSetzen | `src/legacy/App.jsx:9712` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.mitAutoSetzen | `src/legacy/App.jsx:9788` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zelleLeeren | `src/legacy/App.jsx:9843` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnwBuchstabeSetzen | `src/legacy/App.jsx:9294` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtZusatzSetzen | `src/legacy/App.jsx:9184` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtZusatzKopieren | `src/legacy/App.jsx:9203` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtNachweisSetzen | `src/legacy/App.jsx:9245` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialPositionHinzufuegen | `src/legacy/App.jsx:9853` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialPositionSetzen | `src/legacy/App.jsx:9861` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialPositionLoeschen | `src/legacy/App.jsx:9884` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.tagDuplizieren | `src/legacy/App.jsx:8244` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.aenderungUebertragen | `src/legacy/App.jsx:8201` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.duplizierenRueckgaengig | `src/legacy/App.jsx:8314` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kastenDuplizieren | `src/legacy/App.jsx:8538` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtLoeschen | `src/legacy/App.jsx:8421` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.baustellenZeileLoeschen | `src/legacy/App.jsx:8699` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.baustelleLoeschen | `src/legacy/App.jsx:8699` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.teamVomVortag | `src/legacy/App.jsx:7949` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kandidatEinplanen | `src/legacy/App.jsx:7979` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.vorschlagUebernehmen | `src/legacy/App.jsx:8034` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.planungsassistentUebernehmen | `src/legacy/App.jsx:11325` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.planungsassistentZuruecknehmen | `src/legacy/App.jsx:11330` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.planungsassistentKastenAnlegen | `src/legacy/App.jsx:11338` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.planungsassistentRelais | `src/legacy/App.jsx:11351` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.baremStrategieWaehlen | `src/legacy/App.jsx:7709` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.baremFeinjustierungSpeichern | `src/legacy/App.jsx:11396` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.adressenErfassen | `src/legacy/App.jsx:11310` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.optimierungAblehnen | `src/legacy/App.jsx:11578` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.fallBeantworten | `src/legacy/App.jsx:11705` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.unterkunftNoetigMarkieren | `src/legacy/App.jsx:10850` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.unterkunftSucheBeauftragen | `src/legacy/App.jsx:10906` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zwillingUebernehmen | `src/legacy/App.jsx:11908` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zwillingFertig | `src/legacy/App.jsx:8909` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.abwesenheitAbgleichen | `src/legacy/App.jsx:7641` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.planKonfliktEntscheiden | `src/legacy/App.jsx:12178` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.ersatzSchichtUebernehmen | `src/legacy/App.jsx:12232` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.waPlanAnAlleSenden | `src/legacy/App.jsx:12868` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.waSendezeitSetzen | `src/legacy/App.jsx:13024` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.waBestaetigungZuruecknehmen | `src/legacy/App.jsx:12825` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.waTagBestaetigungZuruecknehmen | `src/legacy/App.jsx:12920` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.abwesenheitTelefonischErfassen | `src/legacy/App.jsx:13314` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.antragInPruefung | `src/legacy/App.jsx:13409` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.antragGenehmigen | `src/legacy/App.jsx:13595` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.krankmeldungBestaetigen | `src/legacy/App.jsx:13595` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.antragAblehnen | `src/legacy/App.jsx:13409` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.antragStornieren | `src/legacy/App.jsx:13409` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.antragWiederOeffnen | `src/legacy/App.jsx:13409` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnPerWhatsappErhalten | `src/legacy/App.jsx:14379` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnStatusSetzen | `src/legacy/App.jsx:14379` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnGeprueft | `src/legacy/App.jsx:14379` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnAblehnen | `src/legacy/App.jsx:14379` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnAkzeptanzZuruecknehmen | `src/legacy/App.jsx:14486` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnSakraAnschreiben | `src/legacy/App.jsx:14400` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnFehlendeAnmahnen | `src/legacy/App.jsx:14603` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnHakenSetzen | `src/legacy/App.jsx:14627` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.reHakenSetzen | `src/legacy/App.jsx:14627` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnDossierPhaseSetzen | `src/legacy/App.jsx:14832` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.lnDossierPhaseZuruecknehmen | `src/legacy/App.jsx:14833` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kraftstoffParameterSetzen | `src/legacy/App.jsx:12469` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kraftstoffWocheBerechnen | `src/legacy/App.jsx:15136` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.tankbelegZuordnen | `src/legacy/App.jsx:15020` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.tankbelegZuordnungAufheben | `src/legacy/App.jsx:15034` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialPositionAendern | `src/legacy/App.jsx:15587` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialBedarfUebernehmen | `src/legacy/App.jsx:15714` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialTagesNachrichtSenden | `src/legacy/App.jsx:15368` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.inventarArtikelSpeichern | `src/legacy/App.jsx:15548` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.inventarArtikelLoeschen | `src/legacy/App.jsx:15579` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.verbrauchsartSetzen | `src/legacy/App.jsx:15871` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialVerbrauchBuchen | `src/legacy/App.jsx:15810` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialVerbrauchZuruecknehmen | `src/legacy/App.jsx:15814` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.stornoMaterialPositionEntfernen | `src/legacy/App.jsx:15945` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialPlanMengeAendern | `src/legacy/App.jsx:15409` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.rechnungManuellErfassen | `src/legacy/App.jsx:16983` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kraftstoffWochenBerechnen | `src/legacy/App.jsx:17026` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.rechnungsNrAmKastenSetzen | `src/legacy/App.jsx:17349` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.rechnungsVorschlagUebernehmen | `src/legacy/App.jsx:17473` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.leistungszeitraumSetzen | `src/legacy/App.jsx:17465` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.leistungszeitraumZuruecksetzen | `src/legacy/App.jsx:17470` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.manuelleRechnungBezahltUmschalten | `src/legacy/App.jsx:17483` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.manuelleRechnungEntfernen | `src/legacy/App.jsx:17486` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.rechnungsausgangImportieren | `src/legacy/App.jsx:17227` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.rechnungsausgangEntfernen | `src/legacy/App.jsx:17580` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.pauschaleAnlegen | `src/legacy/App.jsx:17218` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.pauschaleEntfernen | `src/legacy/App.jsx:17601` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.margeZielSetzen | `src/legacy/App.jsx:17627` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.nachweisLoeschen | `src/legacy/App.jsx:17664` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.kontoInfoSpeichern | `src/legacy/App.jsx:17775` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zugangEinladen | `src/legacy/App.jsx:17817` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zugangAktivUmschalten | `src/legacy/App.jsx:17858` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zugangLoeschen | `src/legacy/App.jsx:17870` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.passwortZuruecksetzen | `src/legacy/App.jsx:17885` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.rollenSpeichern | `src/legacy/App.jsx:17926` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schreibrechtUmschalten | `src/legacy/App.jsx:18487` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schreibrechteStandard | `src/legacy/App.jsx:18491` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.urlaubBeantragen | `src/legacy/App.jsx:19685` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.krankMelden | `src/legacy/App.jsx:19685` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.gespraechAnfragen | `src/legacy/App.jsx:19685` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.sonstigenAntragStellen | `src/legacy/App.jsx:19685` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.vorschussBeantragen | `src/legacy/App.jsx:19685` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichttauschAnfragen | `src/legacy/App.jsx:19685` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.zeitMeldungEinreichen | `src/legacy/App.jsx:19685` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtBestaetigenAusGlocke | `src/legacy/App.jsx:19882` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.schichtAblehnenAusGlocke | `src/legacy/App.jsx:19882` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.materialNichtErhaltenMelden | `src/legacy/App.jsx:19976` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.unterkunftProblemMelden | `src/legacy/App.jsx:20125` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.fgProblemMelden | `src/legacy/App.jsx:20207` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.fgEmpfangBestaetigen | `src/legacy/App.jsx:20280` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.fgZusageZurueckziehen | `src/legacy/App.jsx:20309` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.fgMitfahrtAbsagen | `src/legacy/App.jsx:20324` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.panneMelden | `src/legacy/App.jsx:20385` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.fahrzeugAnfragen | `src/legacy/App.jsx:20421` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.dispoMitteilungenGelesen | `src/legacy/App.jsx:21403` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.dispoNachrichtSenden | `src/legacy/App.jsx:21407` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.dispoNachrichtBearbeiten | `src/legacy/App.jsx:21440` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.dispoNachrichtLoeschen | `src/legacy/App.jsx:21445` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.verfuegbarkeitUmschalten | `src/legacy/App.jsx:21582` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.nachweisHinterlegen | `src/legacy/App.jsx:21622` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.ersteinrichtungAbschliessen | `src/legacy/App.jsx:21876` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| app.ersteinrichtungUeberspringen | `src/legacy/App.jsx:21905` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| einsatzsteuerung.planAnAlleSenden | `src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:150` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.planPerWhatsappGesendetMarkieren | `src/modules/einsatzsteuerung/planSenden.js:787` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| einsatzsteuerung.waOhneUmbenennen | `src/modules/einsatzsteuerung/planSenden.js:704` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| einsatzsteuerung.fallBeantworten | `src/modules/einsatzsteuerung/repository.js:203` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| einsatzsteuerung.fallAntwortZuruecknehmen | `src/modules/einsatzsteuerung/repository.js:239` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| einsatzsteuerung.zelleNameWaehlen | `src/modules/einsatzsteuerung/components/NamensWahl.jsx:167` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.vorschlagUebernehmen | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:247` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.vorschlagZuruecknehmen | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:253` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenAusSatzAnlegen | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:327` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.relaisSchicken | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:352` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.assistentVorschlagUebernehmen | `src/modules/einsatzsteuerung/components/AssistentPanel.jsx:223` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kandidatEinplanen | `src/modules/einsatzsteuerung/components/AssistentPanel.jsx:476` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.planKonfliktEntscheiden | `src/modules/einsatzsteuerung/components/PlanKonflikte.jsx:126` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenEigentumSetzen | `src/modules/einsatzsteuerung/components/BaustelleEigentum.jsx:59` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.planAenderungRueckgaengig | `src/modules/einsatzsteuerung/planWirkung/PlanWirkungBand.jsx:134` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.importBestaetigen | `src/modules/einsatzsteuerung/components/ImportVorschau.jsx:355` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.adressenErfassen | `src/modules/einsatzsteuerung/components/AdressenErfassen.jsx:229` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kontingentFreigeben | `src/modules/einsatzsteuerung/components/KontingentPanel.jsx:79` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kontingentFreigabeZuruecknehmen | `src/modules/einsatzsteuerung/components/KontingentPanel.jsx:77` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.schichtKontaktPflegen | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:242` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.schichtHinweisPflegen | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:242` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.schichtHinweisVorschlagBestaetigen | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:242` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.schichtHinweisKopieren | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:258` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.schichtEinweisungSetzen | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:242` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.schichtArbeitsangabenSetzen | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:242` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.schichtBemerkungHinzufuegen | `src/modules/einsatzsteuerung/components/SchichtDetail.jsx:242` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.materialStatusSetzen | `src/modules/einsatzsteuerung/components/NachweisPanel.jsx:272` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.nachweisMaterialEntfernen | `src/modules/einsatzsteuerung/components/NachweisPanel.jsx:469` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.sakraSetzen | `src/modules/einsatzsteuerung/components/NachweisPanel.jsx:277` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.lnwBuchstabeSetzen | `src/modules/einsatzsteuerung/components/NachweisPanel.jsx:583` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.gemeldeteMengeSetzen | `src/modules/einsatzsteuerung/components/NachweisPanel.jsx:629` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.lnwBemerkungSetzen | `src/modules/einsatzsteuerung/components/NachweisPanel.jsx:640` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenKundeSetzen | `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx:121` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenAnrSetzen | `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx:170` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenVorlageSetzen | `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx:111` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenKopfnummerSetzen | `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx:215` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenLnVorbereitetSetzen | `src/modules/einsatzsteuerung/components/KastenAuftrag.jsx:217` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.schichtAendern | `src/lib/befehle.metier.js:48` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| befehle.durchfuehrungAbschliessen | `src/lib/befehle.metier.js:71` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.fahrgemeinschaftBestaetigen | `src/lib/befehle.metier.js:99` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.fahrgemeinschaftAblehnen | `src/lib/befehle.metier.js:362` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.tankAnfrageEinreichen | `src/lib/befehle.metier.js:118` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| befehle.materialAusgeben | `src/lib/befehle.metier.js:141` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| befehle.unterkunftZuordnen | `src/lib/befehle.metier.js:165` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.nachtragEinreichen | `src/lib/befehle.metier.js:214` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.nachtragEntscheiden | `src/lib/befehle.metier.js:220` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.kostenZuordnen | `src/lib/befehle.metier.js:273` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.entscheidungUmsetzen | `src/lib/befehle.metier.js:333` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.direktnachrichtSenden | `src/modules/dispoteam/komm/KommTeam.jsx:858` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.aufgabeGeben | `src/modules/dispoteam/komm/KommTeam.jsx:858` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.sprachnachrichtDirekt | `src/modules/dispoteam/components/DispoTeamPanel.jsx:415` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.direktnachrichtGelesen | `src/modules/dispoteam/components/DispoTeamPanel.jsx:371` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.direktnachrichtZustellen | `src/modules/dispoteam/components/DispoTeamKopf.jsx:58` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.direktnachrichtZuruecknehmen | `src/modules/dispoteam/components/DispoTeamPanel.jsx:472` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.reagierenDirekt | `src/modules/dispoteam/components/DispoTeamPanel.jsx:495` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.frageBeantworten | `src/modules/dispoteam/components/DispoTeamPanel.jsx:487` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.aufgabeErledigtDirekt | `src/modules/dispoteam/components/DispoTeamPanel.jsx:489` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.erinnerungAbsagen | `src/modules/dispoteam/components/DispoTeamPanel.jsx:492` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.empfehlungAlsAufgabe | `src/modules/dispoteam/components/DispoTeamPanel.jsx:482` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.statusSetzen | `src/modules/dispoteam/components/DispoTeamPanel.jsx:620` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.gruppeSprachnachricht | `src/modules/dispoteam/components/DispoGruppe.jsx:80` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.gruppeStumm | `src/modules/dispoteam/components/DispoGruppe.jsx:88` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.gruppeNachrichtLoeschen | `src/modules/dispoteam/komm/KommTeam.jsx:894` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.gruppeErinnerungErledigt | `src/modules/dispoteam/komm/KommTeam.jsx:963` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleSenden | `src/modules/dispoteam/komm/KommTeam.jsx:847` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleGratulieren | `src/modules/dispoteam/komm/KommTeam.jsx:822` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleGelesen | `src/modules/dispoteam/komm/KommTeam.jsx:804` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleReagieren | `src/modules/dispoteam/komm/KommTeam.jsx:885` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleErledigt | `src/modules/dispoteam/komm/KommTeam.jsx:962` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleNachrichtLoeschen | `src/modules/dispoteam/komm/KommTeam.jsx:895` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleNachrichtEntfernen | `src/modules/dispoteam/komm/KommTeam.jsx:909` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.alleProfilSetzen | `src/modules/dispoteam/komm/KommTeam.jsx:1257` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.teamGruppeSenden | `src/modules/dispoteam/komm/KommTeam.jsx:855` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.teamGruppeAnlegen | `src/modules/dispoteam/komm/KommTeam.jsx:890` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.teamGruppeVerlassen | `src/modules/dispoteam/komm/KommTeam.jsx:954` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.teamGruppeNachrichtLoeschen | `src/modules/dispoteam/komm/KommTeam.jsx:896` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.teamGruppeBestaetigen | `src/modules/dispoteam/komm/KommTeam.jsx:965` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.teamGruppeGelesen | `src/modules/dispoteam/komm/KommTeam.jsx:652` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.nachrichtAnheften | `src/modules/dispoteam/komm/KommTeam.jsx:956` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.umfrageAnlegen | `src/modules/dispoteam/komm/KommTeam.jsx:959` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.umfrageAbstimmen | `src/modules/dispoteam/komm/KommTeam.jsx:957` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.umfrageBeenden | `src/modules/dispoteam/komm/KommTeam.jsx:958` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.terminZusagen | `src/modules/dispoteam/komm/KommTeam.jsx:960` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.nachrichtBearbeiten | `src/modules/dispoteam/komm/KommTeam.jsx:768` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.weiterleiten | `src/modules/dispoteam/komm/KommTeam.jsx:936` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.dmStummSchalten | `src/modules/dispoteam/komm/KommTeam.jsx:953` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.chatMerken | `src/modules/dispoteam/komm/KommTeam.jsx:1028` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.nachrichtMarkieren | `src/modules/dispoteam/komm/MarkierenEintrag.jsx:20` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.maNachrichtSenden | `src/modules/dispoteam/komm/MaFaden.jsx:41` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.maFadenGelesen | `src/modules/dispoteam/komm/MaFaden.jsx:30` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.baustellenChatGelesen | `src/modules/dispoteam/komm/KommTeam.jsx:999` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.postfachArchivieren | `src/modules/dispoteam/komm/KommTeam.jsx:1120` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.anforderungenErinnern | `src/modules/dispoteam/komm/KommTeam.jsx:1145` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.aufgabeUebernehmen | `src/modules/dispoteam/komm/KommRubriken.jsx:145` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.mitteilungGelesen | `src/modules/dispoteam/komm/KommTeam.jsx:807` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.pushAktivieren | `src/modules/dispoteam/components/TeamPushHinweis.jsx:28` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.pushDeaktivieren | `src/modules/dispoteam/komm/KommTeam.jsx:481` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.anzeigenameSetzen | `src/modules/dispoteam/komm/KommRubriken.jsx:262` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.anzeigenameFuerAndere | `src/modules/dispoteam/komm/KommRubriken.jsx:262` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.checkinKorrigieren | `src/modules/dispoteam/komm/PostfachAktionen.jsx:43` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.checkinKorrekturUebernehmen | `src/modules/dispoteam/komm/PostfachAktionen.jsx:82` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.checkinKorrekturVerwerfen | `src/modules/dispoteam/komm/PostfachAktionen.jsx:81` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.schulungZuweisen | `src/modules/dispoteam/komm/PostfachAktionen.jsx:47` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.schulungArchivieren | `src/modules/dispoteam/komm/PostfachAktionen.jsx:90` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.nachrichtenUebernehmen | `src/modules/dispoteam/nachrichtenRepository.js:76` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| koordination.organisationVorschlagen | `src/modules/koordination/hooks.js:99` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| koordination.berichtSpeichern | `src/modules/koordination/hooks.js:112` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| koordination.berichtAlsGelesen | `src/modules/koordination/components/TeamleiterBereich.jsx:227` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| koordination.zielLoeschen | `src/modules/koordination/components/TeamleiterBereich.jsx:1290` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| koordination.faktenGesehen | `src/modules/koordination/hooks.js:99` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| koordination.aufgabeEskalationMelden | `src/modules/koordination/components/KoordinationWaechter.jsx:94` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| bestaetigung.rueckmeldungValidieren | `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:422` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| durchfuehrung.lnKlaerungBeantworten | `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:432` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| durchfuehrung.anwesenheitSetzen | `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:624` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| durchfuehrung.istZeitKorrigieren | `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:533` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.antragErfassenTor | `src/modules/abwesenheit/repository.js:145` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| abwesenheit.entscheidTor | `src/modules/abwesenheit/repository.js:187` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| abwesenheit.urlaubVerbuchen | `src/modules/abwesenheit/wirkung.js:91` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.krankGenehmigtMelden | `src/modules/abwesenheit/wirkung.js:303` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.krankZurueckMelden | `src/modules/abwesenheit/wirkung.js:307` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.urlaubZurueckbuchen | `src/modules/abwesenheit/wirkung.js:192` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.entscheidMaBenachrichtigen | `src/modules/abwesenheit/wirkung.js:270` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.zeitMeldungFolgeErledigen | `src/modules/abwesenheit/zeitMeldungFolgeTor.js:26` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.krankAusDurchfuehrungAnlegen | `src/modules/abwesenheit/ausDurchfuehrung.js:35` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.urlaubAenderungBeantragen | `src/modules/abwesenheit/components/MaUrlaubAenderung.jsx:45` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.urlaubAenderungAnnehmen | `src/modules/abwesenheit/components/UrlaubAenderungen.jsx:56` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.urlaubAenderungAblehnen | `src/modules/abwesenheit/components/UrlaubAenderungen.jsx:56` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.auNachreichen | `src/modules/abwesenheit/components/MaAuNachreichen.jsx:30` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.auMahnungenSenden | `src/modules/abwesenheit/components/AbwesenheitWaechter.jsx:71` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.gespraechTerminAnlegen | `src/modules/abwesenheit/gespraechTermin.js:175` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.gespraechAufgabeAnlegen | `src/modules/abwesenheit/gespraechTermin.js:100` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.gespraechTerminVerschieben | `src/modules/abwesenheit/components/GespraechTerminEntscheiderZeile.jsx:38` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.gespraechTerminAbsagen | `src/modules/abwesenheit/components/GespraechTerminEntscheiderZeile.jsx:40` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.gespraechTerminBestaetigen | `src/modules/abwesenheit/components/GespraechTerminMaZeile.jsx:51` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.lnHochladen | `src/modules/ma/MaPlan.jsx:96` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.lnEntfernen | `src/modules/ma/MaPlan.jsx:649` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.istZeitMelden | `src/modules/ma/MaPlan.jsx:183` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.schichtBeantworten | `src/modules/ma/MaPlan.jsx:282` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.wocheBestaetigen | `src/modules/ma/MaPlan.jsx:303` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.problemMelden | `src/modules/ma/MaPlan.jsx:312` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.schichtAbsagen | `src/modules/ma/MaPlan.jsx:691` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.notfallStandortSenden | `src/modules/ma/MaPlan.jsx:757` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.fahrtStatusMelden | `src/modules/ma/MaPlan.jsx:530` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.sakraTeamMelden | `src/modules/ma/MaPlan.jsx:574` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.psaBestaetigen | `src/modules/ma/MaPlan.jsx:698` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma.psaAusgabeUnterschreiben | `src/modules/ma/PsaAusgabeUnterschreiben.jsx:34` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-einreichen.antragEinreichen | `src/modules/ma-einreichen/MaC2Antrag.jsx:79` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-design.checkinMelden | `src/modules/ma-design/MaHeute.jsx:103` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-design.materialNichtErhalten | `src/modules/ma-design/MaHeute.jsx:309` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.startpunktAendern | `src/modules/ma-profil/ProfilMaquette.jsx:260` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.telefonAendern | `src/modules/ma-profil/ProfilMaquette.jsx:263` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.geburtstagSpeichern | `src/modules/ma-profil/ProfilMaquette.jsx:264` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.notfallkontaktSpeichern | `src/modules/ma-profil/ProfilMaquette.jsx:269` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.verfuegbarkeitSetzen | `src/modules/ma-profil/ProfilMaquette.jsx:277` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.nachweisHinzufuegen | `src/modules/ma-profil/ProfilMaquette.jsx:290` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.nachweisDateiNachreichen | `src/modules/ma-profil/ProfilMaquette.jsx:302` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.nachweisEntfernen | `src/modules/ma-profil/ProfilMaquette.jsx:308` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.fotoAendern | `src/modules/ma-profil/ProfilMaquette.jsx:332` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.fotoEntfernen | `src/modules/ma-profil/ProfilMaquette.jsx:342` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.passwortAendern | `src/modules/ma-profil/ProfilMaquette.jsx:350` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.panneMelden | `src/modules/ma-profil/ProfilMaquette.jsx:390` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.fahrzeugAnfragen | `src/modules/ma-profil/ProfilMaquette.jsx:401` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.unterkunftProblemMelden | `src/modules/ma-profil/ProfilMaquette.jsx:415` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.fgProblemMelden | `src/modules/ma-profil/ProfilMaquette.jsx:435` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.fgEmpfangBestaetigen | `src/modules/ma-profil/ProfilMaquette.jsx:442` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.fgZusageZurueckziehen | `src/modules/ma-profil/ProfilMaquette.jsx:451` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.fgMitfahrtAbsagen | `src/modules/ma-profil/ProfilMaquette.jsx:460` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.ichBinVorOrt | `src/modules/maHeute/checkin.js:25` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.ichBinDa | `src/modules/maTeamB1/useTeamMaChats.js:88` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.fgIchKomme | `src/modules/maHeute/components/SchichtFahrgemeinschaft.jsx:27` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.fgMitfahrtAbsagen | `src/modules/maHeute/components/SchichtFahrgemeinschaft.jsx:36` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.fgProblemMelden | `src/modules/maHeute/components/SchichtFahrgemeinschaft.jsx:44` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.autopilotEinspruch | `src/modules/maHeute/autopilotTerrain.js:57` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.terrainEskalationGfSetzen | `src/modules/maHeute/autopilotTerrain.js:65` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| maB3.tankAnfrageKorrigierenAssistent | `src/modules/maB3/TankMa.jsx:370` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankBelegSenden | `src/modules/maB3/TankBlattBeleg.jsx:114` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankBelegNachreichen | `src/modules/maB3/TankBlattBeleg.jsx:117` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankTeilbelegHinzufuegen | `src/modules/maB3/TankMa.jsx:367` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankNachrichtSenden | `src/modules/maB3/TankBlattFil.jsx:25` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankNotfallEinreichen | `src/modules/maB3/TankNachtraeglich.jsx:176` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.materialUebergabeAnnehmen | `src/modules/maB3/MaterialBlattUebergabe.jsx:57` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.materialUebergabeTeilweise | `src/modules/maB3/MaterialBlattUebergabe.jsx:58` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.materialUebergabeAblehnen | `src/modules/maB3/MaterialBlattUebergabe.jsx:58` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.schichtBestaetigen | `src/modules/maDesign2/plan/Plan.jsx:479` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.schichtUnsicher | `src/modules/maDesign2/plan/Plan.jsx:478` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.schichtAblehnen | `src/modules/maDesign2/plan/planGesten.js:107` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.wochenplanBestaetigen | `src/modules/maDesign2/plan/Plan.jsx:237` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.kannNicht | `src/modules/maDesign2/plan/planGesten.js:62` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.notfallStandortSenden | `src/modules/maDesign2/plan/planGesten.js:90` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.praesenzMelden | `src/modules/maDesign2/plan/planGesten.js:111` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.sakraTeamMelden | `src/modules/maDesign2/plan/planGesten.js:132` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.lnEntfernen | `src/modules/maDesign2/plan/planGesten.js:156` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.lnHochladen | `src/modules/maDesign2/plan/Plan.jsx:861` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.istZeitErfassen | `src/modules/maDesign2/plan/Plan.jsx:728` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.problemMelden | `src/modules/maDesign2/plan/Plan.jsx:826` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.psaBestaetigen | `src/modules/maDesign2/plan/Plan.jsx:759` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.fgIchKomme | `src/modules/maDesign2/plan/planGesten.js:167` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.fgMitfahrtAbsagen | `src/modules/maDesign2/plan/planGesten.js:175` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.fgProblemMelden | `src/modules/maDesign2/plan/planGesten.js:182` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.tagNachmelden | `src/modules/maDesign2/stunden/Stunden.jsx:388` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.zeitReklamieren | `src/modules/maDesign2/stunden/Stunden.jsx:389` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.privatChatOeffnen | `src/modules/maTeamB1/TeamMaB1.jsx:133` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.nachrichtSenden | `src/modules/maTeamB1/TeamFil.jsx:115` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.sprachnachrichtSenden | `src/modules/maTeamB1/teamSprache.js:30` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.reaktionSetzen | `src/modules/maTeamB1/TeamFil.jsx:80` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.dispoNachrichtSenden | `src/modules/maTeamB1/DispoFaden.jsx:60` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.dispoNachrichtBearbeiten | `src/modules/maTeamB1/DispoFaden.jsx:71` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.dispoNachrichtLoeschen | `src/modules/maTeamB1/DispoFaden.jsx:79` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.tauschAntworten | `src/modules/maTeamB1/useTeamFuerDich.js:31` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.schichttauschZusage | `src/modules/maTeamB1/useTeamFuerDich.js:40` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.checklisteSenden | `src/modules/maTeamB1/useTeamFuerDich.js:41` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.erinnerungGesehen | `src/modules/maTeamB1/useTeamFuerDich.js:42` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.unterweisungBestaetigen | `src/modules/maTeamB2/useMaGruppe.js:25` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.gruppeNachrichtSenden | `src/modules/maTeamB2/useMaGruppe.js:60` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.gruppeVerlassen | `src/modules/maTeamB2/useMaGruppe.js:40` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.sakraKanalSenden | `src/modules/maTeamB2/MaTeamUnterSchirm.jsx:119` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.aushangBestaetigen | `src/modules/maTeamB2/MaTeamUnterSchirm.jsx:142` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.aushangBestaetigungZuruecknehmen | `src/modules/maTeamB2/MaTeamUnterSchirm.jsx:149` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| durchfuehrung.fahrerAusfallKaskade | `src/modules/durchfuehrung/repository.js:102` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| durchfuehrung.fahrerZurueckKaskade | `src/modules/durchfuehrung/repository.js:108` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| koordination.leserBreiteMerken | `src/modules/koordination/components/BerichtLeser.jsx:191` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| koordination.zielLoeschenUnbekanntProtokollieren | `src/modules/koordination/repository.js:1254` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| koordination.zielUrteilGlockeZurueckziehen | `src/modules/koordination/repository.js:1280` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| koordination.zielAdressGlockenZurueckziehen | `src/modules/koordination/repository.js:1284` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| maTeamB1.pushProbeSenden | `src/modules/maTeamB1/teamPush.js:36` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| anschlaege.aushangVeroeffentlichen | `src/modules/anschlaege/hooks.js:154` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| anschlaege.erinnern | `src/modules/anschlaege/hooks.js:272` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| bautagebuch.eintragSpeichern | `src/modules/bautagebuch/components/BautagebuchEintrag.jsx:106` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| bautagebuch.ausstehendeSenden | `src/modules/bautagebuch/repository.js:151` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| bautagebuch.freigeben | `src/modules/bautagebuch/components/BautagebuchBuero.jsx:41` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dokumentation.erstellen | `src/modules/dokumentation/components/DokumentationBereich.jsx:152` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dokumentation.fuerAuftraggeber | `src/modules/dokumentation/components/DokumentationBereich.jsx:183` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dokumentation.senden | `src/modules/dokumentation/components/DokumentationBereich.jsx:199` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| anschlaege.anforderungBeantworten | `src/modules/anschlaege/anforderungSchliessen.js:44` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| dokumentation.monatArchivieren | `src/modules/dokumentation/repository.js:1258` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ln.klaerungFragen | `src/modules/ln/components/EintragKarte.jsx:284` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.klaerungAbschliessen | `src/modules/ln/components/EintragKarte.jsx:264` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.nachtragAbrechnen | `src/modules/ln/components/NachtraegeAbrechenbar.jsx:38` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.zahlungseingangSetzen | `src/modules/ln/components/ZahlungseingangFeld.jsx:21` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.phaseSetzen | `src/modules/ln/dossierRepository.js:191` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ln.lnAnfordern | `src/modules/ln/anfrageRepository.js:88` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.anfrageErledigen | `src/modules/ln/anfrageRepository.js:135` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.lnAkzeptieren | `src/modules/ln/hooks.js:334` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnAkzeptanzZuruecknehmen | `src/modules/ln/hooks.js:366` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnEntkoppeln | `src/modules/ln/hooks.js:387` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnAblehnen | `src/modules/ln/hooks.js:406` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.lnNeuZuordnen | `src/modules/ln/hooks.js:429` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.boxAkzeptieren | `src/modules/ln/hooks.js:466` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.boxManuellZuordnen | `src/modules/ln/hooks.js:497` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.zeitraumAlleZuordnen | `src/modules/ln/hooks.js:557` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.boxZuordnungAufheben | `src/modules/ln/hooks.js:592` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.boxNeuZuordnen | `src/modules/ln/hooks.js:624` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.dateiWiederherstellen | `src/modules/ln/hooks.js:607` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.dateiLoeschen | `src/modules/ln/hooks.js:929` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnPropagieren | `src/modules/ln/hooks.js:715` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.lnAusDatencenterZuordnen | `src/modules/ln/hooks.js:774` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnSelbstHochladen | `src/modules/ln/hooks.js:809` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnAlsErhalten | `src/modules/ln/hooks.js:848` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.reSetzen | `src/modules/ln/hooks.js:873` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.sakraAnschreiben | `src/modules/ln/hooks.js:888` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.anmahnen | `src/modules/ln/hooks.js:918` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegDateiLoeschen | `src/modules/ln/hooks.js:951` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegDateiWiederherstellen | `src/modules/ln/hooks.js:957` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegZuordnen | `src/modules/ln/hooks.js:963` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegMehrfachZuordnen | `src/modules/ln/hooks.js:1050` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegAufheben | `src/modules/ln/hooks.js:997` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegZuordnungFreigeben | `src/modules/ln/hooks.js:1019` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegZuordnungVerwerfen | `src/modules/ln/hooks.js:1036` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.rechnungVorschlagWiederherstellen | `src/modules/ln/hooks.js:1187` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.kanalSenden | `src/modules/ln/hooks.js:1412` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.kanalPinnen | `src/modules/ln/hooks.js:1417` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.korrekturGrundListeSetzen | `src/modules/ln/korrekturGrund.js:66` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnNummerZiehen | `src/modules/ln/lnNummer.js:34` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.rechnungZuordnungZuruecksetzen | `src/modules/ln/rechnungInsPlan.js:141` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.unterschriftAnfordern | `src/modules/ln/unterschriftAnfordern.js:41` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.zurUnterschriftMelden | `src/modules/ln/zurUnterschrift.js:72` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notation.antwortErfassenFuerMa | `src/modules/notation/hooks.js:63` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notation.stellungnahmeErledigen | `src/modules/notation/hooks.js:64` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notation.bewertungEinmalig | `src/modules/notation/hooks.js:50` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| notation.bewertungZuruecknehmen | `src/modules/notation/repository.js:348` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| projekte.losLnErfassen | `src/modules/projekte/components/LvLosePanel.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.lvImportieren | `src/modules/projekte/components/LvLosePanel.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragAusLosBeantragen | `src/modules/projekte/components/LvLosePanel.jsx:269` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.lvDbStammdatenSetzen | `src/modules/projekte/components/LvDbPanel.jsx:46` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragAusLvErfassen | `src/modules/projekte/components/LvDbPanel.jsx:197` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.lvAlarmGlocke | `src/modules/projekte/components/LvWaechter.jsx:40` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nmProjektAendern | `src/modules/projekte/components/NachtragModellPanel.jsx:166` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragModellEinschalten | `src/modules/projekte/components/NachtragModellPanel.jsx:166` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nmNachtragSchritt | `src/modules/projekte/components/NachtragModellPanel.jsx:209` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nmNachtragEntscheiden | `src/modules/projekte/components/NachtragModellPanel.jsx:209` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nmNtAntragUebernehmen | `src/modules/projekte/components/NachtragModellPanel.jsx:223` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragNachweisSetzen | `src/modules/projekte/components/NachtragNachweis.jsx:41` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragZahlungErfassen | `src/modules/projekte/components/NachtragZahlung.jsx:26` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.projektDokuSpeichern | `src/modules/projekte/components/ProjektDokumentation.jsx:110` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.projektDokuUnterschreiben | `src/modules/projekte/components/ProjektDokumentation.jsx:122` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.baustelleZuordnen | `src/modules/projekte/components/ProjekteBereich.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.sollSetzen | `src/modules/projekte/components/ProjekteBereich.jsx:280` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.projektLnModusSetzen | `src/modules/projekte/components/ProjekteBereich.jsx:280` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.projektArchivieren | `src/modules/projekte/components/ProjekteBereich.jsx:343` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragKandidatErfassen | `src/modules/projekte/components/ProjekteBereich.jsx:346` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragFreiErfassen | `src/modules/projekte/components/ProjekteBereich.jsx:1050` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragAendern | `src/modules/projekte/components/ProjekteBereich.jsx:1189` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.ntAntragTracker | `src/modules/projekte/components/TrackerAntrag.jsx:56` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.trackerLnFeldKorrigieren | `src/modules/projekte/components/LvLosePanel.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.trackerParameterSpeichern | `src/modules/projekte/components/LvLosePanel.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.trackerLvZelleSetzen | `src/modules/projekte/components/LvLosePanel.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.lnVersandEinstellungenSpeichern | `src/modules/projekte/lnVersand/lnVersandDaten.js:89` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projekte.lnVersandSenden | `src/modules/projekte/lnVersand/lnVersandDaten.js:107` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projekte.lnVersandTestmail | `src/modules/projekte/lnVersand/lnVersandDaten.js:107` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projekte.auditProbeAblegen | `src/modules/projekte/components/AkteAnsicht.jsx:263` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.kontrolleErfassungSpeichern | `src/modules/projekte/kontrolleErfassungSpeichern.js:35` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.kontrolleNachfuehrenAuto | `src/modules/projekte/components/KontrolleVorbereiten.jsx:158` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.ntAntragDatumFestschreiben | `src/modules/projekte/repository.js:864` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| projekte.lvVerbrauchGlocke | `src/modules/projekte/lvVerbrauchLauf1213.js:19` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.aktenRegisterSetzen | `src/modules/projekte/repository.js:162` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projektierung.schichtAusPlanAnlegen | `src/modules/projektierung/components/PlanungAusSipla.jsx:68` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.positionenAnlegen | `src/modules/projektierung/components/BesetzungVorschlag.jsx:60` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.pdfAblegen | `src/modules/projektierung/ablage.js:233` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.dossierSpeichern | `src/modules/projektierung/components/ProjektierungBereich.jsx:337` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.dossierLoeschen | `src/modules/projektierung/components/ProjektierungBereich.jsx:798` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.hausregelnAendern | `src/modules/projektierung/components/ProjektierungBereich.jsx:811` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.wochenplanUebernehmen | `src/modules/projektierung/components/ProjektierungBereich.jsx:511` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.lagerMelden | `src/modules/projektierung/components/ProjektierungBereich.jsx:591` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.schichtenSerieAnlegen | `src/modules/projektierung/components/SchichtenSerie.jsx:66` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.erinnerungenGlocke | `src/modules/projektierung/components/SchichtProjektierung.jsx:245` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.lageplanSeiteBehalten | `src/modules/projektierung/components/ProjektierungBereich.jsx:337` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.ablaufStarten | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.folgeSchrittAusfuehren | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.ablaufSchrittWeitergeben | `src/modules/tagesbericht/ablaufRepository.js:212` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.ablaufDossierLeitung | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.qeAnlegen | `src/modules/tagesbericht/ablaufRepository.js:108` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.anhangHochladen | `src/modules/tagesbericht/anhangRepository.js:119` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.auftragSenden | `src/modules/tagesbericht/auftragDienst.js:38` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.auftragQuittieren | `src/modules/tagesbericht/auftragDienst.js:38` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.meinZwillingAuftragUebernehmen | `src/modules/tagesbericht/components/MeinZwilling.jsx:123` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.netzPausieren | `src/modules/tagesbericht/components/NetzCockpit.jsx:267` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.rueckmeldungSchreiben | `src/modules/tagesbericht/dialogRepository.js:65` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.rueckmeldungAntworten | `src/modules/tagesbericht/dialogRepository.js:65` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.rueckmeldungKorrigieren | `src/modules/tagesbericht/dialogRepository.js:72` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.gfPunktSetzen | `src/modules/tagesbericht/dialogRepository.js:87` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.gfPunktZurueckziehen | `src/modules/tagesbericht/dialogRepository.js:93` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.gfPunktErledigen | `src/modules/tagesbericht/dialogRepository.js:98` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.weitergabeAnbieten | `src/modules/tagesbericht/dialogRepository.js:108` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.weitergabeEntscheiden | `src/modules/tagesbericht/dialogRepository.js:114` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.weitergabeZurueckziehen | `src/modules/tagesbericht/dialogRepository.js:119` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.stammSpeichern | `src/modules/tagesbericht/components/StammEditor.jsx:165` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.netzSchrittErledigt | `src/modules/tagesbericht/zwillingSchrittEnde.js:71` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.leitungSchwaerzen | `src/modules/tagesbericht/repository.js:299` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.profilVerteilungUebernehmen | `src/modules/tagesbericht/profilVerteilung.js:115` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.signalZuordnungSpeichern | `src/modules/tagesbericht/components/Signale.jsx:99` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.tagSpeichern | `src/modules/tagesbericht/repository.js:191` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vertretungHeuteEintragen | `src/modules/tagesbericht/repository.js:498` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vorschlagHerkunftSetzen | `src/modules/tagesbericht/repository.js:366` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vorschlagAbschalten | `src/modules/tagesbericht/repository.js:372` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vorratAlsAufgabe | `src/modules/tagesbericht/components/WochenVorrat.jsx:120` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.zielbezugSetzen | `src/modules/tagesbericht/repository.js:636` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| tagesbericht.zielAnlegen | `src/modules/tagesbericht/repository.js:621` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.zielFortschreiben | `src/modules/tagesbericht/repository.js:626` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.zielAbschliessen | `src/modules/tagesbericht/repository.js:621` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.zielgespraechPlanen | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.zielgespraechVerschieben | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.zielgespraechProtokollAbschliessen | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.hinweisAngabenSchreiben | `src/modules/tagesbericht/repository.js:282` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.verlaufSchwaerzen | `src/modules/tagesbericht/repository.js:299` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vertretungRangSetzen | `src/modules/tagesbericht/repository.js:530` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| tagesbericht.zielStandMelden | `src/modules/tagesbericht/repository.js:621` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.stufenSchwaerzen | `src/modules/tagesbericht/repository.js:671` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.netzPauseFragtSetzen | `src/modules/tagesbericht/pauseFragt.js:101` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.netzPauseFragtFortsetzen | `src/modules/tagesbericht/pauseFragt.js:102` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.fristUmziehen | `src/modules/tagesbericht/fristenRepository.js:198` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.verteilungUebernehmen | `src/modules/tagesbericht/verteilungDienst.js:43` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.verteilungZuruecksetzen | `src/modules/tagesbericht/verteilungDienst.js:49` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.zielgespraechVorbereiten | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.zielgespraechBestaetigen | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.tuevAbweisen | `src/modules/kraftstoff/repository.js:2900` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.kraftstoffKorrektur.anfrageKorrigieren | `src/modules/kraftstoff/repository.js:3948` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegEinreichen | `src/modules/kraftstoff/repository.js:2906` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegTeilHinzufuegen | `src/modules/kraftstoff/repository.js:3140` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.chatSendenMa | `src/modules/kraftstoff/hooks.js:66` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.anfrageWiederOeffnen | `src/modules/kraftstoff/repository.js:3134` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.freigabeKorrigieren | `src/modules/kraftstoff/repository.js:3135` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.chatSenden | `src/modules/kraftstoff/repository.js:3120` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.chatZuruecknehmen | `src/modules/kraftstoff/repository.js:3121` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegverlustErfassen | `src/modules/kraftstoff/repository.js:2920` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegverlustZuruecknehmen | `src/modules/kraftstoff/repository.js:3142` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegStellvertretend | `src/modules/kraftstoff/belegStellvertretend.js:149` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.belegStellvertretendAnwenden | `src/modules/kraftstoff/repository.js:4271` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.ersetzenMitBetrag | `src/modules/kraftstoff/repository.js:3574` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.doppelVersuchVorab | `src/modules/kraftstoff/repository.js:4265` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegPruefen | `src/modules/kraftstoff/repository.js:3090` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegAblehnen | `src/modules/kraftstoff/repository.js:3140` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegTeilAnnehmen | `src/modules/kraftstoff/repository.js:3140` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegTeilPruefen | `src/modules/kraftstoff/repository.js:3140` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegTeilAblehnen | `src/modules/kraftstoff/repository.js:3140` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegAbschliessen | `src/modules/kraftstoff/repository.js:3140` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.pruefungWiederOeffnen | `src/modules/kraftstoff/repository.js:3139` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.doppelbelegFreigeben | `src/modules/kraftstoff/repository.js:3167` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.doppelVersuchVerwerfen | `src/modules/kraftstoff/repository.js:3168` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.rueckzahlungAnfordern | `src/modules/kraftstoff/repository.js:2947` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.rueckzahlungErledigen | `src/modules/kraftstoff/repository.js:2989` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.vorschussFehlend | `src/modules/kraftstoff/repository.js:2923` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.bewegungStornieren | `src/modules/kraftstoff/repository.js:3141` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.rueckzahlungWiederOeffnen | `src/modules/kraftstoff/repository.js:3143` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.rueckzahlungAusnahmeGewaehren | `src/modules/kraftstoff/repository.js:3979` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.rueckzahlungAusnahmeZuruecknehmen | `src/modules/kraftstoff/repository.js:3979` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.aufrechnungFreischalten | `src/modules/kraftstoff/repository.js:3104` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lohnabzugVorschlagen | `src/modules/kraftstoff/repository.js:3124` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lohnabzugStornieren | `src/modules/kraftstoff/repository.js:3136` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.tankbelegDirektAnlegen | `src/modules/kraftstoff/repository.js:2927` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.tankbelegWiederherstellen | `src/modules/kraftstoff/repository.js:2933` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.wocheArchivieren | `src/modules/kraftstoff/repository.js:3158` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeFreigeben | `src/modules/kraftstoff/lexofficeStatus.js:186` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeDochSenden | `src/modules/kraftstoff/lexofficeStatus.js:499` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeErledigt | `src/modules/kraftstoff/lexofficeStatus.js:512` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeAbgleichen | `src/modules/kraftstoff/lexofficeStatus.js:525` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeSchluesselSetzen | `src/modules/kraftstoff/lexofficeSchluessel.js:57` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.lexofficeSchluesselLoeschen | `src/modules/kraftstoff/lexofficeSchluessel.js:58` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.geldEinspruchSetzen | `src/modules/kraftstoff/geldAutopilot1214.js:64` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.geldAutopilotVormerken | `src/modules/kraftstoff/geldAutopilotLauf1214.js:27` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.belegMahnungenSenden | `src/modules/kraftstoff/components/KraftstoffWaechter.jsx:45` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.verbrauchAlarmSenden | `src/modules/kraftstoff/components/VerbrauchWoche.jsx:224` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.nachfassen | `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:654` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.namenZuordnen | `src/modules/material/namenZuordnungTor.js:46` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.zuordnungLoesen | `src/modules/material/namenZuordnungTor.js:72` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.baustellenQrErzeugen | `src/modules/material/baustellenQr.js:36` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.baustellenQrEntziehen | `src/modules/material/baustellenQr.js:65` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.bsQrErgaenzen | `src/modules/material/baustellenQr.js:140` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.rueckgabenNachsenden | `src/modules/material/rueckgabeTuer.js:79` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.verlustMaMelden | `src/modules/material/repository.js:2963` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| material.defektErledigen | `src/modules/material/repository.js:3161` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| material.mieteSpeichern | `src/modules/material/repository.js:3371` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| material.mieteRueckgabeBestaetigen | `src/modules/material/repository.js:3433` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| material.mieteRueckgabeZuruecknehmen | `src/modules/material/repository.js:3468` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| material.mieteArchivieren | `src/modules/material/repository.js:3500` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| material.mieteWiederherstellen | `src/modules/material/repository.js:3520` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| material.mieteKautionSetzen | `src/modules/material/repository.js:3559` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| material.mitarbeiterEntfernt | `src/modules/material/repository.js:2969` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| material.waechterGlocken | `src/modules/material/components/MaterialWaechter.jsx:51` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.demoSaeen | `src/modules/material/repository.js:3002` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| unterkunft.unterkunftZuordnen | `src/lib/befehle.metier.js:165` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.belegen | `src/modules/unterkunft/repository.js:353` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.aufenthaltEntfernen | `src/modules/unterkunft/aufenthaltEntfernen.js:28` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.mitarbeiterEntfernt | `src/modules/unterkunft/repository.js:921` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.planErzeugen | `src/modules/unterkunft/repository.js:1790` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.planen | `src/modules/unterkunft/repository.js:1738` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.planAbgleichen | `src/modules/unterkunft/repository.js:1765` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.kautionBuchen | `src/modules/unterkunft/kautionSchluessel.js:176` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.schluesselAusgeben | `src/modules/unterkunft/kautionSchluessel.js:177` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.schluesselZurueck | `src/modules/unterkunft/kautionSchluessel.js:178` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.protokollAnlegen | `src/modules/unterkunft/kautionSchluessel.js:179` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.kandidatHinzufuegen | `src/modules/unterkunft/repository.js:2111` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.kandidatEntfernen | `src/modules/unterkunft/repository.js:2158` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.entscheidungFesthalten | `src/modules/unterkunft/repository.js:2233` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.schrittSetzen | `src/modules/unterkunft/repository.js:2209` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.rueckblickSetzen | `src/modules/unterkunft/repository.js:2182` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.entscheidungZuruecknehmen | `src/modules/unterkunft/repository.js:2348` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.sucheBeauftragen | `src/modules/unterkunft/planBedarf.js:133` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.problemMelden | `src/modules/unterkunft/repository.js:2585` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.parameterSetzen | `src/modules/unterkunft/repository.js:2416` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.pruefungAbgleichen | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:116` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.leerstandBedarfMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:232` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.freigabeMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:282` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.uebersichtMelden | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:410` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.demoSeeden | `src/modules/unterkunft/repository.js:983` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| fuhrpark.schadenMelden | `src/modules/fuhrpark/repository.js:1820` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| fuhrpark.panneStatusSetzen | `src/modules/fuhrpark/repository.js:1821` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| fuhrpark.reparaturFreigeben | `src/modules/fuhrpark/components/ReparaturFreigabe.jsx:35` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| fuhrpark.tuevGlockeSenden | `src/modules/fuhrpark/components/FuhrparkWaechter.jsx:19` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.fuehrerscheinGlockeSenden | `src/modules/fuhrpark/components/FuehrerscheinWaechter.jsx:13` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.bedarfGlockeSenden | `src/modules/fuhrpark/bedarfGlocke.js:16` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.liste | `src/modules/fuhrpark/repository.js:1739` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| fuhrpark.einstellungen | `src/modules/fuhrpark/repository.js:1740` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| fahrgemeinschaft.fahrgemeinschaft.mitarbeiterEntfernt | `src/modules/fahrgemeinschaft/repository.js:393` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| fahrgemeinschaft.fahrgemeinschaft.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:454` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| fahrgemeinschaft.fahrgemeinschaft.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:485` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| fahrgemeinschaft.fahrgemeinschaften.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:1119` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| fahrgemeinschaft.fahrgemeinschaften.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:1156` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| fahrgemeinschaft.statusSetzen | `src/modules/fahrgemeinschaft/repository.js:1186` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| fahrgemeinschaft.kraftstoffKonfliktMelden | `src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx:17` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fahrgemeinschaft.demoSaeen | `src/modules/fahrgemeinschaft/repository.js:529` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| verwaltung.austrittDokumenteNachholen | `src/modules/verwaltung/austrittDokumente.js:43` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.sicherheitsrisikoMelden | `src/modules/verwaltung/autopilot/sicherheit.js:20` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.kundenStammSetzen | `src/modules/verwaltung/components/KundenStammdaten.jsx:118` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.plansperreZelleSetzen | `src/modules/verwaltung/components/PlansperreJeFunktion.jsx:84` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.dokumentAnfordern | `src/modules/verwaltung/components/VerwaltungBereich.jsx:198` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.dokumentAnfordernAuto | `src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js:60` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.nachweisUebernehmen | `src/modules/verwaltung/BefaehigungFelder.jsx:40` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.dokumentTypenDublettenZusammenfuehren | `src/modules/verwaltung/components/VerwaltungBereich.jsx:247` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.dokumentTypPflichtUmschalten | `src/modules/verwaltung/components/VerwaltungBereich.jsx:710` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.schulungBezahlt | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1683` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.urlaubJahrUebernehmen | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1866` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.urlaubSpeichern | `src/modules/verwaltung/components/VerwaltungBereich.jsx:1896` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.verpflegungSpeichern | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2207` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.medDokumentSpeichern | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2553` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.medDokumentLoeschen | `src/modules/verwaltung/components/VerwaltungBereich.jsx:2649` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.mitarbeiterFicheAnlegen | `src/modules/stammdaten/StammdatenSchirm.jsx:373` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| verwaltung.mitarbeiterAnlegen | `src/modules/verwaltung/mitarbeiterAnlegen.js:91` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.psaAusgabeUnterschreiben | `src/modules/ma/PsaAusgabeUnterschreiben.jsx:58` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.urlaubEinheitUmstellen | `src/modules/verwaltung/urlaubEinheitSchreiben.js:98` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.urlaubAnspruchAusFiche | `src/modules/stammdaten/StammdatenSchirm.jsx:1173` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| verwaltung.urlaubVerbuchen | `src/modules/abwesenheit/wirkung.js:91` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.einsatzFreigabeAnfordern | `src/modules/abwesenheit/wirkung.js:105` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.einsatzFreigabeEntscheiden | `src/modules/verwaltung/repository.js:2345` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| verwaltung.urlaubStornieren | `src/modules/abwesenheit/wirkung.js:192` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.dokumentRegelSetzen | `src/modules/stammdaten/StammdatenSchirm.jsx:1042` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| statistik.alleVorschlaegeAnnehmen | `src/modules/statistik/components/StatistikBereich.jsx:469` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.zuordnungenEntscheiden | `src/modules/statistik/components/StatistikBereich.jsx:579` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.zuordnungenZuruecksetzen | `src/modules/statistik/components/StatistikBereich.jsx:543` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.rechnungZeitraumUebernehmen | `src/modules/statistik/components/StatistikBereich.jsx:799` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.rechnungZeitraumZuruecksetzen | `src/modules/statistik/components/StatistikBereich.jsx:843` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.befundZuruecknehmen | `src/modules/statistik/befundRueckwege.js:70` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.befundWiedereroeffnen | `src/modules/statistik/befundRueckwege.js:33` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.befundAufgabeTrennen | `src/modules/statistik/befundRueckwege.js:41` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.wirtschaftsAlarmeMelden | `src/modules/statistik/components/WirtschaftCockpit.jsx:251` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.entscheidungStatusSetzen | `src/modules/statistik/components/WirtschaftCockpit.jsx:592` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| statistik.rechnungZeitraumSetzen | `src/modules/statistik/components/StatistikBereich.jsx:799` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.alsGelesenMarkieren | `src/modules/notifications/hooks.js:197` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.alleGelesen | `src/modules/notifications/hooks.js:199` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.zurKenntnisBestaetigen | `src/modules/notifications/hooks.js:201` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.ablehnen | `src/modules/notifications/hooks.js:205` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.schichtAusGlockeEntscheiden | `src/modules/notifications/components/NotificationBell.jsx:192` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.schichtGlockenErledigen | `src/modules/bestaetigung/repository.js:407` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| notifications.erinnern | `src/modules/notifications/hooks.js:206` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.alsUngelesenMarkieren | `src/modules/notifications/hooks.js:216` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.quittungZuruecknehmen | `src/modules/notifications/hooks.js:219` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.ablehnungGrundKorrigieren | `src/modules/notifications/hooks.js:227` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.relaisBeantworten | `src/modules/notifications/components/NotificationBell.jsx:231` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.erledigteAufraeumen | `src/modules/notifications/components/NotificationCenter.jsx:453` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.pushDeaktivieren | `src/modules/notifications/components/PushOptIn.jsx:54` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.pushAbgleich | `src/AuthGate.jsx:692` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.pushAbmelden | `src/AuthGate.jsx:853` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.maMeldungSenden | `src/modules/maDesign2/plan/planGesten.js:68` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.absageGlockeZurueckziehen | `src/modules/maTeamB1/DispoFaden.jsx:83` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.spracheSenden | `src/modules/chat/components/MaChatSchichten.jsx:585` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.umfrageAnlegen | `src/modules/chat/components/MaChatSchichten.jsx:567` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.umfrageAbstimmen | `src/modules/chat/components/ChatUmfrage.jsx:30` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.umfrageSchliessen | `src/modules/chat/components/ChatUmfrage.jsx:43` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.terminAnlegen | `src/modules/chat/components/MaChatSchichten.jsx:604` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.terminZusagen | `src/modules/chat/components/ChatTermin.jsx:34` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.terminAbsagen | `src/modules/chat/components/ChatTermin.jsx:37` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.reaktionSetzen | `src/modules/chat/components/Reaktionen.jsx:22` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.statusSetzen | `src/modules/chat/components/ChatStatus.jsx:50` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.teamHeldCheckin | `src/modules/chat/components/MaTeamHeld.jsx:75` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.anforderungAntworten | `src/modules/chat/maKanaele/MaTodoKarten.jsx:81` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.eingangMelden | `src/modules/chat/teamRechte.js:58` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| chat.alleSenden | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:99` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.alleGratulieren | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:126` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.alleGelesen | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:66` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.alleZurueckziehen | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:139` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.dispoSenden | `src/modules/chat/components/DispoChatFaeden.jsx:363` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.dispoAlsGelesen | `src/modules/chat/components/DispoChatFaeden.jsx:353` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.abteilungAntworten | `src/modules/chat/components/DispoChatFaeden.jsx:363` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeAnlegen | `src/modules/chat/components/TeamGruppen.jsx:164` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeVerwalten | `src/modules/chat/components/TeamGruppen.jsx:165` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeSenden | `src/modules/chat/components/TeamGruppen.jsx:102` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeZurueckziehen | `src/modules/chat/components/TeamGruppen.jsx:126` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeBestaetigen | `src/modules/chat/components/TeamGruppen.jsx:122` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.faktFadenSenden | `src/modules/koordination/components/Entscheidungsfeld.jsx:622` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.praesenzMelden | `src/modules/zeitbefund/components/Zeiterfassung.jsx:362` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istSakraMelden | `src/modules/zeitbefund/components/Zeiterfassung.jsx:380` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.praesenzQualifizieren | `src/modules/zeitbefund/components/Zeiterfassung.jsx:366` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.kastenAlleAnwesend | `src/modules/zeitbefund/components/Zeiterfassung.jsx:562` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.ruecknahmeQualifizierung | `src/modules/zeitbefund/components/Zeiterfassung.jsx:696` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istSetzen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:374` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.kastenNachPlan | `src/modules/zeitbefund/components/Zeiterfassung.jsx:606` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.ruecknahmeNachPlan | `src/modules/zeitbefund/components/Zeiterfassung.jsx:691` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.durchfuehrungSetzen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:404` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.kastenDurchgefuehrt | `src/modules/zeitbefund/components/Zeiterfassung.jsx:619` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.abwesenheitEintragen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:650` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.korrigieren | `src/modules/zeitbefund/components/Zeiterfassung.jsx:424` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istFreigeben | `src/modules/zeitbefund/components/Zeiterfassung.jsx:393` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istSchritteNachholen | `src/modules/zeitbefund/repository.js:557` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| zeitbefund.abrechnungSetzen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:465` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.abrechnungZuruecknehmen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:489` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.korrekturGesehen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:498` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.abrechnungNachtragen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:454` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.stundenZuordnen | `src/modules/zeitbefund/components/IstOhnePerson.jsx:56` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.standSetzen | `src/modules/datencenter/components/DatencenterView.jsx:719` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.pruefungSpeichern | `src/modules/datencenter/components/DokumentPruefDialog.jsx:173` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.unterlageAnfordern | `src/modules/datencenter/components/DokumentPruefDialog.jsx:170` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.suiviWiederherstellen | `src/modules/datencenter/components/DatencenterView.jsx:780` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.suiviEntfernen | `src/modules/datencenter/components/DatencenterView.jsx:787` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.dokumentEntfernen | `src/modules/datencenter/components/DatencenterView.jsx:777` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.dokumentWiederherstellen | `src/modules/datencenter/components/DatencenterView.jsx:766` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.dokumentBearbeiten | `src/modules/datencenter/components/DatencenterView.jsx:775` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.vorschlaegeAuto | `src/modules/datencenter/registerNachfuehrung.js:81` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.vorschlaegeSuchen | `src/modules/datencenter/components/DatencenterSituationen.jsx:134` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.vorschlagVerwerfen | `src/modules/datencenter/components/DatencenterSituationen.jsx:159` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.zielZuordnen | `src/modules/datencenter/components/ZielWahl.jsx:46` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.zeigerSchliessen | `src/modules/datencenter/planAusfuehrung.js:52` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.lnHochladen | `src/modules/dateien/components/BaustellenPostfach.jsx:388` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.rechnungZuordnen | `src/modules/dateien/components/BaustellenPostfach.jsx:429` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.tankbelegHochladen | `src/modules/dateien/components/BaustellenPostfach.jsx:491` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.lnEntfernen | `src/modules/dateien/components/BaustellenPostfach.jsx:1085` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.rechnungZuordnungEntfernen | `src/modules/dateien/components/BaustellenPostfach.jsx:1123` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.tankbelegEntfernen | `src/modules/dateien/components/BaustellenPostfach.jsx:1189` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.baustelleArchivieren | `src/modules/dateien/repository.js:349` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| dateien.lnDateienFreigeben | `src/modules/dateien/SpeicherView.jsx:74` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.alleUploadsFreigeben | `src/modules/dateien/SpeicherView.jsx:100` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.auDateienFreigeben | `src/modules/dateien/SpeicherView.jsx:81` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokPdfAusgeben | `src/modules/dateien/components/DokumentAnsicht.jsx:676` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokAppSenden | `src/modules/dateien/components/DokumentAnsicht.jsx:899` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokRueckgabeAblegen | `src/modules/dateien/components/DokumentAnsicht.jsx:917` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokZustandSetzen | `src/modules/dateien/components/DokumentAnsicht.jsx:956` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokNeueVersion | `src/modules/dateien/components/DokumentAnsicht.jsx:988` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokArchivieren | `src/modules/dateien/components/DokumentAnsicht.jsx:973` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokKorrigieren | `src/modules/dateien/components/DokumentAnsicht.jsx:1326` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokFreigeben | `src/modules/dateien/components/DokumentAnsicht.jsx:824` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokUnterschreiben | `src/modules/dateien/components/DokumentAnsicht.jsx:722` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokBauueberwacherUnterschrift | `src/modules/dateien/components/DokumentAnsicht.jsx:748` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokZurueckAnManager | `src/modules/dateien/components/DokumentAnsicht.jsx:792` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.dokKorrekturAnfordern | `src/modules/dateien/components/DokumentAnsicht.jsx:843` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| papierkorb.endgueltigLoeschen | `src/modules/papierkorb/components/PapierkorbAnsicht.jsx:83` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| rueckgaengig.avisWiederherstellen | `src/modules/rueckgaengig/wiederMelden.js:127` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| rueckgaengig.angebotAnnehmen | `src/modules/rueckgaengig/angebot.js:78` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| anforderungen.anforderungStellen | `src/modules/anforderungen/components/DispoAnforderungen.jsx:58` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| anforderungen.anforderungErinnern | `src/modules/anforderungen/components/DispoAnforderungen.jsx:114` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| anforderungen.anforderungZurueckziehen | `src/modules/anforderungen/components/DispoAnforderungen.jsx:115` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| anforderungen.anforderungBeantworten | `src/modules/anforderungen/components/MaFuerDich.jsx:100` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| antraege.statusMelden | `src/modules/antraege/checkinStatus.js:80` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| antraege.checkinKorrigieren | `src/modules/antraege/repository.js:1706` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| arbeitsunfall.unfallMelden | `src/modules/arbeitsunfall/repository.js:49` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.unfallNachholen | `src/modules/arbeitsunfall/repository.js:71` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.krankVerknuepfen | `src/modules/arbeitsunfall/repository.js:77` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.verbandbuchBearbeiten | `src/modules/arbeitsunfall/repository.js:81` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.nkErfassen | `src/modules/arbeitsunfall/nkAuto.js:47` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitMeldung.nachmelden | `src/modules/zeitMeldung/ZeitMeldung.jsx:25` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitMeldung.reklamieren | `src/modules/zeitMeldung/ZeitMeldung.jsx:53` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitMeldung.folgeAufgabe | `src/modules/zeitMeldung/folge.js:119` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zeitMeldung.folgeErledigen | `src/modules/zeitMeldung/components/FolgeWaechter.jsx:44` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| pflichten.deckungMelden | `src/modules/pflichten/components/PflichtenDeckung.jsx:132` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkBewerten | `src/modules/audit/components/NkRegister.jsx:457` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkSofortmassnahme | `src/modules/audit/components/NkRegister.jsx:463` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkUrsacheFesthalten | `src/modules/audit/components/NkRegister.jsx:469` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkMassnahmeHinzufuegen | `src/modules/audit/components/NkRegister.jsx:481` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkMassnahmeZurueckziehen | `src/modules/audit/components/NkRegister.jsx:417` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkKorrekturMelden | `src/modules/audit/components/NkRegister.jsx:411` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkWirksamkeitPruefen | `src/modules/audit/components/NkRegister.jsx:498` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkErklaerungAnfordern | `src/modules/audit/components/NkRegister.jsx:475` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkErklaerungZurueckziehen | `src/modules/audit/components/NkRegister.jsx:445` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkErklaerungAbgeben | `src/modules/audit/components/MaNkErklaerungen.jsx:88` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkSchliessen | `src/modules/audit/components/NkRegister.jsx:516` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkWiedereroeffnen | `src/modules/audit/components/NkRegister.jsx:520` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeRahmenSetzen | `src/modules/audit/components/AuditParcours.jsx:199` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeBefundSetzen | `src/modules/audit/components/AuditMappe.jsx:473` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeGleisSetzen | `src/modules/audit/components/AuditMappe.jsx:224` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeZurueckziehen | `src/modules/audit/components/AuditMappe.jsx:379` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeWiederherstellen | `src/modules/audit/components/AuditMappe.jsx:365` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.parcoursKorrekturZuweisen | `src/modules/audit/components/AuditParcours.jsx:600` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.parcoursKorrekturErledigt | `src/modules/audit/components/AuditParcours.jsx:606` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.parcoursWirksamkeit | `src/modules/audit/components/AuditParcours.jsx:644` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.kiSetzen | `src/modules/smart/components/KiSchalter.jsx:31` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.relaisStellen | `src/modules/smart/relaisRepository.js:42` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.relaisBeantworten | `src/modules/smart/relaisRepository.js:50` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.radarAblegen | `src/modules/projekte/components/AkteAnsicht.jsx:263` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.dossierWiederOeffnen | `src/legacy/App.jsx:4936` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| assistent.entwurfVorbereiten | `src/modules/assistent/components/AssistentFrage.jsx:495` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.befehlAblehnen | `src/modules/assistent/components/AssistentFrage.jsx:575` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.auftragAusfuehren | `src/modules/assistent/components/AssistentFrage.jsx:568` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.jaMessen | `src/modules/assistent/vollHandelnTueren.js:41` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| assistent.auftragZuruecknehmen | `src/modules/assistent/components/AssistentFrage.jsx:580` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.szenarioSpeichern | `src/modules/assistent/vollHandelnTueren.js:77` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.relaisSenden | `src/modules/assistent/components/AssistentFrage.jsx:707` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.gesteAusfuehren | `src/modules/assistent/components/AssistentFrage.jsx:728` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.auftragAnnehmen | `src/modules/assistent/components/AssistentFrage.jsx:743` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.auftragVerwerfen | `src/modules/assistent/components/AssistentFrage.jsx:757` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftragAnlegen | `src/modules/assistent/components/AssistentFrage.jsx:612` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftragStand | `src/modules/assistent/components/AssistentFrage.jsx:622` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftragGetan | `src/modules/assistent/components/AssistentFrage.jsx:561` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftraegeSichern | `src/modules/assistent/dauerauftragServer.js:33` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| assistent.vorbereitungAntworten | `src/modules/assistent/dauerauftragServer.js:74` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.rueckmeldungGeben | `src/modules/assistent/components/AssistentFrage.jsx:762` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.lernenZuruecksetzen | `src/modules/assistent/components/AssistentFrage.jsx:774` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| mitteilungen.nachrichtAnMaSenden | `src/modules/mitteilungen/MsgsView.jsx:81` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| mitteilungen.pultAntwortSenden | `src/modules/mitteilungen/MsgsView.jsx:78` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| mitteilungen.nachrichtBearbeiten | `src/modules/mitteilungen/MsgsView.jsx:201` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| mitteilungen.nachrichtLoeschen | `src/modules/mitteilungen/MsgsView.jsx:206` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| mitteilungen.anAlleSenden | `src/modules/mitteilungen/MsgsView.jsx:94` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| mitteilungen.fadenArchivieren | `src/modules/mitteilungen/components/MitteilungenZentrale.jsx:162` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| rechte.moduleJeProfilSpeichern | `src/modules/rechte/ModuleJeProfil.jsx:59` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| rechte.rechtUmschalten | `src/modules/rechte/RechteMatrix.jsx:73` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| rechte.jeKontoGeben | `src/modules/rechte/RechteJeKonto.jsx:90` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| rechte.jeKontoBeenden | `src/modules/rechte/RechteJeKonto.jsx:92` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.selbstAufgabeAnlegen | `src/modules/todo/components/TodoEcke.jsx:806` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.vorschlagUebernehmen | `src/modules/todo/components/TodoEcke.jsx:813` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabeStarten | `src/modules/todo/components/TodoEcke.jsx:651` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabeBlockieren | `src/modules/todo/components/AufgabePanel.jsx:343` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabeErledigtMelden | `src/modules/todo/components/TodoEcke.jsx:659` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.erledigungZuruecknehmen | `src/modules/todo/components/TodoEcke.jsx:662` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.organisationVorschlagen | `src/modules/todo/components/TodoEcke.jsx:641` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.nachrichtSenden | `src/modules/todo/components/TodoEcke.jsx:524` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabeLoeschen | `src/modules/todo/components/TodoEcke.jsx:670` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabeZuweisen | `src/modules/todo/components/AufgabePanel.jsx:309` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabePruefen | `src/modules/todo/components/AufgabePanel.jsx:279` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabeZurueckgeben | `src/modules/todo/components/AufgabePanel.jsx:343` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.aufgabeWiederoeffnen | `src/modules/todo/components/AufgabePanel.jsx:258` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.erinnerungenSenden | `src/modules/todo/components/ErinnerungenSenden.jsx:45` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.berichtSenden | `src/modules/todo/components/TodoEcke.jsx:121` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| todo.berichtAnlageEntfernen | `src/modules/todo/components/TodoEcke.jsx:173` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verlauf.richtigstellen | `src/modules/verlauf/components/VerlaufView.jsx:328` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.mitarbeiterAnlegen | `src/modules/stammdaten/StammdatenSchirm.jsx:373` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.mitarbeiterFeldAendern | `src/modules/stammdaten/StammdatenSchirm.jsx:326` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.distanzVerwerfen | `src/modules/stammdaten/StammdatenSchirm.jsx:346` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.mitarbeiterEinladen | `src/modules/stammdaten/StammdatenSchirm.jsx:551` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.alleEinladen | `src/modules/stammdaten/StammdatenSchirm.jsx:672` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.einladungErneutSenden | `src/modules/stammdaten/StammdatenSchirm.jsx:609` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.funktionenBestaetigen | `src/modules/stammdaten/StammdatenSchirm.jsx:111` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.kontoAktivieren | `src/modules/stammdaten/StammdatenSchirm.jsx:625` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.passwortZuruecksetzen | `src/modules/stammdaten/StammdatenSchirm.jsx:714` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.zugangLoeschen | `src/modules/stammdaten/StammdatenSchirm.jsx:735` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.mitarbeiterEntfernen | `src/modules/stammdaten/StammdatenSchirm.jsx:388` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.austrittPlanLeeren | `src/modules/stammdaten/StammdatenSchirm.jsx:412` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.austrittKaskade | `src/modules/stammdaten/StammdatenSchirm.jsx:528` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.austrittLohnMelden | `src/modules/stammdaten/StammdatenSchirm.jsx:509` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.sperrregelWechseln | `src/modules/stammdaten/StammdatenSchirm.jsx:176` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.schreibrechteSetzen | `src/modules/stammdaten/StammdatenSchirm.jsx:286` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.funktionKatalogPflegen | `src/modules/stammdaten/StammdatenSchirm.jsx:846` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.doppelfunktionenPflegen | `src/modules/stammdaten/StammdatenSchirm.jsx:887` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.kombinationenPflegen | `src/modules/stammdaten/StammdatenSchirm.jsx:934` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.vorschauHorizontSetzen | `src/modules/stammdaten/StammdatenSchirm.jsx:1080` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.arbzgRegelungSchalten | `src/modules/stammdaten/ArbzgRegelungSchalter.jsx:38` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.parameterSetzen | `src/modules/stammdaten/StammdatenSchirm.jsx:796` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.psaPflegen | `src/modules/stammdaten/StammdatenSchirm.jsx:1323` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| stammdaten.baustelleAdresseSchreiben | `src/modules/stammdaten/BaustellenAdressenPanel.jsx:74` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.baustelleKoordinatenPruefen | `src/modules/stammdaten/BaustellenAdressenPanel.jsx:41` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.baustelleBundeslandSetzen | `src/modules/stammdaten/BaustellenAdressenPanel.jsx:112` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.baustelleArchivieren | `src/modules/stammdaten/BaustellenAdressenPanel.jsx:72` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.kontingentRegelungSetzen | `src/modules/stammdaten/PlanungNachVertrag.jsx:54` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.wochenkontingentSetzen | `src/modules/stammdaten/PlanungNachVertrag.jsx:110` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.kontingentFreigeben | `src/modules/stammdaten/PlanungNachVertrag.jsx:159` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| stammdaten.kontingentFreigabeZuruecknehmen | `src/modules/stammdaten/PlanungNachVertrag.jsx:166` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| demo.globaleDemoEinschalten | `src/modules/diagnose/components/DiagnoseView.jsx:1031` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.akteAnlegen | `src/modules/phasec/PhaseCSchirme.jsx:298` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.checklisteMitAkteErzeugen | `src/modules/phasec/PhaseCSchirme.jsx:328` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.checklisteEntwurfLegen | `src/modules/phasec/PhaseCSchirme.jsx:398` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.checklisteNachfuehren | `src/modules/phasec/PhaseCSchirme.jsx:437` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.nachPlanAktualisieren | `src/modules/phasec/PlanVeraltetLeiste.jsx:37` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.akteWaehlen | `src/modules/phasec/PhaseCSchirme.jsx:287` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.punktAbzeichnen | `src/modules/phasec/PhaseCSchirme.jsx:510` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.qmFreigabeErteilen | `src/modules/phasec/PhaseCSchirme.jsx:829` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.qmFreigabeZurueckziehen | `src/modules/phasec/PhaseCSchirme.jsx:832` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.kontrolleVorbereiten | `src/modules/phasec/PhaseCSchirme.jsx:559` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.kontrolleErfassen | `src/modules/phasec/PhaseCSchirme.jsx:1032` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentInAppSenden | `src/modules/phasec/PhaseCSchirme.jsx:682` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentTeilenVermerken | `src/modules/phasec/PhaseCSchirme.jsx:658` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentUnterschreiben | `src/modules/phasec/PhaseCSchirme.jsx:795` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.lnZurueckAnManager | `src/modules/phasec/PhaseCSchirme.jsx:726` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.lnwFreigeben | `src/modules/phasec/PhaseCSchirme.jsx:737` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.lnwKorrekturAnfordern | `src/modules/phasec/PhaseCSchirme.jsx:747` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentKorrigieren | `src/modules/phasec/PhaseCSchirme.jsx:704` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentExportieren | `src/modules/phasec/PhaseCSchirme.jsx:752` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentZustandSetzen | `src/modules/phasec/PhaseCSchirme.jsx:917` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentRueckgabe | `src/modules/phasec/PhaseCSchirme.jsx:918` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentNeueVersion | `src/modules/phasec/PhaseCSchirme.jsx:919` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentArchivieren | `src/modules/phasec/PhaseCSchirme.jsx:920` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zwillingRegler.katalog_zeile_setzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:275` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.vertretung_setzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:370` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.traeger_setzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:506` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.frist_setzen | `src/modules/zwillingRegler/etape7/stand.js:44` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.regler_soll_setzen | `src/modules/zwillingRegler/eineSeite/EineSeite.jsx:95` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.leitstand_soll_setzen | `src/modules/planspiel1215/gesten/soll.js:162` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.stundenkette_soll_setzen | `src/modules/zwillingRegler/stundenKetteLaden.js:37` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.profilziel_soll_setzen | `src/modules/zwillingRegler/eineSeite/SollZiele.jsx:96` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.autonomie_setzen | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:431` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.selbststaendigkeit_setzen | `src/modules/planspiel1215/gesten/selbst.js:56` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.selbst_zusatz_kippen | `src/modules/zwillingRegler/selbst/SelbstWahl.jsx:68` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.stufe5_setzen | `src/modules/zwillingRegler/stufe5/Stufe5Zeile.jsx:67` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.stufe5_rueckgaengig | `src/modules/zwillingRegler/stufe5/Stufe5Zeile.jsx:75` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.szenario_ueben | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:259` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.szenario_entwurf | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:259` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.szenario_annehmen | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:262` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.szenario_uebernehmen | `src/modules/zwillingRegler/etape7/stand.js:90` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.plan_aktionen_anwenden | `src/modules/zwillingRegler/q6/planUebernehmen.js:30` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.szenario_angewendet | `src/modules/zwillingRegler/etape7/stand.js:94` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.szenario_verwerfen | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:400` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.fg_vorschlaege_speichern | `src/modules/zwillingRegler/q6/FgSzenarioUebernehmen.jsx:40` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.vorwarnung_melden | `src/modules/zwillingRegler/leitstand/laden.js:53` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.kette_woche_schreiben | `src/modules/zwillingRegler/leitstand/laden.js:55` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.prognose_schreiben | `src/modules/zwillingRegler/leitstand/laden.js:65` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.autonomie_melden | `src/modules/zwillingRegler/leitstand/Leitstand.jsx:178` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.messung_geste_setzen | `src/modules/zwillingRegler/messung/MessungGesten.jsx:35` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.messung_stunden_setzen | `src/modules/zwillingRegler/messung/laden.js:35` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.prognose_ist_merken | `src/modules/zwillingRegler/q2rest/prognoseIstLaden.js:54` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.plan_lv_melden | `src/modules/zwillingRegler/q5t7/planLv.js:112` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.notation_fakt_vorschlagen | `src/modules/zwillingRegler/q2/NotationFakten.jsx:43` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.datencenter_anfrage_schliessen | `src/modules/zwillingRegler/verhalten/AlarmZwilling.jsx:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.anforderung_erfuellt | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:41` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.vorhersage_festhalten | `src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx:34` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.entscheidung_zuruecknehmen | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:45` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.papierkorb_wiederherstellen | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:39` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.natur_alle_bestaetigen | `src/modules/zwillingRegler/ablaeufeNeu/schalter.js:125` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.band_unterschrift_anfordern | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:61` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.band_ln_anfordern | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:116` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingZustand.fakten_lesen_klingel | `src/modules/zwillingZustand/laden.js:29` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingZustand.assistent_melden | `src/modules/zwillingZustand/laden.js:72` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingZustand.kompass_melden | `src/modules/zwillingZustand/zustand.js:158` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingZustand.ereignis_melden | `src/modules/zwillingZustand/laden.js:80` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingZustand.ausfall_melden | `src/modules/zwillingZustand/laden.js:91` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingZustand.ln_plan_verbinden | `src/modules/zwillingZustand/uploadsVerbunden1214.js:39` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingZustand.abweichung_foto_ablegen | `src/modules/zwillingZustand/uploadsVerbunden1214.js:67` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.vorbereiten | `src/lib/ketten/repository.js:175` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.starten | `src/modules/ketten/components/ErsatzKetteHost.jsx:279` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.freigeben | `src/lib/ketten/repository.js:567` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schritt_ausfuehren | `src/lib/ketten/eineHand.js:104` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.schritt.plan_ersetzen | `src/lib/ketten/repository.js:352` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schritt.bestaetigung_anfordern | `src/lib/ketten/repository.js:400` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schritt.informationen | `src/lib/ketten/repository.js:439` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schritt.dokumente_pruefen | `src/lib/ketten/repository.js:466` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schritt.aufgabe | `src/lib/ketten/repository.js:512` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schritt_zurueckziehen | `src/lib/ketten/ersatzAbgelehnt.js:115` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.abbrechen | `src/lib/ketten/repository.js:1107` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schritt_wiederholen | `src/modules/ketten/steuerung.js:66` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.ersatz_abgelehnt_weiter | `src/lib/ketten/ersatzAbgelehnt.js:96` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| erfahrung.lehre_schreiben | `src/lib/erfahrung/repository.js:63` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| erfahrung.lehre_schliessen | `src/lib/erfahrung/repository.js:94` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| erfahrung.lehre_wiederoeffnen | `src/lib/erfahrung/repository.js:94` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| diagnose.divergenz_aufheben | `src/modules/diagnose/divergenzAufheben.js:33` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.meldungen_zurueckziehen | `src/modules/diagnose/components/DiagnoseView.jsx:198` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.backfill | `src/modules/diagnose/components/DiagnoseView.jsx:609` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| autopilotPlanung.tausch_auto_umsetzen | `src/modules/autopilotPlanung/tauschAuto.js:44` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel1215.einstellen_ja | `src/modules/planspiel1215/host/einstellen/steuerung.js:208` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel1215.netz_steuern | `src/modules/planspiel1215/gesten/netzSteuerung.js:67` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.au-fehlt-server | `supabase/migrations/20261130170100_abwesenheit_au_fehlt_cron.sql:36` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.aufbewahrung-inventar | `supabase/migrations/20261106150300_hygiene_h6_aufbewahrung_register.sql:174` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.bestaetigung-ep-erinnern | `supabase/migrations/20261107180100_ps03_einsatzplanung_bestaetigung_erinnerung.sql:154` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.dokumente-ablauf | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:647` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.dokumente-blob-nachzug | `supabase/migrations/20261103171300_lotb_dokumente_blob_nachzug_ein.sql:49` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.erinnerungen-verarbeiten | `supabase/migrations/20260717100002_p2_notification_triggers.sql:342` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.event-log-partitionen | `supabase/migrations/20260717000003_event_log.sql:253` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.fuhrpark-adac | `supabase/migrations/20261204200120_fuhrpark_adac_frist.sql:327` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.fuhrpark-fristen | `supabase/migrations/20261130160100_fuhrpark_fuehrerschein_server_tick.sql:176` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.fuhrpark-fs-60 | `supabase/migrations/20261204200110_fuhrpark_fuehrerschein_60_server.sql:172` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.fuhrpark-glocken | `supabase/migrations/20261130020000_fuhrpark_tuev_server_tick.sql:286` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.fuhrpark-tuev-60 | `supabase/migrations/20261204200100_fuhrpark_tuev_60_server.sql:180` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.g6-event-log-pflege | `supabase/migrations/20261104030600_audit_g6_warnlisten_und_pflege.sql:242` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.geld-lexoffice-auto-abgleich | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:250` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.geld-lexoffice-auto-freigabe | `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql:494` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.komm-autopilot-1214 | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:523` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.kraftstoff-lexoffice | `supabase/migrations/20261201005110_kraftstoff_lexoffice_cron.sql:20` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.kv-spiegel-fehler-alarm | `supabase/migrations/20261113433230_g42_kv_spiegel_fehler_alarm.sql:180` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.l1-abgelehnt-ohne-ersatz | `supabase/migrations/20261130101000_l1_abgelehnt_ohne_ersatz.sql:192` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.l2-fristen-glocken | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:364` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.l3-klaerung-fristen | `supabase/migrations/20261130121000_l3_klaerung_fristen_glocken.sql:207` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.ln-mail | `supabase/migrations/20261203001200_ln_mail.sql:774` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.ln-offenbach-ln-fehlt | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:344` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.ma-fristen-glocken | `supabase/migrations/20261105040300_audit_e6_ma_fristen_takt.sql:41` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.material-bestand | `supabase/migrations/20261204200140_material_bestand_niedrig_server.sql:324` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.material-miete-ende | `supabase/migrations/20261204200130_material_miete_ende_server.sql:187` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.n3-bg-frist | `supabase/migrations/20261213200200_n3_bg_frist.sql:87` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.n3-fz-tuev-sortie | `supabase/migrations/20261213200400_n3_fz_tuev_sortie.sql:62` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.n3-ln-kw-fehlt-alle | `supabase/migrations/20261213200600_n3_ln_kw_fehlt_alle.sql:177` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.n3-lv-verbrauch | `supabase/migrations/20261213200000_n3_lv_verbrauch_server.sql:206` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.netz-perf-weiter | `supabase/migrations/20261202000400_netz_perf_lauf.sql:48` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.notifications-gelesen-purge | `supabase/migrations/20261216100100_notifications_muster_index_purge.sql:87` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.notify-auto-taeglich | `supabase/migrations/20261112402130_t44_notify_auto_taeglich.sql:170` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.papierkorb-frist | `supabase/migrations/20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql:160` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.planungsfall-offen-erinnern | `supabase/migrations/20261130197000_planungsfall_offen_erinnerung.sql:165` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.psa-ausgabe-erinnern | `supabase/migrations/20261130170210_psa_ausgabe_cron.sql:20` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.push-abo-erinnerung | `supabase/migrations/20261106150350_rappels_push_abdeckung.sql:177` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.push-uhr | `supabase/migrations/20260925090100_push_kette_die_uhr.sql:37` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.push-uhr-kehraus | `supabase/migrations/20260925090100_push_kette_die_uhr.sql:40` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.s2-aufbewahrung | `supabase/migrations/20261103180320_s2_aufbewahrung_sechs_monate.sql:164` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.s2-profil-austritt | `supabase/migrations/20261103180310_s2_profil_folgt_austritt.sql:124` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.sicherung-taeglich | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:347` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.signale-v2-digest | `supabase/migrations/20261216300000_signale_v2.sql:264` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.smart-dauerauftraege | `supabase/migrations/20261112420400_smart_dauerauftrag_server.sql:329` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.tagesbericht-auto-erinnerung-morgen | `supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:310` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.tagesbericht-auto-erinnerung-nachmittag | `supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:308` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.team-anforderung-auto-erinnern | `supabase/migrations/20261108203050_team_anforderungen_auto_erinnern_takt.sql:19` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.unterkunft-fristen-glocken | `supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql:367` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.verlauf-archiv-tage | `supabase/migrations/20261112402120_t20_verlauf_archiv_tabelle.sql:165` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.vernetzung-tick | `supabase/migrations/20261217120400_vernetzung_auftraege.sql:188` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.waechter-uhr | `supabase/migrations/20261031122000_w1k2_waechter_uhr.sql:226` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.waisen-berechnen-stuendlich | `supabase/migrations/20261113433160_waisen_berechnen_stuendlich.sql:21` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.cron.zwilling-kette-woche-mahnen | `supabase/migrations/20261213650300_zwilling_kette_woche_mahnen.sql:80` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| server.edge.admin-accounts | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.assistent-ki | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.backfill | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.kartenlink | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.konfig | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.ks-schaetz-waechter | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.lexoffice-tankbeleg | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.ln-mail | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.netz-vorschlaege | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.notify | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.push-dispatch | — | D5 | aucune ligne citée valide | liste à part |
| server.edge.tagesbericht-anhang-loeschen | — | D5 | aucune ligne citée valide | liste à part |
| plan1222.regler_schreiben | `src/modules/planspiel1215/host/plan1222/regler/schreiben.js:79` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan1222.einfach_uebernehmen | `src/modules/planspiel1215/host/einstellen/einfach1222/lage.js:90` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan1222.hand_einplanen | `src/modules/planspiel1215/host/plan1222/hand/planPorten.js:18` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan1222.auftrag_an_disposition | `src/modules/planspiel1215/host/plan1222/projekt/auftragNachweis1222.js:63` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan1222.autopilot_stufe | `src/modules/planspiel1215/host/plan1222/ville-autopilot/VilleAutopilot.jsx:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| erfahrung.lehreSchreiben | `src/lib/erfahrung/repository.js:137` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| erfahrung.lehreSchliessen | `src/lib/erfahrung/repository.js:186` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| erfahrung.lehreWiederoeffnen | `src/lib/erfahrung/repository.js:217` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schrittAusfuehren | `src/lib/ketten/repository.js:861` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.schrittZurueckziehen | `src/lib/ketten/repository.js:981` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.plan_ersetzen | `src/lib/ketten/repository.js:343` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.bestaetigung_anfordern | `src/lib/ketten/repository.js:392` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.informationen | `src/lib/ketten/repository.js:420` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.dokumente_pruefen | `src/lib/ketten/repository.js:444` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.aufgabe | `src/lib/ketten/repository.js:505` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| ketten.ersatzAbgelehntWeiter | `src/lib/ketten/ersatzAbgelehnt.js:96` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.eineHandMessen | `src/lib/ketten/eineHand.js:104` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.vorschlagZeileSchreiben | `src/lib/zwilling/netzLauf.js:291` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| glocke.geschwisterQuittieren | `src/lib/zwilling/signalEinmal.js:316` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planung.tauschUmsetzen | `src/modules/autopilotPlanung/tauschAuto.js:54` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| autopilot.planungMelden | `src/modules/autopilotPlanung/tauschAuto.js:45` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.meldungenZurueckziehen | `src/modules/diagnose/components/DiagnoseView.jsx:198` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.divergenzAufheben | `src/modules/diagnose/divergenzAufheben.js:33` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.lesequelleSetzen | `src/modules/diagnose/components/DiagnoseView.jsx:688` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.rollenV2Setzen | `src/modules/diagnose/components/DiagnoseView.jsx:660` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.clientFehlerServer | `src/modules/diagnose/errorLog.js:221` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.warteschlangeRejeu | `src/modules/diagnose/components/WarteschlangeTafel.jsx:42` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.dashboardsZuruecksetzen | `src/modules/diagnose/components/DiagnoseView.jsx:825` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.protokolleLeeren | `src/modules/diagnose/components/DiagnoseView.jsx:944` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.baustellenWaisenBereinigen | `src/modules/diagnose/components/DiagnoseView.jsx:988` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.globaleDemo | `src/modules/diagnose/components/DiagnoseView.jsx:1031` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.werksReset | `src/modules/diagnose/components/DiagnoseView.jsx:1091` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.backupWiederherstellen | `src/modules/diagnose/components/DiagnoseView.jsx:780` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.kontoOhneAkteMelden | `src/modules/diagnose/kontoOhneAkte.js:62` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.wiederherstellen | `src/modules/diagnose/wiederherstellungRueckfrage.js:25` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.schrittWiederholen | `src/modules/ketten/steuerung.js:72` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel.fristen | `src/modules/planspiel1215/gesten/fristen.js:74` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel.selbst | `src/modules/planspiel1215/gesten/selbst.js:56` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel.soll | `src/modules/planspiel1215/gesten/soll.js:181` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel.vertretung | `src/modules/planspiel1215/gesten/vertretung.js:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel.netz | `src/modules/planspiel1215/gesten/netzSteuerung.js:72` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel.einstellen.ja | `src/modules/planspiel1215/host/einstellen/steuerung.js:208` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planspiel.stadt.ja | `src/modules/planspiel1215/host/gestenBruecke.js:80` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.sollSetzen | `src/modules/zwillingRegler/components/StundenKette.jsx:135` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.zeileSetzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:275` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.vertretungSetzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:381` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.traegerSetzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:506` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.reglerSollSetzen | `src/modules/zwillingRegler/eineSeite/EineSeite.jsx:95` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.profilzielSollSetzen | `src/modules/zwillingRegler/eineSeite/sollZiele.js:26` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.bedingungSollSetzen | `src/modules/zwillingRegler/eineSeite/sollZiele.js:28` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingRegler.stoerungMelden | `src/modules/zwillingRegler/conceptReste/reglerReste.js:84` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.naturAlleTun | `src/modules/zwillingRegler/ablaeufeNeu/schalter.js:125` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.fristSetzen | `src/modules/zwillingRegler/etape7/stand.js:59` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.sollSetzen | `src/modules/zwillingRegler/etape7/stand.js:67` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.autonomieSetzen | `src/modules/zwillingRegler/etape7/stand.js:72` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.szenarioSpeichern | `src/modules/zwillingRegler/etape7/stand.js:78` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.szenarioAnnehmen | `src/modules/zwillingRegler/etape7/stand.js:83` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.szenarioUebernehmen | `src/modules/zwillingRegler/etape7/stand.js:89` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.szenarioVerwerfen | `src/modules/zwillingRegler/etape7/stand.js:95` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kette.sollSetzen | `src/modules/zwillingRegler/etape7/KettenZiele.jsx:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kettePremium.sollSetzen | `src/modules/zwillingRegler/kettePremium/KettePremium.jsx:284` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.sollSetzen | `src/modules/zwillingRegler/leitstand/laden.js:56` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.autonomieMelden | `src/modules/zwillingRegler/leitstand/laden.js:61` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.historieSchreiben | `src/modules/zwillingRegler/leitstand/laden.js:55` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.prognoseSchreiben | `src/modules/zwillingRegler/leitstand/laden.js:65` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.vorwarnungMelden | `src/modules/zwillingRegler/leitstand/laden.js:53` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| band.simAbsicht | `src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx:162` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.sollSetzenD1 | `src/modules/zwillingRegler/premium/LeitstandPremium.jsx:55` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| messung.gesteSetzen | `src/modules/zwillingRegler/messung/MessungGesten.jsx:35` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| messung.stundenSetzen | `src/modules/zwillingRegler/messung/stundenAbgleich.js:43` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.anforderungErfuellen | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:41` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.schleifeSchreiben | `src/modules/zwillingRegler/q1Konzept/regelschleife.js:95` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kette.schrittMelden | `src/modules/zwillingRegler/premium/MeinZwillingD1.jsx:76` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kette.auftragQuittieren | `src/modules/zwillingRegler/premium/MeinZwillingD1.jsx:108` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| planung.einplanen | `src/modules/zwillingRegler/premium/WirkungPremium.jsx:37` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.zielInGeplant | `src/modules/zwillingRegler/q2/ZieleDesTages.jsx:35` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| dispoteam.nachrichtZurAufgabe | `src/modules/zwillingRegler/q2/nachrichtAufgabe.js:34` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.schwelleUebernehmen | `src/modules/zwillingRegler/q2rest/schwellenVorschlag.js:130` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.vertretungSetzen | `src/modules/zwillingRegler/q6/Einstellen.jsx:55` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.szenarioAngewendet | `src/modules/zwillingRegler/reglerPremium/SzenarienPremium.jsx:105` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| q6.aktionenAnwenden | `src/modules/zwillingRegler/q6/planUebernehmen.js:35` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fahrgemeinschaft.vorschlaegeSpeichern | `src/modules/zwillingRegler/q6/fgUebernehmen.js:70` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| n3.prognoseIstMerken | `src/modules/zwillingRegler/q2rest/prognoseIstLaden.js:54` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| q5t7.planLvMelden | `src/modules/zwillingRegler/q5t7/planLv.js:119` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.unterschriftZurueck | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:71` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.lnAnfordernZurueck | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:126` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwilling.bandVerlauf | `src/modules/zwillingRegler/verhalten/bandHandeln.js:159` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| datencenter.anfrageErledigen | `src/modules/zwillingRegler/verhalten/AlarmZwilling.jsx:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| koordination.todoSpeichern | `src/modules/zwillingRegler/verhalten/AufgabenZwilling.jsx:118` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.zuordnenPeriode | `src/modules/zwillingRegler/verhalten/FuhrparkZwilling.jsx:33` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.vorhersageFesthalten | `src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx:34` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.selbststaendigkeitSetzen | `src/modules/zwillingRegler/selbst/SelbstWahl.jsx:110` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.stufe5Setzen | `src/modules/zwillingRegler/stufe5/stand.js:52` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.stufe5Rueckgaengig | `src/modules/zwillingRegler/stufe5/stand.js:57` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.traegerSetzen | `src/modules/zwillingRegler/traeger.js:32` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.fristUebernehmen | `src/modules/zwillingRegler/reglerPremium/ZielDetailPremium.jsx:67` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| glocke.katalogUmleiten | `src/modules/zwillingRegler/ueberall.js:214` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zustand.faktenMelden | `src/modules/zwillingZustand/laden.js:72` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zustand.kompassMelden | `src/modules/zwillingZustand/zustand.js:158` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zustand.ereignisMelden | `src/modules/zwillingZustand/laden.js:80` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zustand.ausfallMelden | `src/modules/zwillingZustand/laden.js:91` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.planUploadVerbinden | `src/modules/zwillingZustand/uploadsVerbunden1214.js:42` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| nk.fotoAblegen | `src/modules/zwillingZustand/uploadsVerbunden1214.js:64` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| band.handeln | `src/modules/zwillingRegler/verhalten/useBandHandeln.js:48` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.schaetzGlockeFuehren | `supabase/functions/ks-schaetz-waechter/index.ts:94` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| konten.verwalten | `supabase/functions/admin-accounts/index.ts:833` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| backfill.phasen | `supabase/functions/backfill/index.ts:619` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| konfig.setzen | `supabase/functions/konfig/index.ts:298` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.lexofficeVoucherSenden | `supabase/functions/lexoffice-tankbeleg/index.ts:352` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.lexofficeAbgleich | `supabase/functions/lexoffice-tankbeleg/index.ts:194` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.mailVersenden | `supabase/functions/ln-mail/index.ts:235` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.glocke | `supabase/functions/ln-mail/index.ts:216` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.testmailErgebnis | `supabase/functions/ln-mail/index.ts:599` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.eingangAblegen | `supabase/functions/ln-mail/index.ts:505` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.vorschlaegeSchreiben | `supabase/functions/netz-vorschlaege/index.ts:139` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| notify.senden | `supabase/functions/notify/index.ts:589` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| notify.zurueckziehen | `supabase/functions/notify/index.ts:396` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| push.dispatch | `supabase/functions/push-dispatch/index.ts:472` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.anhangLoeschen | `supabase/functions/tagesbericht-anhang-loeschen/index.ts:120` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| mitarbeiter.planbarSperren | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:236` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zugaenge.profilDeaktivieren | `supabase/migrations/20261103180310_s2_profil_folgt_austritt.sql:84` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.fristenGlocke | `supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql:320` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| papierkorb.fristLeeren | `supabase/migrations/20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql:130` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| bewertung.verursacherDelta | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:468` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| psa.ausgabeStornieren | `supabase/migrations/20261130235200_psa_ausgabe_storno.sql:98` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| assistent.dauerauftragSetzen | `supabase/migrations/20261112420400_smart_dauerauftrag_server.sql:224` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| assistent.vorbereiten | `supabase/migrations/20261112420400_smart_dauerauftrag_server.sql:261` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.ausfuehren | `supabase/migrations/20261202000400_netz_perf_lauf.sql:199` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.aktionAnlegen | `supabase/migrations/20261202000400_netz_perf_lauf.sql:146` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.vorgangOeffnen | `supabase/migrations/20261202000400_netz_perf_lauf.sql:183` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verlauf.auslagern | `supabase/migrations/20261112402120_t20_verlauf_archiv_tabelle.sql:140` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verlauf.archivieren | `supabase/migrations/20261106150310_hygiene_h6_eventlog_kv_tage_archivieren.sql:76` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| hygiene.inventarisieren | `supabase/migrations/20261106150300_hygiene_h6_aufbewahrung_register.sql:99` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| push.geplantUpsert | `supabase/migrations/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:112` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| aufbewahrung.purgen | `supabase/migrations/20261113433130_t38r16_s2_purge_siegel.sql:157` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| dokumente.planbarSetzen | `supabase/migrations/20261130030000_perf_timeouts.sql:123` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| glocke.e6Setzen | `supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:68` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.versandBeginnen | `supabase/migrations/20261203001200_ln_mail.sql:360` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.versandErgebnis | `supabase/migrations/20261203001200_ln_mail.sql:426` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.eingangErledigen | `supabase/migrations/20261203001200_ln_mail.sql:561` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.einstellungenAendern | `supabase/migrations/20261203001200_ln_mail.sql:256` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.mailGlocke | `supabase/migrations/20261203001200_ln_mail.sql:709` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.offenbachGlocke | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:65` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.glockenTicks | `supabase/migrations/20261205100900_fuhrpark_glocke_lot2_d7.sql:75` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.glockenTicks | `supabase/migrations/20261205100500_material_bestand_nachtruhe.sql:129` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| projekte.lvAlarm | `supabase/migrations/20261213200000_n3_lv_verbrauch_server.sql:178` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.bgFrist | `supabase/migrations/20261213200200_n3_bg_frist.sql:65` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwilling.ketteWocheMahnen | `supabase/migrations/20261213650300_zwilling_kette_woche_mahnen.sql:54` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| system.sicherungTaeglich | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:167` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| system.wiederherstellung | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:252` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| system.waisen | `supabase/migrations/20261213500300_n5_waisen_vorfilter.sql:180` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan.spur | `supabase/migrations/20261214130000_autopilot_planung.sql:212` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| terrain.zurueckziehen | `supabase/migrations/20261214140000_autopilot_terrain.sql:155` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| terrain.einspruch | `supabase/migrations/20261214140000_autopilot_terrain.sql:264` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| geld.einspruchSetzen | `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql:438` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| geld.fristFolgen | `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql:199` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| geld.vormerken | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:115` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| geld.erledigt | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:172` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| geld.abgleich | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:233` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| komm.weitergabeEntscheiden | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:278` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| komm.spur | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:90` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.auFehltGlocke | `supabase/migrations/20261130191000_f1_au_fehlt_sortie_geurteilt.sql:138` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| antraege.antrBefund | `src/modules/zwillingRegler/verhalten/appZwilling.js:179` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| system.aufbewahrungPurgen | `supabase/migrations/20261103180320_s2_aufbewahrung_sechs_monate.sql:109` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| bestaetigung.erinnerungsPlan | `src/modules/zwillingRegler/verhalten/WaErinnerung.jsx:36` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| bestaetigung.maErinnern | `supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:192` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| bestaetigung.einsatzplanungErinnern | `supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:303` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.bilanzAnzeigen | `src/modules/zwillingRegler/q1Konzept/BilanzSchluss.jsx:52` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.problemAlsFall | `src/modules/zwillingRegler/q2/chatProblem.js:43` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| diagnose.fehlerJournal | `src/modules/diagnose/errorLog.js:79` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| push.zustellen | `supabase/migrations/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:315` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| dokumente.ablaufWarnen | `supabase/migrations/20261130030000_perf_timeouts.sql:98` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| erinnerungen.eskalieren | `supabase/migrations/20261130194100_material_rueckgabe_server.sql:571` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fahrgemeinschaft.befund | `src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js:85` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.adacGlocke | `supabase/migrations/20261205100100_fuhrpark_adac_miete_sortie.sql:78` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.netzFakten | `supabase/migrations/20261204200120_fuhrpark_adac_frist.sql:192` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.fuehrerscheinGlocke | `supabase/migrations/20261130160100_fuhrpark_fuehrerschein_server_tick.sql:156` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.fs60Glocke | `supabase/migrations/20261205100920_fuhrpark_glocke_lot2_d10.sql:82` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.fsFristGlocke | `supabase/migrations/20261205100930_fuhrpark_fristen_lot3_d10.sql:89` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.panneErinnerung | `supabase/migrations/20261205100930_fuhrpark_fristen_lot3_d10.sql:122` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.tuevGlocke | `supabase/migrations/20261130020000_fuhrpark_tuev_server_tick.sql:246` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.bedarfAufraeumen | `supabase/migrations/20261130020000_fuhrpark_tuev_server_tick.sql:259` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.tuev60Glocke | `supabase/migrations/20261205100900_fuhrpark_glocke_lot2_d7.sql:68` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.tuevSortie | `supabase/migrations/20261213200400_n3_fz_tuev_sortie.sql:48` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| fuhrpark.versicherungGlocke | `supabase/migrations/20261205100930_fuhrpark_fristen_lot3_d10.sql:107` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| geld.abgleichAufrufen | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:229` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| geld.lexofficeBereitGlocke | `supabase/migrations/20261214160200_geld_lexoffice_nie_automatisch.sql:54` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ketten.probe_ziehen | `src/lib/ketten/auditProbe.js:50` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.luecken_schliessen | `src/lib/ketten/auditProbe.js:52` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.nachweis_paket_erstellen | `src/lib/ketten/auditProbe.js:54` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.meldung_vorbereiten | `src/lib/ketten/auditProbe.js:56` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.stammdaten_anlegen | `src/lib/ketten/aufnahme.js:51` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.pflichtdokumente_einholen | `src/lib/ketten/aufnahme.js:53` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.unterweisungen_zuweisen | `src/lib/ketten/aufnahme.js:55` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.konto_einladen | `src/lib/ketten/aufnahme.js:60` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.planbar_pruefen | `src/lib/ketten/aufnahme.js:63` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.ln_abschliessen | `src/lib/ketten/baustellenende.js:56` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.material_zuruecknehmen | `src/lib/ketten/baustellenende.js:57` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.unterkunft_beenden | `src/lib/ketten/baustellenende.js:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.unterlagen_nachfordern | `src/lib/ketten/baustellenende.js:59` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.abschluss_vorbereiten | `src/lib/ketten/baustellenende.js:60` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.lektion_beachten | `src/lib/ketten/repository.js:1225` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ketten.lektionBeachten | `src/modules/erfahrung/verbundenLehren.js:111` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.fuehrerschein_erneuern | `src/lib/ketten/erneuerung.js:68` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.fuehrerschein_einsaetze_sichern | `src/lib/ketten/erneuerung.js:59` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.materialrueckgabe_erneuern | `src/lib/ketten/erneuerung.js:70` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.materialrueckgabe_einsaetze_sichern | `src/lib/ketten/erneuerung.js:59` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.nachweis_erneuern | `src/lib/ketten/erneuerung.js:64` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.nachweis_einsaetze_sichern | `src/lib/ketten/erneuerung.js:59` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.tuev_erneuern | `src/lib/ketten/erneuerung.js:66` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.tuev_einsaetze_sichern | `src/lib/ketten/erneuerung.js:59` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.ersatz_schichten_suchen | `src/lib/ketten/erneuerung.js:75` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.ersatz_nachweis_pruefen | `src/lib/ketten/erneuerung.js:77` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.unterkunft_fahrt | `src/lib/ketten/repository.js:582` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ketten.kundeninformation | `src/lib/ketten/repository.js:600` | D5 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ketten.baustelle_anlegen | `src/lib/ketten/neuerAuftrag.js:56` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.machbarkeit_entscheiden | `src/lib/ketten/neuerAuftrag.js:152` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.posten_eroeffnen | `src/lib/ketten/neuerAuftrag.js:154` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.material_planen | `src/lib/ketten/neuerAuftrag.js:156` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.unterkunft_pruefen | `src/lib/ketten/neuerAuftrag.js:158` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ketten.einweisung_vorbereiten | `src/lib/ketten/neuerAuftrag.js:160` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| komm.uebergabeGlocke | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:378` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| komm.vertretungGlocke | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:146` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| komm.weitergabeErinnern | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:253` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| komm.weitergabeGlockeErloeschen | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:171` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.schaetzGlocke | `supabase/migrations/20261130198000_g4_meneurs_garde_1064.sql:231` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.lexofficeTicken | `supabase/migrations/20261206100700_kraftstoff_lexoffice_tick_trocken.sql:73` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kv.spiegelFehlerMelden | `supabase/migrations/20261113433230_g42_kv_spiegel_fehler_alarm.sql:154` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.ausnahmeOptionWaehlen | `src/modules/zwillingRegler/leitstand/Leitstand.jsx:176` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| leitstand.hebelVorschlagen | `src/modules/zwillingRegler/q1Konzept/regelschleife.js:21` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| leitstand.hebelStarten | `src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx:54` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| leitstand.nachmessen | `src/modules/zwillingRegler/q1Konzept/regelschleife.js:63` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.vorwocheSichern | `src/modules/zwillingRegler/leitstand/laden.js:319` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| leitstand.prognoseSichern | `src/modules/zwillingRegler/leitstand/laden.js:347` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| leitstand.gesamtSollAusLernen | `src/modules/zwillingRegler/leitstand/lernen.js:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.klaerungErinnern | `supabase/migrations/20261130121000_l3_klaerung_fristen_glocken.sql:181` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.kwFehltBuero | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:250` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.kwFehltAlle | `supabase/migrations/20261213200600_n3_ln_kw_fehlt_alle.sql:98` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.versandNachholenGlocke | `supabase/functions/ln-mail/index.ts:396` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.unterschriftErinnern | `supabase/functions/ln-mail/index.ts:450` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.mailTicken | `supabase/migrations/20261203001200_ln_mail.sql:593` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.freigabePruefen | `supabase/migrations/20261203001200_ln_mail.sql:447` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.ruecklaufGlocke | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:120` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.ruecklaufBestaetigtFakt | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:133` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.bestandGlocke | `supabase/migrations/20261205100500_material_bestand_nachtruhe.sql:99` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.mieteEndeGlocke | `supabase/migrations/20261205100100_fuhrpark_adac_miete_sortie.sql:179` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.mieteGlocke | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:332` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.rueckgabeGlocke | `supabase/migrations/20261130194100_material_rueckgabe_server.sql:468` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| mitarbeiter.fristenTakt | `supabase/migrations/20261105040300_audit_e6_ma_fristen_takt.sql:26` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.starten | `supabase/migrations/20261202000400_netz_perf_lauf.sql:654` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.schliessen | `supabase/migrations/20261202000400_netz_perf_lauf.sql:587` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.weitergeben | `supabase/migrations/20261202000400_netz_perf_lauf.sql:256` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.erinnern | `supabase/migrations/20261202000400_netz_perf_lauf.sql:732` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| notation.stellungnahmeMaErinnern | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:231` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| notation.stellungnahmeDispoMelden | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:238` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| notify.taeglichErinnern | `supabase/migrations/20261112402130_t44_notify_auto_taeglich.sql:153` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan.ohneErsatzMelden | `supabase/migrations/20261130101000_l1_abgelehnt_ohne_ersatz.sql:151` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan.ohneErsatzEskalieren | `supabase/migrations/20261130101000_l1_abgelehnt_ohne_ersatz.sql:163` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan.planungsfallGlocke | `supabase/migrations/20261214130000_autopilot_planung.sql:172` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan.planungsfallErinnern | `supabase/migrations/20261130197000_planungsfall_offen_erinnerung.sql:116` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan.zuweisungMelden | `supabase/migrations/20260717100002_p2_notification_triggers.sql:118` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| plan.antwortMelden | `supabase/migrations/20260717100002_p2_notification_triggers.sql:155` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| erinnerung.eskalieren | `supabase/migrations/20260717100002_p2_notification_triggers.sql:292` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| psa.unterschriftErinnern | `supabase/migrations/20261130235200_psa_ausgabe_storno.sql:182` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| push.aboFehltGlocke | `supabase/migrations/20261106150351_rappels_push_aktivitaet.sql:150` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| master.kontoAnlegenOeffnen | `src/modules/zwillingRegler/q1Konzept/q1Konzept.js:130` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| planung.ersatzRangliste | `src/modules/zwillingRegler/q2/AbwesenheitErsatz.jsx:46` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| aushang.risikoZeigen | `src/modules/zwillingRegler/q2/aushangRisiko.js:58` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| regler.stufe5Grenzen | `src/modules/zwillingRegler/stufe5/stand.js:52` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| system.waisenBerechnen | `supabase/migrations/20261213500300_n5_waisen_vorfilter.sql:71` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| app_state.waisenBerechnen | `supabase/migrations/20261130030000_perf_timeouts.sql:295` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| system.sicherungSchreiben | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:55` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| system.sicherungRotieren | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:121` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| system.wiederherstellen | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:194` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.erinnern | `supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:191` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.uebernehmen | `src/modules/zwillingRegler/verhalten/aufgabenZwilling.js:256` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| terrain.anforderungAbsenderGlocke | `supabase/migrations/20261214140000_autopilot_terrain.sql:191` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| terrain.anforderungMaErinnern | `supabase/migrations/20261214140000_autopilot_terrain.sql:354` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| team.anforderungErinnern | `supabase/migrations/20261214140000_autopilot_terrain.sql:361` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| terrain.anforderungSchliessenAnkuendigen | `supabase/migrations/20261214140000_autopilot_terrain.sql:225` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| terrain.anforderungZurueckziehen | `supabase/migrations/20261214140000_autopilot_terrain.sql:155` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.fristGlocke | `supabase/migrations/20261130198000_g4_meneurs_garde_1064.sql:136` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verhalten.ersatzVorschlagen | `src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js:37` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verhalten.unfallAnzeigen | `src/modules/zwillingRegler/verhalten/alarmZwilling.js:398` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verlauf.rueckweg | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:61` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.anforderungSchliessen | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:41` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.anforderungVerlauf | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:43` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.bgFristGlocke | `supabase/migrations/20261213200200_n3_bg_frist.sql:47` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| vorausblick.anzeigen | `src/modules/zwillingRegler/premium/VorausblickPremium.jsx:76` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.meldeEingereicht | `src/modules/zwillingZustand/uploadsVerbunden1214.js:42` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.anforderungSchliessen | `src/modules/zwillingZustand/uploadsVerbunden1214.js:43` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| netz.vorschlag | `src/lib/zwilling/drahtT15.js:36` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwilling.ketteWocheGlocke | `supabase/migrations/20261213650300_zwilling_kette_woche_mahnen.sql:49` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwilling.machbarkeit | `src/lib/zwilling/machbarkeit.js:333` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zwillingMa.bruecheZeigen | `src/modules/zwillingMa/ZwillingMaAnsicht.jsx:119` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zwillingRegler.ablaufKontrolleZeigen | `src/modules/zwillingRegler/etape6/components/AblaufKontrolle.jsx:82` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| q6.ausfallUebernehmen | `src/modules/zwillingRegler/q6/AusfallUebernehmen.jsx:45` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| n3.ereignisStartsLesen | `src/modules/zwillingRegler/q2rest/ereignisStart.js:25` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| q6.fgFragen | `src/modules/zwillingRegler/q6/fgUebernehmen.js:48` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zwillingRegler.verteilungNeuLesen | `src/modules/zwillingRegler/laden.js:60` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| leitstand.gesamtSollSetzen | `src/modules/zwillingRegler/q5t7/TempoKarte.jsx:86` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| q3.vorschlaegeNachziehen | `src/modules/zwillingRegler/q3/nachziehen.js:23` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zustand.planAenderungMelden | `src/modules/zwillingZustand/planAenderung.js:28` | D5 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |

## Choix du rassemblement

- **Gestes du système** (196, profil « system » d'une dissection) : aucune personne ne les fait ; ils sont listés dans `automatisch` du catalogue, hors Schritte.
- **Gestes sans écran** (262) : ni la dissection ni le scan ne trouvent un écran `.jsx` qui les déclenche (porte sans appelant, commande jamais appelée, suite d'un autre geste sans écran propre) ; hors Schritte, listés ci-dessous.
- **Préférences d'appareil** (1) : un geste qui n'écrit que dans le navigateur (localStorage) est technique (règle 4 des consignes) : hors catalogue (koordination.leserBreiteMerken).
- **Reprises** (176) : un geste qu'un second Ablauf de dissection reprend n'y est pas recopié ; l'Ablauf le cite dans `geteilt` (`ablaufId#nr`).
- **Profil corrigé** (0) : quand le pas d'un Ablauf de dissection donne un autre profil que le geste, le profil du geste (son droit) l'emporte.
- **Renvois inconnus** (1) : un pas qui cite un geste absent des dissections est écarté.
- **weiter non résolus** (164) : un renvoi vers un Ablauf d'une dissection pas encore livrée reste dans `weiterOffen` ; il se résout au lot de cette dissection.
- **Frist** : un nombre n'est repris (`frist_werktage`, `frist_std`) que si la dissection écrit « n Werktage » ou « n Std. » ; sinon le texte reste dans `frist_beleg` et les lecteurs disent « nicht gemessen ».

### Gestes sans écran

| geste | fichier:ligne | dissection | écran selon la dissection |
|---|---|---|---|
| einsatzsteuerung.planPerWhatsappGesendetMarkieren | `src/modules/einsatzsteuerung/planSenden.js:787` | D1 | Kommunikation › WhatsApp, ligne d'une personne (App.jsx:13024 gesendet → waGesendet sous mae:client) |
| einsatzsteuerung.fallBeantworten | `src/modules/einsatzsteuerung/repository.js:203` | D1 | Wochenplan › Fälle (App.jsx:11705) |
| einsatzsteuerung.fallAntwortZuruecknehmen | `src/modules/einsatzsteuerung/repository.js:239` | D1 | aucun écran (porte sans appelant dans src) |
| einsatzsteuerung.waOhneUmbenennen | `src/modules/einsatzsteuerung/planSenden.js:704` | D1 | Stammdaten › Mitarbeiter umbenennen (App.jsx:3050 mitarbeiterUmbenennen → waOhneUmhaengen) |
| befehle.schichtAendern | `src/lib/befehle.metier.js:48` | D1 | aucun appelant dans src (commande définie, jamais appelée) |
| befehle.tankAnfrageEinreichen | `src/lib/befehle.metier.js:118` | D1 | aucun appelant dans src (commande définie, jamais appelée) |
| befehle.materialAusgeben | `src/lib/befehle.metier.js:141` | D1 | aucun appelant dans src (commande définie, jamais appelée) |
| koordination.faktenGesehen | `src/modules/koordination/hooks.js:99` | D1 | aucun écran (Morgen-Digest prévu, non câblé) |
| durchfuehrung.fahrerZurueckKaskade | `src/modules/durchfuehrung/repository.js:108` | D1 | DurchfuehrungBoard « Beendete Schichten » |
| abwesenheit.antragErfassenTor | `src/modules/abwesenheit/repository.js:145` | D1 | Tür ohne eigenen Schirm — gerufen von App.jsx submit (MA, App.jsx:19721) und Telefon-Erfassung (App.jsx:13314); src/modules/abwesenheit/repository.js:121 |
| abwesenheit.entscheidTor | `src/modules/abwesenheit/repository.js:187` | D1 | Anträge-Liste der Dispo (App.jsx:13409 ruft die Tür); src/modules/abwesenheit/repository.js:161 |
| abwesenheit.urlaubVerbuchen | `src/modules/abwesenheit/wirkung.js:91` | D1 | keine (Folge von abwesenheitWirkung, src/modules/abwesenheit/wirkung.js:81) |
| abwesenheit.urlaubZurueckbuchen | `src/modules/abwesenheit/wirkung.js:192` | D1 | keine (Folge, src/modules/abwesenheit/wirkung.js:187) |
| abwesenheit.krankGenehmigtMelden | `src/modules/abwesenheit/wirkung.js:303` | D1 | keine (Folge von abwesenheitWirkung, src/modules/abwesenheit/wirkung.js:129 und :153) |
| abwesenheit.krankZurueckMelden | `src/modules/abwesenheit/wirkung.js:307` | D1 | keine (Folge, src/modules/abwesenheit/wirkung.js:170) |
| abwesenheit.zeitMeldungFolgeErledigen | `src/modules/abwesenheit/zeitMeldungFolgeTor.js:26` | D1 | keine — Wächter zeitMeldung/components/FolgeWaechter.jsx (gemountet von AbwesenheitWaechter.jsx:79) |
| abwesenheit.entscheidMaBenachrichtigen | `src/modules/abwesenheit/wirkung.js:270` | D1 | keine (Folge, src/modules/abwesenheit/wirkung.js:317) |
| abwesenheit.krankAusDurchfuehrungAnlegen | `src/modules/abwesenheit/ausDurchfuehrung.js:35` | D1 | Durchführung (Konstat) — src/modules/abwesenheit/ausDurchfuehrung.js:22 |
| maHeute.terrainEskalationGfSetzen | `src/modules/maHeute/autopilotTerrain.js:65` | D1 | AUTO · Selbstständigkeit (selbstSchalterRegistrieren) — src/modules/maHeute/autopilotTerrain/selbst.js:7 |
| durchfuehrung.fahrerAusfallKaskade | `src/modules/durchfuehrung/repository.js:102` | D1 | DurchfuehrungBoard / PraesenzKontrolle (cascade du constat négatif, via setzen l.438) |
| maTeamB1.pushProbeSenden | `src/modules/maTeamB1/teamPush.js:36` | D1 | Team MA — bandeau « Benachrichtigungen aus » |
| anschlaege.anforderungBeantworten | `src/modules/anschlaege/anforderungSchliessen.js:44` | D2 | aucun (tâche de fond après alsGelesen) |
| bautagebuch.ausstehendeSenden | `src/modules/bautagebuch/repository.js:151` | D2 | aucun (BautagebuchKnopf.jsx:35 / BautagebuchEintrag.jsx:59 arment wacheStarten) |
| ln.lnAnfordern | `src/modules/ln/anfrageRepository.js:88` | D2 | LnManagementView, carte de Baustellenbox |
| ln.anfrageErledigen | `src/modules/ln/anfrageRepository.js:135` | D2 | aucun (suite du dépôt dans LnManagementView) |
| ln.lnAblehnen | `src/modules/ln/hooks.js:406` | D2 | EintragKarte (LnManagementView.jsx, dialogue de refus) |
| ln.lnPropagieren | `src/modules/ln/hooks.js:715` | D2 | LnManagementView (suite de lnSelbstHochladen, hooks.js:832) |
| ln.kanalPinnen | `src/modules/ln/hooks.js:1417` | D2 | SakraKanal (pinUmschalten, src/modules/ln/kanalGesten.js:13) |
| ln.rechnungZuordnungZuruecksetzen | `src/modules/ln/rechnungInsPlan.js:141` | D2 | aucun (dans rechnungZuordnenMitPlan, src/modules/ln/rechnungInsPlan.js:132) |
| notation.bewertungEinmalig | `src/modules/notation/hooks.js:50` | D2 | Durchführung (constat « nicht durchgeführt »), hors lot |
| notation.bewertungZuruecknehmen | `src/modules/notation/repository.js:348` | D2 | aucun (cascade) |
| projekte.ntAntragDatumFestschreiben | `src/modules/projekte/repository.js:864` | D2 | TrackerAntrag (bouton PDF) src/modules/projekte/components/TrackerAntrag.jsx |
| tagesbericht.folgeSchrittAusfuehren | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | aucun (moteur src/lib/ketten/repository.js:921, appelé par starten / leitungWeitergeben / nachziehen) |
| tagesbericht.zielbezugSetzen | `src/modules/tagesbericht/repository.js:636` | D2 | Mein Tagesbericht › Tag › Aufgabe › Bezug zu Ziel src/modules/tagesbericht/components/ZielBezugWahl.jsx:164 |
| tagesbericht.vertretungRangSetzen | `src/modules/tagesbericht/repository.js:530` | D2 | aucun écran : useRang (src/modules/tagesbericht/hooks.js:366) n'est importé nulle part |
| tagesbericht.verteilungUebernehmen | `src/modules/tagesbericht/verteilungDienst.js:43` | D2 | aucun écran : carte « Verteilung übernehmen » retirée (verteilungStil.jsx:3-4, R214 zwilling:alt_rueckbau_1213) |
| tagesbericht.verteilungZuruecksetzen | `src/modules/tagesbericht/verteilungDienst.js:49` | D2 | aucun écran (carte retirée, R214) |
| material.defektErledigen | `src/modules/material/repository.js:3161` | D3 | src/modules/material/hooks.js:105 useMaterial (aucun écran trouvé) |
| material.mieteSpeichern | `src/modules/material/repository.js:3371` | D3 | src/modules/material/mieteGesten.js:77 MaterialMiete (speichern, l.91) |
| material.mieteRueckgabeBestaetigen | `src/modules/material/repository.js:3433` | D3 | src/modules/material/mieteGesten.js:102 MaterialMiete (bestaetigen) |
| material.mitarbeiterEntfernt | `src/modules/material/repository.js:2969` | D3 | src/modules/verwaltung/repository.js:1227 cascade de l'Austritt (verwaltung) |
| fahrgemeinschaft.fahrgemeinschaft.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:454` | D3 | src/modules/durchfuehrung/repository.js:438 durchfuehrungRepository.setzen → fahrerAusfall (src/modules/durchfuehrung/repository.js:99-104) → fahrerAusgefallen… |
| fahrgemeinschaft.fahrgemeinschaften.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:1119` | D3 | src/modules/durchfuehrung/repository.js:438 durchfuehrungRepository.setzen → fahrerAusfall → src/modules/fahrgemeinschaft/repository.js:1509 |
| fahrgemeinschaft.fahrgemeinschaft.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:485` | D3 | src/modules/durchfuehrung/repository.js:499 durchfuehrungRepository.setzen / alleDurchgefuehrt (l.617) → fahrerWiederDa (l.105-110) → fahrerZurueck (src/module… |
| fahrgemeinschaft.fahrgemeinschaften.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:1156` | D3 | src/modules/durchfuehrung/repository.js:499 durchfuehrungRepository.setzen → fahrerWiederDa → src/modules/fahrgemeinschaft/repository.js:1514 |
| verwaltung.urlaubEinheitUmstellen | `src/modules/verwaltung/urlaubEinheitSchreiben.js:98` | D4 | aucun écran : porte exportée einheitUmstellen (src/modules/verwaltung/urlaubEinheitSchreiben.js:72) |
| verwaltung.mitarbeiterAnlegen | `src/modules/verwaltung/mitarbeiterAnlegen.js:91` | D4 | aucun écran : porte exportée stammdaten.neuerMitarbeiterMitSpur (src/modules/verwaltung/mitarbeiterAnlegen.js:124) |
| verwaltung.urlaubVerbuchen | `src/modules/abwesenheit/wirkung.js:91` | D4 | aucun écran propre : effet de l'approbation d'un Antrag (urlaubGenehmigtWirkung, src/modules/abwesenheit/wirkung.js:81) |
| verwaltung.einsatzFreigabeAnfordern | `src/modules/abwesenheit/wirkung.js:105` | D4 | aucun écran propre : effet de l'approbation (src/modules/abwesenheit/wirkung.js:105) |
| verwaltung.urlaubStornieren | `src/modules/abwesenheit/wirkung.js:192` | D4 | aucun écran propre : effet du storno d'un Antrag (urlaubStornoWirkung, src/modules/abwesenheit/wirkung.js:187) |
| verwaltung.einsatzFreigabeEntscheiden | `src/modules/verwaltung/repository.js:2345` | D4 | AbwesenheitenView › Einsatz-Freigaben (src/modules/abwesenheit/components/AbwesenheitenView.jsx:140 — écran non lu, exclu) |
| notifications.schichtGlockenErledigen | `src/modules/bestaetigung/repository.js:407` | D4 | aucun (arrière-plan après confirmation) |
| dateien.baustelleArchivieren | `src/modules/dateien/repository.js:349` | D4 | Suppression d'une Baustelle (cascade src/lib/baustelleCascade.js:2473) |
| zeitMeldung.folgeAufgabe | `src/modules/zeitMeldung/folge.js:119` | D4 | aucun (suite de la décision) |
| assistent.jaMessen | `src/modules/assistent/vollHandelnTueren.js:41` | D4 | arrière-plan du livre des ordres (aucun écran) |
| assistent.dauerauftraegeSichern | `src/modules/assistent/dauerauftragServer.js:33` | D4 | Heute › Vom Server vorbereitet (VorbereitungenServer.jsx:41) |
| antraege.antrBefund | `src/modules/zwillingRegler/verhalten/appZwilling.js:179` | D5 |  |
| assistent.dauerauftragSetzen | `supabase/migrations/20261112420400_smart_dauerauftrag_server.sql:224` | D5 |  |
| planung.tauschUmsetzen | `src/modules/autopilotPlanung/tauschAuto.js:54` | D5 |  |
| autopilot.planungMelden | `src/modules/autopilotPlanung/tauschAuto.js:45` | D5 |  |
| band.handeln | `src/modules/zwillingRegler/verhalten/useBandHandeln.js:48` | D5 |  |
| chat.problemAlsFall | `src/modules/zwillingRegler/q2/chatProblem.js:43` | D5 |  |
| datencenter.anfrageErledigen | `src/modules/zwillingRegler/verhalten/AlarmZwilling.jsx:58` | D5 |  |
| diagnose.clientFehlerServer | `src/modules/diagnose/errorLog.js:221` | D5 |  |
| diagnose.meldungenZurueckziehen | `src/modules/diagnose/components/DiagnoseView.jsx:198` | D5 |  |
| diagnose.vorhersageFesthalten | `src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx:34` | D5 |  |
| erfahrung.lehreSchreiben | `src/lib/erfahrung/repository.js:137` | D5 |  |
| erfahrung.lehreSchliessen | `src/lib/erfahrung/repository.js:186` | D5 |  |
| erfahrung.lehreWiederoeffnen | `src/lib/erfahrung/repository.js:217` | D5 |  |
| fahrgemeinschaft.befund | `src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js:85` | D5 |  |
| fuhrpark.zuordnenPeriode | `src/modules/zwillingRegler/verhalten/FuhrparkZwilling.jsx:33` | D5 |  |
| geld.einspruchSetzen | `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql:438` | D5 |  |
| geld.vormerken | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:115` | D5 |  |
| geld.erledigt | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:172` | D5 |  |
| ketten.vorbereiten | `src/lib/ketten/repository.js:175` | D5 | Ersatz-/Aufgabenkette (modules/ketten/components/ErsatzKetteHost.jsx « Kette öffnen » / « Ersatz wählen »), depuis Wochenplan, Akte, Verwaltung, Erneuerung |
| ketten.freigeben | `src/lib/ketten/repository.js:567` | D5 | ErsatzKetteHost.jsx (« Ja » d'une étape) |
| ketten.ersatzAbgelehntWeiter | `src/lib/ketten/ersatzAbgelehnt.js:96` | D5 |  |
| ketten.plan_ersetzen | `src/lib/ketten/repository.js:343` | D5 |  |
| ketten.bestaetigung_anfordern | `src/lib/ketten/repository.js:392` | D5 |  |
| ketten.informationen | `src/lib/ketten/repository.js:420` | D5 |  |
| ketten.dokumente_pruefen | `src/lib/ketten/repository.js:444` | D5 |  |
| ketten.starten | `src/modules/ketten/components/ErsatzKetteHost.jsx:279` | D5 | ErsatzKetteHost.jsx (« Starten ») |
| ketten.schrittAusfuehren | `src/lib/ketten/repository.js:861` | D5 |  |
| ketten.schrittZurueckziehen | `src/lib/ketten/repository.js:981` | D5 |  |
| ketten.abbrechen | `src/lib/ketten/repository.js:1107` | D5 | ErsatzKetteHost.jsx (« Kette abbrechen ») |
| ketten.schrittWiederholen | `src/modules/ketten/steuerung.js:72` | D5 |  |
| koordination.todoSpeichern | `src/modules/zwillingRegler/verhalten/AufgabenZwilling.jsx:118` | D5 |  |
| kraftstoff.lexofficeAbgleich | `supabase/functions/lexoffice-tankbeleg/index.ts:194` | D5 |  |
| leitstand.vorwarnungMelden | `src/modules/zwillingRegler/leitstand/laden.js:53` | D5 |  |
| ln.eingangErledigen | `supabase/migrations/20261203001200_ln_mail.sql:561` | D5 |  |
| messung.stundenSetzen | `src/modules/zwillingRegler/messung/stundenAbgleich.js:43` | D5 |  |
| notify.senden | `supabase/functions/notify/index.ts:589` | D5 |  |
| psa.ausgabeStornieren | `supabase/migrations/20261130235200_psa_ausgabe_storno.sql:98` | D5 |  |
| aushang.risikoZeigen | `src/modules/zwillingRegler/q2/aushangRisiko.js:58` | D5 |  |
| bewertung.verursacherDelta | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:468` | D5 |  |
| regler.szenarioSpeichern | `src/modules/zwillingRegler/etape7/stand.js:78` | D5 |  |
| regler.szenarioAnnehmen | `src/modules/zwillingRegler/etape7/stand.js:83` | D5 |  |
| system.wiederherstellen | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:194` | D5 |  |
| tagesbericht.naturAlleTun | `src/modules/zwillingRegler/ablaeufeNeu/schalter.js:125` | D5 |  |
| tagesbericht.uebernehmen | `src/modules/zwillingRegler/verhalten/aufgabenZwilling.js:256` | D5 |  |
| terrain.einspruch | `supabase/migrations/20261214140000_autopilot_terrain.sql:264` | D5 |  |
| verlauf.auslagern | `supabase/migrations/20261112402120_t20_verlauf_archiv_tabelle.sql:140` | D5 |  |
| verwaltung.anforderungSchliessen | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:41` | D5 |  |
| verwaltung.anforderungVerlauf | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:43` | D5 |  |
| zustand.ereignisMelden | `src/modules/zwillingZustand/laden.js:80` | D5 |  |
| zustand.ausfallMelden | `src/modules/zwillingZustand/laden.js:91` | D5 |  |
| ln.meldeEingereicht | `src/modules/zwillingZustand/uploadsVerbunden1214.js:42` | D5 |  |
| ln.anforderungSchliessen | `src/modules/zwillingZustand/uploadsVerbunden1214.js:43` | D5 |  |
| zustand.faktenMelden | `src/modules/zwillingZustand/laden.js:72` | D5 |  |
| zwilling.machbarkeit | `src/lib/zwilling/machbarkeit.js:333` | D5 | src/lib/zwilling/anker.js:16 |
| fahrgemeinschaft.vorschlaegeSpeichern | `src/modules/zwillingRegler/q6/fgUebernehmen.js:70` | D5 |  |
| zwillingRegler.zeileSetzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:275` | D5 |  |
| zwillingRegler.vertretungSetzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:381` | D5 |  |
| q5t7.planLvMelden | `src/modules/zwillingRegler/q5t7/planLv.js:119` | D5 |  |
| zustand.planAenderungMelden | `src/modules/zwillingZustand/planAenderung.js:28` | D5 |  |
| n3.prognoseIstMerken | `src/modules/zwillingRegler/q2rest/prognoseIstLaden.js:54` | D5 |  |
| regler.schwelleUebernehmen | `src/modules/zwillingRegler/q2rest/schwellenVorschlag.js:130` | D5 |  |
| zwillingRegler.stoerungMelden | `src/modules/zwillingRegler/conceptReste/reglerReste.js:84` | D5 |  |
| regler.szenarioUebernehmen | `src/modules/zwillingRegler/etape7/stand.js:89` | D5 |  |
| q6.aktionenAnwenden | `src/modules/zwillingRegler/q6/planUebernehmen.js:35` | D5 |  |
| regler.szenarioAngewendet | `src/modules/zwillingRegler/reglerPremium/SzenarienPremium.jsx:105` | D5 |  |
| zwillingRegler.katalog_zeile_setzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:275` | D5 | Zwilling › Regler › Verteilung (VerteilungRegler.jsx, « Speichern » d'une ligne) |
| zwillingRegler.vertretung_setzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:370` | D5 | Regler › Verteilung (VerteilungRegler.jsx « Alle Vorschläge » / Vertretung), Eine Seite (EineSeite.jsx), Einstellen (q6/Einstellen.jsx), Planspiel (geste vertr… |
| zwillingRegler.traeger_setzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:506` | D5 | Regler › Verteilung › Zuständige (VerteilungRegler.jsx zustaendigTab « Speichern » / « Wahl aufheben »), Eine Seite |
| zwillingRegler.frist_setzen | `src/modules/zwillingRegler/etape7/stand.js:44` | D5 | Regler › Fristen (leitstand/ReglerVoll.jsx, reglerPremium/FristenPremium.jsx), Planspiel (geste fristen) |
| zwillingRegler.regler_soll_setzen | `src/modules/zwillingRegler/eineSeite/EineSeite.jsx:95` | D5 | Regler › Ziel (etape7/ReglerSeite.jsx, reglerPremium/ZielDetailPremium.jsx), Eine Seite (EineSeite.jsx) |
| zwillingRegler.leitstand_soll_setzen | `src/modules/planspiel1215/gesten/soll.js:162` | D5 | Leitstand (Leitstand.jsx, LeitstandPremium ×2, ReglerF2b.jsx), Tempo (q5t7/TempoKarte.jsx), Einstellen (q6/Einstellen.jsx), Soll-Ziele (eineSeite/SollZiele.jsx… |
| zwillingRegler.stundenkette_soll_setzen | `src/modules/zwillingRegler/stundenKetteLaden.js:37` | D5 | Regler › Kettenziele (etape7/KettenZiele.jsx, components/StundenKette.jsx) |
| zwillingRegler.profilziel_soll_setzen | `src/modules/zwillingRegler/eineSeite/SollZiele.jsx:96` | D5 | Soll-Ziele (eineSeite/SollZiele.jsx, ligne d'un profil) |
| zwillingRegler.autonomie_setzen | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:431` | D5 | Regler › Autonomie (etape7/ReglerSeite.jsx, reglerPremium/AutonomiePremium.jsx, boutons Stufe n) |
| zwillingRegler.selbststaendigkeit_setzen | `src/modules/planspiel1215/gesten/selbst.js:56` | D5 | Regler › Selbstständigkeit (selbst/SelbstWahl.jsx, boutons 1–5 et par Bereich), Planspiel (geste selbst) |
| zwillingRegler.selbst_zusatz_kippen | `src/modules/zwillingRegler/selbst/SelbstWahl.jsx:68` | D5 | Regler › Selbstständigkeit (SelbstWahl.jsx, Zusatz) |
| zwillingRegler.stufe5_setzen | `src/modules/zwillingRegler/stufe5/Stufe5Zeile.jsx:67` | D5 | Regler › Stufe 5 (stufe5/Stufe5Zeile.jsx) |
| zwillingRegler.stufe5_rueckgaengig | `src/modules/zwillingRegler/stufe5/Stufe5Zeile.jsx:75` | D5 | Regler › Stufe 5 (Stufe5Zeile.jsx « Zurücknehmen ») |
| zwillingRegler.szenario_ueben | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:259` | D5 | Regler › Szenarien / Ziel / Simulator (« Als Übung speichern » : ReglerSeite, ZielDetailPremium, SzenarienPremium, ReglerF2b, Übungswelt) |
| zwillingRegler.szenario_entwurf | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:259` | D5 | Regler › Szenarien, Vergleich (reglerPremium/VergleichPremium.jsx), Ausfall übernehmen (q6/AusfallUebernehmen.jsx), Fahrgemeinschaft übernehmen (q6/fgUebernehm… |
| zwillingRegler.szenario_annehmen | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:262` | D5 | Regler › Ziel (ReglerSeite.jsx, ZielDetailPremium.jsx « Übernehmen »), Szenarienliste |
| zwillingRegler.szenario_uebernehmen | `src/modules/zwillingRegler/etape7/stand.js:90` | D5 | Regler › Szenarien (SzenarienPremium.jsx), Ausfall übernehmen (AusfallUebernehmen.jsx), Fahrgemeinschaft übernehmen (FgSzenarioUebernehmen.jsx) |
| zwillingRegler.plan_aktionen_anwenden | `src/modules/zwillingRegler/q6/planUebernehmen.js:30` | D5 | Regler › Szenarien (SzenarienPremium.jsx, après le Ja) |
| zwillingRegler.szenario_angewendet | `src/modules/zwillingRegler/etape7/stand.js:94` | D5 | Regler › Szenarien, Fahrgemeinschaft übernehmen |
| zwillingRegler.szenario_verwerfen | `src/modules/zwillingRegler/etape7/ReglerSeite.jsx:400` | D5 | Regler › Szenarien (ReglerSeite.jsx, SzenarienPremium.jsx « Verwerfen ») ; Ausfall/Fahrgemeinschaft (abandon) |
| zwillingRegler.fg_vorschlaege_speichern | `src/modules/zwillingRegler/q6/FgSzenarioUebernehmen.jsx:40` | D5 | Fahrgemeinschaft übernehmen (q6/FgSzenarioUebernehmen.jsx : Fragen, puis Ja) |
| zwillingRegler.vorwarnung_melden | `src/modules/zwillingRegler/leitstand/laden.js:53` | D5 | Leitstand (ouverture : leitstandLesen) |
| zwillingRegler.kette_woche_schreiben | `src/modules/zwillingRegler/leitstand/laden.js:55` | D5 | Leitstand (ouverture : vorwocheSichern, le premier compte qui ouvre) |
| zwillingRegler.prognose_schreiben | `src/modules/zwillingRegler/leitstand/laden.js:65` | D5 | Leitstand (ouverture : prognoseSichern) |
| zwillingRegler.autonomie_melden | `src/modules/zwillingRegler/leitstand/Leitstand.jsx:178` | D5 | Leitstand / Profilziele (Leitstand.jsx, ProfilZieleVoll.jsx, LeitstandPremium ×2 : première action de la liste exécutée) |
| zwillingRegler.messung_geste_setzen | `src/modules/zwillingRegler/messung/MessungGesten.jsx:35` | D5 | Messung (messung/MessungGesten.jsx) |
| zwillingRegler.messung_stunden_setzen | `src/modules/zwillingRegler/messung/laden.js:35` | D5 | Bande du Zwilling (conceptReste/bandReste.js → useStundenAbgleich) |
| zwillingRegler.prognose_ist_merken | `src/modules/zwillingRegler/q2rest/prognoseIstLaden.js:54` | D5 | Vorausblick (q2rest/prognoseIstLaden.js, une fois par jour) |
| zwillingRegler.plan_lv_melden | `src/modules/zwillingRegler/q5t7/planLv.js:112` | D5 | Wochenplan (PlanSendenKnopf → planGesendetMelden) |
| zwillingRegler.notation_fakt_vorschlagen | `src/modules/zwillingRegler/q2/NotationFakten.jsx:43` | D5 | Notation › Fakten (q2/NotationFakten.jsx « Vorschlagen ») |
| zwillingRegler.datencenter_anfrage_schliessen | `src/modules/zwillingRegler/verhalten/AlarmZwilling.jsx:58` | D5 | Zwilling · Datencenter (verhalten/AlarmZwilling.jsx) |
| zwillingRegler.anforderung_erfuellt | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:41` | D5 | Verwaltung (verwaltung/repository.js, après l'enregistrement d'un document) |
| zwillingRegler.vorhersage_festhalten | `src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx:34` | D5 | Zwilling · Diagnose (verhalten/DiagnoseZwilling.jsx « Vorhersage festhalten ») |
| zwillingRegler.entscheidung_zuruecknehmen | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:45` | D5 | Zwilling · Gedächtnis › Rückweg (verhalten/GedaechtnisZwilling.jsx) |
| zwillingRegler.papierkorb_wiederherstellen | `src/modules/zwillingRegler/verhalten/GedaechtnisZwilling.jsx:39` | D5 | Zwilling · Gedächtnis › Rückweg (verhalten/GedaechtnisZwilling.jsx) |
| zwillingRegler.natur_alle_bestaetigen | `src/modules/zwillingRegler/ablaeufeNeu/schalter.js:125` | D5 | Netz-Cockpit (tagesbericht/NetzCockpit.jsx « Alle bestätigen ») |
| zwillingRegler.band_unterschrift_anfordern | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:61` | D5 | LN-Postfach, bande du Zwilling (etape5/ZwillingModulBand.jsx → useBandHandeln) |
| zwillingRegler.band_ln_anfordern | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:116` | D5 | LN-Management › Zeitraum, bande du Zwilling |
| zwillingZustand.fakten_lesen_klingel | `src/modules/zwillingZustand/laden.js:29` | D5 | toute vue avec la coque du Zwilling (useZwillingZustand) |
| zwillingZustand.assistent_melden | `src/modules/zwillingZustand/laden.js:72` | D5 | écrans des assistants (LnPostfach, LnPruefPanel, MaterialWaechter, LvWaechter, VerwaltungBereich… via useAssistentMelden) |
| zwillingZustand.kompass_melden | `src/modules/zwillingZustand/zustand.js:158` | D5 | toute vue (lib/entscheidungen.js → zustandBeobachten) |
| zwillingZustand.ereignis_melden | `src/modules/zwillingZustand/laden.js:80` | D5 | Plan senden (planAenderung.js), Projekte anlegen (n3Emittenten1213.js), assistants (ereignisEinmal) |
| zwillingZustand.ausfall_melden | `src/modules/zwillingZustand/laden.js:91` | D5 | Bestätigung (rueckRepository.abwesenheitAbgleichen → pont ausfall.js) |
| zwillingZustand.ln_plan_verbinden | `src/modules/zwillingZustand/uploadsVerbunden1214.js:39` | D5 | App Mitarbeiter › Plan (ma/MaPlan.jsx, dépôt d'un LN) |
| zwillingZustand.abweichung_foto_ablegen | `src/modules/zwillingZustand/uploadsVerbunden1214.js:67` | D5 | App Mitarbeiter › Abweichung melden (audit/MaAbweichungMelden.jsx) |
| ketten.schritt_ausfuehren | `src/lib/ketten/eineHand.js:104` | D5 | ErsatzKetteHost.jsx (« Ausführen ») |
| ketten.schritt.plan_ersetzen | `src/lib/ketten/repository.js:352` | D5 | ErsatzKetteHost.jsx (étape 1 de l'absence) |
| ketten.schritt.bestaetigung_anfordern | `src/lib/ketten/repository.js:400` | D5 | ErsatzKetteHost.jsx (étape 2) |
| ketten.schritt.informationen | `src/lib/ketten/repository.js:439` | D5 | ErsatzKetteHost.jsx (étape 3) |
| ketten.schritt.dokumente_pruefen | `src/lib/ketten/repository.js:466` | D5 | ErsatzKetteHost.jsx (étape 4) |
| ketten.schritt.aufgabe | `src/lib/ketten/repository.js:512` | D5 | ErsatzKetteHost.jsx / AufgabenKetteBlock.jsx (étapes à tâche : absence 5–6, Baustellenende, neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung) |
| ketten.schritt_zurueckziehen | `src/lib/ketten/ersatzAbgelehnt.js:115` | D5 | ErsatzKetteHost.jsx (« Zurückziehen »), ersatzAbgelehnt.js |
| ketten.schritt_wiederholen | `src/modules/ketten/steuerung.js:66` | D5 | ErsatzKetteHost.jsx (« Wiederholen ») |
| ketten.ersatz_abgelehnt_weiter | `src/lib/ketten/ersatzAbgelehnt.js:96` | D5 | ErsatzKetteHost.jsx (ErsatzAbgelehnt) |
| erfahrung.lehre_schreiben | `src/lib/erfahrung/repository.js:63` | D5 | ErfahrungAbschnitt (LN, Material, Unterkunft : « + Lehre festhalten ») |
| erfahrung.lehre_schliessen | `src/lib/erfahrung/repository.js:94` | D5 | ErfahrungAbschnitt (« Schließen ») |
| erfahrung.lehre_wiederoeffnen | `src/lib/erfahrung/repository.js:94` | D5 | ErfahrungAbschnitt (« Wieder öffnen ») |
| diagnose.divergenz_aufheben | `src/modules/diagnose/divergenzAufheben.js:33` | D5 | Diagnose (DivergenzAufheben.jsx) |
| diagnose.meldungen_zurueckziehen | `src/modules/diagnose/components/DiagnoseView.jsx:198` | D5 | Diagnose › Reparatur (DiagnoseView.jsx) |
| diagnose.backfill | `src/modules/diagnose/components/DiagnoseView.jsx:609` | D5 | Diagnose (DiagnoseView.jsx « Backfill ») |
| autopilotPlanung.tausch_auto_umsetzen | `src/modules/autopilotPlanung/tauschAuto.js:44` | D5 | Anträge › Tausch (useTauschAutoUmsetzen) |
| planspiel1215.einstellen_ja | `src/modules/planspiel1215/host/einstellen/steuerung.js:208` | D5 | Planspiel › Einstellen (host/einstellen/steuerung.js, gestenBruecke.js) |
| planspiel1215.netz_steuern | `src/modules/planspiel1215/gesten/netzSteuerung.js:67` | D5 | Planspiel › Einstellen (geste netzSteuerung) |
| server.edge.admin-accounts | — | D5 | Stammdaten › Konto, Diagnose (liste) |
| server.edge.backfill | — | D5 | Diagnose (DiagnoseView.jsx) |
| server.edge.konfig | — | D5 | data/backendFlag.js (réglages) |
| server.edge.lexoffice-tankbeleg | — | D5 | kraftstoff/lexofficeStatus.js + migration 20261201005100 (net.http_post) |
| server.edge.ln-mail | — | D5 | projekte/lnVersand/lnVersandDaten.js + cron ln-mail |
| server.edge.notify | — | D5 | notifications/repository.js, notifyForm.js |
| plan1222.regler_schreiben | `src/modules/planspiel1215/host/plan1222/regler/schreiben.js:79` | D5 | Planspiel › Einstellen |
| plan1222.einfach_uebernehmen | `src/modules/planspiel1215/host/einstellen/einfach1222/lage.js:90` | D5 | Planspiel › Einstellen (einfach) |
| plan1222.hand_einplanen | `src/modules/planspiel1215/host/plan1222/hand/planPorten.js:18` | D5 | Planspiel › Plan (Hand) |
| plan1222.auftrag_an_disposition | `src/modules/planspiel1215/host/plan1222/projekt/auftragNachweis1222.js:63` | D5 | Planspiel › Neuer Auftrag |
| plan1222.autopilot_stufe | `src/modules/planspiel1215/host/plan1222/ville-autopilot/VilleAutopilot.jsx:58` | D5 | Planspiel › Stadt › Autopilot |
| ketten.aufgabe | `src/lib/ketten/repository.js:505` | D5 |  |
| ketten.eineHandMessen | `src/lib/ketten/eineHand.js:104` | D5 |  |
| glocke.geschwisterQuittieren | `src/lib/zwilling/signalEinmal.js:316` | D5 |  |
| diagnose.divergenzAufheben | `src/modules/diagnose/divergenzAufheben.js:33` | D5 |  |
| diagnose.lesequelleSetzen | `src/modules/diagnose/components/DiagnoseView.jsx:688` | D5 |  |
| diagnose.rollenV2Setzen | `src/modules/diagnose/components/DiagnoseView.jsx:660` | D5 |  |
| diagnose.warteschlangeRejeu | `src/modules/diagnose/components/WarteschlangeTafel.jsx:42` | D5 |  |
| diagnose.dashboardsZuruecksetzen | `src/modules/diagnose/components/DiagnoseView.jsx:825` | D5 |  |
| diagnose.protokolleLeeren | `src/modules/diagnose/components/DiagnoseView.jsx:944` | D5 |  |
| diagnose.baustellenWaisenBereinigen | `src/modules/diagnose/components/DiagnoseView.jsx:988` | D5 |  |
| diagnose.globaleDemo | `src/modules/diagnose/components/DiagnoseView.jsx:1031` | D5 |  |
| diagnose.werksReset | `src/modules/diagnose/components/DiagnoseView.jsx:1091` | D5 |  |
| diagnose.backupWiederherstellen | `src/modules/diagnose/components/DiagnoseView.jsx:780` | D5 |  |
| diagnose.kontoOhneAkteMelden | `src/modules/diagnose/kontoOhneAkte.js:62` | D5 |  |
| diagnose.wiederherstellen | `src/modules/diagnose/wiederherstellungRueckfrage.js:25` | D5 |  |
| planspiel.fristen | `src/modules/planspiel1215/gesten/fristen.js:74` | D5 |  |
| planspiel.selbst | `src/modules/planspiel1215/gesten/selbst.js:56` | D5 |  |
| planspiel.soll | `src/modules/planspiel1215/gesten/soll.js:181` | D5 |  |
| planspiel.vertretung | `src/modules/planspiel1215/gesten/vertretung.js:58` | D5 |  |
| planspiel.netz | `src/modules/planspiel1215/gesten/netzSteuerung.js:72` | D5 |  |
| planspiel.einstellen.ja | `src/modules/planspiel1215/host/einstellen/steuerung.js:208` | D5 |  |
| planspiel.stadt.ja | `src/modules/planspiel1215/host/gestenBruecke.js:80` | D5 |  |
| zwillingRegler.sollSetzen | `src/modules/zwillingRegler/components/StundenKette.jsx:135` | D5 |  |
| zwillingRegler.traegerSetzen | `src/modules/zwillingRegler/components/VerteilungRegler.jsx:506` | D5 |  |
| zwillingRegler.reglerSollSetzen | `src/modules/zwillingRegler/eineSeite/EineSeite.jsx:95` | D5 |  |
| zwillingRegler.profilzielSollSetzen | `src/modules/zwillingRegler/eineSeite/sollZiele.js:26` | D5 |  |
| zwillingRegler.bedingungSollSetzen | `src/modules/zwillingRegler/eineSeite/sollZiele.js:28` | D5 |  |
| regler.fristSetzen | `src/modules/zwillingRegler/etape7/stand.js:59` | D5 |  |
| regler.sollSetzen | `src/modules/zwillingRegler/etape7/stand.js:67` | D5 |  |
| regler.autonomieSetzen | `src/modules/zwillingRegler/etape7/stand.js:72` | D5 |  |
| regler.szenarioVerwerfen | `src/modules/zwillingRegler/etape7/stand.js:95` | D5 |  |
| kette.sollSetzen | `src/modules/zwillingRegler/etape7/KettenZiele.jsx:58` | D5 |  |
| kettePremium.sollSetzen | `src/modules/zwillingRegler/kettePremium/KettePremium.jsx:284` | D5 |  |
| leitstand.sollSetzen | `src/modules/zwillingRegler/leitstand/laden.js:56` | D5 |  |
| leitstand.autonomieMelden | `src/modules/zwillingRegler/leitstand/laden.js:61` | D5 |  |
| leitstand.historieSchreiben | `src/modules/zwillingRegler/leitstand/laden.js:55` | D5 |  |
| leitstand.prognoseSchreiben | `src/modules/zwillingRegler/leitstand/laden.js:65` | D5 |  |
| band.simAbsicht | `src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx:162` | D5 |  |
| leitstand.sollSetzenD1 | `src/modules/zwillingRegler/premium/LeitstandPremium.jsx:55` | D5 |  |
| messung.gesteSetzen | `src/modules/zwillingRegler/messung/MessungGesten.jsx:35` | D5 |  |
| verwaltung.anforderungErfuellen | `src/modules/zwillingRegler/q2/anforderungErfuellt.js:41` | D5 |  |
| leitstand.schleifeSchreiben | `src/modules/zwillingRegler/q1Konzept/regelschleife.js:95` | D5 |  |
| kette.schrittMelden | `src/modules/zwillingRegler/premium/MeinZwillingD1.jsx:76` | D5 |  |
| kette.auftragQuittieren | `src/modules/zwillingRegler/premium/MeinZwillingD1.jsx:108` | D5 |  |
| planung.einplanen | `src/modules/zwillingRegler/premium/WirkungPremium.jsx:37` | D5 |  |
| tagesbericht.zielInGeplant | `src/modules/zwillingRegler/q2/ZieleDesTages.jsx:35` | D5 |  |
| dispoteam.nachrichtZurAufgabe | `src/modules/zwillingRegler/q2/nachrichtAufgabe.js:34` | D5 |  |
| regler.vertretungSetzen | `src/modules/zwillingRegler/q6/Einstellen.jsx:55` | D5 |  |
| ln.unterschriftZurueck | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:71` | D5 |  |
| ln.lnAnfordernZurueck | `src/modules/zwillingRegler/verhalten/bandHandlungLn.js:126` | D5 |  |
| regler.selbststaendigkeitSetzen | `src/modules/zwillingRegler/selbst/SelbstWahl.jsx:110` | D5 |  |
| regler.stufe5Setzen | `src/modules/zwillingRegler/stufe5/stand.js:52` | D5 |  |
| regler.stufe5Rueckgaengig | `src/modules/zwillingRegler/stufe5/stand.js:57` | D5 |  |
| regler.traegerSetzen | `src/modules/zwillingRegler/traeger.js:32` | D5 |  |
| regler.fristUebernehmen | `src/modules/zwillingRegler/reglerPremium/ZielDetailPremium.jsx:67` | D5 |  |
| glocke.katalogUmleiten | `src/modules/zwillingRegler/ueberall.js:214` | D5 |  |
| zustand.kompassMelden | `src/modules/zwillingZustand/zustand.js:158` | D5 |  |
| ln.planUploadVerbinden | `src/modules/zwillingZustand/uploadsVerbunden1214.js:42` | D5 |  |
| nk.fotoAblegen | `src/modules/zwillingZustand/uploadsVerbunden1214.js:64` | D5 |  |
| konten.verwalten | `supabase/functions/admin-accounts/index.ts:833` | D5 |  |
| backfill.phasen | `supabase/functions/backfill/index.ts:619` | D5 |  |
| konfig.setzen | `supabase/functions/konfig/index.ts:298` | D5 |  |
| ln.testmailErgebnis | `supabase/functions/ln-mail/index.ts:599` | D5 |  |
| notify.zurueckziehen | `supabase/functions/notify/index.ts:396` | D5 |  |
| push.geplantUpsert | `supabase/migrations/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:112` | D5 |  |
| ln.einstellungenAendern | `supabase/migrations/20261203001200_ln_mail.sql:256` | D5 |  |
| system.wiederherstellung | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:252` | D5 |  |

### Gestes du système

| geste | fichier:ligne | dissection | profil |
|---|---|---|---|
| kraftstoff.demoSeeden | `src/modules/kraftstoff/repository.js:3209` | D3 | system |
| kraftstoff.belegMahnungenSenden | `src/modules/kraftstoff/components/KraftstoffWaechter.jsx:45` | D3 | system |
| kraftstoff.verbrauchAlarmSenden | `src/modules/kraftstoff/components/VerbrauchWoche.jsx:224` | D3 | system |
| kraftstoff.geldAutopilotVormerken | `src/modules/kraftstoff/geldAutopilotLauf1214.js:27` | D3 | system |
| material.fehlschlagAutomatisch | `src/modules/material/components/MaterialVerfolgung.jsx:165` | D3 | system |
| material.rueckgabenNachsenden | `src/modules/material/rueckgabeTuer.js:79` | D3 | system |
| material.demoSaeen | `src/modules/material/repository.js:3002` | D3 | system |
| material.bsQrErgaenzen | `src/modules/material/baustellenQr.js:140` | D3 | system |
| material.waechterGlocken | `src/modules/material/components/MaterialWaechter.jsx:51` | D3 | system |
| unterkunft.pruefungAbgleichen | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:116` | D3 | system |
| unterkunft.leerstandBedarfMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:232` | D3 | system |
| unterkunft.freigabeMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:282` | D3 | system |
| unterkunft.uebersichtMelden | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:410` | D3 | system |
| unterkunft.demoSeeden | `src/modules/unterkunft/repository.js:983` | D3 | system |
| fuhrpark.tuevGlockeSenden | `src/modules/fuhrpark/components/FuhrparkWaechter.jsx:19` | D3 | system |
| fuhrpark.fuehrerscheinGlockeSenden | `src/modules/fuhrpark/components/FuehrerscheinWaechter.jsx:13` | D3 | system |
| fuhrpark.bedarfGlockeSenden | `src/modules/fuhrpark/bedarfGlocke.js:16` | D3 | system |
| fuhrpark.liste | `src/modules/fuhrpark/repository.js:1739` | D3 | system |
| fuhrpark.einstellungen | `src/modules/fuhrpark/repository.js:1740` | D3 | system |
| fuhrpark.demoSaeen | `src/modules/fuhrpark/repository.js:1943` | D3 | system |
| autopilotRessourcen.fgAnalyseAutomatisch | `src/modules/autopilotRessourcen/RessourcenAutopilot.jsx:26` | D3 | system |
| fahrgemeinschaft.aktualitaetPruefen | `src/modules/fahrgemeinschaft/repository.js:1435` | D3 | system |
| fahrgemeinschaft.kraftstoffKonfliktMelden | `src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx:17` | D3 | system |
| fahrgemeinschaft.demoSaeen | `src/modules/fahrgemeinschaft/repository.js:529` | D3 | system |
| abwesenheit.auFehltGlocke | `supabase/migrations/20261130191000_f1_au_fehlt_sortie_geurteilt.sql:138` | D5 | system |
| assistent.vorbereiten | `supabase/migrations/20261112420400_smart_dauerauftrag_server.sql:261` | D5 | system |
| aufbewahrung.purgen | `supabase/migrations/20261113433130_t38r16_s2_purge_siegel.sql:157` | D5 | system |
| papierkorb.fristLeeren | `supabase/migrations/20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql:130` | D5 | system |
| system.aufbewahrungPurgen | `supabase/migrations/20261103180320_s2_aufbewahrung_sechs_monate.sql:109` | D5 | system |
| tagesbericht.anhangLoeschen | `supabase/functions/tagesbericht-anhang-loeschen/index.ts:120` | D5 | system |
| bestaetigung.maErinnern | `supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:192` | D5 | system |
| bestaetigung.einsatzplanungErinnern | `supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:303` | D5 | system |
| push.zustellen | `supabase/migrations/20261106140000_dispoteam_erinnerung_sichtbar_ab.sql:315` | D5 | system |
| dokumente.ablaufWarnen | `supabase/migrations/20261130030000_perf_timeouts.sql:98` | D5 | system |
| dokumente.planbarSetzen | `supabase/migrations/20261130030000_perf_timeouts.sql:123` | D5 | system |
| erinnerungen.eskalieren | `supabase/migrations/20261130194100_material_rueckgabe_server.sql:571` | D5 | system |
| mitarbeiter.planbarSperren | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:236` | D5 | system |
| fuhrpark.adacGlocke | `supabase/migrations/20261205100100_fuhrpark_adac_miete_sortie.sql:78` | D5 | system |
| fuhrpark.netzFakten | `supabase/migrations/20261204200120_fuhrpark_adac_frist.sql:192` | D5 | system |
| fuhrpark.fuehrerscheinGlocke | `supabase/migrations/20261130160100_fuhrpark_fuehrerschein_server_tick.sql:156` | D5 | system |
| fuhrpark.fs60Glocke | `supabase/migrations/20261205100920_fuhrpark_glocke_lot2_d10.sql:82` | D5 | system |
| fuhrpark.fsFristGlocke | `supabase/migrations/20261205100930_fuhrpark_fristen_lot3_d10.sql:89` | D5 | system |
| fuhrpark.panneErinnerung | `supabase/migrations/20261205100930_fuhrpark_fristen_lot3_d10.sql:122` | D5 | system |
| fuhrpark.tuevGlocke | `supabase/migrations/20261130020000_fuhrpark_tuev_server_tick.sql:246` | D5 | system |
| fuhrpark.bedarfAufraeumen | `supabase/migrations/20261130020000_fuhrpark_tuev_server_tick.sql:259` | D5 | system |
| fuhrpark.tuev60Glocke | `supabase/migrations/20261205100900_fuhrpark_glocke_lot2_d7.sql:68` | D5 | system |
| fuhrpark.tuevSortie | `supabase/migrations/20261213200400_n3_fz_tuev_sortie.sql:48` | D5 | system |
| fuhrpark.versicherungGlocke | `supabase/migrations/20261205100930_fuhrpark_fristen_lot3_d10.sql:107` | D5 | system |
| geld.abgleichAufrufen | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:229` | D5 | system |
| geld.lexofficeBereitGlocke | `supabase/migrations/20261214160200_geld_lexoffice_nie_automatisch.sql:54` | D5 | system |
| hygiene.inventarisieren | `supabase/migrations/20261106150300_hygiene_h6_aufbewahrung_register.sql:99` | D5 | system |
| komm.uebergabeGlocke | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:378` | D5 | system |
| komm.vertretungGlocke | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:146` | D5 | system |
| komm.weitergabeErinnern | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:253` | D5 | system |
| komm.weitergabeEntscheiden | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:278` | D5 | system |
| komm.weitergabeGlockeErloeschen | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:171` | D5 | system |
| kraftstoff.schaetzGlocke | `supabase/migrations/20261130198000_g4_meneurs_garde_1064.sql:231` | D5 | system |
| kraftstoff.schaetzGlockeFuehren | `supabase/functions/ks-schaetz-waechter/index.ts:94` | D5 | system |
| kraftstoff.lexofficeVoucherSenden | `supabase/functions/lexoffice-tankbeleg/index.ts:352` | D5 | system |
| kraftstoff.lexofficeTicken | `supabase/migrations/20261206100700_kraftstoff_lexoffice_tick_trocken.sql:73` | D5 | system |
| kv.spiegelFehlerMelden | `supabase/migrations/20261113433230_g42_kv_spiegel_fehler_alarm.sql:154` | D5 | system |
| leitstand.nachmessen | `src/modules/zwillingRegler/q1Konzept/regelschleife.js:63` | D5 | system |
| ln.klaerungErinnern | `supabase/migrations/20261130121000_l3_klaerung_fristen_glocken.sql:181` | D5 | system |
| ln.kwFehltBuero | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:250` | D5 | system |
| ln.kwFehltAlle | `supabase/migrations/20261213200600_n3_ln_kw_fehlt_alle.sql:98` | D5 | system |
| ln.mailVersenden | `supabase/functions/ln-mail/index.ts:235` | D5 | system |
| ln.versandNachholenGlocke | `supabase/functions/ln-mail/index.ts:396` | D5 | system |
| ln.unterschriftErinnern | `supabase/functions/ln-mail/index.ts:450` | D5 | system |
| ln.eingangAblegen | `supabase/functions/ln-mail/index.ts:505` | D5 | system |
| ln.mailTicken | `supabase/migrations/20261203001200_ln_mail.sql:593` | D5 | system |
| ln.versandBeginnen | `supabase/migrations/20261203001200_ln_mail.sql:360` | D5 | system |
| ln.freigabePruefen | `supabase/migrations/20261203001200_ln_mail.sql:447` | D5 | system |
| ln.mailGlocke | `supabase/migrations/20261203001200_ln_mail.sql:709` | D5 | system |
| ln.ruecklaufGlocke | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:120` | D5 | system |
| ln.ruecklaufBestaetigtFakt | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:133` | D5 | system |
| material.bestandGlocke | `supabase/migrations/20261205100500_material_bestand_nachtruhe.sql:99` | D5 | system |
| material.mieteEndeGlocke | `supabase/migrations/20261205100100_fuhrpark_adac_miete_sortie.sql:179` | D5 | system |
| material.mieteGlocke | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:332` | D5 | system |
| material.rueckgabeGlocke | `supabase/migrations/20261130194100_material_rueckgabe_server.sql:468` | D5 | system |
| mitarbeiter.fristenTakt | `supabase/migrations/20261105040300_audit_e6_ma_fristen_takt.sql:26` | D5 | system |
| netz.starten | `supabase/migrations/20261202000400_netz_perf_lauf.sql:654` | D5 | system |
| netz.schliessen | `supabase/migrations/20261202000400_netz_perf_lauf.sql:587` | D5 | system |
| netz.weitergeben | `supabase/migrations/20261202000400_netz_perf_lauf.sql:256` | D5 | system |
| netz.erinnern | `supabase/migrations/20261202000400_netz_perf_lauf.sql:732` | D5 | system |
| notation.stellungnahmeMaErinnern | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:231` | D5 | system |
| notation.stellungnahmeDispoMelden | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:238` | D5 | system |
| notify.taeglichErinnern | `supabase/migrations/20261112402130_t44_notify_auto_taeglich.sql:153` | D5 | system |
| push.dispatch | `supabase/functions/push-dispatch/index.ts:472` | D5 | system |
| plan.ohneErsatzMelden | `supabase/migrations/20261130101000_l1_abgelehnt_ohne_ersatz.sql:151` | D5 | system |
| plan.ohneErsatzEskalieren | `supabase/migrations/20261130101000_l1_abgelehnt_ohne_ersatz.sql:163` | D5 | system |
| plan.planungsfallGlocke | `supabase/migrations/20261214130000_autopilot_planung.sql:172` | D5 | system |
| plan.planungsfallErinnern | `supabase/migrations/20261130197000_planungsfall_offen_erinnerung.sql:116` | D5 | system |
| plan.zuweisungMelden | `supabase/migrations/20260717100002_p2_notification_triggers.sql:118` | D5 | system |
| plan.antwortMelden | `supabase/migrations/20260717100002_p2_notification_triggers.sql:155` | D5 | system |
| erinnerung.eskalieren | `supabase/migrations/20260717100002_p2_notification_triggers.sql:292` | D5 | system |
| psa.unterschriftErinnern | `supabase/migrations/20261130235200_psa_ausgabe_storno.sql:182` | D5 | system |
| push.aboFehltGlocke | `supabase/migrations/20261106150351_rappels_push_aktivitaet.sql:150` | D5 | system |
| system.waisenBerechnen | `supabase/migrations/20261213500300_n5_waisen_vorfilter.sql:71` | D5 | system |
| app_state.waisenBerechnen | `supabase/migrations/20261130030000_perf_timeouts.sql:295` | D5 | system |
| system.sicherungSchreiben | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:55` | D5 | system |
| system.sicherungRotieren | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:121` | D5 | system |
| tagesbericht.erinnern | `supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:191` | D5 | system |
| terrain.anforderungAbsenderGlocke | `supabase/migrations/20261214140000_autopilot_terrain.sql:191` | D5 | system |
| terrain.anforderungMaErinnern | `supabase/migrations/20261214140000_autopilot_terrain.sql:354` | D5 | system |
| team.anforderungErinnern | `supabase/migrations/20261214140000_autopilot_terrain.sql:361` | D5 | system |
| terrain.anforderungSchliessenAnkuendigen | `supabase/migrations/20261214140000_autopilot_terrain.sql:225` | D5 | system |
| terrain.anforderungZurueckziehen | `supabase/migrations/20261214140000_autopilot_terrain.sql:155` | D5 | system |
| unterkunft.fristenGlocke | `supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql:320` | D5 | system |
| unterkunft.fristGlocke | `supabase/migrations/20261130198000_g4_meneurs_garde_1064.sql:136` | D5 | system |
| verlauf.archivieren | `supabase/migrations/20261106150310_hygiene_h6_eventlog_kv_tage_archivieren.sql:76` | D5 | system |
| verwaltung.bgFristGlocke | `supabase/migrations/20261213200200_n3_bg_frist.sql:47` | D5 | system |
| zugaenge.profilDeaktivieren | `supabase/migrations/20261103180310_s2_profil_folgt_austritt.sql:84` | D5 | system |
| netz.vorschlag | `src/lib/zwilling/drahtT15.js:36` | D5 | system |
| zwilling.ketteWocheGlocke | `supabase/migrations/20261213650300_zwilling_kette_woche_mahnen.sql:49` | D5 | system |
| netz.vorschlagZeileSchreiben | `src/lib/zwilling/netzLauf.js:291` | D5 | system |
| netz.vorschlaegeSchreiben | `supabase/functions/netz-vorschlaege/index.ts:139` | D5 | system |
| zwillingRegler.verteilungNeuLesen | `src/modules/zwillingRegler/laden.js:60` | D5 | system |
| server.cron.au-fehlt-server | `supabase/migrations/20261130170100_abwesenheit_au_fehlt_cron.sql:36` | D5 | system |
| server.cron.aufbewahrung-inventar | `supabase/migrations/20261106150300_hygiene_h6_aufbewahrung_register.sql:174` | D5 | system |
| server.cron.bestaetigung-ep-erinnern | `supabase/migrations/20261107180100_ps03_einsatzplanung_bestaetigung_erinnerung.sql:154` | D5 | system |
| server.cron.dokumente-ablauf | `supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:647` | D5 | system |
| server.cron.dokumente-blob-nachzug | `supabase/migrations/20261103171300_lotb_dokumente_blob_nachzug_ein.sql:49` | D5 | system |
| server.cron.erinnerungen-verarbeiten | `supabase/migrations/20260717100002_p2_notification_triggers.sql:342` | D5 | system |
| server.cron.event-log-partitionen | `supabase/migrations/20260717000003_event_log.sql:253` | D5 | system |
| server.cron.fuhrpark-adac | `supabase/migrations/20261204200120_fuhrpark_adac_frist.sql:327` | D5 | system |
| server.cron.fuhrpark-fristen | `supabase/migrations/20261130160100_fuhrpark_fuehrerschein_server_tick.sql:176` | D5 | system |
| server.cron.fuhrpark-fs-60 | `supabase/migrations/20261204200110_fuhrpark_fuehrerschein_60_server.sql:172` | D5 | system |
| server.cron.fuhrpark-glocken | `supabase/migrations/20261130020000_fuhrpark_tuev_server_tick.sql:286` | D5 | system |
| server.cron.fuhrpark-tuev-60 | `supabase/migrations/20261204200100_fuhrpark_tuev_60_server.sql:180` | D5 | system |
| server.cron.g6-event-log-pflege | `supabase/migrations/20261104030600_audit_g6_warnlisten_und_pflege.sql:242` | D5 | system |
| server.cron.geld-lexoffice-auto-abgleich | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:250` | D5 | system |
| server.cron.geld-lexoffice-auto-freigabe | `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql:494` | D5 | system |
| server.cron.komm-autopilot-1214 | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:523` | D5 | system |
| server.cron.kraftstoff-lexoffice | `supabase/migrations/20261201005110_kraftstoff_lexoffice_cron.sql:20` | D5 | system |
| server.cron.kv-spiegel-fehler-alarm | `supabase/migrations/20261113433230_g42_kv_spiegel_fehler_alarm.sql:180` | D5 | system |
| server.cron.l1-abgelehnt-ohne-ersatz | `supabase/migrations/20261130101000_l1_abgelehnt_ohne_ersatz.sql:192` | D5 | system |
| server.cron.l2-fristen-glocken | `supabase/migrations/20261130110000_l2_fristen_glocken_server.sql:364` | D5 | system |
| server.cron.l3-klaerung-fristen | `supabase/migrations/20261130121000_l3_klaerung_fristen_glocken.sql:207` | D5 | system |
| server.cron.ln-mail | `supabase/migrations/20261203001200_ln_mail.sql:774` | D5 | system |
| server.cron.ln-offenbach-ln-fehlt | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:344` | D5 | system |
| server.cron.ma-fristen-glocken | `supabase/migrations/20261105040300_audit_e6_ma_fristen_takt.sql:41` | D5 | system |
| server.cron.material-bestand | `supabase/migrations/20261204200140_material_bestand_niedrig_server.sql:324` | D5 | system |
| server.cron.material-miete-ende | `supabase/migrations/20261204200130_material_miete_ende_server.sql:187` | D5 | system |
| server.cron.n3-bg-frist | `supabase/migrations/20261213200200_n3_bg_frist.sql:87` | D5 | system |
| server.cron.n3-fz-tuev-sortie | `supabase/migrations/20261213200400_n3_fz_tuev_sortie.sql:62` | D5 | system |
| server.cron.n3-ln-kw-fehlt-alle | `supabase/migrations/20261213200600_n3_ln_kw_fehlt_alle.sql:177` | D5 | system |
| server.cron.n3-lv-verbrauch | `supabase/migrations/20261213200000_n3_lv_verbrauch_server.sql:206` | D5 | system |
| server.cron.netz-perf-weiter | `supabase/migrations/20261202000400_netz_perf_lauf.sql:48` | D5 | system |
| server.cron.notifications-gelesen-purge | `supabase/migrations/20261216100100_notifications_muster_index_purge.sql:87` | D5 | system |
| server.cron.notify-auto-taeglich | `supabase/migrations/20261112402130_t44_notify_auto_taeglich.sql:170` | D5 | system |
| server.cron.papierkorb-frist | `supabase/migrations/20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql:160` | D5 | system |
| server.cron.planungsfall-offen-erinnern | `supabase/migrations/20261130197000_planungsfall_offen_erinnerung.sql:165` | D5 | system |
| server.cron.psa-ausgabe-erinnern | `supabase/migrations/20261130170210_psa_ausgabe_cron.sql:20` | D5 | system |
| server.cron.push-abo-erinnerung | `supabase/migrations/20261106150350_rappels_push_abdeckung.sql:177` | D5 | system |
| server.cron.push-uhr | `supabase/migrations/20260925090100_push_kette_die_uhr.sql:37` | D5 | system |
| server.cron.push-uhr-kehraus | `supabase/migrations/20260925090100_push_kette_die_uhr.sql:40` | D5 | system |
| server.cron.s2-aufbewahrung | `supabase/migrations/20261103180320_s2_aufbewahrung_sechs_monate.sql:164` | D5 | system |
| server.cron.s2-profil-austritt | `supabase/migrations/20261103180310_s2_profil_folgt_austritt.sql:124` | D5 | system |
| server.cron.sicherung-taeglich | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:347` | D5 | system |
| server.cron.signale-v2-digest | `supabase/migrations/20261216300000_signale_v2.sql:264` | D5 | system |
| server.cron.smart-dauerauftraege | `supabase/migrations/20261112420400_smart_dauerauftrag_server.sql:329` | D5 | system |
| server.cron.tagesbericht-auto-erinnerung-morgen | `supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:310` | D5 | system |
| server.cron.tagesbericht-auto-erinnerung-nachmittag | `supabase/migrations/20261128430000_tagesbericht_auto_erinnerung.sql:308` | D5 | system |
| server.cron.team-anforderung-auto-erinnern | `supabase/migrations/20261108203050_team_anforderungen_auto_erinnern_takt.sql:19` | D5 | system |
| server.cron.unterkunft-fristen-glocken | `supabase/migrations/20261105010200_audit_e3_unterkunft_fristen_glocken.sql:367` | D5 | system |
| server.cron.verlauf-archiv-tage | `supabase/migrations/20261112402120_t20_verlauf_archiv_tabelle.sql:165` | D5 | system |
| server.cron.vernetzung-tick | `supabase/migrations/20261217120400_vernetzung_auftraege.sql:188` | D5 | system |
| server.cron.waechter-uhr | `supabase/migrations/20261031122000_w1k2_waechter_uhr.sql:226` | D5 | system |
| server.cron.waisen-berechnen-stuendlich | `supabase/migrations/20261113433160_waisen_berechnen_stuendlich.sql:21` | D5 | system |
| server.cron.zwilling-kette-woche-mahnen | `supabase/migrations/20261213650300_zwilling_kette_woche_mahnen.sql:80` | D5 | system |
| server.edge.assistent-ki | — | D5 | system |
| server.edge.kartenlink | — | D5 | system |
| server.edge.ks-schaetz-waechter | — | D5 | system |
| server.edge.netz-vorschlaege | — | D5 | system |
| server.edge.push-dispatch | — | D5 | system |
| server.edge.tagesbericht-anhang-loeschen | — | D5 | system |
| zwilling.bandVerlauf | `src/modules/zwillingRegler/verhalten/bandHandeln.js:159` | D5 | system |
| ln.glocke | `supabase/functions/ln-mail/index.ts:216` | D5 | system |
| netz.ausfuehren | `supabase/migrations/20261202000400_netz_perf_lauf.sql:199` | D5 | system |
| netz.aktionAnlegen | `supabase/migrations/20261202000400_netz_perf_lauf.sql:146` | D5 | system |
| netz.vorgangOeffnen | `supabase/migrations/20261202000400_netz_perf_lauf.sql:183` | D5 | system |
| glocke.e6Setzen | `supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql:68` | D5 | system |
| ln.versandErgebnis | `supabase/migrations/20261203001200_ln_mail.sql:426` | D5 | system |
| ln.offenbachGlocke | `supabase/migrations/20261208003400_ln_offenbach_signal.sql:65` | D5 | system |
| fuhrpark.glockenTicks | `supabase/migrations/20261205100900_fuhrpark_glocke_lot2_d7.sql:75` | D5 | system |
| material.glockenTicks | `supabase/migrations/20261205100500_material_bestand_nachtruhe.sql:129` | D5 | system |
| projekte.lvAlarm | `supabase/migrations/20261213200000_n3_lv_verbrauch_server.sql:178` | D5 | system |
| verwaltung.bgFrist | `supabase/migrations/20261213200200_n3_bg_frist.sql:65` | D5 | system |
| zwilling.ketteWocheMahnen | `supabase/migrations/20261213650300_zwilling_kette_woche_mahnen.sql:54` | D5 | system |
| system.sicherungTaeglich | `supabase/migrations/20261213500100_n5_sicherung_schlank.sql:167` | D5 | system |
| system.waisen | `supabase/migrations/20261213500300_n5_waisen_vorfilter.sql:180` | D5 | system |
| plan.spur | `supabase/migrations/20261214130000_autopilot_planung.sql:212` | D5 | system |
| terrain.zurueckziehen | `supabase/migrations/20261214140000_autopilot_terrain.sql:155` | D5 | system |
| geld.fristFolgen | `supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql:199` | D5 | system |
| geld.abgleich | `supabase/migrations/20261214160100_geld_autopilot_lot2.sql:233` | D5 | system |
| komm.spur | `supabase/migrations/20261214190000_komm_autopilot_1214.sql:90` | D5 | system |

### Profils corrigés, renvois inconnus, weiter non résolus

| écart | Ablauf / source | geste / cible | tranché |
|---|---|---|---|
| geste inconnu | D1.ma.istZeit | ma.istKorrekturNachAbschluss | écarté |
| weiter | d1_app_dokument_ablauf | D1.verwaltung.dokumentErneuern | weiterOffen |
| weiter | d1_app_unterkunft_bedarf | D1.unterkunft.bedarfBearbeiten | weiterOffen |
| weiter | d1_app_antrag_entscheidung | D1.verwaltung.einsatzFreigabe | weiterOffen |
| weiter | d1_app_antrag_entscheidung | D1.ma.antragStatusLesen | weiterOffen |
| weiter | d1_app_ma_urlaub | D1.abwesenheit.entscheiden | weiterOffen |
| weiter | d1_app_ma_krank | D1.abwesenheit.entscheiden | weiterOffen |
| weiter | d1_app_ma_antrag_sonstige | D1.antraege.entscheiden | weiterOffen |
| weiter | d1_app_ma_zeit_meldung | D1.antraege.entscheiden | weiterOffen |
| weiter | d1_app_ma_material_nicht_erhalten | D1.material.nichtErhalten | weiterOffen |
| weiter | d1_app_ma_unterkunft_problem | D1.unterkunft.problem | weiterOffen |
| weiter | d1_app_ma_fahrgemeinschaft | D1.fahrgemeinschaft.problem | weiterOffen |
| weiter | d1_app_ma_fahrzeug | D1.fuhrpark.panne | weiterOffen |
| weiter | d1_app_ma_fahrzeug | D1.fuhrpark.anfrage | weiterOffen |
| weiter | d1_app_ma_profil_pflegen | D1.kraftstoff.startpunkt | weiterOffen |
| weiter | d1_app_ma_nachweise | D1.verwaltung.nachweisUebernehmen | weiterOffen |
| weiter | d1_befehle_fahrgemeinschaft | D1.befehle.tankAnfrage | weiterOffen |
| weiter | d1_ma_einreichen_antrag_einreichen | D1.abwesenheit.entscheiden | weiterOffen |
| weiter | d1_abwesenheit_krank_aus_durchfuehrung | D1.abwesenheit.entscheiden | weiterOffen |
| weiter | d1_ma_heute_schicht_durchfuehren | D1.ln.lnPruefen | weiterOffen |
| weiter | d1_ma_heute_schicht_durchfuehren | D1.zeitbefund.istFreigeben | weiterOffen |
| weiter | d1_ma_design2_problem_notfall | D1.einsatz.meldungBearbeiten | weiterOffen |
| weiter | d1_ma_heute_fahrgemeinschaft | D1.fahrgemeinschaft.problemKlaeren | weiterOffen |
| weiter | d1_ma_b3_tank_anfrage | D1.kraftstoff.anfragePruefen | weiterOffen |
| weiter | d1_ma_b3_tank_beleg | D1.kraftstoff.belegPruefen | weiterOffen |
| weiter | d1_ma_b3_tank_notfall | D1.kraftstoff.anfragePruefen | weiterOffen |
| weiter | d1_ma_b3_material_uebergabe | D1.material.ausgabePruefen | weiterOffen |
| weiter | d1_ma_design2_zeit_meldung | D1.zeitMeldung.pruefen | weiterOffen |
| weiter | d1_ma_team_b1_fuer_dich | D1.anforderungen.anforderungPruefen | weiterOffen |
| weiter | d1_ma_team_b1_fuer_dich | D1.antraege.tauschEntscheiden | weiterOffen |
| weiter | d1_ma_team_b2_sakra_kanal | D1.ln.sakraKanalAntworten | weiterOffen |
| weiter | d2_ln_selbst_hochladen | D2.ln.anfordern | weiterOffen |
| weiter | material_ablauf_ma_rueckgabe | material.ablauf.rueckgabe_nachsenden | weiterOffen |
| weiter | fuhrpark_ablauf_schaden | écran de paie (non lu) | weiterOffen |
| weiter | d4_verwaltung_dokument_ablauf | Mitarbeiter › Profil : dépôt du Nachweis (qualis) — hors lot | weiterOffen |
| weiter | d4_verwaltung_dokument_ablauf | Einsatzleitung › Wochenplan : la personne redevient planbar (maPlanbar) — hors lot | weiterOffen |
| weiter | d4_verwaltung_dokument_ablauf | Lohn: Tor maPlanbarFuerEinsaetze (src/modules/verwaltung/logic.js:353), gelesen von der Lohnfreigabe — Lohn — zu zerlegen nach Entscheidung der Chefin | weiterOffen |
| weiter | d4_verwaltung_dokument_register | Wochenplan : maPlanbar/darfEingeplantWerden lit la règle — hors lot | weiterOffen |
| weiter | d4_verwaltung_funktionen_zuordnen | Wochenplan : funktionenVon/maPlanbar lisent la Zuordnung — hors lot | weiterOffen |
| weiter | d4_verwaltung_schulung | Wochenplan : inSchulung bloque la cellule — hors lot | weiterOffen |
| weiter | d4_verwaltung_schulung | Statistik : schulungenKosten (Gewinn je Baustelle) — hors lot | weiterOffen |
| weiter | d4_verwaltung_schulung | Lohn: die UP-Tage der Schulung (belegteTageAusFakten) — Lohn — zu zerlegen nach Entscheidung der Chefin | weiterOffen |
| weiter | d4_verwaltung_schulung | Lohn — zu zerlegen nach Entscheidung der Chefin: die Schulungsstunden (stundenProTag) gehen in den Lohn | weiterOffen |
| weiter | d4_verwaltung_schulung | avis au MA et lecture des conflits du plan (repository.js:1911) | weiterOffen |
| weiter | d4_verwaltung_urlaub_konto | Antraege : la décision d'un Urlaubsantrag débite le compte (urlaubVerbuchen) — hors lot | weiterOffen |
| weiter | d4_verwaltung_urlaub_konto | Lohn: das Urlaubskonto wird von der Lohnbuchhaltung gelesen — Lohn — zu zerlegen nach Entscheidung der Chefin | weiterOffen |
| weiter | d4_verwaltung_urlaub_konto | Lohn — zu zerlegen nach Entscheidung der Chefin: das Urlaubskonto speist den Lohn | weiterOffen |
| weiter | d4_verwaltung_kosten | Statistik : kostenPositionen et Zuordnungen — hors lot | weiterOffen |
| weiter | d4_verwaltung_kosten | Statistik : répartition des coûts (state:statistik.zuordnungen) | weiterOffen |
| weiter | d4_verwaltung_psa_bestand | Statistik : Kosten psa_kleidung — hors lot | weiterOffen |
| weiter | d4_verwaltung_psa_bestand | Statistik: die Kosten psa_kleidung gehen in die Verteilung ein | weiterOffen |
| weiter | d4_verwaltung_psa_ausgabe | Mitarbeiter › Profil › Meine Unterschriften : psa_ausgabe_unterschreiben — hors lot | weiterOffen |
| weiter | d4_verwaltung_austritt_dokumente | StammdatenSchirm : Austritt (mitarbeiterEntfernt) — hors lot | weiterOffen |
| weiter | d4_verwaltung_sicherheitsrisiko | GfCockpit › SicherheitsAlarm (chefin) — hors lot (src/modules/koordination/components/GfCockpit.jsx:507) | weiterOffen |
| weiter | d4_verwaltung_kunden_stamm | Leistungsnachweis : composition selon le LNW-Typ — hors lot | weiterOffen |
| weiter | d4_verwaltung_neueinstellung | Lohn — zu zerlegen nach Entscheidung der Chefin: die Akte speist den Lohn (Stammdaten) | weiterOffen |
| weiter | d4_verwaltung_einsatz_freigabe | Verwaltung et MA avertis (repository.js:2355, 2361) | weiterOffen |
| weiter | d4_verwaltung_austritt | Lohn — zu zerlegen nach Entscheidung der Chefin: Austritt → Papiere und letzter Lohn | weiterOffen |
| weiter | d4_verwaltung_austritt | branches Fuhrpark, Fahrgemeinschaft, Unterkunft, Material (hors lot) | weiterOffen |
| weiter | d4_statistik_kosten_zuordnung | Rentabilität je Baustelle liest die Entscheidungen neu (rentabilitaetJeBaustelle src/modules/statistik/logic.js:1375) — Bildschirm Rentabilität/Wirtschaft (Paket statistikA) | weiterOffen |
| weiter | d4_statistik_kosten_zuordnung | Cockpit GF et Kosten & Erlöse via useFirmenErgebnisse (src/modules/statistik/useFirmenErgebnisse.js:22) | weiterOffen |
| weiter | d4_statistik_eigene_kosten | Sous dualSchreiben, kosten_positionen → trg_40_vorschlag crée la ligne Vorschlag serveur (supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:136) | weiterOffen |
| weiter | d4_statistik_eigene_kosten | Die Position kommt in die Liste D4.statistik.kostenZuordnung (gleiches Profil) | weiterOffen |
| weiter | d4_statistik_leistungszeitraum | ln : Rechnungsausgang (rechnreg) — le registre d'où vient le Vorschlag | weiterOffen |
| weiter | d4_statistik_leistungszeitraum | buildGeld verteilt den Erlös der Rechnung auf die Einsätze von [von, bis] (F.regZeit, lib/geld.js) → Rentabilität und Cockpit | weiterOffen |
| weiter | d4_statistik_datev_einstellungen | Export DATEV Buchungsstapel (téléchargement, hors app) | weiterOffen |
| weiter | d4_statistik_datev_einstellungen | Export Buchungsstapel EXTF (buchungsstapelExtf, lib/export/datevBuchungsstapel.js, importé StatistikBereich.jsx:80) | weiterOffen |
| weiter | d4_statistik_befund | koordination: die Aufgabe (todoSpeichern, src/modules/statistik/befunde.js:301) bearbeitet das tragende Profil in « Meine Aufgaben » | weiterOffen |
| weiter | d4_statistik_entscheidung_umsetzen | Rentabilität / Cockpit beim Öffnen neu gelesen (kein Signal) | weiterOffen |
| weiter | d4_notifications_schicht_avis_entscheiden | bestaetigung (Schicht bestätigt / abgesagt, src/modules/bestaetigung/repository.js:407) | weiterOffen |
| weiter | d4_notifications_glocke_dispo_bearbeiten__2 | smart : relaisBeantworten ferme la ligne de la Lage (src/modules/notifications/components/NotificationBell.jsx:233) | weiterOffen |
| weiter | d4_notifications_meldung_an_dispo | plan : Ersatz einplanen (abwesenheit_ersatz) | weiterOffen |
| weiter | d4_chat_ma_team_heute | antraege/maHeute : Check-in et statut vorort (checkinBuchen, statusMelden) | weiterOffen |
| weiter | d4_chat_ma_team_heute | anforderungen : la Dispo lit la réponse (team_anforderung_antworten) | weiterOffen |
| weiter | d4_chat_ma_eingang | antraege : décision de l'Abteilung destinataire (EINREICHEN_ZIEL, src/modules/chat/einreichenZiel.js:19) | weiterOffen |
| weiter | d4_chat_gruppe_bestaetigung | Profil › GruppenNachweise (src/modules/chat/components/TeamGruppen.jsx:216) ; QM/audit lisent les Nachweise (hors lot) | weiterOffen |
| weiter | d4_chat_faeden_verschieben | plan (Wochenplan) : le Kasten dupliqué, hors lot | weiterOffen |
| weiter | d4_chat_fakt_faden | koordination : le profil d'en face décide le fait (Entscheidungsfeld) | weiterOffen |
| weiter | d4_zeitbefund_praesenz_qualifizieren | clôture du mois : wasFehlt réclame présence et motif (src/modules/zeitbefund/logic.js:347), Monat abschließen par l'hôte | weiterOffen |
| weiter | d4_zeitbefund_ist_erfassung | Lohn: Glocke ist_nach_abrechnung an dispo:lohn, wenn das Feld schon abgerechnet ist (src/modules/zeitbefund/repository.js:549) | weiterOffen |
| weiter | d4_zeitbefund_durchfuehrung_befund | durchfuehrungRepository.setzen : cloche kritisch au MA, fiabilité, Fahrgemeinschaft, Krankmeldung (src/modules/durchfuehrung/repository.js, hors lot) | weiterOffen |
| weiter | d4_zeitbefund_durchfuehrung_befund | paie : « Lohn erst nach Durchführung » (wirkungFuer leser.js:208) | weiterOffen |
| weiter | d4_zeitbefund_abwesenheit_zeitraum | abwesenheitWirkung (src/modules/abwesenheit/wirkung.js) : compte d'Urlaub, Einsatzleitung, message au MA | weiterOffen |
| weiter | d4_zeitbefund_abwesenheit_zeitraum | Urlaub « eingereicht » : genehmigt par la Lohnbuchhaltung/Verwaltung (circuit des Anträge, hors lot) | weiterOffen |
| weiter | d4_zeitbefund_ist_freigabe | Leistungsnachweis : lnwZeile prend l'Ist ok au lieu du plan (src/modules/zeitbefund/zeiterfassung.js:675) | weiterOffen |
| weiter | d4_zeitbefund_ist_freigabe | Bestätigung et Durchführung rattrapées (bestaetigung/istzeitTor.js, durchfuehrung/repository.js) | weiterOffen |
| weiter | d4_zeitbefund_lohn_abrechnung | paie : istMitAbrechnung (src/modules/zeitbefund/abrechnung.js:784) fait commander le décompte | weiterOffen |
| weiter | d4_zeitbefund_lohn_abrechnung | MA : cloche « Zeit abgerechnet » sous clé (src/modules/zeitbefund/maLohnSicht.js:169) | weiterOffen |
| weiter | d4_zeitbefund_blick | clôture : bande des décomptes non vus (src/modules/zeitbefund/components/Zeiterfassung.jsx:781), non bloquante | weiterOffen |
| weiter | d4_zeitbefund_nachtrag | export : colonne Nachtrag et écart à la photo du mois (lohn/logic.js, non lu) | weiterOffen |
| weiter | d4_zeitbefund_stunden_ohne_person | paie et vue MA lisent la case par son maId (fenêtre app_state_ma_woche_im_fenster) | weiterOffen |
| weiter | d4_zeitbefund_namen_umhaengen | en équipe : mitarbeiter_umbenennen côté serveur (src/lib/bugs947/umbenennenServer.js) | weiterOffen |
| weiter | d4_datencenter_vorschlag_klaeren | Dossiers et couverture (blicke.js:131, deckungLage.js:157) lisent le Zeiger confirmé | weiterOffen |
| weiter | d4_datencenter_auffaelligkeit_behandeln | file de décision dokument_auffaelligkeit (src/lib/entscheidungen.js:858) | weiterOffen |
| weiter | d4_datencenter_pflicht_deckung | Mitarbeiter: Ablage des neuen Dokuments in seiner Personalakte (Reiter Profil, Modul verwaltung/ma); dann Prüfung durch die Verwaltung | weiterOffen |
| weiter | d4_datencenter_nachweis_paket | Audit-Mappe / QM (src/modules/audit/mappePaket.js utilise le même moteur) | weiterOffen |
| weiter | d4_dateien_ln_postfach_ablage | LN-Management (src/modules/ln) : contrôle du LN déposé (geprüft/akzeptiert) | weiterOffen |
| weiter | d4_dateien_ln_postfach_ablage | Statistik/Finanzen: die Zuordnung zählt für die Rentabilität | weiterOffen |
| weiter | d4_dateien_tankbeleg_postfach | Kraftstoff-Leitstand (src/modules/kraftstoff) : Beleg freigeben / Lexoffice | weiterOffen |
| weiter | d4_dateien_foto_dossier__3 | Datencenter (src/modules/datencenter) : la photo apparaît comme pièce à suivre | weiterOffen |
| weiter | d4_dateien_foto_dossier__3 | Akte/Checkliste Phase C (BaustellenPostfach.jsx:1334) | weiterOffen |
| weiter | d4_dateien_dokument_ausgeben | Akte / Checkliste / Kontrolle (src/modules/phasec) | weiterOffen |
| weiter | d4_dateien_dokument_archiv | planFolger (src/lib/dokument/planFolger.js) reprend la chaîne au changement de plan | weiterOffen |
| weiter | d4_dateien_ln_digital_manager | LN-Postfach (src/modules/ln) | weiterOffen |
| weiter | d4_dateien_dokument_sakra | LN-Management « Zurückgemeldete Leistungsnachweise » (src/modules/ln) | weiterOffen |
| weiter | d4_papierkorb_zurueckholen | das Objekt kehrt in seinen Bildschirm zurück (Invalidierung PAPIERKORB_ZIEL_QK) | weiterOffen |
| weiter | d4_papierkorb_endgueltig | purge quotidienne papierkorb-frist (supabase/migrations/20261031123500_qcm_k12_8b_papierkorb_taegliche_purge_mit_sicherung.sql:160) | weiterOffen |
| weiter | d4_rueckgaengig_schicht_avis | Mitarbeiter : confirme de nouveau la Schicht (bestaetigung) | weiterOffen |
| weiter | d4_anforderungen_fuer_dich_beantworten | onglet plan / tank / profil de la MA-App (onZiel, src/modules/anforderungen/components/MaFuerDich.jsx:95) | weiterOffen |
| weiter | d4_antraege_tausch_entscheiden | Wochenplan : la case porte le repreneur (tauschAnwenden, src/legacy/App.jsx:5049) | weiterOffen |
| weiter | d4_antraege_entfallen_kaskade | le demandeur peut redéposer (D4.antraege.tauschBeantragen) | weiterOffen |
| weiter | d4_antraege_vorschuss | Lohn › Abzüge (LohnabzuegeTab, paie — hors dissection) | weiterOffen |
| weiter | d4_antraege_checkin | notation : proposition de note de ponctualité (notationRepository.puenktlichkeitBuchen) tranchée par l'Einsatzleitung | weiterOffen |
| weiter | d4_antraege_checkin | StatusHeute de l'Einsatzleitung (lecture ma_status_lesen) | weiterOffen |
| weiter | d4_antraege_checkin_korrigieren | notation : point de ponctualité retiré et reposé | weiterOffen |
| weiter | d4_arbeitsunfall_melden | Einsatzleitung › Plan (cloche « bitte Einsatz prüfen ») | weiterOffen |
| weiter | d4_arbeitsunfall_melden | QM › Abweichungen et Fuhrpark › Ereignisse sous zwilling:q5_t7_1213 | weiterOffen |
| weiter | d4_arbeitsunfall_verbandbuch | QM : évaluer la Nichtkonformität ouverte (lib/audit/nichtkonformitaeten.js) | weiterOffen |
| weiter | d4_arbeitsunfall_verbandbuch | Lohn : Ausfallzeit (paie, hors dissection) | weiterOffen |
| weiter | d4_zeit_meldung_nachmelden | Dispo › Anträge : décision (autre lot) | weiterOffen |
| weiter | d4_zeit_meldung_reklamieren | Lohn : décision et correction (paie, hors dissection) | weiterOffen |
| weiter | d4_zeit_meldung_folge | Plan / Zeiterfassung : saisir la Schicht et l'Ist (autre lot) | weiterOffen |
| weiter | d4_pflichten_deckung | Verwaltung : Nachweis hinzufügen (VerwaltungBereich.jsx:1306, autre lot) | weiterOffen |
| weiter | d4_audit_qm_nachfassen | kraftstoff : décision de la Tankanfrage (vue fuel, src/modules/audit/nachfassen.js:130) | weiterOffen |
| weiter | d4_audit_qm_nachfassen | antraege : décision de l'Urlaubsantrag (vue antr) | weiterOffen |
| weiter | d4_audit_audit_mappe_vorbereiten | datencenter : Nachweis-Paket (AuditMappe.jsx:522, mappePaket.js:93) | weiterOffen |
| weiter | d4_assistent_auftrag_mit_ja | Wochenplan : cellule écrite par planSchreiben (src/lib/assistent/planTuer.js) → Abläufe du plan (D1) | weiterOffen |
| weiter | d4_assistent_auftrag_mit_ja | Notifications : la cloche envoyée par la porte sende (module notifications) | weiterOffen |
| weiter | d4_assistent_szenario | Regler (zwillingRegler/etape7): den Entwurf mit eigenem Ja anwenden | weiterOffen |
| weiter | d4_assistent_relais | Tragendes Profil: Antwort über smart_relais_beantworten (src/modules/smart/relaisRepository.js:46), zurück im Faden des Antragstellers | weiterOffen |
| weiter | d4_assistent_geste | Cloche du destinataire (module notifications) | weiterOffen |
| weiter | d4_assistent_auftragsliste | Portes de l'hôte (cloche, plan) comme D4.assistent.auftragMitJa | weiterOffen |
| weiter | d4_mitteilungen_ma_nachricht_beantworten | Der MA liest die Glocke mitteilungNotif in seiner Mappe (außerhalb des Pakets) | weiterOffen |
| weiter | d4_mitteilungen_an_alle | Jeder MA erhält die Glocke (Mappe, außerhalb des Pakets) | weiterOffen |
| weiter | d4_rechte_rollen_rechte | Die Konten der Rolle sehen ihr Menü sich ändern (rechteAbonnieren) — keine Glocke | weiterOffen |
| weiter | d4_rechte_je_konto | La personne reçoit recht_geaendert (cloche, module notifications) | weiterOffen |
| weiter | d4_todo_vorschlag_uebernehmen | Die echte Geste, die die Auffälligkeit behebt, geschieht im Quellmodul (kraftstoff Beleg, verwaltung Dokument, ln, bestaetigung) — außerhalb des Pakets | weiterOffen |
| weiter | d4_todo_zugewiesene_aufgabe_bearbeiten | koordination › Überwachung : todoOrganisationAkzeptieren (src/modules/koordination/repository.js:791) | weiterOffen |
| weiter | d4_todo_frist_erinnerung | serveur T44 notify_auto_taeglich (même cloche, côté serveur) | weiterOffen |
| weiter | d4_todo_bericht_an_die_leitung | koordination › BerichtEingang : GF/Teamleiter lisent et marquent gelesen (berichtAlsGelesen, src/modules/koordination/repository.js:1555) | weiterOffen |
| weiter | d4_verlauf_richtigstellen | Das Fach der Rolle der Zeile und master erhalten die Glocke verlauf_richtiggestellt (nur lesend, keine geschriebene Folge) | weiterOffen |
| weiter | d4_stammdaten_neueinstellung | Mitarbeiter : annahme der Einladung, Passwort setzen (Konto, hors lot) | weiterOffen |
| weiter | d4_stammdaten_neueinstellung | Verwaltung › Personalakte : Nachweise übernehmen (module verwaltung, hors lot) | weiterOffen |
| weiter | d4_stammdaten_konten_pflegen | Mitarbeiter: neue Anmeldung mit dem verknüpften Konto (außerhalb des Pakets) | weiterOffen |
| weiter | d4_stammdaten_austritt | Lohn › Schlussabrechnung (Lohnmonat) — paie, hors dissection | weiterOffen |
| weiter | d4_stammdaten_austritt | Einsatzleitung : Schichten neu besetzen (Wochenplan, hors lot) | weiterOffen |
| weiter | d4_stammdaten_sperrregel | Wochenplan: die neu gesperrten MA sind nicht mehr planbar (außerhalb des Pakets) | weiterOffen |
| weiter | d4_stammdaten_schreibrechte | Profils touchés : cloche recht_geaendert, Mein Konto (hors lot) | weiterOffen |
| weiter | d4_stammdaten_funktions_katalog | Wochenplan : menu Funktion (hors lot) | weiterOffen |
| weiter | d4_stammdaten_funktions_katalog | Lohn-Nachweis: eine Spalte mehr je Funktion (Lohn) | weiterOffen |
| weiter | d4_stammdaten_vorschau_horizont | Verwaltung › Vorschau des Nachweis-Ablaufs (hors lot) | weiterOffen |
| weiter | d4_stammdaten_arbzg_regelung | Wochenplan, Einsatzsteuerung, Assistent : avertissements ArbZG (hors lot) | weiterOffen |
| weiter | d4_stammdaten_parameter | Profil Mitarbeiter (Josan folgen), Nächste-Schicht-Karte (PSA) — hors lot | weiterOffen |
| weiter | d4_stammdaten_baustellen_adressen | Unterkunft, Fahrgemeinschaft, Kraftstoff, LN lisent l'adresse (hors lot) | weiterOffen |
| weiter | d4_stammdaten_baustelle_archivieren | Jumeau : Ablauf baustellenende (n3, hors lot) | weiterOffen |
| weiter | d4_stammdaten_planung_nach_vertrag | Wochenplan : Sperre über Toleranz (hors lot) | weiterOffen |
| weiter | d4_abschluss_monat_schliessen | Dokumentationen : dokumentationRepository.monatArchivieren (src/modules/dokumentation/repository.js) | weiterOffen |
| weiter | d4_abschluss_monat_schliessen | Lohn-Monat : la paie lit le verrou (istGeschlossen) — hors dissection | weiterOffen |
| weiter | d4_abschluss_monat_oeffnen | Lohn / Durchführung / Zeitbefund : les corrections du mois redeviennent possibles (hors dissection) | weiterOffen |
| weiter | d4_demo_globale_demo | alle Browser wechseln zu demo:* (storage.js setGlobalDemo, Echtzeit + Start) | weiterOffen |
| weiter | d4_phasec_akte_und_checkliste | AkteAnsicht (src/modules/projekte/components/AkteAnsicht.jsx) : audit-probe, fin de chantier | weiterOffen |
| weiter | d4_phasec_kontrolle | Mängel → registre des Nichtkonformitäten (src/lib/audit/nichtkonformitaeten.js) | weiterOffen |
| weiter | d4_phasec_ln_buero | module ln (facturation) | weiterOffen |
| weiter | d5_ketten_aufnahme | D5.zwilling.netzVorschlagRechnen | weiterOffen |
| weiter | d5_ketten_erneuerung_nachweis | D5.zwilling.netzVorschlagRechnen | weiterOffen |
| id en double | D5 | verwaltung.sicherheitsrisikoMelden | gardé de D4 |
| id en double | D5 | notation.faktVorschlagen | gardé de D2 |
| id en double | D5 | ln.unterschriftAnfordern | gardé de D2 |
| id en double | D5 | ln.lnAnfordern | gardé de D2 |
| id en double | D5 | durchfuehrung.alleDurchgefuehrt | gardé de D1 |
| id en double | D5 | zeitbefund.istFreigeben | gardé de D4 |
| id en double | D5 | papierkorb.wiederherstellen | gardé de D4 |
| id en double | D5 | koordination.entscheidungZuruecknehmen | gardé de D1 |
| id en double | D5 | ln.anmahnen | gardé de D2 |
| id en double | D5 | assistent.vorbereitungAntworten | gardé de D4 |
| id en double | D5 | projekte.lvAlarmGlocke | gardé de D2 |

