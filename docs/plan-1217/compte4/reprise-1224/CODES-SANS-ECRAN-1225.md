# CODES SANS ÉCRAN · inventaire du 25.12.2026, 09:35 (ordre du Chef : « l'inventaire de tous les codes qui n'ont pas d'écran, et corriger »)

Calculé sur le train 47 : 7 844 fichiers, 7 608 ouverts par l'app, **236 ouverts par aucun écran, dont 16 écrans**. (17.12. : 218, dont 12.)
« Déjà pareil ailleurs » n'est accepté qu'avec une image qui le montre. Sinon : le brancher, l'essayer, rendre le sha.

## Les 16 écrans
| Écran | Fenêtre | Fait |
|---|---|---|
| dispoteam/TeamPushHinweis, todo/TeamAufgaben | FONCTIONS-1 | remplacés par Team lui-même : le bandeau des notifications (haut ouvert de Chats) et la rubrique Aufgaben, mêmes filtres. Image images-fonctions-1/88. Deux pertes réparées : la notification d’essai après « Aktivieren », et les lignes qui se touchaient au téléphone (c3bd1f5c608) |
| tagesbericht/KommAutopilotKarte | Z1 | branché : Leitwerk › Entscheidungen & Abläufe, sous « Das Netz arbeitet selbst » (2ed8dfa9190, image bilder-revenir-1225/z1-kommunikation-karte.jpg) |
| v2 : rechnungen/RechnungenEcht, repli22/Repli22Echt, tausch/TauschEcht | JUMEAU-3 | Images dans planspiel-direkt-1223/prets/bilder-JUMEAU-3. **RechnungenEcht : ses contrôles sont branchés** dans la ville, maison Finanzen : payée deux fois, autre montant reçu, annulée mais payée → « Zahlung prüfen » (app 2d26a7b2352, page df6740e1a3b, images l58). **TauschEcht : remplacé** par la maison Anträge, « Genehmigt, aber der Plan zeigt noch die alte Einteilung » (image l59). **Repli22Echt : remplacé** : horloge du serveur arrêtée → Lage › Zugänge und Server, pour l'Administrator (images l60, réponse du serveur simulée au banc) ; véhicule ou lit donné deux fois → la base refuse l'enregistrement (essayé au banc) ; véhicule supprimé → l'affectation part avec lui ; dossier incomplet → deuxième véhicule seulement avec un Grund, lit manquant dans Unterkunft (ces deux derniers lus dans le code, pas en image) |
| ma-design : MaKopf, MaLage, MaWeitereSchichten ; maHeute/TabBadges | MA-TELEFON |  TabBadges : branché (par maHeute/cablage.js). MaKopf : remplacé par MaKopfTor (image). MaLage : remplacé par DeineLage, de nouveau visible (5799bb5b081, image). MaWeitereSchichten : remplacé par WeitereSchichten, branché dans Heute ; image : captures/premium-1224/ma-weitere-schichten-390.jpg |
| wilyPlattform1224/SmartKarte | S1 | |
| schale : Mobbar, SchirmKopf, SeitenGruppe ; legacy/bueroTor | COORD (anciennes têtes et menu ; la construction) | rien : remplacés |
| components/RichtigstellungMarke | — | retirée par le Chef le 15.11. |

## Les 220 autres fichiers (calculs, lectures, règles)
v2 (90) : JUMEAU-3 · planspiel1215 (20), planspielFassung : JUMEAU-2 · src/lib (33), data, hooks, styles : FONCTIONS-2 · lohn, statistik, zwillingRegler : Z2 · le reste : la fenêtre du module (ECRANS-REVENIR-1225.md). Pour chacun : branché, ou « remplacé par … », une ligne.

```
src/App.css
src/data/realtimeTabellen.js
src/data/schalterEtatCible.js
src/data/stammdatenParitaet.js
src/hooks/useAppStilDatei1223.js
src/hooks/useAppStilKritisch1221.js
src/index.css
src/legacy/nachApp.js
src/lib/appStilLaden1223.js
src/lib/assistent/ohrSaetze1224.js
src/lib/assistent/wissen/fragen/katalogListe1224.js
src/lib/aufbewahrung.js
src/lib/bugs947/seedAusgabe.js
src/lib/demo/maquetteB1.demodata.js
src/lib/depotTuer1225.js
src/lib/dispo/kw41Loeschplan.js
src/lib/dispo/wocheLeeren.js
src/lib/dispo/wocheUmschluesseln.js
src/lib/dokument/impakt.js
src/lib/dokument/messung.js
src/lib/eingabePorten.js
src/lib/huelle.js
src/lib/kaskadeNachholen.js
src/lib/ketten/veraltet.js
src/lib/maKennungen.js
src/lib/ohneNetz.js
src/lib/pflichten/index.js
src/lib/planMitteilung.js
src/lib/planung/notizenWochenwechsel.js
src/lib/planung/personenIdentitaet.js
src/lib/reparatur/r1Glocken.js
src/lib/reparatur/r2Stammdaten.js
src/lib/reparatur/r3Dokumente.js
src/lib/reparatur/r4Audit.js
src/lib/reparatur/r5DispoNamen.js
src/lib/reparatur/r6Verlauf.js
src/lib/reparatur/r7IstMaId.js
src/lib/reparatur/r8Testkonten.js
src/lib/stimme/lauteLager.js
src/lib/xlsxZellen.js
src/lib/zwilling/verdrahtung.js
src/modules/abschluss/index.js
src/modules/anschlaege/index.js
src/modules/antraege/index.js
src/modules/assistent/anker.js
src/modules/assistent/index.js
src/modules/audit/index.js
src/modules/bestaetigung/verdiktSetter.js
src/modules/chat/index.js
src/modules/dateien/index.js
src/modules/datencenter/antworten.js
src/modules/datencenter/index.js
src/modules/diagnose/index.js
src/modules/dispoteam/teamRail.js
src/modules/dokumentation/index.js
src/modules/einsatzsteuerung/nachweisAnker.js
src/modules/erfahrung/anker.js
src/modules/fahrgemeinschaft/index.js
src/modules/fuhrpark/index.js
src/modules/ketten/index.js
src/modules/koordination/index.js
src/modules/kraftstoff/index.js
src/modules/kraftstoff/schaetzNahe.js
src/modules/kraftstoff/schaetzQuellen.js
src/modules/ln/leistungszeitraumZuordnung.js
src/modules/lohn/index.js
src/modules/lohn/lnAbgleichVergleich.js
src/modules/lohn/nachweisGrundzeile.js
src/modules/lohn/stundenzettelRegel.js
src/modules/lohn/vertragVerlaufNachtrag.js
src/modules/ma-design/patchs/ba01-app-heute-tueren.js
src/modules/ma-design/vorschau/heuteSeed.js
src/modules/maDesign2/index.js
src/modules/maHeute/planPastilleN1.js
src/modules/material/index.js
src/modules/notation/index.js
src/modules/notifications/index.js
src/modules/pflichten/anker.js
src/modules/pflichten/index.js
src/modules/phasec/anker.js
src/modules/planspiel1215/host/einstellen/einfach1222/_probe.js
src/modules/planspiel1215/host/einstellen/einfach1222/_welt.js
src/modules/planspiel1215/host/einstellen/einfach1222/index.js
src/modules/planspiel1215/host/plan1222/ablaeufe/_probe.js
src/modules/planspiel1215/host/plan1222/dinge/_probe.js
src/modules/planspiel1215/host/plan1222/dinge/index.js
src/modules/planspiel1215/host/plan1222/heute/index.js
src/modules/planspiel1215/host/plan1222/heute/pruefen.js
src/modules/planspiel1215/host/plan1222/inventar/bauen.js
src/modules/planspiel1215/host/plan1222/regler/_probe.js
src/modules/planspiel1215/host/plan1222/regler/teil.js
src/modules/planspiel1215/host/plan1222/simkern/regler.js
src/modules/planspiel1215/host/plan1222/stunde/_probe.js
src/modules/planspiel1215/host/plan1222/stunde/organisation.js
src/modules/planspiel1215/host/plan1222/ville-module-ln-geld/inventar.js
src/modules/planspiel1215/host/plan1222/ville-module-planung/inventar.js
src/modules/planspiel1215/host/plan1222/ville-module-ressourcen/inventar.js
src/modules/planspiel1215/host/plan1222/ville-passation/tor.js
src/modules/planspiel1215/host/pupitre/lesenPur.js
src/modules/planspiel1215/lesen/quellenStand.js
src/modules/planspielFassung/direkt/arbeiter/keinSchirm.js
src/modules/planspielFassung/direkt/arbeiter/keinVorbereiten.js
src/modules/planspielFassung/direkt/autopilotWache.js
src/modules/planspielFassung/direkt/kern/eingang.js
src/modules/planspielFassung/direkt/kern/lesen-seite.js
src/modules/planspielFassung/direkt/pruefung/gleicheZahl.js
src/modules/pwa/ziehenZumAktualisieren.js
src/modules/schale/anker.js
src/modules/schale/gruppen.js
src/modules/schale/mobbar.js
src/modules/schale/zaehler.js
src/modules/smart/anker.js
src/modules/smart/index.js
src/modules/statistik/index.js
src/modules/statistik/lohnServer1224.js
src/modules/tagesbericht/kommAutopilot.js
src/modules/tagesbericht/verteilungDienst.js
src/modules/todo/index.js
src/modules/unterkunft/anker.js
src/modules/unterkunft/index.js
src/modules/v2/anschluss/index.js
src/modules/v2/anschluss/juges/index.js
src/modules/v2/anschluss/mess/grosseWelt.js
src/modules/v2/anschluss/personentagUhrzeitTor.js
src/modules/v2/ansicht/exposition/expositionEcht.js
src/modules/v2/ansicht/rechnungen/rechnungenEcht.js
src/modules/v2/ansicht/zwilling/zieleLageAbgleich1220.js
src/modules/v2/arbeit/index.js
src/modules/v2/arbeit/schalter.js
src/modules/v2/audit1820/naechtePreis.js
src/modules/v2/audit1820/schalter.js
src/modules/v2/ausfuehrung/index.js
src/modules/v2/ausfuehrung/voreinstellung.js
src/modules/v2/autonomie/index.js
src/modules/v2/bildschirme/schalter.js
src/modules/v2/dossier/beziehungWortTor.js
src/modules/v2/dossier/einsatzDossier.js
src/modules/v2/dossier/index.js
src/modules/v2/dossier/lesen/index.js
src/modules/v2/dossier/lesen/projekte.js
src/modules/v2/dossier/lesen/unterkunft.js
src/modules/v2/dossier/lesen/wochenplan.js
src/modules/v2/dossier/voreinstellung.js
src/modules/v2/dossier/vorfall.js
src/modules/v2/dossier/warumSchema.js
src/modules/v2/gedaechtnis/index.js
src/modules/v2/gedaechtnis/kette.js
src/modules/v2/gedaechtnis/lektionSchalter.js
src/modules/v2/gedaechtnis/lesen/repli22/einheitDoppeltEcht.js
src/modules/v2/gedaechtnis/lesen/repli22/fahrzeugWegEcht.js
src/modules/v2/gedaechtnis/lesen/repli22/gemeinsam.js
src/modules/v2/gedaechtnis/lesen/repli22/serverUhrEcht.js
src/modules/v2/gedaechtnis/lesen/repli22/teilDossierEcht.js
src/modules/v2/gedaechtnis/nachspielen.js
src/modules/v2/gedaechtnis/voreinstellung.js
src/modules/v2/l0/index.js
src/modules/v2/l0/personentagUhrzeit.js
src/modules/v2/l0/verdikte.js
src/modules/v2/messen/index.js
src/modules/v2/modell/ebenen.js
src/modules/v2/modell/fuenfGruende.js
src/modules/v2/modell/index.js
src/modules/v2/modell/schalter1219.js
src/modules/v2/modell/schalterEbenen.js
src/modules/v2/modell/verstehen.js
src/modules/v2/modell/voreinstellung.js
src/modules/v2/personal/index.js
src/modules/v2/personal/schalter.js
src/modules/v2/personal/voreinstellung.js
src/modules/v2/propagation/geldAuftrag.js
src/modules/v2/propagation/index.js
src/modules/v2/propagation/signalEintraege.js
src/modules/v2/propagation/voreinstellung.js
src/modules/v2/recette/beweise.js
src/modules/v2/recette/cssverdict/buendelnOhnePaie.mjs
src/modules/v2/recette/cssverdict/paieNamen.mjs
src/modules/v2/recette/werkzeug/recette-bericht.mjs
src/modules/v2/referenzen/knotenIo.js
src/modules/v2/referenzen/referenzen20.js
src/modules/v2/resilienz/betten.js
src/modules/v2/resilienz/index.js
src/modules/v2/resilienz/lesen/suchauftrag.js
src/modules/v2/resilienz/lesen/unterkunft.js
src/modules/v2/resilienz/mobilitaet.js
src/modules/v2/resilienz/ruptur.js
src/modules/v2/ressourcen/aufenthalt1219/aufenthaltGrenze.js
src/modules/v2/ressourcen/aufenthalt1219/schalter.js
src/modules/v2/ressourcen/index.js
src/modules/v2/ressourcen/kalenderTor.js
src/modules/v2/ressourcen/lesen/bettenLesen.js
src/modules/v2/ressourcen/lesen/bueroLesen.js
src/modules/v2/szenario/aenderung.js
src/modules/v2/szenario/entwurf1219/entwurf.js
src/modules/v2/szenario/equipe.js
src/modules/v2/szenario/index.js
src/modules/v2/szenario/schalter.js
src/modules/v2/szenario/voreinstellung.js
src/modules/v2/teamUnterkunft1219/index.js
src/modules/v2/vergleich/index.js
src/modules/v2/vergleichng/schalter.js
src/modules/v2/vergleichng/texte.js
src/modules/v2/versprechen/schalter.js
src/modules/v2/zeit/ablesung1219/ablesungDiff.js
src/modules/v2/zeit/index.js
src/modules/v2/ziel/index.js
src/modules/v2/ziel/lesen/preise.js
src/modules/v2/ziel/probe.js
src/modules/v2/ziel/pruefen.js
src/modules/v2/ziel/voreinstellung.js
src/modules/v2/ziel/weltBruecke.js
src/modules/verlauf/domaenen.js
src/modules/verwaltung/index.js
src/modules/zeitbefund/index.js
src/modules/zwillingNeu/kern/beispiel.js
src/modules/zwillingRegler/abdeckungSignaleGlocke.js
src/modules/zwillingRegler/ankerEntscheid.js
src/modules/zwillingRegler/leitstand/vorab1224.js
src/modules/zwillingRegler/verhalten/faehigkeiten.js
src/styles/kopfPremium.js
src/styles/wochenplanPremium.js
```

## Z2, 25.12. : les onze fichiers de lohn, statistik et zwillingRegler
- **Rebranché** : `zwillingRegler/leitstand/vorab1224.js` (c4/z2-ecrans-1225 f68681a2646). La Kette der Stunde se lisait pendant que l'app s'ouvre ; le lien est tombé à 06:26 avec l'ancienne image de démarrage (c1aa60c1260).
- Utilisé par le serveur, pas par un écran : `statistik/lohnServer1224.js` (fonction `lohnkosten-rechnen`).
- Portes de module, sans contenu à eux : `lohn/index.js`, `statistik/index.js`. Les écrans prennent les fichiers directement.
- Mesures et preuves, sans rien à montrer : `zwillingRegler/abdeckungSignaleGlocke.js`, `ankerEntscheid.js`, `verhalten/faehigkeiten.js` (scripts/zwilling).
- Lohn, étalon des essais : `stundenzettelRegel.js` (la règle des feuilles, contre laquelle la paie est vérifiée), `nachweisGrundzeile.js`. Outils d'une seule fois : `lnAbgleichVergleich.js` (avant / après septembre et octobre), `vertragVerlaufNachtrag.js`. Pas de changement de paie sans le Chef.

## Z1, 25.12. : les trois fichiers de audit et tagesbericht
- `tagesbericht/kommAutopilot.js` : **branché** avec la carte « Kommunikation » (2ed8dfa9190).
- `tagesbericht/verteilungDienst.js` : remplacé. Il servait la carte « Verteilung übernehmen », retirée exprès le 13.12. (73e24ccd275, clé zwilling:alt_rueckbau_1213) ; seul un essai l'ouvre encore.
- `audit/index.js` : porte de module, sans contenu à lui. Les écrans du Audit sont ouverts directement.

## FONCTIONS-2 : src/lib, data, hooks, styles, legacy/nachApp (les 43 lus un par un, 25.12.)
Aucun de ces fichiers n'est un écran.

| Fichier | Ce que c'est |
|---|---|
| App.css, index.css | feuilles du modèle Vite de juillet, jamais montées ; remplacées par src/styles.js |
| styles/kopfPremium, styles/wochenplanPremium | habillages du 05.11., plus importés ; remplacés par styles/refonte |
| data/realtimeTabellen | ancien abonnement aux tables ; remplacé par lib/kanalstatus et les canaux d'aujourd'hui (vu dans le code, pas joué) |
| data/schalterEtatCible, data/stammdatenParitaet | contrôles en lecture seule pour les essais et les scripts, pas pour l'app |
| hooks/useAppStilDatei1223, useAppStilKritisch1221, lib/appStilLaden1223, legacy/nachApp, lib/depotTuer1225, lib/ohneNetz, lib/xlsxZellen | **branchés à la construction** (scripts/lib les met à la place d'un autre fichier) ; l'inventaire ne le voit pas |
| lib/dispo/kw41Loeschplan, wocheLeeren, wocheUmschluesseln ; lib/reparatur/r1 à r8 ; lib/planung/notizenWochenwechsel, personenIdentitaet ; lib/ketten/veraltet | **calcul des outils de réparation** lancés à la main (scripts/dispo, scripts/reparatur, scripts/qcm) ; un bouton dans l'app serait dangereux |
| lib/eingabePorten | essai qui lit le code (aucune saisie ne crie lettre par lettre) |
| lib/bugs947/seedAusgabe | contenu de l'ancien export HTML, l'export n'existe plus dans l'app |
| lib/demo/maquetteB1.demodata | données inventées d'une maquette |
| lib/kaskadeNachholen | vidé exprès le 06.11. (incident) ; remplacé par « Löschung unterbrochen – prüfen » |
| lib/maKennungen | SAP et Share-ID du Mitarbeiter ; remplacé par la carte de la Schicht (MaSchichtInfo), qui lit le plan |
| lib/dokument/impakt, lib/dokument/messung | 30, 60, 90 jours ; remplacés par « Nachweise, die vor einer geplanten Schicht ablaufen » et zwillingRegler/etape5/impakt |
| lib/zwilling/verdrahtung | enveloppe de verdrahtungKern, que les écrans lisent directement |
| lib/pflichten/index | porte d'entrée du registre ; les écrans importent ses fichiers directement |
| lib/huelle | dit si l'app tourne dans une enveloppe iOS ; pas encore d'enveloppe |
| lib/assistent/wissen/fragen/katalogListe1224, lib/assistent/ohrSaetze1224 | listes pour les modèles de S5 et de l'oreille (essais et entraînement) |
| lib/aufbewahrung | **branché le 25.12.** (4e88849f065, clé `stammdaten:aufbewahrung_1225`, éteinte) : Stammdaten, tout en bas, une ligne fermée ; 16 sortes de pièces, aucune durée fixée : c'est au Chef de les donner ; rien ne s'efface |
| lib/planMitteilung | **branché le 25.12.** (c7d40b3aa70, clé `planung:plan_ersetzt_ungelesen_1225`, éteinte). Annulé le 06.11. parce que l'ancien message devait aller dans un magasin neuf, refusé à la Disposition ; il reste maintenant dans le nouveau message : la raison ne tient plus. Joué dans l'app : deux envois, 23 messages avant, 15 après, l'ancien texte se relit |
| lib/stimme/lauteLager | **branché le 25.12.** (de2efa482e5, clé `josan:wily_ohne_netz_1225`, éteinte). Ce n'est pas une autre voix : c'est le programme des sons gardé sur l'appareil. Joué dans l'app, réseau coupé : éteinte, Wily se tait et le téléphone parle ; allumée, Wily parle, 0 appel. Clarté mesurée : Wily 12 mots faux sur 151, ancienne voix d'Android 5 sur 151 ; les voix d'aujourd'hui de Google et d'Apple n'ont pas pu être mesurées. À écouter : `captures/fonctions-2/sans-reseau-wily.mp3` et `sans-reseau-android-pico.mp3` |

### planspiel1215 (20) et planspielFassung (6), JUMEAU-2, 25.12.
| Fichier | Verdict |
|---|---|
| plan1222/stunde/organisation | **branché et joué** : la ville dit où les heures se perdent, par Abteilung, avec un bouton vers les cas ouverts. App f811519dc51, page c6822f1a630. Images `prets/bilder-JUMEAU-2/wo-chefin-*` (1440 et 390) |
| plan1222/simkern/regler | remplacé par `direkt/teile/einst_wirkung` (l'effet d'un réglage, dans « Einstellen » de la ville : « betrifft 29 Schichten diese Woche »). Image ersetzt-einst-1440.jpg |
| host/pupitre/lesenPur | remplacé par `host/pupitre/stopp`, ouvert par la Steuerung et par Autopilot › Rechte › « Echter Stopp je Bereich » : dix domaines, leur état, « Stopp » (lu à l'écran, pas pressé). Image ersetzt-stopp-1440.jpg |
| lesen/quellenStand | remplacé par `direkt/teile/quellen` et `direkt/nichtGelesen` (« Woher kommen die Daten? » : onze sources, leur heure, leur nombre). Image ersetzt-quellen-1440.jpg |
| einstellen/einfach1222/index | une porte de renvoi : les écrans ouvrent directement `OrtHier` et `montage` |
| dinge/index, heute/index, regler/teil, ville-passation/tor | portes de renvoi vides ou d'une ligne : l'app ouvre directement les fichiers derrière |
| inventar/bauen, heute/pruefen, les trois ville-module-*/inventar | outils : lancés par des scripts, pas un écran |
| les cinq `_probe`, `einfach1222/_welt` | données inventées des essais |
| direkt/autopilotWache | **à l'écran** : la page de la ville est bâtie avec lui (`seite/autopilot-wache.js`) |
| direkt/kern/lesen-seite | bâti dans le calcul de la page (`kern.js`) |
| direkt/kern/eingang | même chose pour la page |
| direkt/arbeiter/keinSchirm, keinVorbereiten | remplaçants posés à la construction du moteur |
| direkt/pruefung/gleicheZahl | outil de contrôle : le même chiffre partout |

MANQUE : les trois images des « remplacé par ».

## JUMEAU-3 : les 90 fichiers de v2, 25.12.
Comparés aux fichiers que l'app ouvre vraiment (tous les chemins suivis depuis src/main.jsx). « Image » : vu à l'écran ; le reste est lu dans le code.

**Rebranché (1)**

| Fichier | |
|---|---|
| `ansicht/rechnungen/rechnungenEcht.js` | contrôles des paiements dans la maison Finanzen (2d26a7b2352, images l58) |

**Portes de dossier et lecteurs de clé, sans contenu à eux ; les écrans ouvrent directement les fichiers derrière (37)**
`anschluss/index.js`, `anschluss/juges/index.js`, `arbeit/index.js`, `arbeit/schalter.js`, `audit1820/schalter.js`, `ausfuehrung/index.js`, `ausfuehrung/voreinstellung.js`, `autonomie/index.js`, `bildschirme/schalter.js`, `dossier/index.js`, `dossier/voreinstellung.js`, `gedaechtnis/index.js`, `gedaechtnis/voreinstellung.js`, `l0/index.js`, `messen/index.js`, `modell/index.js`, `modell/schalter1219.js`, `modell/schalterEbenen.js`, `modell/voreinstellung.js`, `personal/index.js`, `personal/schalter.js`, `personal/voreinstellung.js`, `propagation/index.js`, `propagation/voreinstellung.js`, `resilienz/index.js`, `ressourcen/aufenthalt1219/schalter.js`, `ressourcen/index.js`, `szenario/index.js`, `szenario/schalter.js`, `szenario/voreinstellung.js`, `teamUnterkunft1219/index.js`, `vergleich/index.js`, `vergleichng/schalter.js`, `versprechen/schalter.js`, `zeit/index.js`, `ziel/index.js`, `ziel/voreinstellung.js`

**Outils d'essai, jamais un écran (9)**

| Fichier | |
|---|---|
| `anschluss/mess/grosseWelt.js` | grande semaine inventée, pour mesurer la vitesse |
| `recette/beweise.js` | rapport d'essai |
| `recette/cssverdict/buendelnOhnePaie.mjs` | images sans la paie |
| `recette/cssverdict/paieNamen.mjs` | images sans la paie |
| `recette/werkzeug/recette-bericht.mjs` | rapport d'essai |
| `referenzen/knotenIo.js` | preuves du concept, script |
| `referenzen/referenzen20.js` | preuves du concept, script |
| `ziel/pruefen.js` | cherche les faux verdicts, script de rejeu |
| `ziel/weltBruecke.js` | compare les deux calculs, essai |

**Remplacés par ce que l'app ouvre aujourd'hui (36)**

| Fichier | |
|---|---|
| `ansicht/zwilling/zieleLageAbgleich1220.js` | Zwilling-Steuerung › Ziele montre déjà la perte entre deux étapes, l'écart au Soll en Std. et « noch nicht erfasst », avec la même semaine et les mêmes chiffres que la Lage (image l61) |
| `gedaechtnis/lesen/repli22/serverUhrEcht.js` | Lage › Zugänge und Server (images l60) |
| `gedaechtnis/lesen/repli22/einheitDoppeltEcht.js` | la base refuse le double véhicule et le double lit (essayé au banc) |
| `gedaechtnis/lesen/repli22/fahrzeugWegEcht.js` | supprimer un véhicule retire l'affectation (fuhrpark/repository) |
| `gedaechtnis/lesen/repli22/teilDossierEcht.js` | Grund exigé pour un deuxième véhicule ; lit manquant dans Unterkunft |
| `gedaechtnis/lesen/repli22/gemeinsam.js` | servait seulement ces quatre fichiers |
| `ansicht/exposition/expositionEcht.js` | dossier/segmente et resilienz/fragilitaet, que les écrans lisent |
| `audit1820/naechtePreis.js` | Unterkunft › Entscheidung (nuits et prix de toute la période) |
| `ziel/lesen/preise.js` | même endroit |
| `dossier/einsatzDossier.js` | le dossier « Warum? » (ansicht/dossierwarum) et dossier/graph |
| `dossier/warumSchema.js` | même dossier |
| `dossier/lesen/index.js` | anschluss/echt, la lecture réelle |
| `dossier/lesen/projekte.js` | même lecture |
| `dossier/lesen/unterkunft.js` | même lecture |
| `dossier/lesen/wochenplan.js` | même lecture |
| `ressourcen/lesen/bettenLesen.js` | même lecture |
| `ressourcen/lesen/bueroLesen.js` | resilienz/bueroEcht |
| `dossier/beziehungWortTor.js` | modell/audit54Tor |
| `gedaechtnis/kette.js` | gedaechtnis/lernenEcran1219 |
| `gedaechtnis/nachspielen.js` | écran Zeit, « Was man damals wusste » (zeitluecken1220/wissenAm) |
| `modell/ebenen.js` | les moteurs de chaque domaine portent chacun leur règle |
| `modell/fuenfGruende.js` | l0/regeln, ziel/gewinn et gedaechtnis/beweis, lus un par un |
| `modell/verstehen.js` | planspiel1215/host/lernen1221 |
| `l0/verdikte.js` | anschluss/gesamtEcht |
| `l0/personentagUhrzeit.js` | le plan refuse la même personne deux fois à la même heure ; repris dans personal/motor |
| `anschluss/personentagUhrzeitTor.js` | porte du précédent |
| `resilienz/betten.js` | ressourcen/betten |
| `resilienz/lesen/unterkunft.js` | ressourcen/betten |
| `resilienz/lesen/suchauftrag.js` | suchLinks dans ressourcen/lesen/werkzeuge |
| `resilienz/mobilitaet.js` | zwillingRegler/verhalten/fahrgemeinschaftZwilling |
| `ressourcen/kalenderTor.js` | ressourcen/doppelabzug1222 et bestand1219 (pas de double retrait), Fahrgemeinschaft pour les places |
| `resilienz/ruptur.js` | ville › Absicherung (resilienz/fragilitaet) |
| `szenario/aenderung.js` | « Drei Pläne » (zielPlan1224) |
| `szenario/equipe.js` | porte du précédent |
| `ziel/probe.js` | « Drei Pläne » et Absicherung |
| `vergleichng/texte.js` | vergleich/echt |

**Les sept derniers : chacun a son écran, ou une fonction plus neuve fait la même chose** (JUMEAU-3, 25.12., app 48085622d59, images prets/bilder-JUMEAU-3/l64-*)

| Fichier | Où c'est maintenant |
|---|---|
| `propagation/geldAuftrag.js` | **Annonce « Auftrag geändert »** : un Nachtrag passe à « genehmigt (Kunde) » dans Projekte, l'Einsatzleitung, la Fahrgemeinschaft et l'Unterkunft la reçoivent avec « Öffnen ». Storniert ou au Papierkorb : elle s'en va. La « facture corrigée » reste à la main |
| `propagation/signalEintraege.js` | **Les deux signaux partent.** « Als bereit gemeldet, war es nicht » : une Schicht dite « gelöst · geprüft » est relue et de nouveau ouverte ; « Öffnen » mène à la Schicht, l'annonce s'en va quand elle est réglée. « Machbarkeitsnachweis neu prüfen » : la réponse est moins bonne qu'avant ; le dossier dit « War heute um 10:10 „Bereit“ ». « Posten ohne Lösung » reste « Schicht ohne Ersatz » |
| `gedaechtnis/lektionSchalter.js` | **« Das habe ich gelernt », dans la Lage** : après douze semaines « Stimmt das noch? », boutons « Stimmt noch » et « Stimmt nicht mehr », « Rückgängig ». L'annonce va à la Teamleitung, qui a le droit de répondre. Le seuil par niveau est dans la Zwilling-Steuerung (« Neues Gesamt-Soll … übernehmen ») |
| `zeit/ablesung1219/ablesungDiff.js` | **Carte « Bestätigte Stunden dieser Woche »** dans Mein Tagesbericht (équipe) : ce qui a changé, Schicht par Schicht, « Ab jetzt neu vergleichen » et « Rückgängig » |
| `dossier/vorfall.js` | Déjà fait par plus neuf : une ligne par cause (« 25.12.2026 und 1 weiterer Fall ») dans la Lage et la ville (`planspielFassung/direkt/form/buendeln.js`), et un appui traite chaque chose une seule fois |
| `szenario/entwurf1219/entwurf.js` | Déjà fait par plus neuf : Zwilling-Steuerung, « Szenarien » : « Als Entwurf speichern », « Übernehmen », « Verwerfen » ; un plan changé depuis se dit avant « Übernehmen » |
| `ressourcen/aufenthalt1219/aufenthaltGrenze.js` | Déjà fait par plus neuf : maison Unterkunft de la ville, « Aufenthalt zu bestätigen » avec « Wohnt noch dort » / « Ist ausgezogen », sur tout le séjour |

## FONCTIONS-1, 25.12. : les fichiers de mes modules
| Fichier | Verdict |
|---|---|
| abschluss, antraege, koordination, notation, todo, zeitbefund : `index.js` | portes de module, sans contenu à elles ; les écrans ouvrent les fichiers directement |
| dispoteam/teamRail | remplacé par la barre de Team (Chats, Meldungen, Postfach, Aufgaben, Anträge, Anforderung, Anfragen) ; image 88 |
| bestaetigung/verdiktSetter | remplacé : `setWaState` de App.jsx rend maintenant lui-même le résultat de l'écriture (lu dans le code) |
| einsatzsteuerung/nachweisAnker | liste de repères pour les essais |
| ln/leistungszeitraumZuordnung | remplacé par « Postfach » de la Baustelle : LN, Rechnung et Tankbeleg sur toute la période, toutes semaines (`BaustellenPostfach`, lu dans le code, sans image) |
| zwillingNeu/kern/beispiel | données inventées des essais |
