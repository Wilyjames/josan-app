# C2-B — contre-vérification des branches c2-m…z (lot I116b, 19.12.2026)

Tête pose n : `reprise/pose-1218-n-essai` @5b7489ad20 (⊃ 1127c6eda2). 62 branches c2-m…z de §A.
I116 (C2-A) avait déjà rempli ces lignes dans LIVRAISON-COMPLETE.md (a25c066021) : **elles n'ont pas été modifiées**.
Ce fichier donne un second avis indépendant et signale les commits qu'aucune des deux voies (c2-integration, A-LIVRER §2) ne porte.

Méthode : (1) chaque commit hors n est attribué à la plus petite branche `reprise/c2-*` qui le contient (199 branches) ;
(2) on garde les commits `+` de `git cherry <n> <branche>` (patch-id) ; (3) pour chaque fichier src/ et supabase/, on teste
`git apply -R --check` (déjà dedans) puis `git apply --check` (manque, propre) sur un worktree de n, sinon conflit.
Paie : aucun commit propre de ces 62 branches ne touche un chemin de paie (vérifié par nom de chemin seulement, sans rien ouvrir).

## 1. Divergences avec I116 (à arbitrer par COORDINATION 2)

| branche | commits que ni c2-integration ni A-LIVRER §2 ne portent | fichiers | remarque |
|---|---|---|---|
| c2-zugang-c1-1219 | **2d20470384 df2bd606d5** (en plus de c6ed9a0a3b b663d4fc7a 3f90aad9e1) | zugangc1/ZugangC1Stil.jsx, schalter.js, bancs aus/planspiel | hors c2-integration ; c6ed9a0a3b en descend : sans eux, ZugangC1Stil.jsx manque sur n. Résolution de fusion : c2-stil-cle 3c916207e1 |
| c2-rouges-pose-n-1219 | **293dc7cde2 1b0bcb74f4 8642a057a3 73c87d6e8e** (+ 1e0ce3c49a docs t12) | pilot/plan.js (21 clés C1 au plan pilote), bancs pilot-173-174, warum-fahrten, maxalter | hors c2-integration ; 267d11c030 + 49f4fda782 s'annulent |
| c2-sens-essai-n-1219 | **5bfcb903e3 97cf805a8b** (en plus de 8af77792f2) | neubewertung/neuBewertung168.js, pilot/p3Messung.js ; banc doublon-strategie | hors c2-integration ; 4 conflits de sens (pilot-p3 5e motif, neuBewertung168 hors de zeit) |
| c2-rouges-essai-2-1219 | — | ziel/voreinstellung.js | e13d190143 = **même diff** que c2-seul-ziel-haus-1219 51f661bda0 (§A-quater, LIVRER) : ne pas livrer deux fois |
| c2-zyklus-pur-1219 | 3e786ffbc1 (commentaire audit12.js) | propagation/zyklus.js | 60c23b18fe (dans integration) est déjà résolu sur n par c2-seul-zyklus-couche 7d2cd7fc6b : **conflit prévu** au moment de fusionner integration, garder n |
| c2-relecture-c2-ecrans-ba1-1219 | — | audit104/HeuteZuerst.jsx | 80dcd56a6f (dans integration) est déjà sur n via c2-seul-audit-10-4 (#145) : **conflit prévu**, garder n |
| c2-reprise-profil-double-1219 | — | fiche | e6cbdb62ce : même patch-id déjà dans n → DÉJÀ DEDANS (I116 : via integration) |
| c2-rouges-poses-pures-1219 | — | hooks/useC2Quellen.js | accord avec I116 (LIVRER 2d4293adfa) ; 1 ligne d'écart avec n, à côté de c2-seul-defauts 3d3b1fbb41 |

Petits écarts sans risque : c2-pilot-validierung (C2-B : ABANDONNÉE, doublon de B K1 550000 ; I116 : DOCS/BANC) ;
c2-recette-n-plus et c2-relecture-delta-n (C2-B : DOCS-BANC ; I116 : ABANDONNÉE).

## 2. Verdicts C2-B, branche par branche

Le verdict « LIVRER » vaut cherry-pick -x de ces commits sur n **ou** passage par c2-integration, selon l'arbitrage ;
l'appartenance à c2-integration est notée « ∈I ».

| branche | verdict C2-B |
|---|---|
| c2-zugang-cle-n-1219 | **LIVRER** c269a4e2a3 (ansicht/zugang.js, stil.js, lage/stil.js, Teile.jsx, V2LageVoll.jsx, pilot/plan.js + bancs zugang) — applique propre sur 5b7489ad20 sauf fichenIndex.json/schalterManifest.json (à régénérer) ; = allumage n°48 |
| c2-zugang-c1-1219 | **LIVRER** 2d20470384 df2bd606d5 3f90aad9e1 b663d4fc7a c6ed9a0a3b (zugangc1/**, V2Dossier.jsx, V2LageVoll.jsx, Teile.jsx) — base pose m : conflits V2LageVoll/V2Dossier/fichenIndex, résolution prouvée dans c2-stil-cle-1219 3c916207e1 (fusion-zugang-c1-resolution.diff) |
| c2-stil-cle-1219 | **REMPLACÉE PAR** c2-zugang-cle-n-1219 c269a4e2a3 (même report de 7e1546c436 sur pose n, plus récent) ; garder 3c916207e1 (docs : résolution de fusion avec zugang-c1) |
| c2-solveur-reprise-1219 (∈I) | **LIVRER** b233e7a9f3 059a6eb9b8 3e1f7fa80c f305dd718c 5a385863f5 (personal/motor.js, perfSchalter.js, suchenSchnell.js, ziel/praeferenzRang.js, varianten.js, szenario/gesamt.js, modellRessourcen.js + bancs) — lots perdus F1+F13 ; gesamt.js en conflit sur 5b7489ad20 |
| c2-solveur-1219 (∈I) | **REMPLACÉE PAR** c2-solveur-reprise-1219 5a385863f5 (3e1f7fa80c, f305dd718c y sont) |
| c2-solveur-schnell-1219 (∈I) | **REMPLACÉE PAR** c2-solveur-reprise-1219 5a385863f5 (059a6eb9b8 y est) |
| c2-perf-1219 (∈I) | **REMPLACÉE PAR** c2-solveur-reprise-1219 5a385863f5 (WIP b233e7a9f3 repris par solveur-schnell) |
| c2-rouges-pose-n-1219 | **LIVRER** 293dc7cde2 1b0bcb74f4 dddd250cef 8642a057a3 85864e4dd9 73c87d6e8e 882827996b 1e0ce3c49a (pilot/plan.js, ressourcen/rueckkehr.js + bancs warum-fahrten, maxalter, signal-eintraege ; t12 ETAT-CIBLE) — 267d11c030 et son retrait 49f4fda782 s'annulent : ne pas prendre |
| c2-rouges-base-1219 (∈I) | **LIVRER** ef0ec17eb0 ab13ac3856 27a295e3e5 ab2b40aafe 8a9c38a39d 8ee063b7cc aaa9e835d5 7d5b2b27c1 21d98087b7 (pilot/plan.js, vergleich/echt.js, propagation/zyklus.js + bancs) — 7e1546c436 → c2-zugang-cle-n ; 99c5fc88e2 déjà dans la pose n via c2-seul-defauts 3d3b1fbb41 ; e6ac2b4ef4 = fiches de c2-integration ; zyklus.js à confronter à c2-seul-zyklus-couche (dans n) |
| c2-ziel-haus-1219 (∈I) | **LIVRER** 596e2e2bd6 (ansicht/haus/hausSchalter.js, inverse/strategieWelt.js, versprechen/versprechen.js, ziel/* + bancs ; choixWelt.js et inverse/reelWelt.js en conflit) — clé concept:v2_ziel_haus_1219 AUS ; correctif zielSucheEingestellt déjà en branche seule c2-seul-ziel-haus-1219 51f661bda0 |
| c2-pilot-branche-1219 (∈I) | **LIVRER** 00d2f3c3b2 (pilot/branche.js, ansicht/pilotbranche/**, V2Pilot.jsx en conflit + bancs) — sous concept:v2_pilot_1218 AUS |
| c2-pilot-p3-1219 | **LIVRER** cc7e048099 (pilot/p3Messung.js, pilot/branche.js, PilotBranche.jsx + banc) — après c2-pilot-branche ; 0f8d32e736 = note « interrompu » (docs, ne pas prendre) |
| c2-zwilling-reel-1219 (∈I) | **LIVRER** ba42524cac (ansicht/zwilling/reel.js, ReelModi.jsx, V2Zwilling.jsx, schalter.js + banc) — clé concept:v2_zwilling_reel_1219 AUS ; fichenIndex/schalterManifest à régénérer |
| c2-zwilling-graphe-1219 (∈I) | **LIVRER** 982d547d1b (ansicht/zwilling/graph.js, GraphKarte.jsx + bancs ; ReelModi.jsx/schalter.js en conflit) — après c2-zwilling-reel |
| c2-relecture-c2-ecrans-1219 (∈I) | **LIVRER** 73b0812c6d a855db0d46 9c44dfa2fa a3aadfe4dc 8c80448061 e382b6833b b1322a9c36 cb443739d7 (zwilling/graph.js, reel.js, GraphKarte.jsx, inverse/reelWelt.js, verantwortlich/KriseVerantwortlich.jsx, stammqualitaet/stammQualitaet.js, PilotBranche.jsx, audit104/erster.js + bancs) — après zwilling-reel, zwilling-graphe, pilot-branche ; 388ddb76b5 déjà dedans ; 8b4bae084a rapport docs |
| c2-relecture-c2-ecrans-ba1-1219 (∈I) | **REMPLACÉE PAR** c2-seul-audit-10-4-1219 bbe613d570 (HeuteZuerst.jsx = version c2 + B-A1, déjà dans la pose n) ; fichenIndex : c2-seul-audit-10-4-1219b 102cf1cfe6 |
| c2-relecture-c2-moteurs-1219 (∈I) | **LIVRER** 3e122dca24 ede8720085 (audit1820/naechtePreis.js, bilanzKontext.js + banc relecture-moteurs) — sous concept:v2_audit_18_20_1219 ; 2714651643 rapport docs |
| c2-zwei-tabs-c2-1219 (∈I) | **LIVRER** 3ad87d1cc7 (kanal/zweiTabs.js, einmal.js, chatEreignis.js + bancs) — clé concept:v2_zwei_tabs_c2_1219 ; dépend du lot chat-ereignis (c2-chat-ereignis) ; 336412efdb, 4b0bf31525 = commits de c2-integration |
| c2-montages-1219 (∈I) | **LIVRER** b64f7bc5ef (anschluss/QuellenBand.jsx : maxAlterFuer hors useMemo + 2 bancs) — F33 0b08af51ce déjà dans la pose n |
| c2-zyklus-pur-1219 (∈I) | **LIVRER** 3e786ffbc1 (propagation/audit12.js : commentaire seul, garde events-factures) — 60c23b18fe REMPLACÉ PAR c2-seul-zyklus-couche 7d2cd7fc6b (dans n) ; 1460a15aed 8cb343238d c3cf61b698 = commits de c2-integration |
| c2-relecture-sql-c2-1219 (∈I) | **LIVRER** c7795625ac (supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql + 2 bancs pglite) — rollback manquant de la migration 503600 |
| c2-paie-jsx-1219 (∈I) | **LIVRER** 20c064e1ea 7d58ed45e4 (ansicht/pilot/meineProfileRein.js, V2Pilot.jsx, banc keine-paie-jsx, _reinheitJsx.js ; kern/__tests__/reinheit.js en conflit) — garde (coupe V2Pilot→paie), n'automatise pas la paie ; 69fdb2e0c1 ccaea04456 907ad3d40c = docs |
| c2-sens-essai-n-1219 | **LIVRER** 5bfcb903e3 8af77792f2 97cf805a8b (neubewertung/neuBewertung168.js, pilot/p3Messung.js, pilot/plan.js + bancs) — après c2-pilot-p3 ; 477f40eaea dbf23086ef 8a4aa1023d = bases de bancs de l'essai N-PLUS (abandonné), à reprendre seulement si les bancs rougissent ; 16a26fc6fb déjà dedans ; reste docs |
| c2-rouges-essai-2-1219 | **REMPLACÉE PAR** c2-seul-ziel-haus-1219 51f661bda0 + c2-seul-einmal-1219 d4a4da78dc (correctifs seuls sur la pose n) ; 617eacbd16 a086a9024a = ESSAI-N-PLUS 2 (abandonné) |
| c2-reprise-profil-double-1219 (∈I) | **DÉJÀ DEDANS** e6cbdb62ce (même patch-id dans 5b7489ad20, fiche concept-v2-modell-1218) |
| c2-reprise-mutation-bancs-1219 | **REMPLACÉE PAR** c2-mutation-bancs-1219 09c96b00c3 (c66cbd69e7 = fusion seule dans c2-integration) |
| c2-pilot-validierung-1219 | **ABANDONNÉE** (interrompu, doublon de B K1 550000, aucune migration — e70ee156d4) |
| c2-patchs-langsam-1219 | **DOCS-BANC SEUL** 82d1efe7b0 2afa5af7ce — patchs P1,P2,P4,P5,P7 (docs, fichiers C1 : à poser par C1) + banc src/__tests__/c2-patchs-langsam-1219 à livrer avec eux |
| c2-patchs-en-chaine-1219 | **DOCS-BANC SEUL** 8742386ffa d22dca66a7 (chaîne des patchs c2 rejouée sur la pose n, docs) |
| c2-patchs-en-chaine-m-1219 | **REMPLACÉE PAR** c2-patchs-en-chaine-1219 d22dca66a7 (même chaîne, pose n au lieu de m) |
| c2-sicht-ma-pglite-1219 | **DOCS-BANC SEUL** 77aec727b6 (bancs sicht-ma-pglite + sicht-ma-n ; contient c2-sicht-ma-n) |
| c2-sicht-ma-n-1219 | **REMPLACÉE PAR** c2-sicht-ma-pglite-1219 77aec727b6 (b781c1299d y est, banc complété) |
| c2-sicht-ma-c2-1219 (∈I) | **DOCS-BANC SEUL** 6360975adf (banc sicht-ma-c2) ; 32089d5fb4 6f5dac7f27 = commits de c2-integration |
| c2-preuves-registre-n-1219 | **DOCS-BANC SEUL** 81362de58b (banc audit06-1219) 70aa71a330 0b50836aed (preuves, patch fiches) |
| c2-preuves-lignes-1219 (∈I) | **DOCS-BANC SEUL** c62acfac2c 7e1f4c007c (banc preuves-lignes + audit docs) ; 350bbf54a9 930e1dbdaa fb60f911a4 = commits de c2-integration |
| c2-rouges-poses-pures-1219 | **DOCS-BANC SEUL** 9f81ae4244 (banc app-ergaenzungen) ; 2d4293adfa useC2Quellen.js REMPLACÉ PAR c2-seul-defauts 3d3b1fbb41 (dans n) |
| c2-relecture-vague6-1219 | **DOCS-BANC SEUL** ade899d1e0 242b534943 e319c59dc6 (relecture + patch besoins/vague6/03 pour C1) |
| c2-rueckweg-fiches-1219 | **DOCS-BANC SEUL** 68fca61b00 642784811d (fiches docs/schalter c2, règle §2bis) — fiches à livrer |
| c2-recette-pose-n-1219 | **DOCS-BANC SEUL** fe47a2084c 4985ee2517 becdfdeb28 (banc recette pose n) |
| c2-recette-n-plus-1219 | **DOCS-BANC SEUL** 40b1b73db8 8dd2eedc7f (recette visuelle, docs) |
| c2-recette-an-1219 | **DOCS-BANC SEUL** 15207b130d 41b2789459 8ac46e10ac (banc chromium « tout AN ») ; 8d813bc928 déjà dedans |
| c2-patch-bloquant-m-1219 | **DOCS-BANC SEUL** c8d92e5e63 4932e2de99 d1805cee7b (patchs pose m pour C1) |
| c2-signalplan-cles-1219 (∈I) | **DOCS-BANC SEUL** 1ef4e0853e (banc c2-cles-2bis + docs) |
| c2-relecture-delta-n-1219 | **DOCS-BANC SEUL** 2e03e0c140 (bancs it.fails relecture-delta-n) |
| c2-prod-l-chaine-1219 | **DOCS-BANC SEUL** f6f35ce866 (patchs prouvés sur la prod, docs) |
| c2-zwei-tabs-c1-1219 | **DOCS-BANC SEUL** bc79c01fcf cf6c788c13 (bancs deux onglets sur écrans C1) |
| c2-mutation-bancs-1219 (∈I) | **DOCS-BANC SEUL** 09c96b00c3 (17 bancs c2 renforcés, src/**/__tests__ seulement — à livrer avec leurs lots) |
| c2-maquette-1219 (∈I) | **DOCS-BANC SEUL** e0241b4161 (banc c2-maquette-choix) |
| c2-raccords-c1-1219 | **DOCS-BANC SEUL** 9c68d4e0bc (7 raccords pour C1, docs) |
| c2-patchs-sql-1219 | **DOCS-BANC SEUL** 1ed5362366 8854ee019e (patchs SQL F39/F40 pour C1, docs) |
| c2-patchs-pose-n-1219 | **DOCS-BANC SEUL** e038b136e6 (patchs R2, R3, F50 pour C1) |
| c2-r10-503600-1219 | **DOCS-BANC SEUL** e5598fdc15 (banc g6-inverse-gardes + R10) |
| c2-patchs-js-1219 | **DOCS-BANC SEUL** dfb7b7b663 88e7ef7af0 85cc069a49 317f31a0e4 9822f93cfb (patchs JS pour C1, docs) |
| c2-patch-nurselbst-1219 | **DOCS-BANC SEUL** 587771acaa a69aaedfac db6c35f13b (patch nurSelbst pour C1) |
| c2-relecture-pose-m-final-1219 | **DOCS-BANC SEUL** f43681aa06 (bancs relecture pose m) |
| c2-manifeste-v2-1219 | **DOCS-BANC SEUL** 9d47c1a84b 2cbe0c2900 (patchs manifeste pour C1) |
| c2-petits-correctifs-1219 | **DOCS-BANC SEUL** b7684880d0 (patch zielUebung.js pour C1) |
| c2-relecture-pose-n-1219 | **DOCS-BANC SEUL** 0697a99276 (4 bancs it.fails relecture pose n) |
| c2-relecture-migrations-m-1219 | **DOCS-BANC SEUL** 92e63d7935 (banc pglite migrations m) |
| c2-relecture-c1-pose-m-1219 | **DOCS-BANC SEUL** 339e7515dd (bancs it.fails pose m) |
| c2-relecture-c1-pose-l-1219 | **DOCS-BANC SEUL** 5bc46b40ed (bancs it.fails pose l) |
| c2-paie-garde-1219 (∈I) | **DOCS-BANC SEUL** 855d623a5d (banc paie-garde-graphe, sans ouvrir la paie) |
