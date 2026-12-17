# Catalogue des Abläufe rassemblé (ABL, 16.12.2026)

> GÉNÉRÉ par `scripts/ablaeufe-1216/rassembler.mjs` — ne pas modifier à la main. Format du catalogue : `docs/ablaeufe-1216/FORMAT.md`.

Dissections rassemblées : **D1, D2, D3, D4, D5**. Pas encore livrées : aucune — leur part du code reste couverte par le scan (quelle « scanner »).

## Totaux

|  | nombre |
|---|---|
| gestes des dissections (ids uniques) | 1794 |
| Schritte du catalogue (un geste = un Schritt) | 1378 |
| … dont tirés d'une dissection | 1332 |
| … dont tirés du scan | 46 |
| Schritte de paie (titre seul, gris) | 16 |
| Abläufe (un profil chacun) | 535 |
| gestes du système (pas un Schritt) | 193 |
| gestes sans écran de l'app (pas un Schritt) | 252 |
| préférences d'appareil (techniques, pas un Schritt) | 1 |
| reprises d'un geste par un second Ablauf (citées, pas recopiées) | 176 |

## Décompte par profil

| profil | Schritte | Abläufe |
|---|---|---|
| master | 17 | 9 |
| chefin | 137 | 69 |
| teamleiter | 74 | 29 |
| einsatzleiter | 372 | 146 |
| statistiker | 27 | 9 |
| kraftstoff | 55 | 12 |
| fuhrpark | 25 | 5 |
| verwaltung | 139 | 59 |
| lohn | 16 | 9 |
| material | 49 | 11 |
| lnb | 82 | 26 |
| projektmanager | 39 | 14 |
| unterkunft | 49 | 10 |
| fahrgemeinschaft | 22 | 6 |
| qm | 31 | 13 |
| mitarbeiter | 252 | 100 |
| jedes | 8 | 8 |

## Par source

| source | Schritte |
|---|---|
| D1 | 459 |
| D2 | 224 |
| D3 | 212 |
| D4 | 380 |
| D5 | 57 |
| scanner | 46 |

## Écarts scanner ↔ dissections (tranchés)

Le scan voit 455 gestes. **373** sont repris par une dissection (une ligne de leur fonction est citée).

### Du scan, classés techniques ou lectures par une dissection : 36 — TRANCHÉ : hors catalogue (la dissection a lu le code et dit pourquoi)

| geste du scan | fonction | dissection | raison de la dissection |
|---|---|---|---|
| `src/legacy/App.jsx:1825` | sichtbar | D1 | mécanisme partagé d'écriture KV (sSet + gestion de collision ; projectionStillNeuLegen réécrit en silence une clé de projection après collision) — le geste métier est chez l'écran appelant |
| `src/legacy/App.jsx:2086` | setAnwesen | D1 | setter state:anwesen (unitaire → zeitbefundRepository ; sinon spiegelSchreiben) — geste chez l'appelant |
| `src/modules/anschlaege/repository.js:441` | migriereVomLegacy | D2 | Migration unique et idempotente de state:brett/state:brettack vers les Anschläge au démarrage (src/legacy/App.jsx:1517 bootVorab, après le profil par aufAkteur l.465) avec Verlauf legacy_migriert : a… |
| `src/modules/antraege/repository.js:1246` | antragLoeschen | D4 | porte sans appelant : aucun écran n'appelle sa.antragLoeschen (git grep) — écriture morte, la corbeille ne se remplit jamais |
| `src/modules/antraege/repository.js:1831` | seedeDemoSonstigeAntraege | D4 | semis démo de state:sonstige_antraege (src/legacy/App.jsx:1475 et :3011, mode démo seulement) |
| `src/modules/bestaetigung/repository.js:1108` | vor | D1 | semis démo (seedeDemoBestaetigung) : conf2, warueck, planungsfaelle, erinner |
| `src/modules/dateien/repository.js:743` | seedeDemoDateien | D4 | seedeDemoDateien : binaires, photos et statuts de DÉMO (idempotent), pas un geste métier. |
| `src/modules/datencenter/registerRepository.js:227` | ablegen | D4 | porte partagée du registre ; son seul appelant d'app est hors lot (src/modules/projektierung/ablage.js:264) |
| `src/modules/einsatzsteuerung/repository.js:255` | entfernenWo | D1 | démo/prüfdaten : purge du semis (faelleRepository.entfernenWo, distanzRepository.entfernenWo : seuls appelants) (mot tapé PURGIEREN), master seul |
| `src/modules/einsatzsteuerung/repository.js:432` | entfernenWo | D1 | démo/prüfdaten : purge du semis (faelleRepository.entfernenWo, distanzRepository.entfernenWo : seuls appelants) (mot tapé PURGIEREN), master seul |
| `src/modules/einsatzsteuerung/saat.js:626` | personalakteSaen | D1 | démo/prüfdaten : pièce Personalakte au format ancien (semis/purge), master seul |
| `src/modules/einsatzsteuerung/saat.js:644` | personalaktePurgieren | D1 | démo/prüfdaten : pièce Personalakte au format ancien (semis/purge), master seul |
| `src/modules/koordination/repository.js:2089` | vor | D1 | démo : seedeDemoKoordination écrit les todos/ziele/berichte de démonstration (App.jsx:1473/3009) |
| `src/modules/ln/kanalRepository.js:184` | alsGelesen | D2 | Marque « lu » (gelesenVon) à l'ouverture du canal : alimente le badge non-lus, préférence d'affichage par lecteur. |
| `src/modules/ln/klaerung.js:67` | fragen | D2 | Écriture de state:lnklaerung et Verlauf klaerung_gefragt : porte du geste ln.klaerungFragen (lot ln1, EintragKarte.jsx:287). |
| `src/modules/ln/klaerung.js:117` | antworten | D2 | Écriture de la réponse et Verlauf klaerung_beantwortet : porte du geste durchfuehrung.klaerungAntworten (Einsatzleitung, DurchfuehrungBoard), garde torWache je antworten → durchfuehrung (klaerung.js:… |
| `src/modules/ln/klaerung.js:146` | abschliessen | D2 | Écriture de la décision finale et Verlauf klaerung_abgeschlossen : porte du geste ln.klaerungAbschliessen (lot ln1, EintragKarte.jsx:267). |
| `src/modules/ln/klaerung.js:187` | vor | D2 | Semis de démonstration de deux Klärungen (une ouverte, une close). |
| `src/modules/ln/managementRepository.js:1495` | t | D2 | Semis de démonstration (state:ln, aperçus file:, Tankbelege state:fuelreq/state:tankbelegzuordnung, Verlauf de démo, canal Sakra) : aucune valeur métier. |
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
| `src/modules/tagesbericht/repository.js:236` | stammSchreiben | D2 | Porte partagée tagesbericht_stamm_schreiben (useStamm.schreiben) : le geste est chez l'appelant, tagesbericht.stammSpeichern (StammEditor.jsx:165, lot tagesbericht2) ; aussi utilisée par vertretungRa… |
| `src/modules/tagesbericht/repository.js:340` | auftragAnlegen | D2 | Porte partagée des Aufträge (tagesbericht_auftrag_anlegen / _uebernehmen) : les gestes sont chez les appelants du lot tagesbericht1 — tagesbericht.auftragSenden (auftragDienst.js:64-65), tagesbericht… |
| `src/modules/tagesbericht/repository.js:359` | meinZwillingProfilLesen | D2 | zwilling_mein_zwilling_spiegeln (supabase/migrations/20261213731000_q2_mein_zwilling_profil.sql:267) : miroir des faits (zwilling_fakten) juste avant la lecture de Mein Zwilling — projection techniqu… |
| `src/modules/tagesbericht/repository.js:369` | auftragUebernehmen | D2 | Porte partagée des Aufträge (tagesbericht_auftrag_anlegen / _uebernehmen) : les gestes sont chez les appelants du lot tagesbericht1 — tagesbericht.auftragSenden (auftragDienst.js:64-65), tagesbericht… |

### Du scan, dans le périmètre d'une dissection livrée mais absents d'elle : 9 — TRANCHÉ : gardés tels que le scan les donne (quelle « scanner »), rien ne se perd

| geste du scan | fonction | écran | profil (scan) | dissection |
|---|---|---|---|---|
| `src/lib/erfahrung/repository.js:182` | lehreSchliessen | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:497` | teamleiter | D5 |
| `src/lib/erfahrung/repository.js:212` | lehreWiederoeffnen | `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:503` | teamleiter | D5 |
| `src/lib/ketten/repository.js:772` | freigeben | `src/modules/ketten/components/ErsatzKetteHost.jsx:256` | einsatzleiter | D5 |
| `src/lib/ketten/repository.js:835` | starten | `src/modules/ketten/components/ErsatzKetteHost.jsx:255` | einsatzleiter | D5 |
| `src/lib/ketten/repository.js:968` | schrittWiederholen | `src/modules/ketten/components/ErsatzKetteHost.jsx:245` | einsatzleiter | D5 |
| `src/lib/ketten/repository.js:1087` | abbrechen | `src/modules/ketten/components/ErsatzKetteHost.jsx:242` | einsatzleiter | D5 |
| `src/modules/tagesbericht/netzVorschlaege.js:437` | verlauf | `src/modules/tagesbericht/components/AutopilotTeile1215.jsx:19` | jedes | D2 |
| `src/modules/tagesbericht/repository.js:531` | kannNicht | `src/modules/tagesbericht/components/MeineVertretung.jsx:292` | jedes | D2 |
| `src/modules/zwillingRegler/verhalten/vorhersageRepository.js:36` | festhalten | `src/modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx:32` | master | D5 |

### Du scan, hors des dissections livrées : 37 — TRANCHÉ : gardés du scan jusqu'à la dissection qui les couvre

| en attente de | gestes |
|---|---|
| hors périmètre | 37 |

### Des dissections, absents du scan : 1317 — TRANCHÉ : gardés (la dissection a lu le code ; le scan est mécanique)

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
| einsatzsteuerung.vorschlagUebernehmen | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:219` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.vorschlagZuruecknehmen | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:225` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kastenAusSatzAnlegen | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:270` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.relaisSchicken | `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:295` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.assistentVorschlagUebernehmen | `src/modules/einsatzsteuerung/components/AssistentPanel.jsx:221` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| einsatzsteuerung.kandidatEinplanen | `src/modules/einsatzsteuerung/components/AssistentPanel.jsx:468` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| befehle.fahrgemeinschaftAblehnen | `src/lib/befehle.metier.js:360` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.tankAnfrageEinreichen | `src/lib/befehle.metier.js:118` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| befehle.materialAusgeben | `src/lib/befehle.metier.js:141` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| befehle.unterkunftZuordnen | `src/lib/befehle.metier.js:165` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.nachtragEinreichen | `src/lib/befehle.metier.js:214` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.nachtragEntscheiden | `src/lib/befehle.metier.js:220` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.kostenZuordnen | `src/lib/befehle.metier.js:273` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| befehle.entscheidungUmsetzen | `src/lib/befehle.metier.js:331` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| dispoteam.maNachrichtSenden | `src/modules/dispoteam/komm/MaFaden.jsx:40` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dispoteam.maFadenGelesen | `src/modules/dispoteam/komm/MaFaden.jsx:29` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| abwesenheit.krankGenehmigtMelden | `src/modules/abwesenheit/wirkung.js:294` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.krankZurueckMelden | `src/modules/abwesenheit/wirkung.js:298` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.urlaubZurueckbuchen | `src/modules/abwesenheit/wirkung.js:192` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.entscheidMaBenachrichtigen | `src/modules/abwesenheit/wirkung.js:261` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.zeitMeldungFolgeErledigen | `src/modules/abwesenheit/zeitMeldungFolgeTor.js:26` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.krankAusDurchfuehrungAnlegen | `src/modules/abwesenheit/ausDurchfuehrung.js:35` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| abwesenheit.urlaubAenderungBeantragen | `src/modules/abwesenheit/components/MaUrlaubAenderung.jsx:45` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.urlaubAenderungAnnehmen | `src/modules/abwesenheit/components/UrlaubAenderungen.jsx:51` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| abwesenheit.urlaubAenderungAblehnen | `src/modules/abwesenheit/components/UrlaubAenderungen.jsx:51` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| ma.psaAusgabeUnterschreiben | `src/modules/ma/PsaAusgabeUnterschreiben.jsx:32` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-einreichen.antragEinreichen | `src/modules/ma-einreichen/MaC2Antrag.jsx:79` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-design.checkinMelden | `src/modules/ma-design/MaHeute.jsx:103` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-design.materialNichtErhalten | `src/modules/ma-design/MaHeute.jsx:309` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ma-profil.startpunktAendern | `src/modules/ma-profil/ProfilMaquette.jsx:259` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.telefonAendern | `src/modules/ma-profil/ProfilMaquette.jsx:262` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.geburtstagSpeichern | `src/modules/ma-profil/ProfilMaquette.jsx:263` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.notfallkontaktSpeichern | `src/modules/ma-profil/ProfilMaquette.jsx:268` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.verfuegbarkeitSetzen | `src/modules/ma-profil/ProfilMaquette.jsx:276` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.nachweisHinzufuegen | `src/modules/ma-profil/ProfilMaquette.jsx:289` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.nachweisDateiNachreichen | `src/modules/ma-profil/ProfilMaquette.jsx:301` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.nachweisEntfernen | `src/modules/ma-profil/ProfilMaquette.jsx:307` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.passwortAendern | `src/modules/ma-profil/ProfilMaquette.jsx:349` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.panneMelden | `src/modules/ma-profil/ProfilMaquette.jsx:389` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.fahrzeugAnfragen | `src/modules/ma-profil/ProfilMaquette.jsx:400` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.unterkunftProblemMelden | `src/modules/ma-profil/ProfilMaquette.jsx:414` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.fgProblemMelden | `src/modules/ma-profil/ProfilMaquette.jsx:434` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.fgEmpfangBestaetigen | `src/modules/ma-profil/ProfilMaquette.jsx:441` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.fgZusageZurueckziehen | `src/modules/ma-profil/ProfilMaquette.jsx:450` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| ma-profil.fgMitfahrtAbsagen | `src/modules/ma-profil/ProfilMaquette.jsx:459` | D1 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| maHeute.ichBinVorOrt | `src/modules/maHeute/checkin.js:25` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.ichBinDa | `src/modules/maTeamB1/useTeamMaChats.js:85` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.fgIchKomme | `src/modules/maHeute/components/SchichtFahrgemeinschaft.jsx:27` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.fgMitfahrtAbsagen | `src/modules/maHeute/components/SchichtFahrgemeinschaft.jsx:36` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.fgProblemMelden | `src/modules/maHeute/components/SchichtFahrgemeinschaft.jsx:44` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.autopilotEinspruch | `src/modules/maHeute/autopilotTerrain.js:57` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maHeute.terrainEskalationGfSetzen | `src/modules/maHeute/autopilotTerrain.js:65` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| maB3.tankAnfrageKorrigierenAssistent | `src/modules/maB3/TankMa.jsx:365` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankBelegSenden | `src/modules/maB3/TankBlattBeleg.jsx:114` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankBelegNachreichen | `src/modules/maB3/TankBlattBeleg.jsx:117` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankTeilbelegHinzufuegen | `src/modules/maB3/TankMa.jsx:362` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankNachrichtSenden | `src/modules/maB3/TankBlattFil.jsx:25` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.tankNotfallEinreichen | `src/modules/maB3/TankNachtraeglich.jsx:169` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.materialUebergabeAnnehmen | `src/modules/maB3/MaterialBlattUebergabe.jsx:57` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.materialUebergabeTeilweise | `src/modules/maB3/MaterialBlattUebergabe.jsx:58` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maB3.materialUebergabeAblehnen | `src/modules/maB3/MaterialBlattUebergabe.jsx:58` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.schichtBestaetigen | `src/modules/maDesign2/plan/Plan.jsx:467` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.schichtUnsicher | `src/modules/maDesign2/plan/Plan.jsx:466` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.schichtAblehnen | `src/modules/maDesign2/plan/planGesten.js:86` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.wochenplanBestaetigen | `src/modules/maDesign2/plan/Plan.jsx:236` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.kannNicht | `src/modules/maDesign2/plan/planGesten.js:45` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.notfallStandortSenden | `src/modules/maDesign2/plan/planGesten.js:70` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.praesenzMelden | `src/modules/maDesign2/plan/planGesten.js:90` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.sakraTeamMelden | `src/modules/maDesign2/plan/planGesten.js:106` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.lnEntfernen | `src/modules/maDesign2/plan/planGesten.js:130` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.lnHochladen | `src/modules/maDesign2/plan/Plan.jsx:837` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.istZeitErfassen | `src/modules/maDesign2/plan/Plan.jsx:712` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.problemMelden | `src/modules/maDesign2/plan/Plan.jsx:802` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.psaBestaetigen | `src/modules/maDesign2/plan/Plan.jsx:743` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.fgIchKomme | `src/modules/maDesign2/plan/planGesten.js:141` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.fgMitfahrtAbsagen | `src/modules/maDesign2/plan/planGesten.js:149` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.fgProblemMelden | `src/modules/maDesign2/plan/planGesten.js:156` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.tagNachmelden | `src/modules/maDesign2/stunden/Stunden.jsx:385` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maDesign2.zeitReklamieren | `src/modules/maDesign2/stunden/Stunden.jsx:386` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.privatChatOeffnen | `src/modules/maTeamB1/TeamMaB1.jsx:130` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.nachrichtSenden | `src/modules/maTeamB1/TeamFil.jsx:104` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.sprachnachrichtSenden | `src/modules/maTeamB1/teamSprache.js:30` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.reaktionSetzen | `src/modules/maTeamB1/TeamFil.jsx:74` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.dispoNachrichtSenden | `src/modules/maTeamB1/DispoFaden.jsx:60` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.dispoNachrichtBearbeiten | `src/modules/maTeamB1/DispoFaden.jsx:70` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.dispoNachrichtLoeschen | `src/modules/maTeamB1/DispoFaden.jsx:78` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.tauschAntworten | `src/modules/maTeamB1/useTeamFuerDich.js:31` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.schichttauschZusage | `src/modules/maTeamB1/useTeamFuerDich.js:40` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.checklisteSenden | `src/modules/maTeamB1/useTeamFuerDich.js:41` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB1.erinnerungGesehen | `src/modules/maTeamB1/useTeamFuerDich.js:42` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.unterweisungBestaetigen | `src/modules/maTeamB2/useMaGruppe.js:24` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.gruppeNachrichtSenden | `src/modules/maTeamB2/useMaGruppe.js:57` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| maTeamB2.gruppeVerlassen | `src/modules/maTeamB2/useMaGruppe.js:39` | D1 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| bautagebuch.eintragSpeichern | `src/modules/bautagebuch/components/BautagebuchEintrag.jsx:92` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| bautagebuch.ausstehendeSenden | `src/modules/bautagebuch/repository.js:120` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| bautagebuch.freigeben | `src/modules/bautagebuch/components/BautagebuchBuero.jsx:41` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dokumentation.erstellen | `src/modules/dokumentation/components/DokumentationBereich.jsx:152` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dokumentation.fuerAuftraggeber | `src/modules/dokumentation/components/DokumentationBereich.jsx:183` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dokumentation.senden | `src/modules/dokumentation/components/DokumentationBereich.jsx:199` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| anschlaege.anforderungBeantworten | — | D2 | aucune ligne citée valide | liste à part |
| dokumentation.monatArchivieren | — | D2 | aucune ligne citée valide | Schritt |
| ln.klaerungFragen | `src/modules/ln/components/EintragKarte.jsx:287` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.klaerungAbschliessen | `src/modules/ln/components/EintragKarte.jsx:267` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| ln.boxAkzeptieren | `src/modules/ln/hooks.js:467` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.boxManuellZuordnen | `src/modules/ln/hooks.js:497` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.zeitraumAlleZuordnen | `src/modules/ln/hooks.js:556` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.boxZuordnungAufheben | `src/modules/ln/hooks.js:591` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.boxNeuZuordnen | `src/modules/ln/hooks.js:623` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.dateiWiederherstellen | `src/modules/ln/hooks.js:606` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.dateiLoeschen | `src/modules/ln/hooks.js:925` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnPropagieren | `src/modules/ln/hooks.js:711` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.lnAusDatencenterZuordnen | `src/modules/ln/hooks.js:770` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnSelbstHochladen | `src/modules/ln/hooks.js:805` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnAlsErhalten | `src/modules/ln/hooks.js:844` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.reSetzen | `src/modules/ln/hooks.js:869` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.sakraAnschreiben | `src/modules/ln/hooks.js:884` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.anmahnen | `src/modules/ln/hooks.js:914` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegDateiLoeschen | `src/modules/ln/hooks.js:947` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegDateiWiederherstellen | `src/modules/ln/hooks.js:953` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegZuordnen | `src/modules/ln/hooks.js:959` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegMehrfachZuordnen | `src/modules/ln/hooks.js:1046` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegAufheben | `src/modules/ln/hooks.js:993` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegZuordnungFreigeben | `src/modules/ln/hooks.js:1015` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.tankbelegZuordnungVerwerfen | `src/modules/ln/hooks.js:1032` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.rechnungVorschlagWiederherstellen | `src/modules/ln/hooks.js:1179` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.kanalSenden | `src/modules/ln/hooks.js:1402` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.kanalPinnen | `src/modules/ln/hooks.js:1407` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.korrekturGrundListeSetzen | `src/modules/ln/korrekturGrund.js:66` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.lnNummerZiehen | `src/modules/ln/lnNummer.js:34` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.rechnungZuordnungZuruecksetzen | `src/modules/ln/rechnungInsPlan.js:54` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| ln.unterschriftAnfordern | `src/modules/ln/unterschriftAnfordern.js:41` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| ln.zurUnterschriftMelden | `src/modules/ln/zurUnterschrift.js:72` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notation.antwortErfassenFuerMa | `src/modules/notation/hooks.js:63` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notation.stellungnahmeErledigen | `src/modules/notation/hooks.js:64` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notation.bewertungEinmalig | `src/modules/notation/hooks.js:50` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| notation.bewertungZuruecknehmen | `src/modules/notation/repository.js:348` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| projekte.losLnErfassen | `src/modules/projekte/components/LvLosePanel.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.lvImportieren | `src/modules/projekte/components/LvLosePanel.jsx:249` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragAusLosBeantragen | `src/modules/projekte/components/LvLosePanel.jsx:269` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.lvDbStammdatenSetzen | `src/modules/projekte/components/LvDbPanel.jsx:44` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.nachtragAusLvErfassen | `src/modules/projekte/components/LvDbPanel.jsx:193` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| projekte.lnVersandEinstellungenSpeichern | `src/modules/projekte/lnVersand/lnVersandDaten.js:76` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projekte.lnVersandSenden | `src/modules/projekte/lnVersand/lnVersandDaten.js:94` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projekte.lnVersandTestmail | `src/modules/projekte/lnVersand/lnVersandDaten.js:94` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projekte.auditProbeAblegen | — | D2 | aucune ligne citée valide | Schritt |
| projekte.kontrolleErfassungSpeichern | — | D2 | aucune ligne citée valide | Schritt |
| projekte.kontrolleNachfuehrenAuto | — | D2 | aucune ligne citée valide | Schritt |
| projekte.ntAntragDatumFestschreiben | `src/modules/projekte/repository.js:859` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| projekte.lvVerbrauchGlocke | `src/modules/projekte/lvVerbrauchLauf1213.js:19` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projekte.aktenRegisterSetzen | `src/modules/projekte/repository.js:162` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| projektierung.schichtAusPlanAnlegen | `src/modules/projektierung/components/PlanungAusSipla.jsx:67` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.positionenAnlegen | `src/modules/projektierung/components/BesetzungVorschlag.jsx:59` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.pdfAblegen | — | D2 | aucune ligne citée valide | Schritt |
| projektierung.dossierSpeichern | `src/modules/projektierung/components/ProjektierungBereich.jsx:290` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.dossierLoeschen | `src/modules/projektierung/components/ProjektierungBereich.jsx:716` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.hausregelnAendern | `src/modules/projektierung/components/ProjektierungBereich.jsx:729` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.wochenplanUebernehmen | `src/modules/projektierung/components/ProjektierungBereich.jsx:443` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.lagerMelden | `src/modules/projektierung/components/ProjektierungBereich.jsx:519` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.schichtenSerieAnlegen | `src/modules/projektierung/components/SchichtenSerie.jsx:66` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.erinnerungenGlocke | `src/modules/projektierung/components/SchichtProjektierung.jsx:244` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| projektierung.lageplanSeiteBehalten | `src/modules/projektierung/components/ProjektierungBereich.jsx:290` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.ablaufStarten | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.folgeSchrittAusfuehren | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.ablaufSchrittWeitergeben | `src/modules/tagesbericht/ablaufRepository.js:208` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.ablaufDossierLeitung | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.qeAnlegen | `src/modules/tagesbericht/ablaufRepository.js:104` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.anhangHochladen | `src/modules/tagesbericht/anhangRepository.js:119` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.auftragSenden | `src/modules/tagesbericht/auftragDienst.js:38` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.auftragQuittieren | `src/modules/tagesbericht/auftragDienst.js:38` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.meinZwillingAuftragUebernehmen | `src/modules/tagesbericht/components/MeinZwilling.jsx:122` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.netzPausieren | `src/modules/tagesbericht/components/NetzCockpit.jsx:267` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.rueckmeldungKorrigieren | `src/modules/tagesbericht/dialogRepository.js:64` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.gfPunktSetzen | `src/modules/tagesbericht/dialogRepository.js:79` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.gfPunktZurueckziehen | `src/modules/tagesbericht/dialogRepository.js:85` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.gfPunktErledigen | `src/modules/tagesbericht/dialogRepository.js:90` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.weitergabeEntscheiden | `src/modules/tagesbericht/dialogRepository.js:106` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.weitergabeZurueckziehen | `src/modules/tagesbericht/dialogRepository.js:111` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.stammSpeichern | `src/modules/tagesbericht/components/StammEditor.jsx:165` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.netzSchrittErledigt | `src/modules/tagesbericht/zwillingSchrittEnde.js:71` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.leitungSchwaerzen | `src/modules/tagesbericht/repository.js:330` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.profilVerteilungUebernehmen | `src/modules/tagesbericht/profilVerteilung.js:115` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.signalZuordnungSpeichern | — | D2 | aucune ligne citée valide | Schritt |
| tagesbericht.tagSpeichern | `src/modules/tagesbericht/repository.js:222` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vertretungHeuteEintragen | `src/modules/tagesbericht/repository.js:527` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vorschlagHerkunftSetzen | `src/modules/tagesbericht/repository.js:395` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vorschlagAbschalten | `src/modules/tagesbericht/repository.js:401` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vorratAlsAufgabe | — | D2 | aucune ligne citée valide | Schritt |
| tagesbericht.zielbezugSetzen | `src/modules/tagesbericht/repository.js:665` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| tagesbericht.zielAnlegen | `src/modules/tagesbericht/repository.js:650` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.zielFortschreiben | `src/modules/tagesbericht/repository.js:655` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.zielAbschliessen | `src/modules/tagesbericht/repository.js:650` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.zielgespraechPlanen | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.zielgespraechVerschieben | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.zielgespraechProtokollAbschliessen | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.hinweisAngabenSchreiben | `src/modules/tagesbericht/repository.js:313` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.verlaufSchwaerzen | `src/modules/tagesbericht/repository.js:330` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vertretungAbsagen | `src/modules/tagesbericht/repository.js:528` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.vertretungRangSetzen | `src/modules/tagesbericht/repository.js:559` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| tagesbericht.zielStandMelden | `src/modules/tagesbericht/repository.js:650` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.stufenSchwaerzen | `src/modules/tagesbericht/repository.js:700` | D2 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| tagesbericht.netzPauseFragtSetzen | `src/modules/tagesbericht/pauseFragt.js:100` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.netzPauseFragtFortsetzen | `src/modules/tagesbericht/pauseFragt.js:101` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.fristUmziehen | — | D2 | aucune ligne citée valide | Schritt |
| tagesbericht.verteilungUebernehmen | `src/modules/tagesbericht/verteilungDienst.js:43` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.verteilungZuruecksetzen | `src/modules/tagesbericht/verteilungDienst.js:49` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| tagesbericht.zielgespraechVorbereiten | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| tagesbericht.zielgespraechBestaetigen | `src/modules/tagesbericht/zielgespraechRepository.js:171` | D2 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.tuevAbweisen | `src/modules/kraftstoff/repository.js:2900` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.kraftstoffKorrektur.anfrageKorrigieren | `src/modules/kraftstoff/repository.js:3948` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegEinreichen | `src/modules/kraftstoff/repository.js:2906` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegTeilHinzufuegen | `src/modules/kraftstoff/repository.js:3140` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.chatSendenMa | `src/modules/kraftstoff/hooks.js:59` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.anfrageWiederOeffnen | `src/modules/kraftstoff/repository.js:3134` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.freigabeKorrigieren | `src/modules/kraftstoff/repository.js:3135` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.chatSenden | `src/modules/kraftstoff/repository.js:3120` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.chatZuruecknehmen | `src/modules/kraftstoff/repository.js:3121` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegverlustErfassen | `src/modules/kraftstoff/repository.js:2920` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegverlustZuruecknehmen | `src/modules/kraftstoff/repository.js:3142` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.belegStellvertretend | `src/modules/kraftstoff/belegStellvertretend.js:151` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| kraftstoff.lexofficeDochSenden | `src/modules/kraftstoff/lexofficeStatus.js:494` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeErledigt | `src/modules/kraftstoff/lexofficeStatus.js:507` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeAbgleichen | `src/modules/kraftstoff/lexofficeStatus.js:520` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| kraftstoff.lexofficeSchluesselSetzen | `src/modules/kraftstoff/lexofficeSchluessel.js:54` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.lexofficeSchluesselLoeschen | `src/modules/kraftstoff/lexofficeSchluessel.js:55` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.geldEinspruchSetzen | `src/modules/kraftstoff/geldAutopilot1214.js:64` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| kraftstoff.geldAutopilotVormerken | `src/modules/kraftstoff/geldAutopilotLauf1214.js:27` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.belegMahnungenSenden | `src/modules/kraftstoff/components/KraftstoffWaechter.jsx:45` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.verbrauchAlarmSenden | `src/modules/kraftstoff/components/VerbrauchWoche.jsx:224` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| kraftstoff.nachfassen | `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:654` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.baustellenQrErzeugen | `src/modules/material/baustellenQr.js:36` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.baustellenQrEntziehen | `src/modules/material/baustellenQr.js:65` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| material.bsQrErgaenzen | `src/modules/material/baustellenQr.js:140` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.rueckgabenNachsenden | `src/modules/material/rueckgabeTuer.js:79` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| material.waechterGlocken | `src/modules/material/components/MaterialWaechter.jsx:51` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.aufenthaltEntfernen | `src/modules/unterkunft/aufenthaltEntfernen.js:28` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.mitarbeiterEntfernt | `src/modules/unterkunft/repository.js:910` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.planErzeugen | `src/modules/unterkunft/repository.js:1778` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.planen | `src/modules/unterkunft/repository.js:1726` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.planAbgleichen | `src/modules/unterkunft/repository.js:1753` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.kautionBuchen | `src/modules/unterkunft/kautionSchluessel.js:176` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.schluesselAusgeben | `src/modules/unterkunft/kautionSchluessel.js:177` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.schluesselZurueck | `src/modules/unterkunft/kautionSchluessel.js:178` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.protokollAnlegen | `src/modules/unterkunft/kautionSchluessel.js:179` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.kandidatHinzufuegen | `src/modules/unterkunft/repository.js:2099` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.kandidatEntfernen | `src/modules/unterkunft/repository.js:2146` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.entscheidungFesthalten | `src/modules/unterkunft/repository.js:2221` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.schrittSetzen | `src/modules/unterkunft/repository.js:2197` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.rueckblickSetzen | `src/modules/unterkunft/repository.js:2170` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.entscheidungZuruecknehmen | `src/modules/unterkunft/repository.js:2336` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.sucheBeauftragen | `src/modules/unterkunft/planBedarf.js:133` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| unterkunft.problemMelden | `src/modules/unterkunft/repository.js:2573` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.parameterSetzen | `src/modules/unterkunft/repository.js:2404` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| unterkunft.pruefungAbgleichen | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:116` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.leerstandBedarfMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:232` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.freigabeMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:282` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.uebersichtMelden | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:407` | D3 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| unterkunft.demoSeeden | `src/modules/unterkunft/repository.js:972` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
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
| fahrgemeinschaft.bestaetigen | `src/modules/fahrgemeinschaft/repository.js:778` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| fahrgemeinschaft.ablehnen | `src/modules/fahrgemeinschaft/repository.js:843` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| fahrgemeinschaft.fahrgemeinschaften.mitarbeiterEntfernt | `src/modules/fahrgemeinschaft/repository.js:1043` | D3 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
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
| verwaltung.dokumentAnfordernAuto | `src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js:63` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| verwaltung.psaAusgabeUnterschreiben | `src/modules/ma/PsaAusgabeUnterschreiben.jsx:47` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.urlaubEinheitUmstellen | `src/modules/verwaltung/urlaubEinheitSchreiben.js:98` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.urlaubAnspruchAusFiche | `src/modules/stammdaten/StammdatenSchirm.jsx:1173` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| verwaltung.urlaubVerbuchen | `src/modules/abwesenheit/wirkung.js:91` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.einsatzFreigabeAnfordern | `src/modules/abwesenheit/wirkung.js:105` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| verwaltung.einsatzFreigabeEntscheiden | `src/modules/abwesenheit/components/AbwesenheitenView.jsx:140` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| verwaltung.einsatzFreigabeZurueckziehen | `src/modules/abwesenheit/components/AbwesenheitenView.jsx:169` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| notifications.alsGelesenMarkieren | `src/modules/notifications/hooks.js:196` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.alleGelesen | `src/modules/notifications/hooks.js:198` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.zurKenntnisBestaetigen | `src/modules/notifications/hooks.js:200` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.ablehnen | `src/modules/notifications/hooks.js:204` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.schichtAusGlockeEntscheiden | `src/modules/notifications/components/NotificationBell.jsx:192` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.schichtGlockenErledigen | `src/modules/bestaetigung/repository.js:407` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | liste à part |
| notifications.erinnern | `src/modules/notifications/hooks.js:205` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.alsUngelesenMarkieren | `src/modules/notifications/hooks.js:215` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.quittungZuruecknehmen | `src/modules/notifications/hooks.js:218` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.ablehnungGrundKorrigieren | `src/modules/notifications/hooks.js:226` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.relaisBeantworten | `src/modules/notifications/components/NotificationBell.jsx:224` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.erledigteAufraeumen | `src/modules/notifications/components/NotificationCenter.jsx:453` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.pushDeaktivieren | `src/modules/notifications/components/PushOptIn.jsx:53` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.pushAbgleich | `src/AuthGate.jsx:692` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.pushAbmelden | `src/AuthGate.jsx:853` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.maMeldungSenden | `src/modules/maDesign2/plan/planGesten.js:51` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| notifications.absageGlockeZurueckziehen | `src/modules/maTeamB1/DispoFaden.jsx:81` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.spracheSenden | `src/modules/chat/components/MaChatSchichten.jsx:584` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.umfrageAnlegen | `src/modules/chat/components/MaChatSchichten.jsx:566` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.umfrageAbstimmen | `src/modules/chat/components/ChatUmfrage.jsx:30` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.umfrageSchliessen | `src/modules/chat/components/ChatUmfrage.jsx:43` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.terminAnlegen | `src/modules/chat/components/MaChatSchichten.jsx:603` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.terminZusagen | `src/modules/chat/components/ChatTermin.jsx:34` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.terminAbsagen | `src/modules/chat/components/ChatTermin.jsx:37` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.reaktionSetzen | `src/modules/chat/components/Reaktionen.jsx:22` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.statusSetzen | `src/modules/chat/components/ChatStatus.jsx:50` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.teamHeldCheckin | `src/modules/chat/components/MaTeamHeld.jsx:75` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.anforderungAntworten | `src/modules/chat/maKanaele/MaTodoKarten.jsx:78` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.eingangMelden | `src/modules/chat/teamRechte.js:55` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| chat.alleSenden | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:96` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.alleGratulieren | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:123` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.alleGelesen | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:65` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.alleZurueckziehen | `src/modules/chat/components/AlleMitarbeiterKanal.jsx:136` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.dispoSenden | `src/modules/chat/components/DispoChatFaeden.jsx:363` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.dispoAlsGelesen | `src/modules/chat/components/DispoChatFaeden.jsx:353` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.abteilungAntworten | `src/modules/chat/components/DispoChatFaeden.jsx:363` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeAnlegen | `src/modules/chat/components/TeamGruppen.jsx:164` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeVerwalten | `src/modules/chat/components/TeamGruppen.jsx:165` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeSenden | `src/modules/chat/components/TeamGruppen.jsx:102` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeZurueckziehen | `src/modules/chat/components/TeamGruppen.jsx:126` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.gruppeBestaetigen | `src/modules/chat/components/TeamGruppen.jsx:122` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| chat.faktFadenSenden | `src/modules/koordination/components/Entscheidungsfeld.jsx:619` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.praesenzMelden | `src/modules/zeitbefund/components/Zeiterfassung.jsx:360` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istSakraMelden | `src/modules/zeitbefund/components/Zeiterfassung.jsx:378` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.praesenzQualifizieren | `src/modules/zeitbefund/components/Zeiterfassung.jsx:364` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.kastenAlleAnwesend | `src/modules/zeitbefund/components/Zeiterfassung.jsx:560` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.ruecknahmeQualifizierung | `src/modules/zeitbefund/components/Zeiterfassung.jsx:694` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istSetzen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:372` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.kastenNachPlan | `src/modules/zeitbefund/components/Zeiterfassung.jsx:604` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.ruecknahmeNachPlan | `src/modules/zeitbefund/components/Zeiterfassung.jsx:689` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.durchfuehrungSetzen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:402` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.kastenDurchgefuehrt | `src/modules/zeitbefund/components/Zeiterfassung.jsx:617` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.abwesenheitEintragen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:648` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.korrigieren | `src/modules/zeitbefund/components/Zeiterfassung.jsx:422` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istFreigeben | `src/modules/zeitbefund/components/Zeiterfassung.jsx:391` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.istSchritteNachholen | `src/modules/zeitbefund/repository.js:557` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| zeitbefund.abrechnungSetzen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:463` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.abrechnungZuruecknehmen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:487` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.korrekturGesehen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:496` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.abrechnungNachtragen | `src/modules/zeitbefund/components/Zeiterfassung.jsx:452` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitbefund.stundenZuordnen | `src/modules/zeitbefund/components/IstOhnePerson.jsx:56` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.standSetzen | `src/modules/datencenter/components/DatencenterView.jsx:719` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.pruefungSpeichern | `src/modules/datencenter/components/DokumentPruefDialog.jsx:173` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.unterlageAnfordern | `src/modules/datencenter/components/DokumentPruefDialog.jsx:170` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.suiviWiederherstellen | `src/modules/datencenter/components/DatencenterView.jsx:780` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.suiviEntfernen | `src/modules/datencenter/components/DatencenterView.jsx:787` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.dokumentEntfernen | `src/modules/datencenter/components/DatencenterView.jsx:777` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.dokumentWiederherstellen | `src/modules/datencenter/components/DatencenterView.jsx:766` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.dokumentBearbeiten | `src/modules/datencenter/components/DatencenterView.jsx:775` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.vorschlagVerwerfen | `src/modules/datencenter/components/DatencenterSituationen.jsx:159` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| datencenter.zeigerSchliessen | `src/modules/datencenter/planAusfuehrung.js:52` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.lnHochladen | `src/modules/dateien/components/BaustellenPostfach.jsx:387` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.rechnungZuordnen | `src/modules/dateien/components/BaustellenPostfach.jsx:428` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.tankbelegHochladen | `src/modules/dateien/components/BaustellenPostfach.jsx:490` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.lnEntfernen | `src/modules/dateien/components/BaustellenPostfach.jsx:1082` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.rechnungZuordnungEntfernen | `src/modules/dateien/components/BaustellenPostfach.jsx:1120` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| dateien.tankbelegEntfernen | `src/modules/dateien/components/BaustellenPostfach.jsx:1186` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| antraege.checkinKorrigieren | `src/modules/antraege/repository.js:1704` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| arbeitsunfall.unfallMelden | `src/modules/arbeitsunfall/repository.js:48` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.unfallNachholen | `src/modules/arbeitsunfall/repository.js:70` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.krankVerknuepfen | `src/modules/arbeitsunfall/repository.js:76` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.verbandbuchBearbeiten | `src/modules/arbeitsunfall/repository.js:80` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| arbeitsunfall.nkErfassen | `src/modules/arbeitsunfall/nkAuto.js:47` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitMeldung.nachmelden | `src/modules/zeitMeldung/ZeitMeldung.jsx:25` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitMeldung.reklamieren | `src/modules/zeitMeldung/ZeitMeldung.jsx:53` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zeitMeldung.folgeAufgabe | `src/modules/zeitMeldung/folge.js:119` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| zeitMeldung.folgeErledigen | `src/modules/zeitMeldung/components/FolgeWaechter.jsx:33` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| audit.nkErklaerungAbgeben | `src/modules/audit/components/MaNkErklaerungen.jsx:86` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkSchliessen | `src/modules/audit/components/NkRegister.jsx:516` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.nkWiedereroeffnen | `src/modules/audit/components/NkRegister.jsx:520` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeRahmenSetzen | `src/modules/audit/components/AuditParcours.jsx:195` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeBefundSetzen | `src/modules/audit/components/AuditMappe.jsx:473` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeGleisSetzen | `src/modules/audit/components/AuditMappe.jsx:224` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeZurueckziehen | `src/modules/audit/components/AuditMappe.jsx:379` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.mappeWiederherstellen | `src/modules/audit/components/AuditMappe.jsx:365` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.parcoursKorrekturZuweisen | `src/modules/audit/components/AuditParcours.jsx:596` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.parcoursKorrekturErledigt | `src/modules/audit/components/AuditParcours.jsx:602` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| audit.parcoursWirksamkeit | `src/modules/audit/components/AuditParcours.jsx:640` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.kiSetzen | `src/modules/smart/components/KiSchalter.jsx:31` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.relaisStellen | `src/modules/smart/relaisRepository.js:42` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.relaisBeantworten | `src/modules/smart/relaisRepository.js:50` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.radarAblegen | `src/modules/projekte/components/AkteAnsicht.jsx:262` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| smart.dossierWiederOeffnen | `src/legacy/App.jsx:4936` | D4 | le scan ne voit pas cette écriture (fonction intermédiaire, RPC, ou écran non atteint par les imports) | Schritt |
| assistent.entwurfVorbereiten | `src/modules/assistent/components/AssistentFrage.jsx:471` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.befehlAblehnen | `src/modules/assistent/components/AssistentFrage.jsx:535` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.auftragAusfuehren | `src/modules/assistent/components/AssistentFrage.jsx:528` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.jaMessen | `src/modules/assistent/vollHandelnTueren.js:40` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| assistent.auftragZuruecknehmen | `src/modules/assistent/components/AssistentFrage.jsx:540` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.szenarioSpeichern | `src/modules/assistent/vollHandelnTueren.js:74` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.relaisSenden | `src/modules/assistent/components/AssistentFrage.jsx:634` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.gesteAusfuehren | `src/modules/assistent/components/AssistentFrage.jsx:647` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.auftragAnnehmen | `src/modules/assistent/components/AssistentFrage.jsx:662` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.auftragVerwerfen | `src/modules/assistent/components/AssistentFrage.jsx:676` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftragAnlegen | `src/modules/assistent/components/AssistentFrage.jsx:545` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftragStand | `src/modules/assistent/components/AssistentFrage.jsx:555` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftragGetan | `src/modules/assistent/components/AssistentFrage.jsx:522` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.dauerauftraegeSichern | `src/modules/assistent/dauerauftragServer.js:33` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | liste à part |
| assistent.vorbereitungAntworten | `src/modules/assistent/dauerauftragServer.js:74` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.rueckmeldungGeben | `src/modules/assistent/components/AssistentFrage.jsx:681` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| assistent.lernenZuruecksetzen | `src/modules/assistent/components/AssistentFrage.jsx:693` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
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
| phasec.akteAnlegen | `src/modules/phasec/PhaseCSchirme.jsx:297` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.checklisteMitAkteErzeugen | `src/modules/phasec/PhaseCSchirme.jsx:327` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.checklisteEntwurfLegen | `src/modules/phasec/PhaseCSchirme.jsx:397` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.checklisteNachfuehren | `src/modules/phasec/PhaseCSchirme.jsx:436` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.nachPlanAktualisieren | `src/modules/phasec/PlanVeraltetLeiste.jsx:37` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.akteWaehlen | `src/modules/phasec/PhaseCSchirme.jsx:286` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.punktAbzeichnen | `src/modules/phasec/PhaseCSchirme.jsx:509` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.qmFreigabeErteilen | `src/modules/phasec/PhaseCSchirme.jsx:828` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.qmFreigabeZurueckziehen | `src/modules/phasec/PhaseCSchirme.jsx:831` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.kontrolleVorbereiten | `src/modules/phasec/PhaseCSchirme.jsx:558` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.kontrolleErfassen | `src/modules/phasec/PhaseCSchirme.jsx:1027` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentInAppSenden | `src/modules/phasec/PhaseCSchirme.jsx:681` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentTeilenVermerken | `src/modules/phasec/PhaseCSchirme.jsx:657` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentUnterschreiben | `src/modules/phasec/PhaseCSchirme.jsx:794` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.lnZurueckAnManager | `src/modules/phasec/PhaseCSchirme.jsx:725` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.lnwFreigeben | `src/modules/phasec/PhaseCSchirme.jsx:736` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.lnwKorrekturAnfordern | `src/modules/phasec/PhaseCSchirme.jsx:746` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentKorrigieren | `src/modules/phasec/PhaseCSchirme.jsx:703` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentExportieren | `src/modules/phasec/PhaseCSchirme.jsx:751` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentZustandSetzen | `src/modules/phasec/PhaseCSchirme.jsx:912` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentRueckgabe | `src/modules/phasec/PhaseCSchirme.jsx:913` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentNeueVersion | `src/modules/phasec/PhaseCSchirme.jsx:914` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| phasec.dokumentArchivieren | `src/modules/phasec/PhaseCSchirme.jsx:915` | D4 | le scan ne trouve aucune écriture atteinte par un écran dans ce fichier (écriture indirecte, porte, ou fichier non scanné) | Schritt |
| zwillingRegler.katalog_zeile_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.vertretung_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.traeger_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.frist_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.regler_soll_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.leitstand_soll_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.stundenkette_soll_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.profilziel_soll_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.autonomie_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.selbststaendigkeit_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.selbst_zusatz_kippen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.stufe5_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.stufe5_rueckgaengig | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.szenario_ueben | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.szenario_entwurf | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.szenario_annehmen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.szenario_uebernehmen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.plan_aktionen_anwenden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.szenario_angewendet | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.szenario_verwerfen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.fg_vorschlaege_speichern | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.vorwarnung_melden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.kette_woche_schreiben | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.prognose_schreiben | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.autonomie_melden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.messung_geste_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.messung_stunden_setzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.prognose_ist_merken | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.plan_lv_melden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.notation_fakt_vorschlagen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.datencenter_anfrage_schliessen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.anforderung_erfuellt | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.vorhersage_festhalten | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.entscheidung_zuruecknehmen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.papierkorb_wiederherstellen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.natur_alle_bestaetigen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.band_unterschrift_anfordern | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.band_ln_anfordern | — | D5 | aucune ligne citée valide | liste à part |
| zwillingZustand.fakten_lesen_klingel | — | D5 | aucune ligne citée valide | liste à part |
| zwillingZustand.assistent_melden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingZustand.kompass_melden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingZustand.ereignis_melden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingZustand.ausfall_melden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingZustand.ln_plan_verbinden | — | D5 | aucune ligne citée valide | liste à part |
| zwillingZustand.abweichung_foto_ablegen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.vorbereiten | — | D5 | aucune ligne citée valide | liste à part |
| ketten.starten | — | D5 | aucune ligne citée valide | liste à part |
| ketten.freigeben | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt_ausfuehren | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt.plan_ersetzen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt.bestaetigung_anfordern | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt.informationen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt.dokumente_pruefen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt.aufgabe | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt_zurueckziehen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.abbrechen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schritt_wiederholen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.ersatz_abgelehnt_weiter | — | D5 | aucune ligne citée valide | liste à part |
| erfahrung.lehre_schreiben | — | D5 | aucune ligne citée valide | liste à part |
| erfahrung.lehre_schliessen | — | D5 | aucune ligne citée valide | liste à part |
| erfahrung.lehre_wiederoeffnen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.divergenz_aufheben | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.meldungen_zurueckziehen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.backfill | — | D5 | aucune ligne citée valide | liste à part |
| autopilotPlanung.tausch_auto_umsetzen | — | D5 | aucune ligne citée valide | liste à part |
| planspiel1215.einstellen_ja | — | D5 | aucune ligne citée valide | liste à part |
| planspiel1215.netz_steuern | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.au-fehlt-server | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.aufbewahrung-inventar | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.bestaetigung-ep-erinnern | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.dokumente-ablauf | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.dokumente-blob-nachzug | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.erinnerungen-verarbeiten | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.event-log-partitionen | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.fuhrpark-adac | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.fuhrpark-fristen | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.fuhrpark-fs-60 | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.fuhrpark-glocken | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.fuhrpark-tuev-60 | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.g6-event-log-pflege | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.geld-lexoffice-auto-abgleich | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.geld-lexoffice-auto-freigabe | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.komm-autopilot-1214 | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.kraftstoff-lexoffice | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.kv-spiegel-fehler-alarm | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.l1-abgelehnt-ohne-ersatz | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.l2-fristen-glocken | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.l3-klaerung-fristen | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.ln-mail | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.ln-offenbach-ln-fehlt | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.ma-fristen-glocken | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.material-bestand | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.material-miete-ende | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.n3-bg-frist | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.n3-fz-tuev-sortie | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.n3-ln-kw-fehlt-alle | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.n3-lv-verbrauch | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.netz-perf-weiter | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.notify-auto-taeglich | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.papierkorb-frist | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.planungsfall-offen-erinnern | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.psa-ausgabe-erinnern | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.push-abo-erinnerung | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.push-uhr | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.push-uhr-kehraus | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.s2-aufbewahrung | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.s2-profil-austritt | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.sicherung-taeglich | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.smart-dauerauftraege | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.tagesbericht-auto-erinnerung-morgen | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.tagesbericht-auto-erinnerung-nachmittag | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.team-anforderung-auto-erinnern | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.unterkunft-fristen-glocken | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.verlauf-archiv-tage | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.waechter-uhr | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.waisen-berechnen-stuendlich | — | D5 | aucune ligne citée valide | liste à part |
| server.cron.zwilling-kette-woche-mahnen | — | D5 | aucune ligne citée valide | liste à part |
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
| erfahrung.lehreSchreiben | — | D5 | aucune ligne citée valide | liste à part |
| erfahrung.lehreSchliessen | — | D5 | aucune ligne citée valide | liste à part |
| erfahrung.lehreWiederoeffnen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schrittAusfuehren | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schrittZurueckziehen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.plan_ersetzen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.bestaetigung_anfordern | — | D5 | aucune ligne citée valide | liste à part |
| ketten.informationen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.dokumente_pruefen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.aufgabe | — | D5 | aucune ligne citée valide | liste à part |
| ketten.ersatzAbgelehntWeiter | — | D5 | aucune ligne citée valide | liste à part |
| ketten.eineHandMessen | — | D5 | aucune ligne citée valide | liste à part |
| netz.vorschlagZeileSchreiben | — | D5 | aucune ligne citée valide | liste à part |
| glocke.geschwisterQuittieren | — | D5 | aucune ligne citée valide | liste à part |
| planung.tauschUmsetzen | — | D5 | aucune ligne citée valide | liste à part |
| autopilot.planungMelden | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.meldungenZurueckziehen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.divergenzAufheben | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.lesequelleSetzen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.rollenV2Setzen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.clientFehlerServer | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.warteschlangeRejeu | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.dashboardsZuruecksetzen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.protokolleLeeren | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.baustellenWaisenBereinigen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.globaleDemo | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.werksReset | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.backupWiederherstellen | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.kontoOhneAkteMelden | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.wiederherstellen | — | D5 | aucune ligne citée valide | liste à part |
| ketten.schrittWiederholen | — | D5 | aucune ligne citée valide | liste à part |
| planspiel.fristen | — | D5 | aucune ligne citée valide | liste à part |
| planspiel.selbst | — | D5 | aucune ligne citée valide | liste à part |
| planspiel.soll | — | D5 | aucune ligne citée valide | liste à part |
| planspiel.vertretung | — | D5 | aucune ligne citée valide | liste à part |
| planspiel.netz | — | D5 | aucune ligne citée valide | liste à part |
| planspiel.einstellen.ja | — | D5 | aucune ligne citée valide | liste à part |
| planspiel.stadt.ja | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.sollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.zeileSetzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.vertretungSetzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.traegerSetzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.reglerSollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.profilzielSollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.bedingungSollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| zwillingRegler.stoerungMelden | — | D5 | aucune ligne citée valide | liste à part |
| tagesbericht.naturAlleTun | — | D5 | aucune ligne citée valide | liste à part |
| regler.fristSetzen | — | D5 | aucune ligne citée valide | liste à part |
| regler.sollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| regler.autonomieSetzen | — | D5 | aucune ligne citée valide | liste à part |
| regler.szenarioSpeichern | — | D5 | aucune ligne citée valide | liste à part |
| regler.szenarioAnnehmen | — | D5 | aucune ligne citée valide | liste à part |
| regler.szenarioUebernehmen | — | D5 | aucune ligne citée valide | liste à part |
| regler.szenarioVerwerfen | — | D5 | aucune ligne citée valide | liste à part |
| kette.sollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| kettePremium.sollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.sollSetzen | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.autonomieMelden | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.historieSchreiben | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.prognoseSchreiben | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.vorwarnungMelden | — | D5 | aucune ligne citée valide | liste à part |
| band.simAbsicht | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.sollSetzenD1 | — | D5 | aucune ligne citée valide | liste à part |
| messung.gesteSetzen | — | D5 | aucune ligne citée valide | liste à part |
| messung.stundenSetzen | — | D5 | aucune ligne citée valide | liste à part |
| verwaltung.anforderungErfuellen | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.schleifeSchreiben | — | D5 | aucune ligne citée valide | liste à part |
| kette.schrittMelden | — | D5 | aucune ligne citée valide | liste à part |
| kette.auftragQuittieren | — | D5 | aucune ligne citée valide | liste à part |
| planung.einplanen | — | D5 | aucune ligne citée valide | liste à part |
| tagesbericht.zielInGeplant | — | D5 | aucune ligne citée valide | liste à part |
| dispoteam.nachrichtZurAufgabe | — | D5 | aucune ligne citée valide | liste à part |
| regler.schwelleUebernehmen | — | D5 | aucune ligne citée valide | liste à part |
| regler.vertretungSetzen | — | D5 | aucune ligne citée valide | liste à part |
| regler.szenarioAngewendet | — | D5 | aucune ligne citée valide | liste à part |
| q6.aktionenAnwenden | — | D5 | aucune ligne citée valide | liste à part |
| fahrgemeinschaft.vorschlaegeSpeichern | — | D5 | aucune ligne citée valide | liste à part |
| n3.prognoseIstMerken | — | D5 | aucune ligne citée valide | liste à part |
| q5t7.planLvMelden | — | D5 | aucune ligne citée valide | liste à part |
| ln.unterschriftZurueck | — | D5 | aucune ligne citée valide | liste à part |
| ln.lnAnfordernZurueck | — | D5 | aucune ligne citée valide | liste à part |
| zwilling.bandVerlauf | — | D5 | aucune ligne citée valide | liste à part |
| datencenter.anfrageErledigen | — | D5 | aucune ligne citée valide | liste à part |
| koordination.todoSpeichern | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.zuordnenPeriode | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.vorhersageFesthalten | — | D5 | aucune ligne citée valide | liste à part |
| regler.selbststaendigkeitSetzen | — | D5 | aucune ligne citée valide | liste à part |
| regler.stufe5Setzen | — | D5 | aucune ligne citée valide | liste à part |
| regler.stufe5Rueckgaengig | — | D5 | aucune ligne citée valide | liste à part |
| regler.traegerSetzen | — | D5 | aucune ligne citée valide | liste à part |
| regler.fristUebernehmen | — | D5 | aucune ligne citée valide | liste à part |
| glocke.katalogUmleiten | — | D5 | aucune ligne citée valide | liste à part |
| zustand.faktenMelden | — | D5 | aucune ligne citée valide | liste à part |
| zustand.kompassMelden | — | D5 | aucune ligne citée valide | liste à part |
| zustand.ereignisMelden | — | D5 | aucune ligne citée valide | liste à part |
| zustand.ausfallMelden | — | D5 | aucune ligne citée valide | liste à part |
| ln.planUploadVerbinden | — | D5 | aucune ligne citée valide | liste à part |
| nk.fotoAblegen | — | D5 | aucune ligne citée valide | liste à part |
| band.handeln | — | D5 | aucune ligne citée valide | liste à part |
| kraftstoff.schaetzGlockeFuehren | — | D5 | aucune ligne citée valide | liste à part |
| konten.verwalten | — | D5 | aucune ligne citée valide | liste à part |
| backfill.phasen | — | D5 | aucune ligne citée valide | liste à part |
| konfig.setzen | — | D5 | aucune ligne citée valide | liste à part |
| kraftstoff.lexofficeVoucherSenden | — | D5 | aucune ligne citée valide | liste à part |
| kraftstoff.lexofficeAbgleich | — | D5 | aucune ligne citée valide | liste à part |
| ln.mailVersenden | — | D5 | aucune ligne citée valide | liste à part |
| ln.glocke | — | D5 | aucune ligne citée valide | liste à part |
| ln.testmailErgebnis | — | D5 | aucune ligne citée valide | liste à part |
| ln.eingangAblegen | — | D5 | aucune ligne citée valide | liste à part |
| netz.vorschlaegeSchreiben | — | D5 | aucune ligne citée valide | liste à part |
| notify.senden | — | D5 | aucune ligne citée valide | liste à part |
| notify.zurueckziehen | — | D5 | aucune ligne citée valide | liste à part |
| push.dispatch | — | D5 | aucune ligne citée valide | liste à part |
| tagesbericht.anhangLoeschen | — | D5 | aucune ligne citée valide | liste à part |
| mitarbeiter.planbarSperren | — | D5 | aucune ligne citée valide | liste à part |
| zugaenge.profilDeaktivieren | — | D5 | aucune ligne citée valide | liste à part |
| unterkunft.fristenGlocke | — | D5 | aucune ligne citée valide | liste à part |
| papierkorb.fristLeeren | — | D5 | aucune ligne citée valide | liste à part |
| bewertung.verursacherDelta | — | D5 | aucune ligne citée valide | liste à part |
| psa.ausgabeStornieren | — | D5 | aucune ligne citée valide | liste à part |
| assistent.dauerauftragSetzen | — | D5 | aucune ligne citée valide | liste à part |
| assistent.vorbereiten | — | D5 | aucune ligne citée valide | liste à part |
| netz.ausfuehren | — | D5 | aucune ligne citée valide | liste à part |
| netz.aktionAnlegen | — | D5 | aucune ligne citée valide | liste à part |
| netz.vorgangOeffnen | — | D5 | aucune ligne citée valide | liste à part |
| verlauf.auslagern | — | D5 | aucune ligne citée valide | liste à part |
| verlauf.archivieren | — | D5 | aucune ligne citée valide | liste à part |
| hygiene.inventarisieren | — | D5 | aucune ligne citée valide | liste à part |
| push.geplantUpsert | — | D5 | aucune ligne citée valide | liste à part |
| aufbewahrung.purgen | — | D5 | aucune ligne citée valide | liste à part |
| dokumente.planbarSetzen | — | D5 | aucune ligne citée valide | liste à part |
| glocke.e6Setzen | — | D5 | aucune ligne citée valide | liste à part |
| ln.versandBeginnen | — | D5 | aucune ligne citée valide | liste à part |
| ln.versandErgebnis | — | D5 | aucune ligne citée valide | liste à part |
| ln.eingangErledigen | — | D5 | aucune ligne citée valide | liste à part |
| ln.einstellungenAendern | — | D5 | aucune ligne citée valide | liste à part |
| ln.mailGlocke | — | D5 | aucune ligne citée valide | liste à part |
| ln.offenbachGlocke | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.glockenTicks | — | D5 | aucune ligne citée valide | liste à part |
| material.glockenTicks | — | D5 | aucune ligne citée valide | liste à part |
| projekte.lvAlarm | — | D5 | aucune ligne citée valide | liste à part |
| verwaltung.bgFrist | — | D5 | aucune ligne citée valide | liste à part |
| zwilling.ketteWocheMahnen | — | D5 | aucune ligne citée valide | liste à part |
| system.sicherungTaeglich | — | D5 | aucune ligne citée valide | liste à part |
| system.wiederherstellung | — | D5 | aucune ligne citée valide | liste à part |
| system.waisen | — | D5 | aucune ligne citée valide | liste à part |
| plan.spur | — | D5 | aucune ligne citée valide | liste à part |
| terrain.zurueckziehen | — | D5 | aucune ligne citée valide | liste à part |
| terrain.einspruch | — | D5 | aucune ligne citée valide | liste à part |
| geld.einspruchSetzen | — | D5 | aucune ligne citée valide | liste à part |
| geld.fristFolgen | — | D5 | aucune ligne citée valide | liste à part |
| geld.vormerken | — | D5 | aucune ligne citée valide | liste à part |
| geld.erledigt | — | D5 | aucune ligne citée valide | liste à part |
| geld.abgleich | — | D5 | aucune ligne citée valide | liste à part |
| komm.weitergabeEntscheiden | — | D5 | aucune ligne citée valide | liste à part |
| komm.spur | — | D5 | aucune ligne citée valide | liste à part |
| abwesenheit.auFehltGlocke | — | D5 | aucune ligne citée valide | liste à part |
| antraege.antrBefund | — | D5 | aucune ligne citée valide | liste à part |
| system.aufbewahrungPurgen | — | D5 | aucune ligne citée valide | liste à part |
| bestaetigung.erinnerungsPlan | — | D5 | aucune ligne citée valide | Schritt |
| bestaetigung.maErinnern | — | D5 | aucune ligne citée valide | liste à part |
| bestaetigung.einsatzplanungErinnern | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.bilanzAnzeigen | — | D5 | aucune ligne citée valide | Schritt |
| chat.problemAlsFall | — | D5 | aucune ligne citée valide | liste à part |
| diagnose.fehlerJournal | — | D5 | aucune ligne citée valide | Schritt |
| push.zustellen | — | D5 | aucune ligne citée valide | liste à part |
| dokumente.ablaufWarnen | — | D5 | aucune ligne citée valide | liste à part |
| erinnerungen.eskalieren | — | D5 | aucune ligne citée valide | liste à part |
| fahrgemeinschaft.befund | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.adacGlocke | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.netzFakten | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.fuehrerscheinGlocke | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.fs60Glocke | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.fsFristGlocke | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.panneErinnerung | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.tuevGlocke | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.bedarfAufraeumen | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.tuev60Glocke | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.tuevSortie | — | D5 | aucune ligne citée valide | liste à part |
| fuhrpark.versicherungGlocke | — | D5 | aucune ligne citée valide | liste à part |
| geld.abgleichAufrufen | — | D5 | aucune ligne citée valide | liste à part |
| geld.lexofficeBereitGlocke | — | D5 | aucune ligne citée valide | liste à part |
| ketten.probe_ziehen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.luecken_schliessen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.nachweis_paket_erstellen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.meldung_vorbereiten | — | D5 | aucune ligne citée valide | Schritt |
| ketten.stammdaten_anlegen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.pflichtdokumente_einholen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.unterweisungen_zuweisen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.konto_einladen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.planbar_pruefen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.ln_abschliessen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.material_zuruecknehmen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.unterkunft_beenden | — | D5 | aucune ligne citée valide | Schritt |
| ketten.unterlagen_nachfordern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.abschluss_vorbereiten | — | D5 | aucune ligne citée valide | Schritt |
| ketten.lektion_beachten | — | D5 | aucune ligne citée valide | Schritt |
| ketten.lektionBeachten | — | D5 | aucune ligne citée valide | Schritt |
| ketten.fuehrerschein_erneuern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.fuehrerschein_einsaetze_sichern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.materialrueckgabe_erneuern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.materialrueckgabe_einsaetze_sichern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.nachweis_erneuern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.nachweis_einsaetze_sichern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.tuev_erneuern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.tuev_einsaetze_sichern | — | D5 | aucune ligne citée valide | Schritt |
| ketten.ersatz_schichten_suchen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.ersatz_nachweis_pruefen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.unterkunft_fahrt | — | D5 | aucune ligne citée valide | Schritt |
| ketten.kundeninformation | — | D5 | aucune ligne citée valide | Schritt |
| ketten.baustelle_anlegen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.machbarkeit_entscheiden | — | D5 | aucune ligne citée valide | Schritt |
| ketten.posten_eroeffnen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.material_planen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.unterkunft_pruefen | — | D5 | aucune ligne citée valide | Schritt |
| ketten.einweisung_vorbereiten | — | D5 | aucune ligne citée valide | Schritt |
| komm.uebergabeGlocke | — | D5 | aucune ligne citée valide | liste à part |
| komm.vertretungGlocke | — | D5 | aucune ligne citée valide | liste à part |
| komm.weitergabeErinnern | — | D5 | aucune ligne citée valide | liste à part |
| komm.weitergabeGlockeErloeschen | — | D5 | aucune ligne citée valide | liste à part |
| kraftstoff.schaetzGlocke | — | D5 | aucune ligne citée valide | liste à part |
| kraftstoff.lexofficeTicken | — | D5 | aucune ligne citée valide | liste à part |
| kv.spiegelFehlerMelden | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.ausnahmeOptionWaehlen | — | D5 | aucune ligne citée valide | Schritt |
| leitstand.hebelVorschlagen | — | D5 | aucune ligne citée valide | Schritt |
| leitstand.hebelStarten | — | D5 | aucune ligne citée valide | Schritt |
| leitstand.nachmessen | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.vorwocheSichern | — | D5 | aucune ligne citée valide | Schritt |
| leitstand.prognoseSichern | — | D5 | aucune ligne citée valide | Schritt |
| leitstand.gesamtSollAusLernen | — | D5 | aucune ligne citée valide | Schritt |
| ln.klaerungErinnern | — | D5 | aucune ligne citée valide | liste à part |
| ln.kwFehltBuero | — | D5 | aucune ligne citée valide | liste à part |
| ln.kwFehltAlle | — | D5 | aucune ligne citée valide | liste à part |
| ln.versandNachholenGlocke | — | D5 | aucune ligne citée valide | liste à part |
| ln.unterschriftErinnern | — | D5 | aucune ligne citée valide | liste à part |
| ln.mailTicken | — | D5 | aucune ligne citée valide | liste à part |
| ln.freigabePruefen | — | D5 | aucune ligne citée valide | liste à part |
| ln.ruecklaufGlocke | — | D5 | aucune ligne citée valide | liste à part |
| ln.ruecklaufBestaetigtFakt | — | D5 | aucune ligne citée valide | liste à part |
| material.bestandGlocke | — | D5 | aucune ligne citée valide | liste à part |
| material.mieteEndeGlocke | — | D5 | aucune ligne citée valide | liste à part |
| material.mieteGlocke | — | D5 | aucune ligne citée valide | liste à part |
| material.rueckgabeGlocke | — | D5 | aucune ligne citée valide | liste à part |
| mitarbeiter.fristenTakt | — | D5 | aucune ligne citée valide | liste à part |
| netz.starten | — | D5 | aucune ligne citée valide | liste à part |
| netz.schliessen | — | D5 | aucune ligne citée valide | liste à part |
| netz.weitergeben | — | D5 | aucune ligne citée valide | liste à part |
| netz.erinnern | — | D5 | aucune ligne citée valide | liste à part |
| notation.stellungnahmeMaErinnern | — | D5 | aucune ligne citée valide | liste à part |
| notation.stellungnahmeDispoMelden | — | D5 | aucune ligne citée valide | liste à part |
| notify.taeglichErinnern | — | D5 | aucune ligne citée valide | liste à part |
| plan.ohneErsatzMelden | — | D5 | aucune ligne citée valide | liste à part |
| plan.ohneErsatzEskalieren | — | D5 | aucune ligne citée valide | liste à part |
| plan.planungsfallGlocke | — | D5 | aucune ligne citée valide | liste à part |
| plan.planungsfallErinnern | — | D5 | aucune ligne citée valide | liste à part |
| plan.zuweisungMelden | — | D5 | aucune ligne citée valide | liste à part |
| plan.antwortMelden | — | D5 | aucune ligne citée valide | liste à part |
| erinnerung.eskalieren | — | D5 | aucune ligne citée valide | liste à part |
| psa.unterschriftErinnern | — | D5 | aucune ligne citée valide | liste à part |
| push.aboFehltGlocke | — | D5 | aucune ligne citée valide | liste à part |
| master.kontoAnlegenOeffnen | — | D5 | aucune ligne citée valide | Schritt |
| planung.ersatzRangliste | — | D5 | aucune ligne citée valide | Schritt |
| aushang.risikoZeigen | — | D5 | aucune ligne citée valide | liste à part |
| regler.stufe5Grenzen | — | D5 | aucune ligne citée valide | Schritt |
| system.waisenBerechnen | — | D5 | aucune ligne citée valide | liste à part |
| app_state.waisenBerechnen | — | D5 | aucune ligne citée valide | liste à part |
| system.sicherungSchreiben | — | D5 | aucune ligne citée valide | liste à part |
| system.sicherungRotieren | — | D5 | aucune ligne citée valide | liste à part |
| system.wiederherstellen | — | D5 | aucune ligne citée valide | liste à part |
| tagesbericht.erinnern | — | D5 | aucune ligne citée valide | liste à part |
| tagesbericht.uebernehmen | — | D5 | aucune ligne citée valide | liste à part |
| terrain.anforderungAbsenderGlocke | — | D5 | aucune ligne citée valide | liste à part |
| terrain.anforderungMaErinnern | — | D5 | aucune ligne citée valide | liste à part |
| team.anforderungErinnern | — | D5 | aucune ligne citée valide | liste à part |
| terrain.anforderungSchliessenAnkuendigen | — | D5 | aucune ligne citée valide | liste à part |
| terrain.anforderungZurueckziehen | — | D5 | aucune ligne citée valide | liste à part |
| unterkunft.fristGlocke | — | D5 | aucune ligne citée valide | liste à part |
| verhalten.ersatzVorschlagen | — | D5 | aucune ligne citée valide | Schritt |
| verhalten.unfallAnzeigen | — | D5 | aucune ligne citée valide | Schritt |
| verlauf.rueckweg | — | D5 | aucune ligne citée valide | Schritt |
| verwaltung.anforderungSchliessen | — | D5 | aucune ligne citée valide | liste à part |
| verwaltung.anforderungVerlauf | — | D5 | aucune ligne citée valide | liste à part |
| verwaltung.bgFristGlocke | — | D5 | aucune ligne citée valide | liste à part |
| vorausblick.anzeigen | — | D5 | aucune ligne citée valide | Schritt |
| ln.meldeEingereicht | — | D5 | aucune ligne citée valide | liste à part |
| ln.anforderungSchliessen | — | D5 | aucune ligne citée valide | liste à part |
| netz.vorschlag | — | D5 | aucune ligne citée valide | liste à part |
| zwilling.ketteWocheGlocke | — | D5 | aucune ligne citée valide | liste à part |
| zwilling.machbarkeit | — | D5 | aucune ligne citée valide | liste à part |
| zwillingMa.bruecheZeigen | — | D5 | aucune ligne citée valide | Schritt |
| zwillingRegler.ablaufKontrolleZeigen | — | D5 | aucune ligne citée valide | Schritt |
| q6.ausfallUebernehmen | — | D5 | aucune ligne citée valide | Schritt |
| n3.ereignisStartsLesen | — | D5 | aucune ligne citée valide | Schritt |
| q6.fgFragen | — | D5 | aucune ligne citée valide | Schritt |
| zwillingRegler.verteilungNeuLesen | — | D5 | aucune ligne citée valide | liste à part |
| leitstand.gesamtSollSetzen | — | D5 | aucune ligne citée valide | Schritt |
| q3.vorschlaegeNachziehen | — | D5 | aucune ligne citée valide | Schritt |
| zustand.planAenderungMelden | — | D5 | aucune ligne citée valide | liste à part |

## Choix du rassemblement

- **Gestes du système** (193, profil « system » d'une dissection) : aucune personne ne les fait ; ils sont listés dans `automatisch` du catalogue, hors Schritte.
- **Gestes sans écran** (252) : ni la dissection ni le scan ne trouvent un écran `.jsx` qui les déclenche (porte sans appelant, commande jamais appelée, suite d'un autre geste sans écran propre) ; hors Schritte, listés ci-dessous.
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
| abwesenheit.krankGenehmigtMelden | `src/modules/abwesenheit/wirkung.js:294` | D1 | keine (Folge von abwesenheitWirkung, src/modules/abwesenheit/wirkung.js:129 und :153) |
| abwesenheit.krankZurueckMelden | `src/modules/abwesenheit/wirkung.js:298` | D1 | keine (Folge, src/modules/abwesenheit/wirkung.js:170) |
| abwesenheit.zeitMeldungFolgeErledigen | `src/modules/abwesenheit/zeitMeldungFolgeTor.js:26` | D1 | keine — Wächter zeitMeldung/components/FolgeWaechter.jsx (gemountet von AbwesenheitWaechter.jsx:79) |
| abwesenheit.entscheidMaBenachrichtigen | `src/modules/abwesenheit/wirkung.js:261` | D1 | keine (Folge, src/modules/abwesenheit/wirkung.js:308) |
| abwesenheit.krankAusDurchfuehrungAnlegen | `src/modules/abwesenheit/ausDurchfuehrung.js:35` | D1 | Durchführung (Konstat) — src/modules/abwesenheit/ausDurchfuehrung.js:22 |
| maHeute.terrainEskalationGfSetzen | `src/modules/maHeute/autopilotTerrain.js:65` | D1 | AUTO · Selbstständigkeit (selbstSchalterRegistrieren) — src/modules/maHeute/autopilotTerrain/selbst.js:7 |
| durchfuehrung.fahrerAusfallKaskade | `src/modules/durchfuehrung/repository.js:102` | D1 | DurchfuehrungBoard / PraesenzKontrolle (cascade du constat négatif, via setzen l.438) |
| maTeamB1.pushProbeSenden | `src/modules/maTeamB1/teamPush.js:36` | D1 | Team MA — bandeau « Benachrichtigungen aus » |
| anschlaege.anforderungBeantworten | — | D2 | aucun (tâche de fond après alsGelesen) |
| bautagebuch.ausstehendeSenden | `src/modules/bautagebuch/repository.js:120` | D2 | aucun (BautagebuchKnopf.jsx:35 / BautagebuchEintrag.jsx:59 arment wacheStarten) |
| ln.lnAnfordern | `src/modules/ln/anfrageRepository.js:88` | D2 | LnManagementView, carte de Baustellenbox |
| ln.anfrageErledigen | `src/modules/ln/anfrageRepository.js:135` | D2 | aucun (suite du dépôt dans LnManagementView) |
| ln.lnAblehnen | `src/modules/ln/hooks.js:406` | D2 | EintragKarte (LnManagementView.jsx, dialogue de refus) |
| ln.lnPropagieren | `src/modules/ln/hooks.js:711` | D2 | LnManagementView (suite de lnSelbstHochladen, hooks.js:832) |
| ln.kanalPinnen | `src/modules/ln/hooks.js:1407` | D2 | SakraKanal (pinUmschalten, src/modules/ln/kanalGesten.js:13) |
| ln.rechnungZuordnungZuruecksetzen | `src/modules/ln/rechnungInsPlan.js:54` | D2 | aucun (dans rechnungZuordnenMitPlan, src/modules/ln/rechnungInsPlan.js:46) |
| notation.bewertungEinmalig | `src/modules/notation/hooks.js:50` | D2 | Durchführung (constat « nicht durchgeführt »), hors lot |
| notation.bewertungZuruecknehmen | `src/modules/notation/repository.js:348` | D2 | aucun (cascade) |
| projekte.ntAntragDatumFestschreiben | `src/modules/projekte/repository.js:859` | D2 | TrackerAntrag (bouton PDF) src/modules/projekte/components/TrackerAntrag.jsx |
| tagesbericht.folgeSchrittAusfuehren | `src/modules/tagesbericht/ablaufKette.js:155` | D2 | aucun (moteur src/lib/ketten/repository.js:920, appelé par starten / leitungWeitergeben / nachziehen) |
| tagesbericht.zielbezugSetzen | `src/modules/tagesbericht/repository.js:665` | D2 | Mein Tagesbericht › Tag › Aufgabe › Bezug zu Ziel src/modules/tagesbericht/components/ZielBezugWahl.jsx:164 |
| tagesbericht.vertretungRangSetzen | `src/modules/tagesbericht/repository.js:559` | D2 | aucun écran : useRang (src/modules/tagesbericht/hooks.js:366) n'est importé nulle part |
| tagesbericht.verteilungUebernehmen | `src/modules/tagesbericht/verteilungDienst.js:43` | D2 | aucun écran : carte « Verteilung übernehmen » retirée (verteilungStil.jsx:3-4, R214 zwilling:alt_rueckbau_1213) |
| tagesbericht.verteilungZuruecksetzen | `src/modules/tagesbericht/verteilungDienst.js:49` | D2 | aucun écran (carte retirée, R214) |
| fahrgemeinschaft.fahrgemeinschaft.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:454` | D3 | src/modules/durchfuehrung/repository.js:438 durchfuehrungRepository.setzen → fahrerAusfall (src/modules/durchfuehrung/repository.js:99-104) → fahrerAusgefallen… |
| fahrgemeinschaft.fahrgemeinschaften.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:1119` | D3 | src/modules/durchfuehrung/repository.js:438 durchfuehrungRepository.setzen → fahrerAusfall → src/modules/fahrgemeinschaft/repository.js:1509 |
| fahrgemeinschaft.fahrgemeinschaft.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:485` | D3 | src/modules/durchfuehrung/repository.js:499 durchfuehrungRepository.setzen / alleDurchgefuehrt (l.617) → fahrerWiederDa (l.105-110) → fahrerZurueck (src/module… |
| fahrgemeinschaft.fahrgemeinschaften.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:1156` | D3 | src/modules/durchfuehrung/repository.js:499 durchfuehrungRepository.setzen → fahrerWiederDa → src/modules/fahrgemeinschaft/repository.js:1514 |
| verwaltung.urlaubEinheitUmstellen | `src/modules/verwaltung/urlaubEinheitSchreiben.js:98` | D4 | aucun écran : porte exportée einheitUmstellen (src/modules/verwaltung/urlaubEinheitSchreiben.js:72) |
| verwaltung.mitarbeiterAnlegen | `src/modules/verwaltung/mitarbeiterAnlegen.js:91` | D4 | aucun écran : porte exportée stammdaten.neuerMitarbeiterMitSpur (src/modules/verwaltung/mitarbeiterAnlegen.js:124) |
| verwaltung.urlaubVerbuchen | `src/modules/abwesenheit/wirkung.js:91` | D4 | aucun écran propre : effet de l'approbation d'un Antrag (urlaubGenehmigtWirkung, src/modules/abwesenheit/wirkung.js:81) |
| verwaltung.einsatzFreigabeAnfordern | `src/modules/abwesenheit/wirkung.js:105` | D4 | aucun écran propre : effet de l'approbation (src/modules/abwesenheit/wirkung.js:105) |
| verwaltung.urlaubStornieren | `src/modules/abwesenheit/wirkung.js:192` | D4 | aucun écran propre : effet du storno d'un Antrag (urlaubStornoWirkung, src/modules/abwesenheit/wirkung.js:187) |
| notifications.schichtGlockenErledigen | `src/modules/bestaetigung/repository.js:407` | D4 | aucun (arrière-plan après confirmation) |
| dateien.baustelleArchivieren | `src/modules/dateien/repository.js:349` | D4 | Suppression d'une Baustelle (cascade src/lib/baustelleCascade.js:2473) |
| zeitMeldung.folgeAufgabe | `src/modules/zeitMeldung/folge.js:119` | D4 | aucun (suite de la décision) |
| assistent.jaMessen | `src/modules/assistent/vollHandelnTueren.js:40` | D4 | arrière-plan du livre des ordres (aucun écran) |
| assistent.dauerauftraegeSichern | `src/modules/assistent/dauerauftragServer.js:33` | D4 | Heute › Vom Server vorbereitet (VorbereitungenServer.jsx:41) |
| antraege.antrBefund | — | D5 |  |
| assistent.dauerauftragSetzen | — | D5 |  |
| planung.tauschUmsetzen | — | D5 |  |
| autopilot.planungMelden | — | D5 |  |
| band.handeln | — | D5 |  |
| chat.problemAlsFall | — | D5 |  |
| datencenter.anfrageErledigen | — | D5 |  |
| diagnose.clientFehlerServer | — | D5 |  |
| diagnose.meldungenZurueckziehen | — | D5 |  |
| diagnose.vorhersageFesthalten | — | D5 |  |
| erfahrung.lehreSchreiben | — | D5 |  |
| erfahrung.lehreSchliessen | — | D5 |  |
| erfahrung.lehreWiederoeffnen | — | D5 |  |
| fahrgemeinschaft.befund | — | D5 |  |
| fuhrpark.zuordnenPeriode | — | D5 |  |
| geld.einspruchSetzen | — | D5 |  |
| geld.vormerken | — | D5 |  |
| geld.erledigt | — | D5 |  |
| ketten.vorbereiten | — | D5 | Ersatz-/Aufgabenkette (modules/ketten/components/ErsatzKetteHost.jsx « Kette öffnen » / « Ersatz wählen »), depuis Wochenplan, Akte, Verwaltung, Erneuerung |
| ketten.freigeben | — | D5 | ErsatzKetteHost.jsx (« Ja » d'une étape) |
| ketten.ersatzAbgelehntWeiter | — | D5 |  |
| ketten.plan_ersetzen | — | D5 |  |
| ketten.bestaetigung_anfordern | — | D5 |  |
| ketten.informationen | — | D5 |  |
| ketten.dokumente_pruefen | — | D5 |  |
| ketten.starten | — | D5 | ErsatzKetteHost.jsx (« Starten ») |
| ketten.schrittAusfuehren | — | D5 |  |
| ketten.schrittZurueckziehen | — | D5 |  |
| ketten.abbrechen | — | D5 | ErsatzKetteHost.jsx (« Kette abbrechen ») |
| ketten.schrittWiederholen | — | D5 |  |
| koordination.todoSpeichern | — | D5 |  |
| kraftstoff.lexofficeAbgleich | — | D5 |  |
| leitstand.vorwarnungMelden | — | D5 |  |
| ln.eingangErledigen | — | D5 |  |
| messung.stundenSetzen | — | D5 |  |
| notify.senden | — | D5 |  |
| psa.ausgabeStornieren | — | D5 |  |
| aushang.risikoZeigen | — | D5 |  |
| bewertung.verursacherDelta | — | D5 |  |
| regler.szenarioSpeichern | — | D5 |  |
| regler.szenarioAnnehmen | — | D5 |  |
| system.wiederherstellen | — | D5 |  |
| tagesbericht.naturAlleTun | — | D5 |  |
| tagesbericht.uebernehmen | — | D5 |  |
| terrain.einspruch | — | D5 |  |
| verlauf.auslagern | — | D5 |  |
| verwaltung.anforderungSchliessen | — | D5 |  |
| verwaltung.anforderungVerlauf | — | D5 |  |
| zustand.ereignisMelden | — | D5 |  |
| zustand.ausfallMelden | — | D5 |  |
| ln.meldeEingereicht | — | D5 |  |
| ln.anforderungSchliessen | — | D5 |  |
| zustand.faktenMelden | — | D5 |  |
| zwilling.machbarkeit | — | D5 | src/lib/zwilling/anker.js:16 |
| fahrgemeinschaft.vorschlaegeSpeichern | — | D5 |  |
| zwillingRegler.zeileSetzen | — | D5 |  |
| zwillingRegler.vertretungSetzen | — | D5 |  |
| q5t7.planLvMelden | — | D5 |  |
| zustand.planAenderungMelden | — | D5 |  |
| n3.prognoseIstMerken | — | D5 |  |
| regler.schwelleUebernehmen | — | D5 |  |
| zwillingRegler.stoerungMelden | — | D5 |  |
| regler.szenarioUebernehmen | — | D5 |  |
| q6.aktionenAnwenden | — | D5 |  |
| regler.szenarioAngewendet | — | D5 |  |
| zwillingRegler.katalog_zeile_setzen | — | D5 | Zwilling › Regler › Verteilung (VerteilungRegler.jsx, « Speichern » d'une ligne) |
| zwillingRegler.vertretung_setzen | — | D5 | Regler › Verteilung (VerteilungRegler.jsx « Alle Vorschläge » / Vertretung), Eine Seite (EineSeite.jsx), Einstellen (q6/Einstellen.jsx), Planspiel (geste vertr… |
| zwillingRegler.traeger_setzen | — | D5 | Regler › Verteilung › Zuständige (VerteilungRegler.jsx zustaendigTab « Speichern » / « Wahl aufheben »), Eine Seite |
| zwillingRegler.frist_setzen | — | D5 | Regler › Fristen (leitstand/ReglerVoll.jsx, reglerPremium/FristenPremium.jsx), Planspiel (geste fristen) |
| zwillingRegler.regler_soll_setzen | — | D5 | Regler › Ziel (etape7/ReglerSeite.jsx, reglerPremium/ZielDetailPremium.jsx), Eine Seite (EineSeite.jsx) |
| zwillingRegler.leitstand_soll_setzen | — | D5 | Leitstand (Leitstand.jsx, LeitstandPremium ×2, ReglerF2b.jsx), Tempo (q5t7/TempoKarte.jsx), Einstellen (q6/Einstellen.jsx), Soll-Ziele (eineSeite/SollZiele.jsx… |
| zwillingRegler.stundenkette_soll_setzen | — | D5 | Regler › Kettenziele (etape7/KettenZiele.jsx, components/StundenKette.jsx) |
| zwillingRegler.profilziel_soll_setzen | — | D5 | Soll-Ziele (eineSeite/SollZiele.jsx, ligne d'un profil) |
| zwillingRegler.autonomie_setzen | — | D5 | Regler › Autonomie (etape7/ReglerSeite.jsx, reglerPremium/AutonomiePremium.jsx, boutons Stufe n) |
| zwillingRegler.selbststaendigkeit_setzen | — | D5 | Regler › Selbstständigkeit (selbst/SelbstWahl.jsx, boutons 1–5 et par Bereich), Planspiel (geste selbst) |
| zwillingRegler.selbst_zusatz_kippen | — | D5 | Regler › Selbstständigkeit (SelbstWahl.jsx, Zusatz) |
| zwillingRegler.stufe5_setzen | — | D5 | Regler › Stufe 5 (stufe5/Stufe5Zeile.jsx) |
| zwillingRegler.stufe5_rueckgaengig | — | D5 | Regler › Stufe 5 (Stufe5Zeile.jsx « Zurücknehmen ») |
| zwillingRegler.szenario_ueben | — | D5 | Regler › Szenarien / Ziel / Simulator (« Als Übung speichern » : ReglerSeite, ZielDetailPremium, SzenarienPremium, ReglerF2b, Übungswelt) |
| zwillingRegler.szenario_entwurf | — | D5 | Regler › Szenarien, Vergleich (reglerPremium/VergleichPremium.jsx), Ausfall übernehmen (q6/AusfallUebernehmen.jsx), Fahrgemeinschaft übernehmen (q6/fgUebernehm… |
| zwillingRegler.szenario_annehmen | — | D5 | Regler › Ziel (ReglerSeite.jsx, ZielDetailPremium.jsx « Übernehmen »), Szenarienliste |
| zwillingRegler.szenario_uebernehmen | — | D5 | Regler › Szenarien (SzenarienPremium.jsx), Ausfall übernehmen (AusfallUebernehmen.jsx), Fahrgemeinschaft übernehmen (FgSzenarioUebernehmen.jsx) |
| zwillingRegler.plan_aktionen_anwenden | — | D5 | Regler › Szenarien (SzenarienPremium.jsx, après le Ja) |
| zwillingRegler.szenario_angewendet | — | D5 | Regler › Szenarien, Fahrgemeinschaft übernehmen |
| zwillingRegler.szenario_verwerfen | — | D5 | Regler › Szenarien (ReglerSeite.jsx, SzenarienPremium.jsx « Verwerfen ») ; Ausfall/Fahrgemeinschaft (abandon) |
| zwillingRegler.fg_vorschlaege_speichern | — | D5 | Fahrgemeinschaft übernehmen (q6/FgSzenarioUebernehmen.jsx : Fragen, puis Ja) |
| zwillingRegler.vorwarnung_melden | — | D5 | Leitstand (ouverture : leitstandLesen) |
| zwillingRegler.kette_woche_schreiben | — | D5 | Leitstand (ouverture : vorwocheSichern, le premier compte qui ouvre) |
| zwillingRegler.prognose_schreiben | — | D5 | Leitstand (ouverture : prognoseSichern) |
| zwillingRegler.autonomie_melden | — | D5 | Leitstand / Profilziele (Leitstand.jsx, ProfilZieleVoll.jsx, LeitstandPremium ×2 : première action de la liste exécutée) |
| zwillingRegler.messung_geste_setzen | — | D5 | Messung (messung/MessungGesten.jsx) |
| zwillingRegler.messung_stunden_setzen | — | D5 | Bande du Zwilling (conceptReste/bandReste.js → useStundenAbgleich) |
| zwillingRegler.prognose_ist_merken | — | D5 | Vorausblick (q2rest/prognoseIstLaden.js, une fois par jour) |
| zwillingRegler.plan_lv_melden | — | D5 | Wochenplan (PlanSendenKnopf → planGesendetMelden) |
| zwillingRegler.notation_fakt_vorschlagen | — | D5 | Notation › Fakten (q2/NotationFakten.jsx « Vorschlagen ») |
| zwillingRegler.datencenter_anfrage_schliessen | — | D5 | Zwilling · Datencenter (verhalten/AlarmZwilling.jsx) |
| zwillingRegler.anforderung_erfuellt | — | D5 | Verwaltung (verwaltung/repository.js, après l'enregistrement d'un document) |
| zwillingRegler.vorhersage_festhalten | — | D5 | Zwilling · Diagnose (verhalten/DiagnoseZwilling.jsx « Vorhersage festhalten ») |
| zwillingRegler.entscheidung_zuruecknehmen | — | D5 | Zwilling · Gedächtnis › Rückweg (verhalten/GedaechtnisZwilling.jsx) |
| zwillingRegler.papierkorb_wiederherstellen | — | D5 | Zwilling · Gedächtnis › Rückweg (verhalten/GedaechtnisZwilling.jsx) |
| zwillingRegler.natur_alle_bestaetigen | — | D5 | Netz-Cockpit (tagesbericht/NetzCockpit.jsx « Alle bestätigen ») |
| zwillingRegler.band_unterschrift_anfordern | — | D5 | LN-Postfach, bande du Zwilling (etape5/ZwillingModulBand.jsx → useBandHandeln) |
| zwillingRegler.band_ln_anfordern | — | D5 | LN-Management › Zeitraum, bande du Zwilling |
| zwillingZustand.fakten_lesen_klingel | — | D5 | toute vue avec la coque du Zwilling (useZwillingZustand) |
| zwillingZustand.assistent_melden | — | D5 | écrans des assistants (LnPostfach, LnPruefPanel, MaterialWaechter, LvWaechter, VerwaltungBereich… via useAssistentMelden) |
| zwillingZustand.kompass_melden | — | D5 | toute vue (lib/entscheidungen.js → zustandBeobachten) |
| zwillingZustand.ereignis_melden | — | D5 | Plan senden (planAenderung.js), Projekte anlegen (n3Emittenten1213.js), assistants (ereignisEinmal) |
| zwillingZustand.ausfall_melden | — | D5 | Bestätigung (rueckRepository.abwesenheitAbgleichen → pont ausfall.js) |
| zwillingZustand.ln_plan_verbinden | — | D5 | App Mitarbeiter › Plan (ma/MaPlan.jsx, dépôt d'un LN) |
| zwillingZustand.abweichung_foto_ablegen | — | D5 | App Mitarbeiter › Abweichung melden (audit/MaAbweichungMelden.jsx) |
| ketten.schritt_ausfuehren | — | D5 | ErsatzKetteHost.jsx (« Ausführen ») |
| ketten.schritt.plan_ersetzen | — | D5 | ErsatzKetteHost.jsx (étape 1 de l'absence) |
| ketten.schritt.bestaetigung_anfordern | — | D5 | ErsatzKetteHost.jsx (étape 2) |
| ketten.schritt.informationen | — | D5 | ErsatzKetteHost.jsx (étape 3) |
| ketten.schritt.dokumente_pruefen | — | D5 | ErsatzKetteHost.jsx (étape 4) |
| ketten.schritt.aufgabe | — | D5 | ErsatzKetteHost.jsx / AufgabenKetteBlock.jsx (étapes à tâche : absence 5–6, Baustellenende, neuer Auftrag, Aufnahme, Audit-Probe, Erneuerung) |
| ketten.schritt_zurueckziehen | — | D5 | ErsatzKetteHost.jsx (« Zurückziehen »), ersatzAbgelehnt.js |
| ketten.schritt_wiederholen | — | D5 | ErsatzKetteHost.jsx (« Wiederholen ») |
| ketten.ersatz_abgelehnt_weiter | — | D5 | ErsatzKetteHost.jsx (ErsatzAbgelehnt) |
| erfahrung.lehre_schreiben | — | D5 | ErfahrungAbschnitt (LN, Material, Unterkunft : « + Lehre festhalten ») |
| erfahrung.lehre_schliessen | — | D5 | ErfahrungAbschnitt (« Schließen ») |
| erfahrung.lehre_wiederoeffnen | — | D5 | ErfahrungAbschnitt (« Wieder öffnen ») |
| diagnose.divergenz_aufheben | — | D5 | Diagnose (DivergenzAufheben.jsx) |
| diagnose.meldungen_zurueckziehen | — | D5 | Diagnose › Reparatur (DiagnoseView.jsx) |
| diagnose.backfill | — | D5 | Diagnose (DiagnoseView.jsx « Backfill ») |
| autopilotPlanung.tausch_auto_umsetzen | — | D5 | Anträge › Tausch (useTauschAutoUmsetzen) |
| planspiel1215.einstellen_ja | — | D5 | Planspiel › Einstellen (host/einstellen/steuerung.js, gestenBruecke.js) |
| planspiel1215.netz_steuern | — | D5 | Planspiel › Einstellen (geste netzSteuerung) |
| server.edge.admin-accounts | — | D5 | Stammdaten › Konto, Diagnose (liste) |
| server.edge.backfill | — | D5 | Diagnose (DiagnoseView.jsx) |
| server.edge.konfig | — | D5 | data/backendFlag.js (réglages) |
| server.edge.lexoffice-tankbeleg | — | D5 | kraftstoff/lexofficeStatus.js + migration 20261201005100 (net.http_post) |
| server.edge.ln-mail | — | D5 | projekte/lnVersand/lnVersandDaten.js + cron ln-mail |
| server.edge.notify | — | D5 | notifications/repository.js, notifyForm.js |
| ketten.aufgabe | — | D5 |  |
| ketten.eineHandMessen | — | D5 |  |
| glocke.geschwisterQuittieren | — | D5 |  |
| diagnose.divergenzAufheben | — | D5 |  |
| diagnose.lesequelleSetzen | — | D5 |  |
| diagnose.rollenV2Setzen | — | D5 |  |
| diagnose.warteschlangeRejeu | — | D5 |  |
| diagnose.dashboardsZuruecksetzen | — | D5 |  |
| diagnose.protokolleLeeren | — | D5 |  |
| diagnose.baustellenWaisenBereinigen | — | D5 |  |
| diagnose.globaleDemo | — | D5 |  |
| diagnose.werksReset | — | D5 |  |
| diagnose.backupWiederherstellen | — | D5 |  |
| diagnose.kontoOhneAkteMelden | — | D5 |  |
| diagnose.wiederherstellen | — | D5 |  |
| planspiel.fristen | — | D5 |  |
| planspiel.selbst | — | D5 |  |
| planspiel.soll | — | D5 |  |
| planspiel.vertretung | — | D5 |  |
| planspiel.netz | — | D5 |  |
| planspiel.einstellen.ja | — | D5 |  |
| planspiel.stadt.ja | — | D5 |  |
| zwillingRegler.sollSetzen | — | D5 |  |
| zwillingRegler.traegerSetzen | — | D5 |  |
| zwillingRegler.reglerSollSetzen | — | D5 |  |
| zwillingRegler.profilzielSollSetzen | — | D5 |  |
| zwillingRegler.bedingungSollSetzen | — | D5 |  |
| regler.fristSetzen | — | D5 |  |
| regler.sollSetzen | — | D5 |  |
| regler.autonomieSetzen | — | D5 |  |
| regler.szenarioVerwerfen | — | D5 |  |
| kette.sollSetzen | — | D5 |  |
| kettePremium.sollSetzen | — | D5 |  |
| leitstand.sollSetzen | — | D5 |  |
| leitstand.autonomieMelden | — | D5 |  |
| leitstand.historieSchreiben | — | D5 |  |
| leitstand.prognoseSchreiben | — | D5 |  |
| band.simAbsicht | — | D5 |  |
| leitstand.sollSetzenD1 | — | D5 |  |
| messung.gesteSetzen | — | D5 |  |
| verwaltung.anforderungErfuellen | — | D5 |  |
| leitstand.schleifeSchreiben | — | D5 |  |
| kette.schrittMelden | — | D5 |  |
| kette.auftragQuittieren | — | D5 |  |
| planung.einplanen | — | D5 |  |
| tagesbericht.zielInGeplant | — | D5 |  |
| dispoteam.nachrichtZurAufgabe | — | D5 |  |
| regler.vertretungSetzen | — | D5 |  |
| ln.unterschriftZurueck | — | D5 |  |
| ln.lnAnfordernZurueck | — | D5 |  |
| regler.selbststaendigkeitSetzen | — | D5 |  |
| regler.stufe5Setzen | — | D5 |  |
| regler.stufe5Rueckgaengig | — | D5 |  |
| regler.traegerSetzen | — | D5 |  |
| regler.fristUebernehmen | — | D5 |  |
| glocke.katalogUmleiten | — | D5 |  |
| zustand.kompassMelden | — | D5 |  |
| ln.planUploadVerbinden | — | D5 |  |
| nk.fotoAblegen | — | D5 |  |
| konten.verwalten | — | D5 |  |
| backfill.phasen | — | D5 |  |
| konfig.setzen | — | D5 |  |
| ln.testmailErgebnis | — | D5 |  |
| notify.zurueckziehen | — | D5 |  |
| push.geplantUpsert | — | D5 |  |
| ln.einstellungenAendern | — | D5 |  |
| system.wiederherstellung | — | D5 |  |

### Gestes du système

| geste | fichier:ligne | dissection | profil |
|---|---|---|---|
| kraftstoff.demoSeeden | `src/modules/kraftstoff/repository.js:3209` | D3 | system |
| kraftstoff.belegMahnungenSenden | `src/modules/kraftstoff/components/KraftstoffWaechter.jsx:45` | D3 | system |
| kraftstoff.verbrauchAlarmSenden | `src/modules/kraftstoff/components/VerbrauchWoche.jsx:224` | D3 | system |
| kraftstoff.geldAutopilotVormerken | `src/modules/kraftstoff/geldAutopilotLauf1214.js:27` | D3 | system |
| material.fehlschlagAutomatisch | `src/modules/material/components/MaterialVerfolgung.jsx:163` | D3 | system |
| material.rueckgabenNachsenden | `src/modules/material/rueckgabeTuer.js:79` | D3 | system |
| material.demoSaeen | `src/modules/material/repository.js:3002` | D3 | system |
| material.bsQrErgaenzen | `src/modules/material/baustellenQr.js:140` | D3 | system |
| material.waechterGlocken | `src/modules/material/components/MaterialWaechter.jsx:51` | D3 | system |
| unterkunft.pruefungAbgleichen | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:116` | D3 | system |
| unterkunft.leerstandBedarfMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:232` | D3 | system |
| unterkunft.freigabeMelden | `src/modules/unterkunft/components/UnterkunftWaechter.jsx:282` | D3 | system |
| unterkunft.uebersichtMelden | `src/modules/unterkunft/components/UnterkunftUebersicht.jsx:407` | D3 | system |
| unterkunft.demoSeeden | `src/modules/unterkunft/repository.js:972` | D3 | system |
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
| abwesenheit.auFehltGlocke | — | D5 | system |
| assistent.vorbereiten | — | D5 | system |
| aufbewahrung.purgen | — | D5 | system |
| papierkorb.fristLeeren | — | D5 | system |
| system.aufbewahrungPurgen | — | D5 | system |
| tagesbericht.anhangLoeschen | — | D5 | system |
| bestaetigung.maErinnern | — | D5 | system |
| bestaetigung.einsatzplanungErinnern | — | D5 | system |
| push.zustellen | — | D5 | system |
| dokumente.ablaufWarnen | — | D5 | system |
| dokumente.planbarSetzen | — | D5 | system |
| erinnerungen.eskalieren | — | D5 | system |
| mitarbeiter.planbarSperren | — | D5 | system |
| fuhrpark.adacGlocke | — | D5 | system |
| fuhrpark.netzFakten | — | D5 | system |
| fuhrpark.fuehrerscheinGlocke | — | D5 | system |
| fuhrpark.fs60Glocke | — | D5 | system |
| fuhrpark.fsFristGlocke | — | D5 | system |
| fuhrpark.panneErinnerung | — | D5 | system |
| fuhrpark.tuevGlocke | — | D5 | system |
| fuhrpark.bedarfAufraeumen | — | D5 | system |
| fuhrpark.tuev60Glocke | — | D5 | system |
| fuhrpark.tuevSortie | — | D5 | system |
| fuhrpark.versicherungGlocke | — | D5 | system |
| geld.abgleichAufrufen | — | D5 | system |
| geld.lexofficeBereitGlocke | — | D5 | system |
| hygiene.inventarisieren | — | D5 | system |
| komm.uebergabeGlocke | — | D5 | system |
| komm.vertretungGlocke | — | D5 | system |
| komm.weitergabeErinnern | — | D5 | system |
| komm.weitergabeEntscheiden | — | D5 | system |
| komm.weitergabeGlockeErloeschen | — | D5 | system |
| kraftstoff.schaetzGlocke | — | D5 | system |
| kraftstoff.schaetzGlockeFuehren | — | D5 | system |
| kraftstoff.lexofficeVoucherSenden | — | D5 | system |
| kraftstoff.lexofficeTicken | — | D5 | system |
| kv.spiegelFehlerMelden | — | D5 | system |
| leitstand.nachmessen | — | D5 | system |
| ln.klaerungErinnern | — | D5 | system |
| ln.kwFehltBuero | — | D5 | system |
| ln.kwFehltAlle | — | D5 | system |
| ln.mailVersenden | — | D5 | system |
| ln.versandNachholenGlocke | — | D5 | system |
| ln.unterschriftErinnern | — | D5 | system |
| ln.eingangAblegen | — | D5 | system |
| ln.mailTicken | — | D5 | system |
| ln.versandBeginnen | — | D5 | system |
| ln.freigabePruefen | — | D5 | system |
| ln.mailGlocke | — | D5 | system |
| ln.ruecklaufGlocke | — | D5 | system |
| ln.ruecklaufBestaetigtFakt | — | D5 | system |
| material.bestandGlocke | — | D5 | system |
| material.mieteEndeGlocke | — | D5 | system |
| material.mieteGlocke | — | D5 | system |
| material.rueckgabeGlocke | — | D5 | system |
| mitarbeiter.fristenTakt | — | D5 | system |
| netz.starten | — | D5 | system |
| netz.schliessen | — | D5 | system |
| netz.weitergeben | — | D5 | system |
| netz.erinnern | — | D5 | system |
| notation.stellungnahmeMaErinnern | — | D5 | system |
| notation.stellungnahmeDispoMelden | — | D5 | system |
| notify.taeglichErinnern | — | D5 | system |
| push.dispatch | — | D5 | system |
| plan.ohneErsatzMelden | — | D5 | system |
| plan.ohneErsatzEskalieren | — | D5 | system |
| plan.planungsfallGlocke | — | D5 | system |
| plan.planungsfallErinnern | — | D5 | system |
| plan.zuweisungMelden | — | D5 | system |
| plan.antwortMelden | — | D5 | system |
| erinnerung.eskalieren | — | D5 | system |
| psa.unterschriftErinnern | — | D5 | system |
| push.aboFehltGlocke | — | D5 | system |
| system.waisenBerechnen | — | D5 | system |
| app_state.waisenBerechnen | — | D5 | system |
| system.sicherungSchreiben | — | D5 | system |
| system.sicherungRotieren | — | D5 | system |
| tagesbericht.erinnern | — | D5 | system |
| terrain.anforderungAbsenderGlocke | — | D5 | system |
| terrain.anforderungMaErinnern | — | D5 | system |
| team.anforderungErinnern | — | D5 | system |
| terrain.anforderungSchliessenAnkuendigen | — | D5 | system |
| terrain.anforderungZurueckziehen | — | D5 | system |
| unterkunft.fristenGlocke | — | D5 | system |
| unterkunft.fristGlocke | — | D5 | system |
| verlauf.archivieren | — | D5 | system |
| verwaltung.bgFristGlocke | — | D5 | system |
| zugaenge.profilDeaktivieren | — | D5 | system |
| netz.vorschlag | — | D5 | system |
| zwilling.ketteWocheGlocke | — | D5 | system |
| netz.vorschlagZeileSchreiben | — | D5 | system |
| netz.vorschlaegeSchreiben | — | D5 | system |
| zwillingRegler.verteilungNeuLesen | — | D5 | system |
| server.cron.au-fehlt-server | — | D5 | system |
| server.cron.aufbewahrung-inventar | — | D5 | system |
| server.cron.bestaetigung-ep-erinnern | — | D5 | system |
| server.cron.dokumente-ablauf | — | D5 | system |
| server.cron.dokumente-blob-nachzug | — | D5 | system |
| server.cron.erinnerungen-verarbeiten | — | D5 | system |
| server.cron.event-log-partitionen | — | D5 | system |
| server.cron.fuhrpark-adac | — | D5 | system |
| server.cron.fuhrpark-fristen | — | D5 | system |
| server.cron.fuhrpark-fs-60 | — | D5 | system |
| server.cron.fuhrpark-glocken | — | D5 | system |
| server.cron.fuhrpark-tuev-60 | — | D5 | system |
| server.cron.g6-event-log-pflege | — | D5 | system |
| server.cron.geld-lexoffice-auto-abgleich | — | D5 | system |
| server.cron.geld-lexoffice-auto-freigabe | — | D5 | system |
| server.cron.komm-autopilot-1214 | — | D5 | system |
| server.cron.kraftstoff-lexoffice | — | D5 | system |
| server.cron.kv-spiegel-fehler-alarm | — | D5 | system |
| server.cron.l1-abgelehnt-ohne-ersatz | — | D5 | system |
| server.cron.l2-fristen-glocken | — | D5 | system |
| server.cron.l3-klaerung-fristen | — | D5 | system |
| server.cron.ln-mail | — | D5 | system |
| server.cron.ln-offenbach-ln-fehlt | — | D5 | system |
| server.cron.ma-fristen-glocken | — | D5 | system |
| server.cron.material-bestand | — | D5 | system |
| server.cron.material-miete-ende | — | D5 | system |
| server.cron.n3-bg-frist | — | D5 | system |
| server.cron.n3-fz-tuev-sortie | — | D5 | system |
| server.cron.n3-ln-kw-fehlt-alle | — | D5 | system |
| server.cron.n3-lv-verbrauch | — | D5 | system |
| server.cron.netz-perf-weiter | — | D5 | system |
| server.cron.notify-auto-taeglich | — | D5 | system |
| server.cron.papierkorb-frist | — | D5 | system |
| server.cron.planungsfall-offen-erinnern | — | D5 | system |
| server.cron.psa-ausgabe-erinnern | — | D5 | system |
| server.cron.push-abo-erinnerung | — | D5 | system |
| server.cron.push-uhr | — | D5 | system |
| server.cron.push-uhr-kehraus | — | D5 | system |
| server.cron.s2-aufbewahrung | — | D5 | system |
| server.cron.s2-profil-austritt | — | D5 | system |
| server.cron.sicherung-taeglich | — | D5 | system |
| server.cron.smart-dauerauftraege | — | D5 | system |
| server.cron.tagesbericht-auto-erinnerung-morgen | — | D5 | system |
| server.cron.tagesbericht-auto-erinnerung-nachmittag | — | D5 | system |
| server.cron.team-anforderung-auto-erinnern | — | D5 | system |
| server.cron.unterkunft-fristen-glocken | — | D5 | system |
| server.cron.verlauf-archiv-tage | — | D5 | system |
| server.cron.waechter-uhr | — | D5 | system |
| server.cron.waisen-berechnen-stuendlich | — | D5 | system |
| server.cron.zwilling-kette-woche-mahnen | — | D5 | system |
| server.edge.assistent-ki | — | D5 | system |
| server.edge.kartenlink | — | D5 | system |
| server.edge.ks-schaetz-waechter | — | D5 | system |
| server.edge.netz-vorschlaege | — | D5 | system |
| server.edge.push-dispatch | — | D5 | system |
| server.edge.tagesbericht-anhang-loeschen | — | D5 | system |
| zwilling.bandVerlauf | — | D5 | system |
| ln.glocke | — | D5 | system |
| netz.ausfuehren | — | D5 | system |
| netz.aktionAnlegen | — | D5 | system |
| netz.vorgangOeffnen | — | D5 | system |
| glocke.e6Setzen | — | D5 | system |
| ln.versandErgebnis | — | D5 | system |
| ln.offenbachGlocke | — | D5 | system |
| fuhrpark.glockenTicks | — | D5 | system |
| material.glockenTicks | — | D5 | system |
| projekte.lvAlarm | — | D5 | system |
| verwaltung.bgFrist | — | D5 | system |
| zwilling.ketteWocheMahnen | — | D5 | system |
| system.sicherungTaeglich | — | D5 | system |
| system.waisen | — | D5 | system |
| plan.spur | — | D5 | system |
| terrain.zurueckziehen | — | D5 | system |
| geld.fristFolgen | — | D5 | system |
| geld.abgleich | — | D5 | system |
| komm.spur | — | D5 | system |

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
| weiter | d4_verwaltung_dokument_ablauf | Paie : porte maPlanbarFuerEinsaetze (src/modules/verwaltung/logic.js:353) lue par la libération du salaire — Lohn — à disséquer après décision de la Chefin | weiterOffen |
| weiter | d4_verwaltung_dokument_register | Wochenplan : maPlanbar/darfEingeplantWerden lit la règle — hors lot | weiterOffen |
| weiter | d4_verwaltung_funktionen_zuordnen | Wochenplan : funktionenVon/maPlanbar lisent la Zuordnung — hors lot | weiterOffen |
| weiter | d4_verwaltung_schulung | Wochenplan : inSchulung bloque la cellule — hors lot | weiterOffen |
| weiter | d4_verwaltung_schulung | Statistik : schulungenKosten (Gewinn je Baustelle) — hors lot | weiterOffen |
| weiter | d4_verwaltung_schulung | Paie : les jours UP de formation (belegteTageAusFakten) — Lohn — à disséquer après décision de la Chefin | weiterOffen |
| weiter | d4_verwaltung_schulung | Lohn — à disséquer après décision de la Chefin : les heures de Schulung (stundenProTag) partent vers la paie | weiterOffen |
| weiter | d4_verwaltung_schulung | avis au MA et lecture des conflits du plan (repository.js:1911) | weiterOffen |
| weiter | d4_verwaltung_urlaub_konto | Antraege : la décision d'un Urlaubsantrag débite le compte (urlaubVerbuchen) — hors lot | weiterOffen |
| weiter | d4_verwaltung_urlaub_konto | Paie : le compte Urlaub est lu par la Lohnbuchhaltung — Lohn — à disséquer après décision de la Chefin | weiterOffen |
| weiter | d4_verwaltung_urlaub_konto | Lohn — à disséquer après décision de la Chefin : le compte de congé alimente la paie | weiterOffen |
| weiter | d4_verwaltung_kosten | Statistik : kostenPositionen et Zuordnungen — hors lot | weiterOffen |
| weiter | d4_verwaltung_kosten | Statistik : répartition des coûts (state:statistik.zuordnungen) | weiterOffen |
| weiter | d4_verwaltung_psa_bestand | Statistik : Kosten psa_kleidung — hors lot | weiterOffen |
| weiter | d4_verwaltung_psa_bestand | Statistik : le coût psa_kleidung entre dans la répartition | weiterOffen |
| weiter | d4_verwaltung_psa_ausgabe | Mitarbeiter › Profil › Meine Unterschriften : psa_ausgabe_unterschreiben — hors lot | weiterOffen |
| weiter | d4_verwaltung_austritt_dokumente | StammdatenSchirm : Austritt (mitarbeiterEntfernt) — hors lot | weiterOffen |
| weiter | d4_verwaltung_sicherheitsrisiko | GfCockpit › SicherheitsAlarm (chefin) — hors lot (src/modules/koordination/components/GfCockpit.jsx:507) | weiterOffen |
| weiter | d4_verwaltung_kunden_stamm | Leistungsnachweis : composition selon le LNW-Typ — hors lot | weiterOffen |
| weiter | d4_verwaltung_neueinstellung | Lohn — à disséquer après décision de la Chefin : la fiche nourrit la paie (Stammdaten) | weiterOffen |
| weiter | d4_verwaltung_einsatz_freigabe | Verwaltung et MA avertis (repository.js:2355, 2361) | weiterOffen |
| weiter | d4_verwaltung_austritt | Lohn — à disséquer après décision de la Chefin : Austritt → papiers et dernier salaire | weiterOffen |
| weiter | d4_verwaltung_austritt | branches Fuhrpark, Fahrgemeinschaft, Unterkunft, Material (hors lot) | weiterOffen |
| weiter | d4_statistik_kosten_zuordnung | Rentabilität je Baustelle relit les décisions (rentabilitaetJeBaustelle src/modules/statistik/logic.js:1366) — écran Rentabilität/Wirtschaft (lot statistikA) | weiterOffen |
| weiter | d4_statistik_kosten_zuordnung | Cockpit GF et Kosten & Erlöse via useFirmenErgebnisse (src/modules/statistik/useFirmenErgebnisse.js:22) | weiterOffen |
| weiter | d4_statistik_eigene_kosten | Sous dualSchreiben, kosten_positionen → trg_40_vorschlag crée la ligne Vorschlag serveur (supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:136) | weiterOffen |
| weiter | d4_statistik_eigene_kosten | La position entre dans la file D4.statistik.kostenZuordnung (même profil) | weiterOffen |
| weiter | d4_statistik_leistungszeitraum | ln : Rechnungsausgang (rechnreg) — le registre d'où vient le Vorschlag | weiterOffen |
| weiter | d4_statistik_leistungszeitraum | buildGeld répartit l'Erlös de la facture sur les Einsätze de [von, bis] (F.regZeit, lib/geld.js) → Rentabilität et Cockpit | weiterOffen |
| weiter | d4_statistik_datev_einstellungen | Export DATEV Buchungsstapel (téléchargement, hors app) | weiterOffen |
| weiter | d4_statistik_datev_einstellungen | Export Buchungsstapel EXTF (buchungsstapelExtf, lib/export/datevBuchungsstapel.js, importé StatistikBereich.jsx:80) | weiterOffen |
| weiter | d4_statistik_befund | koordination : la tâche (todoSpeichern, src/modules/statistik/befunde.js:301) est traitée par le profil porteur dans « Meine Aufgaben » | weiterOffen |
| weiter | d4_statistik_entscheidung_umsetzen | Rentabilität / Cockpit relus à l'ouverture (aucun signal) | weiterOffen |
| weiter | d4_notifications_schicht_avis_entscheiden | bestaetigung (Schicht bestätigt / abgesagt, src/modules/bestaetigung/repository.js:407) | weiterOffen |
| weiter | d4_notifications_glocke_dispo_bearbeiten__2 | smart : relaisBeantworten ferme la ligne de la Lage (src/modules/notifications/components/NotificationBell.jsx:226) | weiterOffen |
| weiter | d4_notifications_meldung_an_dispo | plan : Ersatz einplanen (abwesenheit_ersatz) | weiterOffen |
| weiter | d4_chat_ma_team_heute | antraege/maHeute : Check-in et statut vorort (checkinBuchen, statusMelden) | weiterOffen |
| weiter | d4_chat_ma_team_heute | anforderungen : la Dispo lit la réponse (team_anforderung_antworten) | weiterOffen |
| weiter | d4_chat_ma_eingang | antraege : décision de l'Abteilung destinataire (EINREICHEN_ZIEL, src/modules/chat/einreichenZiel.js:19) | weiterOffen |
| weiter | d4_chat_gruppe_bestaetigung | Profil › GruppenNachweise (src/modules/chat/components/TeamGruppen.jsx:216) ; QM/audit lisent les Nachweise (hors lot) | weiterOffen |
| weiter | d4_chat_faeden_verschieben | plan (Wochenplan) : le Kasten dupliqué, hors lot | weiterOffen |
| weiter | d4_chat_fakt_faden | koordination : le profil d'en face décide le fait (Entscheidungsfeld) | weiterOffen |
| weiter | d4_zeitbefund_praesenz_qualifizieren | clôture du mois : wasFehlt réclame présence et motif (src/modules/zeitbefund/logic.js:347), Monat abschließen par l'hôte | weiterOffen |
| weiter | d4_zeitbefund_ist_erfassung | Lohn : cloche ist_nach_abrechnung à dispo:lohn quand la case est déjà décomptée (src/modules/zeitbefund/repository.js:549) | weiterOffen |
| weiter | d4_zeitbefund_durchfuehrung_befund | durchfuehrungRepository.setzen : cloche kritisch au MA, fiabilité, Fahrgemeinschaft, Krankmeldung (src/modules/durchfuehrung/repository.js, hors lot) | weiterOffen |
| weiter | d4_zeitbefund_durchfuehrung_befund | paie : « Lohn erst nach Durchführung » (wirkungFuer leser.js:208) | weiterOffen |
| weiter | d4_zeitbefund_abwesenheit_zeitraum | abwesenheitWirkung (src/modules/abwesenheit/wirkung.js) : compte d'Urlaub, Einsatzleitung, message au MA | weiterOffen |
| weiter | d4_zeitbefund_abwesenheit_zeitraum | Urlaub « eingereicht » : genehmigt par la Lohnbuchhaltung/Verwaltung (circuit des Anträge, hors lot) | weiterOffen |
| weiter | d4_zeitbefund_ist_freigabe | Leistungsnachweis : lnwZeile prend l'Ist ok au lieu du plan (src/modules/zeitbefund/zeiterfassung.js:671) | weiterOffen |
| weiter | d4_zeitbefund_ist_freigabe | Bestätigung et Durchführung rattrapées (bestaetigung/istzeitTor.js, durchfuehrung/repository.js) | weiterOffen |
| weiter | d4_zeitbefund_lohn_abrechnung | paie : istMitAbrechnung (src/modules/zeitbefund/abrechnung.js:776) fait commander le décompte | weiterOffen |
| weiter | d4_zeitbefund_lohn_abrechnung | MA : cloche « Zeit abgerechnet » sous clé (src/modules/zeitbefund/maLohnSicht.js:161) | weiterOffen |
| weiter | d4_zeitbefund_blick | clôture : bande des décomptes non vus (src/modules/zeitbefund/components/Zeiterfassung.jsx:779), non bloquante | weiterOffen |
| weiter | d4_zeitbefund_nachtrag | export : colonne Nachtrag et écart à la photo du mois (lohn/logic.js, non lu) | weiterOffen |
| weiter | d4_zeitbefund_stunden_ohne_person | paie et vue MA lisent la case par son maId (fenêtre app_state_ma_woche_im_fenster) | weiterOffen |
| weiter | d4_zeitbefund_namen_umhaengen | en équipe : mitarbeiter_umbenennen côté serveur (src/lib/bugs947/umbenennenServer.js) | weiterOffen |
| weiter | d4_datencenter_vorschlag_klaeren | Dossiers et couverture (blicke.js:131, deckungLage.js:157) lisent le Zeiger confirmé | weiterOffen |
| weiter | d4_datencenter_auffaelligkeit_behandeln | file de décision dokument_auffaelligkeit (src/lib/entscheidungen.js:855) | weiterOffen |
| weiter | d4_datencenter_pflicht_deckung | Mitarbeiter : dépôt de la nouvelle pièce dans sa Personalakte (onglet profil, module verwaltung/ma) ; puis contrôle par la Verwaltung | weiterOffen |
| weiter | d4_datencenter_nachweis_paket | Audit-Mappe / QM (src/modules/audit/mappePaket.js utilise le même moteur) | weiterOffen |
| weiter | d4_dateien_ln_postfach_ablage | LN-Management (src/modules/ln) : contrôle du LN déposé (geprüft/akzeptiert) | weiterOffen |
| weiter | d4_dateien_ln_postfach_ablage | Statistik/Finanzen : la Zuordnung compte dans la rentabilité | weiterOffen |
| weiter | d4_dateien_tankbeleg_postfach | Kraftstoff-Leitstand (src/modules/kraftstoff) : Beleg freigeben / Lexoffice | weiterOffen |
| weiter | d4_dateien_foto_dossier__3 | Datencenter (src/modules/datencenter) : la photo apparaît comme pièce à suivre | weiterOffen |
| weiter | d4_dateien_foto_dossier__3 | Akte/Checkliste Phase C (BaustellenPostfach.jsx:1334) | weiterOffen |
| weiter | d4_dateien_dokument_ausgeben | Akte / Checkliste / Kontrolle (src/modules/phasec) | weiterOffen |
| weiter | d4_dateien_dokument_archiv | planFolger (src/lib/dokument/planFolger.js) reprend la chaîne au changement de plan | weiterOffen |
| weiter | d4_dateien_ln_digital_manager | LN-Postfach (src/modules/ln) | weiterOffen |
| weiter | d4_dateien_dokument_sakra | LN-Management « Zurückgemeldete Leistungsnachweise » (src/modules/ln) | weiterOffen |
| weiter | d4_papierkorb_zurueckholen | l'objet revient dans son écran (invalidation PAPIERKORB_ZIEL_QK) | weiterOffen |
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
| weiter | d4_assistent_szenario | Regler (zwillingRegler/etape7) : appliquer l'Entwurf avec son propre Ja | weiterOffen |
| weiter | d4_assistent_relais | Profil porteur : réponse par smart_relais_beantworten (src/modules/smart/relaisRepository.js:46), revenue dans le fil du demandeur | weiterOffen |
| weiter | d4_assistent_geste | Cloche du destinataire (module notifications) | weiterOffen |
| weiter | d4_assistent_auftragsliste | Portes de l'hôte (cloche, plan) comme D4.assistent.auftragMitJa | weiterOffen |
| weiter | d4_mitteilungen_ma_nachricht_beantworten | Le MA lit la cloche mitteilungNotif dans sa Mappe (hors lot) | weiterOffen |
| weiter | d4_mitteilungen_an_alle | Chaque MA reçoit la cloche (Mappe, hors lot) | weiterOffen |
| weiter | d4_rechte_rollen_rechte | Les comptes du rôle voient leur menu changer (rechteAbonnieren) — aucune cloche | weiterOffen |
| weiter | d4_rechte_je_konto | La personne reçoit recht_geaendert (cloche, module notifications) | weiterOffen |
| weiter | d4_todo_vorschlag_uebernehmen | Le geste réel qui lève l'anomalie se fait dans le module source (kraftstoff Beleg, verwaltung Dokument, ln, bestaetigung) — hors lot | weiterOffen |
| weiter | d4_todo_zugewiesene_aufgabe_bearbeiten | koordination › Überwachung : todoOrganisationAkzeptieren (src/modules/koordination/repository.js:791) | weiterOffen |
| weiter | d4_todo_frist_erinnerung | serveur T44 notify_auto_taeglich (même cloche, côté serveur) | weiterOffen |
| weiter | d4_todo_bericht_an_die_leitung | koordination › BerichtEingang : GF/Teamleiter lisent et marquent gelesen (berichtAlsGelesen, src/modules/koordination/repository.js:1555) | weiterOffen |
| weiter | d4_verlauf_richtigstellen | La boîte du rôle de la ligne et master reçoivent la cloche verlauf_richtiggestellt (lecture seule, aucune suite écrite) | weiterOffen |
| weiter | d4_stammdaten_neueinstellung | Mitarbeiter : annahme der Einladung, Passwort setzen (Konto, hors lot) | weiterOffen |
| weiter | d4_stammdaten_neueinstellung | Verwaltung › Personalakte : Nachweise übernehmen (module verwaltung, hors lot) | weiterOffen |
| weiter | d4_stammdaten_konten_pflegen | Mitarbeiter : nouvelle connexion avec le compte relié (hors lot) | weiterOffen |
| weiter | d4_stammdaten_austritt | Lohn › Schlussabrechnung (Lohnmonat) — paie, hors dissection | weiterOffen |
| weiter | d4_stammdaten_austritt | Einsatzleitung : Schichten neu besetzen (Wochenplan, hors lot) | weiterOffen |
| weiter | d4_stammdaten_sperrregel | Wochenplan : les MA nouvellement bloqués ne sont plus planifiables (hors lot) | weiterOffen |
| weiter | d4_stammdaten_schreibrechte | Profils touchés : cloche recht_geaendert, Mein Konto (hors lot) | weiterOffen |
| weiter | d4_stammdaten_funktions_katalog | Wochenplan : menu Funktion (hors lot) | weiterOffen |
| weiter | d4_stammdaten_funktions_katalog | Lohn-Nachweis : une colonne de plus par fonction (paie) | weiterOffen |
| weiter | d4_stammdaten_vorschau_horizont | Verwaltung › Vorschau des Nachweis-Ablaufs (hors lot) | weiterOffen |
| weiter | d4_stammdaten_arbzg_regelung | Wochenplan, Einsatzsteuerung, Assistent : avertissements ArbZG (hors lot) | weiterOffen |
| weiter | d4_stammdaten_parameter | Profil Mitarbeiter (Josan folgen), Nächste-Schicht-Karte (PSA) — hors lot | weiterOffen |
| weiter | d4_stammdaten_baustellen_adressen | Unterkunft, Fahrgemeinschaft, Kraftstoff, LN lisent l'adresse (hors lot) | weiterOffen |
| weiter | d4_stammdaten_baustelle_archivieren | Jumeau : Ablauf baustellenende (n3, hors lot) | weiterOffen |
| weiter | d4_stammdaten_planung_nach_vertrag | Wochenplan : Sperre über Toleranz (hors lot) | weiterOffen |
| weiter | d4_abschluss_monat_schliessen | Dokumentationen : dokumentationRepository.monatArchivieren (src/modules/dokumentation/repository.js) | weiterOffen |
| weiter | d4_abschluss_monat_schliessen | Lohn-Monat : la paie lit le verrou (istGeschlossen) — hors dissection | weiterOffen |
| weiter | d4_abschluss_monat_oeffnen | Lohn / Durchführung / Zeitbefund : les corrections du mois redeviennent possibles (hors dissection) | weiterOffen |
| weiter | d4_demo_globale_demo | tous les navigateurs basculent vers demo:* (storage.js setGlobalDemo, temps réel + boot) | weiterOffen |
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

