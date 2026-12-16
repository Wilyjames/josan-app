# Catalogue des Abläufe rassemblé (ABL, 16.12.2026)

> GÉNÉRÉ par `scripts/ablaeufe-1216/rassembler.mjs` — ne pas modifier à la main. Format du catalogue : `docs/ablaeufe-1216/FORMAT.md`.

Dissections rassemblées : **D1, D3**. Pas encore livrées : D2, D4, D5 — leur part du code reste couverte par le scan (quelle « scanner »).

## Totaux

|  | nombre |
|---|---|
| gestes des dissections (ids uniques) | 725 |
| Schritte du catalogue (un geste = un Schritt) | 943 |
| … dont tirés d'une dissection | 671 |
| … dont tirés du scan | 272 |
| Schritte de paie (titre seul, gris) | 5 |
| Abläufe (un profil chacun) | 338 |
| gestes du système (pas un Schritt) | 24 |
| gestes sans écran de l'app (pas un Schritt) | 25 |
| préférences d'appareil (techniques, pas un Schritt) | 1 |
| reprises d'un geste par un second Ablauf (citées, pas recopiées) | 65 |

## Décompte par profil

| profil | Schritte | Abläufe |
|---|---|---|
| master | 13 | 6 |
| chefin | 39 | 21 |
| teamleiter | 44 | 14 |
| einsatzleiter | 227 | 77 |
| statistiker | 18 | 7 |
| kraftstoff | 51 | 10 |
| fuhrpark | 25 | 5 |
| verwaltung | 102 | 38 |
| lohn | 5 | 3 |
| material | 49 | 11 |
| lnb | 37 | 12 |
| projektmanager | 23 | 9 |
| unterkunft | 49 | 10 |
| fahrgemeinschaft | 22 | 6 |
| qm | 6 | 6 |
| mitarbeiter | 168 | 67 |
| jedes | 70 | 36 |

## Par source

| source | Schritte |
|---|---|
| D1 | 459 |
| D3 | 212 |
| scanner | 272 |

## Écarts scanner ↔ dissections (tranchés)

Le scan voit 455 gestes. **172** sont repris par une dissection (une ligne de leur fonction est citée).

### Du scan, classés techniques ou lectures par une dissection : 10 — TRANCHÉ : hors catalogue (la dissection a lu le code et dit pourquoi)

| geste du scan | fonction | dissection | raison de la dissection |
|---|---|---|---|
| `src/legacy/App.jsx:1825` | sichtbar | D1 | mécanisme partagé d'écriture KV (sSet + gestion de collision ; projectionStillNeuLegen réécrit en silence une clé de projection après collision) — le geste métier est chez l'écran appelant |
| `src/legacy/App.jsx:1965` | setMsgs | D1 | setter persistant state:msgs (rejoue la mutation sur collision) — geste chez l'appelant (Mitteilungen, Zeiterfassung) |
| `src/legacy/App.jsx:2086` | setAnwesen | D1 | setter state:anwesen (unitaire → zeitbefundRepository ; sinon spiegelSchreiben) — geste chez l'appelant |
| `src/legacy/App.jsx:2974` | useDemo | D1 | démo : « Demo laden » remplace toutes les données du mandant par la démo (bouton Login l.3393, confirmation « OK, Demo laden ») |
| `src/modules/bestaetigung/repository.js:1108` | vor | D1 | semis démo (seedeDemoBestaetigung) : conf2, warueck, planungsfaelle, erinner |
| `src/modules/einsatzsteuerung/repository.js:255` | entfernenWo | D1 | démo/prüfdaten : purge du semis (faelleRepository.entfernenWo, distanzRepository.entfernenWo : seuls appelants) (mot tapé PURGIEREN), master seul |
| `src/modules/einsatzsteuerung/repository.js:432` | entfernenWo | D1 | démo/prüfdaten : purge du semis (faelleRepository.entfernenWo, distanzRepository.entfernenWo : seuls appelants) (mot tapé PURGIEREN), master seul |
| `src/modules/einsatzsteuerung/saat.js:626` | personalakteSaen | D1 | démo/prüfdaten : pièce Personalakte au format ancien (semis/purge), master seul |
| `src/modules/einsatzsteuerung/saat.js:644` | personalaktePurgieren | D1 | démo/prüfdaten : pièce Personalakte au format ancien (semis/purge), master seul |
| `src/modules/koordination/repository.js:2089` | vor | D1 | démo : seedeDemoKoordination écrit les todos/ziele/berichte de démonstration (App.jsx:1473/3009) |

### Du scan, dans le périmètre d'une dissection livrée mais absents d'elle : 0 — TRANCHÉ : gardés tels que le scan les donne (quelle « scanner »), rien ne se perd

| geste du scan | fonction | écran | profil (scan) | dissection |
|---|---|---|---|---|

### Du scan, hors des dissections livrées : 273 — TRANCHÉ : gardés du scan jusqu'à la dissection qui les couvre

| en attente de | gestes |
|---|---|
| D2 | 115 |
| D4 | 112 |
| D5 | 7 |
| hors périmètre | 39 |

### Des dissections, absents du scan : 471 — TRANCHÉ : gardés (la dissection a lu le code ; le scan est mécanique)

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

## Choix du rassemblement

- **Gestes du système** (24, profil « system » d'une dissection) : aucune personne ne les fait ; ils sont listés dans `automatisch` du catalogue, hors Schritte.
- **Gestes sans écran** (25) : ni la dissection ni le scan ne trouvent un écran `.jsx` qui les déclenche (porte sans appelant, commande jamais appelée, suite d'un autre geste sans écran propre) ; hors Schritte, listés ci-dessous.
- **Préférences d'appareil** (1) : un geste qui n'écrit que dans le navigateur (localStorage) est technique (règle 4 des consignes) : hors catalogue (koordination.leserBreiteMerken).
- **Reprises** (65) : un geste qu'un second Ablauf de dissection reprend n'y est pas recopié ; l'Ablauf le cite dans `geteilt` (`ablaufId#nr`).
- **Profil corrigé** (0) : quand le pas d'un Ablauf de dissection donne un autre profil que le geste, le profil du geste (son droit) l'emporte.
- **Renvois inconnus** (1) : un pas qui cite un geste absent des dissections est écarté.
- **weiter non résolus** (32) : un renvoi vers un Ablauf d'une dissection pas encore livrée reste dans `weiterOffen` ; il se résout au lot de cette dissection.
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
| fahrgemeinschaft.fahrgemeinschaft.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:454` | D3 | src/modules/durchfuehrung/repository.js:438 durchfuehrungRepository.setzen → fahrerAusfall (src/modules/durchfuehrung/repository.js:99-104) → fahrerAusgefallen… |
| fahrgemeinschaft.fahrgemeinschaften.fahrerAusgefallen | `src/modules/fahrgemeinschaft/repository.js:1119` | D3 | src/modules/durchfuehrung/repository.js:438 durchfuehrungRepository.setzen → fahrerAusfall → src/modules/fahrgemeinschaft/repository.js:1509 |
| fahrgemeinschaft.fahrgemeinschaft.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:485` | D3 | src/modules/durchfuehrung/repository.js:499 durchfuehrungRepository.setzen / alleDurchgefuehrt (l.617) → fahrerWiederDa (l.105-110) → fahrerZurueck (src/module… |
| fahrgemeinschaft.fahrgemeinschaften.fahrerZurueck | `src/modules/fahrgemeinschaft/repository.js:1156` | D3 | src/modules/durchfuehrung/repository.js:499 durchfuehrungRepository.setzen → fahrerWiederDa → src/modules/fahrgemeinschaft/repository.js:1514 |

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
| weiter | material_ablauf_ma_rueckgabe | material.ablauf.rueckgabe_nachsenden | weiterOffen |
| weiter | fuhrpark_ablauf_schaden | écran de paie (non lu) | weiterOffen |

