# C2-B — contre-vérification des branches c2-m…z (lot I116b, 19.12.2026)

Tête pose n : `reprise/pose-1218-n-essai` @5b7489ad20 (⊃ 1127c6eda2). 62 branches c2-m…z de §A.
I116 (C2-A) avait déjà rempli ces lignes dans LIVRAISON-COMPLETE.md (a25c066021) : **elles n'ont pas été modifiées**.
Ce fichier donne un second avis indépendant et signale les commits qu'aucune des deux voies (c2-integration, A-LIVRER §2) ne porte.

Méthode : (1) chaque commit hors n est attribué à la plus petite branche `reprise/c2-*` qui le contient (199 branches) ;
(2) on garde les commits `+` de `git cherry <n> <branche>` (patch-id) ; (3) pour chaque fichier src/ et supabase/, on teste
`git apply -R --check` (déjà dedans) puis `git apply --check` (manque, propre) sur un worktree de n, sinon conflit.
Paie : aucun commit propre de ces 62 branches ne touche un chemin de paie (vérifié par nom de chemin seulement, sans rien ouvrir).

## 0. ENTRÉE I136 — c2-integration-1219 @16d58517dd découpée par lot (mesuré sur la tête n @940486de62)

90 commits d'integration absents de n (patch-id, `git cherry`), chacun attribué à la **plus petite** branche `reprise/c2-*` qui le contient.
Lots triés de la plus petite branche à la plus grande ; dans un lot, commits dans l'ordre chronologique = ordre de cherry-pick -x.
État par fichier sur un worktree de n : colonne in = nb de fichiers déjà dedans (apply -R) ; **M** = manque, s'applique propre ; **C** = conflit (fichenIndex/schalterManifest : régénérer par leurs scripts).
« C2-INTEGRATION : … » = ajustement écrit pendant l'intégration (bases de bancs) : le prendre avec le lot qui le porte. Aucun chemin de paie (vérifié par nom, sans ouvrir).

| # | lot (branche, nb commits hors n) | commits (ordre) | code src/supabase hors bancs | bancs / registres | in |
|---|---|---|---|---|---|
| 1 | c2-audit-reste-1219 (1) | 6fc8265c8a | 6fc8265c8a: C:v2/ansicht/V2Vergleich.jsx M:v2/ansicht/berichtZeile.jsx M:v2/ansicht/terrain/V2TerrainLeitung.jsx C:v2/ansicht/terrain/V2TerrainMa.jsx M:v2/auditreste/reste.js M:v2/auditreste/schalter.js | M:audit-reste-1219.test.jsx C:fichenIndex.json | 1 |
| 2 | c2-langue-1219 (1) | 6697356a37 | 6697356a37: M:v2/pilot/profilSchalter.js | — | 1 |
| 3 | c2-maquette-1219 (1) | e0241b4161 | — | M:c2-maquette-choix.test.jsx | 0 |
| 4 | c2-montages-1219 (1) | b64f7bc5ef | b64f7bc5ef: M:v2/anschluss/QuellenBand.jsx | M:maxalter-band-1219.test.js M:maxalter-heiss-1219-browser.test.jsx | 0 |
| 5 | c2-paie-garde-1219 (1) | 855d623a5d | — | M:paie-garde-graphe-1219.test.js | 0 |
| 6 | c2-perf-1219 (1) | b233e7a9f3 | b233e7a9f3: M:v2/personal/motor.js M:v2/personal/perfSchalter.js M:v2/personal/suchenSchnell.js M:v2/szenario/gesamt.js | — | 0 |
| 7 | c2-ecran-choix-1219 (2) | 7121bcc1ab a12d5ca8f6 | 7121bcc1ab: C:v2/ansicht/choix/Choix.jsx C:v2/ansicht/choix/choixWelt.js C:v2/szenario/anfrageTor.js | M:ecran-choix-1219.test.jsx M:faisable-1219.test.js | 0 |
| 8 | c2-zwilling-reel-1219 (2) | ba42524cac | ba42524cac: M:v2/ansicht/zwilling/ReelModi.jsx M:v2/ansicht/zwilling/V2Zwilling.jsx M:v2/ansicht/zwilling/reel.js M:v2/ansicht/zwilling/schalter.js | M:zwilling-reel-1219.test.jsx C:fichenIndex.json C:schalterManifest.json | 0 |
| 9 | c2-bestaetigung-verantwortlich-1219 (3) | 4b0bdb5411 eac8cb39c6 ed3e45d052 | 4b0bdb5411: C:v2/ansicht/krise/KriseChronik.jsx M:v2/ansicht/krise/KriseVerantwortlich.jsx M:v2/ansicht/krise/verantwortlich.js<br>eac8cb39c6: C:v2/ansicht/krise/KriseChronik.jsx C:v2/ansicht/verantwortlich/KriseVerantwortlich.jsx | M:bestaetigung-verantwortlich-1219-chromium.test.js M:bestaetigung-verantwortlich-1219.test.jsx C:fichenIndex.json C:bestaetigung-verantwortlich-1219-chromium.test.js C:bestaetigung-verantwortlich-1219.test.jsx | 1 |
| 10 | c2-pilot-branche-1219 (3) | 00d2f3c3b2 | 00d2f3c3b2: C:v2/ansicht/pilot/V2Pilot.jsx M:v2/ansicht/pilotbranche/PilotBranche.jsx M:v2/pilot/branche.js | M:pilot-branche-1219.test.jsx M:pilot-1218.test.js M:population-1219.test.js C:vergleich-r11-1219.test.js | 0 |
| 11 | c2-solveur-schnell-1219 (3) | 059a6eb9b8 | 059a6eb9b8: M:v2/personal/motor.js | M:suchen-schnell-1219.test.js C:fichenIndex.json C:schalterManifest.json | 0 |
| 12 | c2-zwilling-graphe-1219 (3) | 982d547d1b | 982d547d1b: M:v2/ansicht/zwilling/GraphKarte.jsx C:v2/ansicht/zwilling/ReelModi.jsx M:v2/ansicht/zwilling/graph.js C:v2/ansicht/zwilling/schalter.js | M:zwilling-graphe-1219-chromium.test.js M:zwilling-graphe-1219.test.jsx C:fichenIndex.json C:schalterManifest.json | 0 |
| 13 | c2-audit-10-4-1219 (4) | f1722ea7a4 f66f78b5fa 4ba33dd918 | f1722ea7a4: C:v2/audit104/HeuteZuerst.jsx C:v2/audit104/erster.js<br>f66f78b5fa: C:v2/audit104/HeuteZuerst.jsx<br>4ba33dd918: C:v2/audit104/HeuteZuerst.jsx | C:audit-10-4.test.jsx C:fichenIndex.json C:schalterManifest.json C:audit-10-4.test.jsx | 4 |
| 14 | c2-inverse-reel-1219 (4) | 221143c4ed | 221143c4ed: C:v2/ansicht/inverse/InverseEcht.jsx C:v2/ansicht/inverse/reelWelt.js | C:inverse-reel-1219.test.jsx C:fichenIndex.json C:schalterManifest.json | 4 |
| 15 | c2-fristen-fragil-1219 (5) | 2915a75237 a6f77b358c | 2915a75237: C:v2/ansicht/V2Krise.jsx M:v2/ansicht/fristen/V2Fristen.jsx M:v2/ansicht/fristen/fristenBild.js M:v2/ansicht/fristen/fristenHost.jsx M:v2/ziel/hausregeln.js | M:fristen-8-3-8-4-1219.test.jsx M:_kreuzWelt.js M:kreuz-8-1-1219.test.js C:fichenIndex.json C:vertretung-pglite.test.js | 0 |
| 16 | c2-relecture-c2-ecrans-ba1-1219 (5) | 80dcd56a6f | 80dcd56a6f: C:v2/audit104/HeuteZuerst.jsx | M:relecture-audit104-1219.test.jsx | 0 |
| 17 | c2-abwaegung-rang-1219 (6) | 77bbaba382 | 77bbaba382: C:v2/ansicht/choix/choixWelt.js C:v2/ansicht/inverse/reelWelt.js | C:_zwillingEchtP.js C:doublon-strategie-1219.test.js C:fichenIndex.json | 5 |
| 18 | c2-solveur-1219 (6) | 3e1f7fa80c f305dd718c | 3e1f7fa80c: M:v2/ziel/praeferenzRang.js M:v2/ziel/varianten.js<br>f305dd718c: C:v2/szenario/gesamt.js M:v2/szenario/modellRessourcen.js | M:varianten-alt.js M:praeferenz-rang-1219.test.js M:modell-ressourcen-1219.test.js | 0 |
| 19 | c2-ziel-haus-1219 (11) | 596e2e2bd6 | 596e2e2bd6: C:v2/ansicht/choix/choixWelt.js M:v2/ansicht/haus/hausSchalter.js C:v2/ansicht/inverse/reelWelt.js M:v2/ansicht/inverse/strategieWelt.js M:v2/versprechen/versprechen.js M:v2/ziel/gewinn.js M:v2/ziel/probe.js M:v2/ziel/rahmen.js M:v2/ziel/strategie.js | M:fragilitaet-fahrzeug-1219.test.js M:ziel-haus-1219.test.js M:versprechen-1219.test.js C:kreuz-8-1-1219.test.js M:rahmen-audit08-1219.test.js C:fichenIndex.json | 0 |
| 20 | c2-zwei-tabs-c2-1219 (33) | 336412efdb 4b0bf31525 3ad87d1cc7 | 3ad87d1cc7: M:v2/kanal/chatEreignis.js M:v2/kanal/einmal.js M:v2/kanal/zweiTabs.js | M:liste-karte-1219.test.jsx M:zwei-tabs-c2-1219.test.js C:zwei-tabs-c2-server-1219-pglite.test.js | 0 |
| 21 | c2-sicht-ma-c2-1219 (39) | 32089d5fb4 6f5dac7f27 6360975adf | — | C:ziel-haus-1219.test.js M:sicht-ma-c2.test.jsx | 0 |
| 22 | c2-403-c2-1219 (41) | 2b5c9fdf2c 724161ea8f 7d1e2cfca2 | 2b5c9fdf2c: M:v2/ansicht/zwilling/BueroEcht.jsx C:v2/ansicht/zwilling/ReelModi.jsx M:v2/ansicht/zwilling/bueroTor.js | M:zwilling-403-c2-1219.test.jsx | 0 |
| 23 | c2-relecture-c2-moteurs-1219 (45) | ede8720085 3e122dca24 2714651643 | 3e122dca24: M:v2/audit1820/bilanzKontext.js M:v2/audit1820/naechtePreis.js | M:relecture-moteurs-1219.test.js C:relecture-moteurs-1219.test.js | 0 |
| 24 | c2-relecture-c2-ecrans-1219 (52) | 73b0812c6d e382b6833b 9c44dfa2fa b1322a9c36 8c80448061 a3aadfe4dc a855db0d46 8b4bae084a 388ddb76b5 cb443739d7 | 73b0812c6d: C:v2/ansicht/zwilling/graph.js C:v2/ansicht/zwilling/reel.js<br>e382b6833b: C:v2/ansicht/pilotbranche/PilotBranche.jsx<br>9c44dfa2fa: C:v2/ansicht/inverse/reelWelt.js<br>b1322a9c36: M:v2/audit104/erster.js<br>8c80448061: M:v2/stammqualitaet/stammQualitaet.js<br>a3aadfe4dc: C:v2/ansicht/verantwortlich/KriseVerantwortlich.jsx<br>a855db0d46: C:v2/ansicht/zwilling/GraphKarte.jsx | M:relecture-graphe-1219.test.jsx M:relecture-pilot-branche-1219.test.jsx M:relecture-audit104-1219.test.jsx M:relecture-stammqualitaet-1219.test.jsx M:stammqualitaet-1219.test.jsx M:relecture-verantwortlich-fokus-1219-chromium.test.js M:relecture-graphe-fokus-1219-chromium.test.js | 3 |
| 25 | c2-zyklus-pur-1219 (60) | 8cb343238d c3cf61b698 1460a15aed 60c23b18fe 3e786ffbc1 | 60c23b18fe: M:v2/propagation/wirkungRegeln.js C:v2/propagation/zyklus.js<br>3e786ffbc1: C:v2/propagation/audit12.js | M:montages-c2-1219.test.jsx C:inverse-reel-1219.test.jsx M:c2-ressourcen-1219.test.js M:wirkung-regeln-1219.test.js | 0 |
| 26 | c2-rouges-base-1219 (84) | ef0ec17eb0 ab2b40aafe 7d5b2b27c1 27a295e3e5 99c5fc88e2 7e1546c436 ab13ac3856 21d98087b7 8ee063b7cc e6ac2b4ef4 8a9c38a39d aaa9e835d5 | ef0ec17eb0: C:v2/pilot/plan.js<br>27a295e3e5: C:v2/propagation/zyklus.js<br>99c5fc88e2: C:src/hooks/useC2Quellen.js<br>7e1546c436: C:v2/ansicht/Teile.jsx C:v2/ansicht/lage/V2LageVoll.jsx M:v2/ansicht/lage/stil.js M:v2/ansicht/stil.js M:v2/ansicht/zugang.js C:v2/pilot/plan.js<br>ab13ac3856: M:v2/vergleich/echt.js | M:pilot-ecran-1219.test.jsx M:pilot-173-174.test.js C:vergleich-r11-1219.test.js C:chiffres-einsatz-1215.test.jsx M:zyklus-1219.test.js C:chiffres-einsatz-1215.test.jsx C:zeit.test.js M:langsam-daumen-1219-chromium.test.js M:c2-zugang-1219-chromium.test.jsx M:zugang-1219.test.jsx C:schalterManife… | 1 |
| 27 | c2-relecture-sql-c2-1219 (88) | c7795625ac | c7795625ac: M:supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql | M:chat-ereignis-503600-pglite.test.js M:relecture-sql-c2-1219-pglite.test.js | 0 |
| 28 | c2-banc-croise-1219 (95) | 0e63348f06 43cd2fc7c9 | 0e63348f06: M:v2/szenario/kreuzRichter.js M:v2/ziel/suche.js M:v2/ziel/varianten.js M:v2/ziel/weltBruecke.js<br>43cd2fc7c9: C:v2/ansicht/haus/hausSchalter.js C:v2/szenario/kreuzRichter.js | M:_kreuzTirage.js M:banc-croise-8-1-1219.test.js C:fichenIndex.json M:banc-croise-an-1219.test.js C:banc-croise-8-1-1219.test.js C:kreuz-8-1-1219.test.js | 0 |
| 29 | c2-audit-revue-1219 (96) | 3d5b0e770f | — | M:audit-revue-1219.test.js | 0 |
| 30 | c2-mutation-bancs-1219 (96) | 09c96b00c3 | — | M:rechte-v2-1219.test.jsx M:strategie-gf-1219.test.jsx M:ecran-nutzen-1219.test.jsx C:zwilling-403-c2-1219.test.jsx M:chat-ereignis-1219.test.jsx M:chat-ereignis-503600-pglite.test.js M:einmal-1219.test.js M:nutzen-18-6.test.js M:audit06-1219.test.js M:chiffres-1219.test.js | 0 |
| 31 | c2-paie-jsx-1219 (100) | 7d58ed45e4 69fdb2e0c1 20c064e1ea ccaea04456 907ad3d40c | 20c064e1ea: M:v2/ansicht/pilot/V2Pilot.jsx M:v2/ansicht/pilot/meineProfileRein.js | M:keine-paie-jsx-1219.test.js C:reinheit.js M:_reinheitJsx.js C:keine-paie-jsx-1219.test.js M:meine-profile-rein-1219.test.js C:reinheit.js | 0 |
| 32 | c2-preuves-lignes-1219 (117) | 930e1dbdaa 350bbf54a9 fb60f911a4 c62acfac2c 7e1f4c007c | — | C:montages-c2-1219.test.jsx M:preuves-lignes-1219.test.js C:preuves-lignes-1219.test.js | 1 |
| 33 | c2-garde-hotes-1219 (121) | 0b46020f32 af98b42fdc 86f64c17fd | 0b46020f32: C:v2/pilot/plan.js | M:audit06-1219.test.js M:c2-garde-hotes-1219.test.js C:c2-garde-hotes-1219.test.js | 0 |
| 34 | c2-einmal-pur-1219 (122) | fc5adecbc5 | — | C:einmal-1219.test.js | 0 |
| 35 | c2-bancs-paie-coupe-1219 (123) | 0124fb722e | — | M:parcours-concept-4-1-4-2.test.js | 0 |
| 36 | c2-solveur-reprise-1219 (126) | 5a385863f5 | — | C:architektur-16-1-2.test.js C:audit-revue-1219.test.js M:reinheit.test.js | 0 |
| 37 | c2-signalplan-cles-1219 (157) | 1ef4e0853e | — | M:c2-cles-2bis-1219.test.js | 0 |
| 38 | c2-integration-1219 (165) | dfdbaf8962 99b794fd2d 16d58517dd | — | — | 0 |

Sujets :

- `6fc8265c8a` c2-audit-reste-1219 — v2 C2-AUDIT-RESTE (I8) : écarts restés ouverts des audits du compte 2 — 9 corrigés, clé concept:v2_audit
- `6697356a37` c2-langue-1219 — C2-LANGUE (I10) : contrôle de langue des chaînes affichées + 2 corrections c2
- `e0241b4161` c2-maquette-1219 — C2-FAISABLE-ROUGE (I51) : banc c2-maquette-choix — la scène allume aussi concept:v2_faisable_1219 (la carte
- `b64f7bc5ef` c2-montages-1219 — I22 (A) QuellenBand : maxAlterFuer() hors du useMemo, dans ses dépendances (remarque QUELLEN, F33)
- `855d623a5d` c2-paie-garde-1219 — C2-PAIE-GARDE (I11) : graphe d'import vers la paie sans ouvrir la paie, contrôle des 65 branches c2-*-1219, b
- `b233e7a9f3` c2-perf-1219 — WIP C2-PERF — pour le lot vitesse du compte 1, non livré
- `7121bcc1ab` c2-ecran-choix-1219 — C2-FAISABLE-ROUGE (I51) : l'écran choix passe par la porte du moteur de la demande (anfrageTor.js, clé conce
- `a12d5ca8f6` c2-ecran-choix-1219 — C2-FAISABLE-ROUGE (I51) : fiches — Rückweg de concept:v2_faisable_1219 (une porte, une exception nommée), 
- `ba42524cac` c2-zwilling-reel-1219 — F28 C2-ZWILLING-REEL : concept 10.3 Unternehmen et Karte du Digitaler Zwilling sur la lecture réelle (appStan
- `4b0bdb5411` c2-bestaetigung-verantwortlich-1219 — F37 C2-BESTAETIGUNG-VERANTWORTLICH (audit P lot P-C, concept 9.5 l. 694 / l. 821) : responsable par confirmati
- `eac8cb39c6` c2-bestaetigung-verantwortlich-1219 — F37 correctif COORD 2 : hors de ansicht/krise/** (zone interdite) — KriseChronik.jsx remis à l'octet, fichi
- `ed3e45d052` c2-bestaetigung-verantwortlich-1219 — F37 : patch du branchement KriseChronik pour la pose m (pose-1218-m, après P-B : la ligne useMemo a changé)
- `00d2f3c3b2` c2-pilot-branche-1219 — C2-PILOT-BRANCHE (F36 = audit §17 K2) : pilote 17.3/17.4 branché sur l'écran Pilot, en lecture, sous concep
- `059a6eb9b8` c2-solveur-schnell-1219 — F13 C2-SOLVEUR-SCHNELL : concept:v2_perf_1219 — kandidatPruefen mis en mémoire (personne × fonction × seg
- `982d547d1b` c2-zwilling-graphe-1219 — I13 C2-ZWILLING-GRAPHE : concept 10.3 Karte — le graphe SVG local (lieux, Unterkünfte, ressources, dépenda
- `f1722ea7a4` c2-audit-10-4-1219 — C2-AUDIT-10-4 (F35) : audit profond du concept §10.4 (Mein digitaler Zwilling pour le bureau) contre V2-MZ (v
- `f66f78b5fa` c2-audit-10-4-1219 — C2-AUDIT-10-4 (F35) PRÊT 2 : keine-paie vert — audit104/zielPur.js (copie sans import de zieleDerPeriode/zi
- `4ba33dd918` c2-audit-10-4-1219 — C2-AUDIT-10-4-SUITE (I28) : 4 remarques de la COORDINATION 1 (REPONSES 18.12 23:00) — R1 HeuteZuerst ne gard
- `221143c4ed` c2-inverse-reel-1219 — C2-INVERSE-REEL (I9) : concept 8.1 + 8.5 sur le plan réel déjà lu — nuit la plus tendue proposée au mand
- `2915a75237` c2-fristen-fragil-1219 — V2 C2-FRISTEN-FRAGIL : écran « Fristen und Fragilität » (concept 8.3, 8.4) sous Krise + banc croisé direc
- `a6f77b358c` c2-fristen-fragil-1219 — I22 (B) vertretung-pglite : liste NACH réparée (le « ] » final et les commentaires de fin de ligne)
- `80dcd56a6f` c2-relecture-c2-ecrans-ba1-1219 — C2-RELECTURE-C2-ECRANS B-A1 (voie relais) : HeuteZuerst.jsx mitFristTag pose datum = jour de Berlin de frist a
- `77bbaba382` c2-abwaegung-rang-1219 — C2-ABWAEGUNG-RANG (I19) : concept 8.2 — un seul ordre (rang82) pour la pesée et le rang affiché, clé conc
- `3e1f7fa80c` c2-solveur-1219 — C2-SOLVEUR lot F1 : préférences F4 dans le solveur commun (ziel/praeferenzRang.js), varianten.js derrière m
- `f305dd718c` c2-solveur-1219 — C2-SOLVEUR lot F1 (2) : n° d'inventaire et durée de trajet comme domaines de gesamtPruefen (szenario/modellR
- `596e2e2bd6` c2-ziel-haus-1219 — V2 C2-ZIEL-HAUS : appelants c2 du jumeau inversé → zielSucheHaus (concept 8.1, mêmes règles), clé concep
- `336412efdb` c2-zwei-tabs-c2-1219 — C2-INTEGRATION : liste-karte-1219 ② — base = hôte V2LageVoll de la vague sans liste-karte (c2-langue @669
- `4b0bf31525` c2-zwei-tabs-c2-1219 — C2-INTEGRATION : fiche audit-18-20 — Rückweg dit « app identique à l'octet » (exigé par c2-fichen/pruef
- `3ad87d1cc7` c2-zwei-tabs-c2-1219 — C2-ZWEI-TABS-C2 (F44) : méthode deux onglets (recette-r7-1218) sur les écritures c2 — chat → événement
- `32089d5fb4` c2-sicht-ma-c2-1219 — C2-INTEGRATION : ziel-haus-1219 — ansicht/zwilling/zielUebung.js (fichier du compte 1, p-audit-09-10-1218) e
- `6f5dac7f27` c2-sicht-ma-c2-1219 — C2-INTEGRATION : 7 fiches arrivées après c2-fichen mises au format de pruefen.mjs (Rückweg)
- `6360975adf` c2-sicht-ma-c2-1219 — C2-SICHT-MA (I26) : banc de la vue Mitarbeiter sur les ajouts c2 — aucune fuite, aucun correctif
- `2b5c9fdf2c` c2-403-c2-1219 — C2-403-C2 (I27) : scan 403/401 du front c2 + garde client zwilling_buero_offen_lesen
- `724161ea8f` c2-403-c2-1219 — F50 C2-403-RELANCE : nouveaux 403 de la pose n essai contre la pose m (3, compte 1, latents)
- `7d1e2cfca2` c2-403-c2-1219 — F50 : contre-épreuve --branche n-essai --gegen pose m (même conclusion)
- `ede8720085` c2-relecture-c2-moteurs-1219 — C2-RELECTURE-C2-MOTEURS (I25) : banc ROUGE (it.fails) — audit1820 naechtePreis centimes perdus (« 84 Nächt
- `3e122dca24` c2-relecture-c2-moteurs-1219 — C2-RELECTURE-C2-MOTEURS (I25) : correctifs sous concept:v2_audit_18_20_1219 — naechtePreis compte en centime
- `2714651643` c2-relecture-c2-moteurs-1219 — C2-RELECTURE-C2-MOTEURS (I25) : rapport docs/plan-1217/audit/RELECTURE-C2-MOTEURS.md — 2 bugs confirmés et 
- `73b0812c6d` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS B-G1 : graphe Zwilling — le filtre Tag/Dienst vaut aussi pour l'état, la Nächste Fo
- `e382b6833b` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS B-P1 : carte Pilot — la comparaison V1/V2 prend le jour de l'écran (même jour que l
- `9c44dfa2fa` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS B-I1 : Ziel suchen echter Plan — le lundi d'une semaine chargée est lu en heure de B
- `b1322a9c36` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS B-A1 : Heute zuerst — l'échéance d'une action V2 (frist de mzModell, jour de Berlin
- `8c80448061` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS B-S1 : Vom Büro zu erfassen — rien de lu → « Stammdaten: nicht gelesen (…) » e
- `a3aadfe4dc` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS B-V1 : Verantwortlich festlegen — au clavier, le choix d'une stelle ne fait plus tomb
- `a855db0d46` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS B-G2 : graphe Zwilling — Entrée sur un voisin ne fait plus tomber le focus sur <body
- `8b4bae084a` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS : rapport docs/plan-1217/audit/RELECTURE-C2-ECRANS.md (7 bugs confirmés et corrigés, 
- `388ddb76b5` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS : audit104/erster.js remis à l'octet de f66f78b5fa (règle V2-MZ, banc mz-audit104-121
- `cb443739d7` c2-relecture-c2-ecrans-1219 — C2-RELECTURE-C2-ECRANS : banc B-A1 déplacé sur reprise/c2-relecture-c2-ecrans-ba1-1219 (voie relais HeuteZue
- `8cb343238d` c2-zyklus-pur-1219 — C2-INTEGRATION : montages-c2-1219 ④ — base des hôtes = intégration juste avant montages (4b0bf31525) ; V
- `c3cf61b698` c2-zyklus-pur-1219 — C2-INTEGRATION : inverse-reel-1219 ① — « V2Vergleich inchangé » = identique à l'intégration juste ava
- `1460a15aed` c2-zyklus-pur-1219 — C2-INTEGRATION : c2-ressources-1219 — chemin de resilienz/modell.js découpé (lu, pas importé)
- `60c23b18fe` c2-zyklus-pur-1219 — C2-ZYKLUS-PUR (I32) : architektur-16-1-2 ④ VERT — propagation/zyklus.js n'importe plus ausfuehrung/wirkung
- `3e786ffbc1` c2-zyklus-pur-1219 — C2-ZYKLUS-PUR (2) : events-factures-1219 VERT sans relâcher la garde — propagation/audit12.js n'importait p
- `ef0ec17eb0` c2-rouges-base-1219 — C2-ROUGES-BASE (a) : pilot/plan.js — 21 clés C2 livrées après la vague 2 ajoutées à SCHLUESSEL (liste e
- `ab2b40aafe` c2-rouges-base-1219 — C2-ROUGES-BASE (e) vergleich-r11 : la garde « aucun import hors v2/vergleich » porte sur le code livré, pas
- `7d5b2b27c1` c2-rouges-base-1219 — C2-ROUGES-BASE (b) chiffres-einsatz-1215 : useC2Quellen comparé à la base après retrait exact des trois mor
- `27a295e3e5` c2-rouges-base-1219 — C2-ROUGES-BASE (c) architektur-16-1-2 : propagation/zyklus.js n'importe plus ausfuehrung/wirkung.js (règle 16
- `99c5fc88e2` c2-rouges-base-1219 — C2-ROUGES-BASE (d) lot6-konvergenz + zeit.test : useC2Quellen lit v2/kanal par un hôte v2/ansicht (règle de 
- `7e1546c436` c2-rouges-base-1219 — C2-ROUGES-BASE (e) warum-dossier-aus : les cibles 2.75rem de C2-ZUGANG / C2-LANGSAM derrière une clé AUS (co
- `ab13ac3856` c2-rouges-base-1219 — C2-ROUGES-BASE (g) sicht-1218 : v2/vergleich/echt.js n'importe plus anschluss/echt.js (une seule porte)
- `21d98087b7` c2-rouges-base-1219 — C2-ROUGES-BASE : fichenIndex.json régénéré par scripts/zwilling-fichen-index.mjs (fiche concept-v2-zugang-
- `8ee063b7cc` c2-rouges-base-1219 — C2-ROUGES-BASE : tafel-1219 ③, zeit.test et pilot-173 verts après la fusion d'INTEGRATION @6f5dac7f27
- `e6ac2b4ef4` c2-rouges-base-1219 — C2-INTEGRATION : fiches audit-12 et bestaetigung-verantwortlich au format de c2-fichen (Rückweg)
- `8a9c38a39d` c2-rouges-base-1219 — C2-ROUGES-POSE-N montages-c2-1219 ④ : retrait exact des lignes des autres lots (1058-c), QuellenBand sur la 
- `aaa9e835d5` c2-rouges-base-1219 — C2-ROUGES-POSE-N ma-optionen-1219 ④ : lignes des autres lots retirées en paires exactes (1058-c) ; MaHeute/
- `c7795625ac` c2-relecture-sql-c2-1219 — C2-RELECTURE-SQL-C2 (I35) : relecture adverse du SQL compte 2
- `0e63348f06` c2-banc-croise-1219 — V2 C2-BANC-CROISE (I37) : banc croisé direct ↔ inversé sur le même état de départ (concept 8.1), clé c
- `43cd2fc7c9` c2-banc-croise-1219 — V2 C2-BANC-CROISE (I37b) : aiguillage hausSchalter.js → zielSucheKreuz quand concept:v2_banc_croise_1219 est
- `3d5b0e770f` c2-audit-revue-1219 — C2-AUDIT-REVUE (I47) : 2e passe de l'audit profond sur c2-integration — 407 « ok » contrôlés (272 relus)
- `09c96b00c3` c2-mutation-bancs-1219 — C2-MUTATION-BANCS (I44) : 62 mutations, 17 faiblesses de 11 bancs c2 renforcées
- `7d58ed45e4` c2-paie-jsx-1219 — C2-PAIE-JSX (I40) : banc keine-paie-jsx-1219 (écrans .jsx V2 → paie) ; reinheit : options additives halt (j
- `69fdb2e0c1` c2-paie-jsx-1219 — C2-PAIE-JSX (I40) : rapport PAIE-JSX.md (chaînes .jsx → paie sur 3 têtes) et patch compte 1 prouvé (Lage 
- `20c064e1ea` c2-paie-jsx-1219 — C2-PAIE-JSX (I40) : reinheit.js rendu à la base ; voisin _reinheitJsx.js ; banc A/B par tuyau ; V2Pilot coup
- `ccaea04456` c2-paie-jsx-1219 — C2-PAIE-JSX (I40) : patchs compte 1 classés (1 sorties c2 faulKarte+supabaseKarte, 2 Lage T4, 9 keine-paie .j
- `907ad3d40c` c2-paie-jsx-1219 — C2-PAIE-JSX (I40) : PAIE-JSX.md §6, lignes d'import écrites « l. N » (fichiers d'autres têtes) — preuve
- `930e1dbdaa` c2-preuves-lignes-1219 — C2-INTEGRATION : zyklus-1219.test.js reste celui de ZYKLUS-PUR (zyklus.js gardé côté wirkungRegeln.js, la v
- `350bbf54a9` c2-preuves-lignes-1219 — C2-INTEGRATION : montages-c2-1219 ④ — V2LageVoll complétée par C2-ZUGANG comparée à ROUGES-BASE @7e154
- `fb60f911a4` c2-preuves-lignes-1219 — C2-INTEGRATION : fiche banc-croise — Rückweg au format **Rückweg** : (c2-fichen/pruefen), texte inchangé
- `c62acfac2c` c2-preuves-lignes-1219 — C2-PREUVES-LIGNES (I53) : 20 preuves fichier:ligne recalées dans AUDIT-08, 14-15, 18-20 ; banc preuves-lignes
- `7e1f4c007c` c2-preuves-lignes-1219 — C2-PREUVES-LIGNES (I53) 2e passage : 8 références de plus recalées (AUDIT-00-01, 08, 13, 14-15, 18-20) ; ba
- `0b46020f32` c2-garde-hotes-1219 — C2-INTEGRATION : plan pilote + clé concept:v2_banc_croise_1219 (fiche arrivée avec banc-croise) ; audit06 : 
- `af98b42fdc` c2-garde-hotes-1219 — C2-GARDE-HOTES (I57) : banc c2-garde-hotes-1219 — aucun hôte Supabase en plus dans un vrai build factice (e
- `86f64c17fd` c2-garde-hotes-1219 — C2-GARDE-HOTES (I57, consigne corrigée) : build factice avec TOUTES les VITE_SUPABASE_* à faux → 0 hôte r
- `fc5adecbc5` c2-einmal-pur-1219 — C2-EINMAL-PUR (I56) : einmal-1219 ne charge plus la paie (vi.mock de 3 maillons + garde registre), inventaire 
- `0124fb722e` c2-bancs-paie-coupe-1219 — C2-BANCS-PAIE-COUPE (I63) : parcours-concept coupé de la paie (+garde, 4 mutations rouges), 39 bancs classés
- `5a385863f5` c2-solveur-reprise-1219 — C2-SOLVEUR-REPRISE (I52) : F1 solveur + F13 solveur-schnell + audit-revue fusionnés sur c2-integration
- `1ef4e0853e` c2-signalplan-cles-1219 — C2-SIGNALPLAN-CLES (I65) : règle §2bis vérifiée sur les 51 clés du compte 2 — défaut AUS, fiche, Lohn/
- `dfdbaf8962` c2-integration-1219 — C2-INTEGRATION : INTEGRATION-FINAL.md généré par scripts/c2-integration/final.mjs (first-parent + bus PRETS
- `99b794fd2d` c2-integration-1219 — C2-INTEGRATION : final.mjs — le commit de l'inventaire lui-même n'est pas compté comme ajustement (--check
- `16d58517dd` c2-integration-1219 — C2-INTEGRATION : final.mjs — raisons des 4 lots « à préciser » (décision COORDINATION 2 : 168-appelant 

### 0.bis Lots c2-m…z HORS c2-integration, absents de n @940486de62 (à cherry-picker aussi)

| lot | commits (ordre) | état sur n | remarque |
|---|---|---|---|
| c2-zugang-cle-n-1219 | c269a4e2a3 | C (registres) | zugang.js absent de n ; régénérer fichenIndex/schalterManifest ; remplace 7e1546c436 (rouges-base, n°26) et c2-stil-cle 7a572aadc0 |
| c2-zugang-c1-1219 | 2d20470384 df2bd606d5 3f90aad9e1 b663d4fc7a c6ed9a0a3b | C | ZugangC1Stil.jsx absent de n ; base pose m ; résolution : c2-stil-cle 3c916207e1 fusion-zugang-c1-resolution.diff |
| c2-pilot-p3-1219 | cc7e048099 | C | après n°10 pilot-branche (pilot/branche.js) ; 0f8d32e736 = note « interrompu », ne pas prendre |
| c2-rouges-pose-n-1219 | 293dc7cde2 1b0bcb74f4 dddd250cef 8642a057a3 85864e4dd9 73c87d6e8e 882827996b 1e0ce3c49a | M (3 premiers), C (bancs) | ne PAS prendre 267d11c030 + 49f4fda782 (s'annulent) ; plan.js à concilier avec ef0ec17eb0 (n°26) et 0b46020f32 (n°33) |
| c2-sens-essai-n-1219 | 5bfcb903e3 8af77792f2 | C | après pilot-p3 ; 97cf805a8b est maintenant DANS n (git cherry -) |
| c2-rouges-poses-pures-1219 | 9f81ae4244 2d4293adfa | M / C | useC2Quellen.js : n a déjà #159 357d51b842 et c2-seul-defauts : vérifier avant |

### 0.ter À NE PAS reprendre d'integration (déjà résolu autrement dans n)

- n°16 80dcd56a6f et n°13 (audit-10-4) HeuteZuerst.jsx : n porte #145b c2-seul-audit-10-4 (4cf7d4cb31/102cf1cfe6) → garder n.
- n°25 60c23b18fe (zyklus.js) et n°26 27a295e3e5 (zyklus.js) : n porte c2-seul-zyklus-couche 7d2cd7fc6b → garder n ; prendre seulement wirkungRegeln.js si un banc le demande.
- n°26 7e1546c436 → remplacé par c2-zugang-cle-n c269a4e2a3 ; n°26 99c5fc88e2 → c2-seul-defauts 3d3b1fbb41 déjà dans n.
- c2-rouges-essai-2 e13d190143 = même diff que c2-seul-ziel-haus 51f661bda0 (§A-quater) : une seule fois.
- n°38 (integration propre) : outil final.mjs + docs, rien pour l'app.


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
