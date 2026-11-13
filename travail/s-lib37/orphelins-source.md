# Fichiers SOURCE non atteints par le bundle de prod — liste (c) de M2.s-lib37, 13.11.2026
Base : m2/s-lib37-1113 (= ee18deeb2c + 01c). RIEN N'EST SUPPRIMÉ NI DÉPLACÉ avant le OUI écrit de M2.

## Méthode (preuve)
1. Graphe RÉEL du bundle de prod : `vite build` avec la config du dépôt, plus un greffon qui écrit `this.getModuleIds()` (adresses factices, sortie dans /tmp, dist/ intact). Résultat : 2649 modules atteints.
2. Fichiers suivis `src/**/*.{js,jsx,mjs,css}`, hors tests : 2086. Non atteints : **118**.
3. Pour chacun des 118 : un résolveur parcourt TOUT le dépôt (src, tests, scripts/, configs, index.html, outils werkzeug .cjs ; hors docs/AUTOPILOT et dist). Il lit les imports statiques et dynamiques, require, new URL, vi.mock, vi.importActual et les motifs import.meta.glob. Ensuite, pour les « rien trouvé » : git grep du nom (readFileSync(join("modules", x, "index.js")), chemins dans des chaînes, routes).
4. Fichiers protégés (BEWEIS, drehbuch, JOURS-BANC, JOUBAR, ORAKEL-*, WELT-DUMP, gate-sweep) : aucun candidat n'y est cité.

## A. À ARCHIVER (6) — aucun lecteur, ou débranché exprès
Proposition : `git mv` vers `archiv/src-orphelins-1113/<même chemin>`, avec une fiche ARCHIV.md (chemin d'origine, preuve, commande de retour). Bancs : build + garde des assets, et les tests de ma-design, maTeamB1, maTeamB2 et styles (design*, styles-zitate-verankert).
| fichier | preuve | proposition |
|---|---|---|
| `src/modules/ma-design/MaKopf.jsx` | seul importeur = HeuteVorschau.jsx (ci-dessus) ; 0 test | **ARCHIVER** |
| `src/modules/ma-design/vorschau/HeuteVorschau.jsx` | aperçu ; heuteSeed.js l.3 dit « que l'app n'importe pas » ; aucun outil ni test ne le monte | **ARCHIVER** |
| `src/modules/maTeamB1/__vorschau__/VTeamChatsSeedBreit.jsx` | aucun outil werkzeug, script ni test ne le cite | **ARCHIVER** |
| `src/modules/maTeamB2/__vorschau__/VGruppeInfoB.jsx` | aucun outil werkzeug, script ni test ne le cite | **ARCHIVER** |
| `src/styles/kopfPremium.js` | débranché par le propriétaire le 05.11 (breiteFein.js l.43 : « import retiré ») ; aucun lecteur | **ARCHIVER** |
| `src/styles/wochenplanPremium.js` | débranché le 05.11 (breiteFein.js l.45 : « import retiré ») ; aucun lecteur | **ARCHIVER** |

## B. Barils index.js sans aucun lecteur (16) — à trancher, reco GARDER
Ce sont les « portes publiques » des modules. La règle perf interdit de les importer (team-keine-barrels, ma-weg-direkt), donc personne ne les lit. Les archiver ne change rien au bundle. Les garder ne coûte rien. Je ne les archiverais que sur ton OUI explicite.
| fichier | preuve | proposition |
|---|---|---|
| `src/modules/anschlaege/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/assistent/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/audit/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/chat/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/dateien/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/datencenter/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/diagnose/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/dokumentation/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/fahrgemeinschaft/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/koordination/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/lohn/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md et un commentaire d'App.jsx (l.540, l.685 : « jamais par modules/lohn/index.js ») | **à trancher (reco : garder)** |
| `src/modules/notation/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/notifications/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/smart/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/statistik/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |
| `src/modules/todo/index.js` | baril de module ; aucun import (statique, dynamique, require, readFileSync, vi.mock) ; cité seulement dans des RAPPORT/.md | **à trancher (reco : garder)** |

## C. À GARDER (96) — un lecteur existe
| fichier | preuve | proposition |
|---|---|---|
| `src/App.css` | feuille lue par des outils CSS (l210-de-01-material-lage.json) | **garder** |
| `src/data/realtimeTabellen.js` | importé par 3 test(s), ex. src/__tests__/agenten-r06-das-entzogene-recht-wartet-auf-morgen.test.js | **garder** |
| `src/data/schalterEtatCible.js` | importé par 1 test(s), ex. src/__tests__/m2-t12/t12-etat-cible-pglite.test.js | **garder** |
| `src/data/stammdatenParitaet.js` | importé par 2 test(s), ex. src/__tests__/s04-stammdaten-paritaet-pglite.test.js | **garder** |
| `src/index.css` | feuille lue par des outils CSS (scripts/audit-w2/kv-tabellen-messen.mjs) | **garder** |
| `src/lib/audit/db-anforderungen.js` | importé par 1 test(s), ex. src/lib/audit/__tests__/g1-db-anforderungen.test.js | **garder** |
| `src/lib/aufbewahrung.js` | importé par 1 test(s), ex. src/lib/__tests__/g4-aufbewahrung-entfernt-nichts.test.js | **garder** |
| `src/lib/bugs947/seedAusgabe.js` | importé par 2 test(s), ex. src/__tests__/bugs947/l01/defaut-47-seed-ohne-geheimnisse.test.js | **garder** |
| `src/lib/d1Bereinigung.js` | importé par 2 test(s), ex. src/__tests__/qcm-los-d1/d1-bereinigung.test.js | **garder** |
| `src/lib/demo/maquetteB1.demodata.js` | importé par 1 test(s), ex. src/lib/demo/__tests__/b1-maquette-demo-nie-in-prod.test.js | **garder** |
| `src/lib/dispo/kw41Loeschplan.js` | importé par src/lib/dispo/wocheUmschluesseln.js (hors bundle : DEV, aperçu ou chaîne d'outils) ; 6 test(s) | **garder** |
| `src/lib/dispo/wocheLeeren.js` | importé par 2 test(s), ex. src/__tests__/woche-leeren-pglite.test.js | **garder** |
| `src/lib/dispo/wocheUmschluesseln.js` | importé par src/lib/dispo/wocheLeeren.js (hors bundle : DEV, aperçu ou chaîne d'outils) ; 3 test(s) | **garder** |
| `src/lib/dokument/impakt.js` | importé par 1 test(s), ex. src/modules/datencenter/__tests__/k3-veillieren-und-vorausschauen.test.js | **garder** |
| `src/lib/dokument/messung.js` | importé par 2 test(s), ex. src/modules/datencenter/__tests__/k3-die-messung-auf-einem-benannten-korpus.test.js | **garder** |
| `src/lib/eingabePorten.js` | importé par 1 test(s), ex. src/__tests__/wortlaut-249-keine-eingabe-schreit-buchstabenweise.test.js | **garder** |
| `src/lib/fitElba/bereinigen.js` | importé par 2 test(s), ex. src/__tests__/bugs947/l14/MEDIUM-lib.test.js | **garder** |
| `src/lib/huelle.js` | importé par 1 test(s), ex. src/modules/lohn/__tests__/k3-lohn-15-m1-k3-k4.test.js | **garder** |
| `src/lib/kaskadeNachholen.js` | importé par 3 test(s), ex. src/lib/__tests__/hotfix-kaskade-la-cascade-ouverte-ne-repart-jamais-seule.test.js | **garder** |
| `src/lib/ketten/kontext.js` | importé par 1 test(s), ex. src/lib/ketten/__tests__/s3-unite-eine-kette-schlaegt-vor.test.js | **garder** |
| `src/lib/maKennungen.js` | importé par 1 test(s), ex. src/lib/__tests__/sim5-sap-share-aus-dem-wochenplan.test.js | **garder** |
| `src/lib/pflichten/index.js` | importé par 14 test(s), ex. src/__tests__/l-revue-d-1111/kandidat1-schein-titel-wort.test.js | **garder** |
| `src/lib/planMitteilung.js` | importé par 1 test(s), ex. src/__tests__/lenteur-0611/l5a-plan-ersetzt.test.js | **garder** |
| `src/lib/planWocheArchiv.js` | importé par 1 test(s), ex. src/__tests__/t21/plan-woche-archiv-client.test.js | **garder** |
| `src/lib/reparatur/r1Glocken.js` | importé par 1 test(s), ex. src/__tests__/reparatur-r1-pglite.test.js | **garder** |
| `src/lib/reparatur/r2Stammdaten.js` | importé par 2 test(s), ex. src/__tests__/reparatur-r2-name-pglite.test.js | **garder** |
| `src/lib/reparatur/r3Dokumente.js` | importé par 1 test(s), ex. src/__tests__/reparatur-r3-pglite.test.js | **garder** |
| `src/lib/reparatur/r4Audit.js` | importé par 2 test(s), ex. src/__tests__/reparatur-r4-aufgeben-pglite.test.js | **garder** |
| `src/lib/reparatur/r5DispoNamen.js` | importé par 1 test(s), ex. src/__tests__/reparatur-r5-dispo-namen-pglite.test.js | **garder** |
| `src/lib/reparatur/r6Verlauf.js` | importé par 2 test(s), ex. src/__tests__/l-revue-d-1111/kandidat6-r6-kurzid-praefix.test.js | **garder** |
| `src/lib/reparatur/r7IstMaId.js` | importé par 1 test(s), ex. src/__tests__/r7-ist-maid-pglite.test.js | **garder** |
| `src/lib/reparatur/r8Testkonten.js` | importé par 1 test(s), ex. src/__tests__/reparatur-r8-testkonten-pglite.test.js | **garder** |
| `src/modules/abschluss/index.js` | importé par 1 test(s), ex. src/modules/statistik/__tests__/agenten-phase2-lohn-s59-zwei-schloesser-und-fuenf-posten.test.js | **garder** |
| `src/modules/antraege/index.js` | importé par 1 test(s), ex. src/__tests__/agenten-konf2-S38-die-prokura-des-tauschs.test.js | **garder** |
| `src/modules/assistent/anker.js` | importé par src/modules/assistent/index.js (hors bundle : DEV, aperçu ou chaîne d'outils) ; 1 test(s) | **garder** |
| `src/modules/datencenter/antworten.js` | importé par 1 test(s), ex. src/lib/dokument/__tests__/k3-retrouver-mit-den-woertern-des-hauses.test.js | **garder** |
| `src/modules/demo/maB3Palette.js` | importé par src/modules/maB3/seedPalette.maB3.js (hors bundle : DEV, aperçu ou chaîne d'outils) ; 7 test(s) | **garder** |
| `src/modules/dispoteam/components/TeamPushHinweis.jsx` | importé par 2 test(s), ex. src/__tests__/team-3css/team-3css.test.jsx | **garder** |
| `src/modules/dispoteam/teamRail.js` | importé par 2 test(s), ex. src/modules/anforderungen/__tests__/dispo-anforderungen.test.jsx | **garder** |
| `src/modules/einsatzsteuerung/nachweisAnker.js` | importé par 1 test(s), ex. src/__tests__/s1.nachweis-schirm.test.js | **garder** |
| `src/modules/erfahrung/anker.js` | importé par 1 test(s), ex. src/modules/erfahrung/__tests__/s6-erfahrung-karte-rendu.test.jsx | **garder** |
| `src/modules/fuhrpark/components/TeamFahrzeuge.jsx` | importé par 1 test(s), ex. src/modules/fuhrpark/__tests__/ba05-terrain-team-fahrzeuge.test.js | **garder** |
| `src/modules/fuhrpark/index.js` | importé par 1 test(s), ex. src/legacy/__tests__/lot-abw-fuhrpark-03-der-schirm-las-nur-den-spiegel.test.js | **garder** |
| `src/modules/fuhrpark/teamFahrzeuge.js` | importé par src/modules/fuhrpark/components/TeamFahrzeuge.jsx (hors bundle : DEV, aperçu ou chaîne d'outils) ; 1 test(s) | **garder** |
| `src/modules/ketten/index.js` | lu par un test : fn-kette-abbrechen-wiederholen.test.js | **garder** |
| `src/modules/kraftstoff/index.js` | importé par 1 test(s), ex. src/modules/unterkunft/__tests__/k305-die-quellen-die-niemand-erzeugte.test.js | **garder** |
| `src/modules/lohn/lnAbgleichVergleich.js` | importé par 6 test(s), ex. src/modules/lohn/__tests__/ln-abgleich-ausgleich-bereits-ausgezahlt.test.js | **garder** |
| `src/modules/lohn/nachweisGrundzeile.js` | importé par 1 test(s), ex. src/modules/lohn/__tests__/r35-g1-zeilen-ergeben-gesamt.test.js | **garder** |
| `src/modules/ma-design/MaLage.jsx` | importé par 1 test(s), ex. src/modules/maDesign2/__tests__/mq2-heute-lage.test.jsx | **garder** |
| `src/modules/ma-design/MaWeitereSchichten.jsx` | importé par 1 test(s), ex. src/modules/maDesign2/__tests__/mq2-heute-weitere-schichten.test.jsx | **garder** |
| `src/modules/ma-design/seedPalette.heute.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 4 test(s) | **garder** |
| `src/modules/ma-design/vorschau/heuteSeed.js` | importé par src/modules/ma-design/vorschau/HeuteVorschau.jsx (hors bundle : DEV, aperçu ou chaîne d'outils) ; 8 test(s) | **garder** |
| `src/modules/ma-profil/seedPalette.profil.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 3 test(s) | **garder** |
| `src/modules/maB3/seedPalette.maB3.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 3 test(s) | **garder** |
| `src/modules/maDesign2/index.js` | importé par 3 test(s), ex. src/modules/maDesign2/__tests__/mq2-keine-px.test.js | **garder** |
| `src/modules/maDesign2/paletteVersen.js` | DEV seulement : App.jsx l.1458 : import dynamique sous import.meta.env.DEV | **garder** |
| `src/modules/maDesign2/seedPalette.chat.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 4 test(s) | **garder** |
| `src/modules/maDesign2/seedPalette.plan.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 17 test(s) | **garder** |
| `src/modules/maDesign2/seedPalette.stunden.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 15 test(s) | **garder** |
| `src/modules/maDesign2/seedPalette.tank.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 1 test(s) | **garder** |
| `src/modules/maTabbar/seedPalette.maTabbar.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) | **garder** |
| `src/modules/maTabbarB2/demoDaten.js` | importé par src/modules/maTeamB2/seedPalette.maTeamB2.js (hors bundle : DEV, aperçu ou chaîne d'outils) | **garder** |
| `src/modules/maTeamB1/__vorschau__/VDispoFadenPlan.jsx` | aperçu monté par un outil : src/modules/maTeamB1/werkzeug/fil-premium.cjs | **garder** |
| `src/modules/maTeamB1/__vorschau__/VTeamChatsSeed.jsx` | aperçu monté par un outil : src/modules/maTeamB1/werkzeug/coque-team.cjs | **garder** |
| `src/modules/maTeamB1/__vorschau__/VTeamMaB1.jsx` | aperçu monté par un outil : src/modules/maTeamB1/werkzeug/sous-ecrans-recouvrement-app.cjs | **garder** |
| `src/modules/maTeamB1/__vorschau__/VTeamPush.jsx` | aperçu monté par un outil : src/modules/maTeamB1/werkzeug/tap-team.cjs | **garder** |
| `src/modules/maTeamB1/__vorschau__/VTeamSuche.jsx` | aperçu monté par un outil : src/modules/maTeamB1/werkzeug/tap-team.cjs | **garder** |
| `src/modules/maTeamB1/__vorschau__/VWeitereSchichten.jsx` | aperçu monté par un outil : heute-weitere-schichten.test.jsx (capture) | **garder** |
| `src/modules/maTeamB1/__vorschau__/monteIn.jsx` | aperçu monté par un outil : src/modules/maTeamB1/werkzeug/coque-team.cjs | **garder** |
| `src/modules/maTeamB1/paletteTeam.js` | DEV seulement : paletteLaden.js : import dynamique sous DEV | **garder** |
| `src/modules/maTeamB1/seedPalette.maTeamB1.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 5 test(s) | **garder** |
| `src/modules/maTeamB2/__vorschau__/VBrettB.jsx` | aperçu monté par un outil : heute-weitere-schichten.test.jsx (capture) | **garder** |
| `src/modules/maTeamB2/__vorschau__/VGruppeB.jsx` | aperçu monté par un outil : heute-weitere-schichten.test.jsx (capture) | **garder** |
| `src/modules/maTeamB2/__vorschau__/VSakraB.jsx` | aperçu monté par un outil : heute-weitere-schichten.test.jsx (capture) | **garder** |
| `src/modules/maTeamB2/seedPalette.maTeamB2.js` | chargé en DEV par import.meta.glob (ma-design/seedPalette.js l.95) ; lu par 6 test(s) | **garder** |
| `src/modules/material/index.js` | importé par 2 test(s), ex. src/modules/material/__tests__/n299-drei-schirme-schrieben-dieselbe-regel.test.js | **garder** |
| `src/modules/notifications/components/PushAufsHandy.jsx` | importé par 1 test(s), ex. src/__tests__/rappels-push/push-aufs-handy.test.jsx | **garder** |
| `src/modules/pflichten/anker.js` | importé par src/modules/pflichten/index.js (hors bundle : DEV, aperçu ou chaîne d'outils) ; 1 test(s) | **garder** |
| `src/modules/pflichten/index.js` | lu par un test : wortlaut-274-pflichten-schirm-rendu.test.js (readFileSync) + 3 tests l-revue-d / mod-pflichten | **garder** |
| `src/modules/phasec/anker.js` | importé par 1 test(s), ex. src/modules/phasec/__tests__/p2.phasec-anker.test.js | **garder** |
| `src/modules/pwa/ziehenZumAktualisieren.js` | importé par 1 test(s), ex. src/modules/pwa/__tests__/e5-app-komplett.test.js | **garder** |
| `src/modules/schale/anker.js` | importé par src/modules/schale/components/SeitenGruppe.jsx (hors bundle : DEV, aperçu ou chaîne d'outils) ; 1 test(s) | **garder** |
| `src/modules/schale/components/Mobbar.jsx` | importé par 1 test(s), ex. src/__tests__/mod-rev-navigation-1111/mobbar-mehr-aria.test.js | **garder** |
| `src/modules/schale/components/SchirmKopf.jsx` | importé par 1 test(s), ex. src/modules/schale/__tests__/mod-navigation-1111-pastille-illisible.test.js | **garder** |
| `src/modules/schale/components/SeitenGruppe.jsx` | cité par src/__tests__/p3.coque.test.js | **garder** |
| `src/modules/schale/gruppen.js` | importé par 3 test(s), ex. src/__tests__/bugs947/l02/S187-2.test.js | **garder** |
| `src/modules/schale/mobbar.js` | importé par src/modules/schale/components/Mobbar.jsx (hors bundle : DEV, aperçu ou chaîne d'outils) ; 2 test(s) | **garder** |
| `src/modules/schale/zaehler.js` | importé par src/modules/schale/components/SchirmKopf.jsx (hors bundle : DEV, aperçu ou chaîne d'outils) ; 2 test(s) | **garder** |
| `src/modules/smart/anker.js` | importé par src/modules/smart/index.js (hors bundle : DEV, aperçu ou chaîne d'outils) ; 3 test(s) | **garder** |
| `src/modules/statistik/istStunden.js` | importé par 1 test(s), ex. src/modules/statistik/__tests__/ba07-06-monat-ist-neben-plan.test.js | **garder** |
| `src/modules/todo/components/TeamAufgaben.jsx` | importé par 2 test(s), ex. src/modules/todo/__tests__/mod-todo-1111.test.jsx | **garder** |
| `src/modules/unterkunft/anker.js` | importé par 1 test(s), ex. src/modules/unterkunft/__tests__/k311-les-ancres-du-module.test.js | **garder** |
| `src/modules/unterkunft/index.js` | importé par 1 test(s), ex. src/modules/unterkunft/__tests__/k305-die-quellen-die-niemand-erzeugte.test.js | **garder** |
| `src/modules/verlauf/domaenen.js` | importé par 1 test(s), ex. src/__tests__/parcours-100-1111/p100-verlauf-bereiche-auf-deutsch.rouge.test.js | **garder** |
| `src/modules/verwaltung/index.js` | lu par un test : i2-das-kabel-in-app-jsx-e3-f1-w7.test.js l.178 (readFileSync) | **garder** |
| `src/modules/zeitbefund/index.js` | importé par 1 test(s), ex. src/modules/zeitbefund/__tests__/z1-befehle-eine-tuer-eine-matrix.test.js | **garder** |

