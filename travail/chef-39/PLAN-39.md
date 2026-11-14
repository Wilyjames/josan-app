# PLAN DU TRAIN 39 — audit trains 1–37 (M2.chef-37, chef du 39) — 13.11 19:36Z
Ordre : M4 …qf3b (19:30Z). Sources : travail/M4/AUDIT-TRAIN1-37.md, travail/chef-38/REPARTITION-AUDIT-38-39.md, verdicts M4 …lt4f, …j6hw.
Prod : coord/train-ecrans-5 @51b741141d. Le 38 : a/train38-1113 @08b744651f (gel 21:30Z).
Branche a/train39-1113 : créée au gel du 38, depuis sa tête. Pas de commit avant ; d'ici là, tri et préparation seulement.
Règles du 39 : la paie et les droits montent ÉTEINTS derrière leur clé ; aucune correction par SQL ; 030100 reste hors prod ; smart.kein_modell reste éteint ; App.jsx, styles.js et src/lib passent par un jeton (remplacer, jamais insérer) ; toute migration reçoit un numéro neuf d'A.mig (> 432910) ; chaque wagon arrive avec son 4 bis complet sur la tête du 39 et sa nav (nav37/nav37b).
Légende du « manque » : rep = reprise sur la tête du 38/39 ; mig = OUI/numéro d'A.mig ; 4b = lecteurs-complets ; nav = banc navigateur ; jeton = App.jsx/styles.js/src/lib ; vis = contrôle visuel.

## Ordre de montage (vagues)
- V1 (dès 21:30Z, déjà rendus ou petits) : D21 a2-partiels-mineures + A2-ma-19, D22 T05, D24 lot j, D25, D23, D11, retardataires du 38.
- V2 (paie, ÉTEINTE) : D13, D14, D15 (reste), D1, D2.
- V3 (droits, ÉTEINTS ou sous AUS) : D3, D4, D26 s-flotte et SQL anciens, D20 purge si elle n'est pas au 38.
- V4 (client et écrans) : D5, D9, D10, D24 T01, classe G « pris ».
- V5 (données et exploitation, M4 seul, staging puis prod, hors train) : D6, D7 backfill, D8, E1–E4.
- Gel du 39 : quand V1 à V4 sont rendus ; suite entière en parts.

## Une ligne par item
| # | item | tête (fetch 19:33Z) | porteur | manque | vague |
|---|---|---|---|---|---|
| D1 | lohn-mineurs | origin/coord/lohn-mineurs (15 commits absents du 38) | M3.paieA39 ; sous-lot L-D7 v2 (433000) → M4.r-paie-39 (…iq22) | clé AUS lohn:mineurs_0711 ; jetons App.jsx (5 lignes remplacées) + src/lib (vertrag/lohn/geld/kvEigen, insertions → M4 + s-lib37) ; mig L-D7 (ex-155100) sous AUS, G40 ne couvre qu'en partie ; « ex-190100 » introuvable ; 4b, nav | V2 |
| D2 | restes paie L-M17, L-M7/L-M12, L-B2 | DÉJÀ EN PROD (trains 24/25) ; banc témoin m3/d2-temoin-39-1113 @f9f40c20b9 (7/7, mutant L-B2 rouge) | M3.paieB39 (…dkvm) | monte le banc seul ; E6 (L-M5) reste ouvert chez M4 | V1 |
| D3 | R3 koord / T1 (droit MAJEUR) | m2/s-koord-d3-39-1113 @5b5c6d0fff (base 38) | M2.s-droits37 (…3n1t) | 1 migration 20261113432920 (A.mig vyqf) sous AUS koordination:aufgaben_garde, fiche + qui perd quoi ; 22/22 ciblés ; 4 bis 1885 en cours (271 nav chez nav37b) ; relecture SQL A.mig | V3 |
| D4 | rueckzahlung-garde | origin/coord/rueckzahlung-garde (54d382bcd) | M2.a2-droits | client kraftstoff/repository.js:~2760 + mig neuve (ex-201000), 4b | V3 |
| D5 | ma-erreichbarkeit client | m1/ba-22-d5-39-1113 @6bc5e92661 (WIP 2/3) ; serveur : ba-18 (432940, 432950) | M1.ba-22 + M1.ba-18 | clé mae:client AUS ; épingles S095 et hotfix-0611 OUI (avec bancs AUS/EIN) ; 2 it tour4 non repris (OUI) ; jeton App.jsx rang 5 ; jeton src/lib backup.js (M4) ; s-lib37 ; 4b, nav, vis | V4 |
| D6 | R7 ist-maid (112/640 sans maId) | origin/coord/ist-maid-r7* | M4 (outil de données) | staging puis prod sur ordre de M4 ; hors train | V5 |
| D7 | aktueller_mitarbeiter_id | 20261105010100 POSÉE en prod (manifest) | M1.ba-18 (…srz8) | RIEN À CODER : banc e3-fahrzeuge-aktueller-ma-pglite 6/6 sur le 38 ; « 3/48 » = véhicules qui ont un conducteur. Reste : 1 lecture agrégée prod par M4 (KV mitarbeiterId non vide = count colonne) → clos | — |
| D8 | bascule zuweisungen → schicht_zeilen | — | M4 + A.mig | décision de séquence ; PAS au gel du 39 sans plan écrit | V5 |
| D9 | stat-mineurs Kosten/Erlös je MA-Stunde | m1/ba-18-d7-d9-1113 @fce614a889 (base 38 @08b744651f) | M1.ba-18 | FAIT : banc 3 rouges → 4/4 ; 0 ligne insérée ; pas de clé (ni paie ni droit) ; 4 bis 3851 (md5 1dfa5a1c) en cours, nav 214 chez nav37 | V1 |
| D10 | MaStundenV5 + MJ-D1/D3 | COUVERT par MA-DESIGN-2 (8606ce0923, en prod) ; banc de couverture m1/d10-stunden-v5-1113 @0a613eb054 (MJ-D3 min 6,26:1) | M1.a3-sql (…wy2j) | 4 bis 1085 en cours (906 + 179 nav chez nav37b) ; monte le banc seul | V1 |
| D11 | mineurs acceptés | m2/d11-39-1113 @95dd62a6b1 (+ lot j + css m2) (base 38 @08b744651f) | M2.chef-37 | 7 reprises montées (m-l, faul n-2, K2 ⑥, ANC1 m-4, m-k, ln-ml1 anonymisé, ANC1 delta 3) ; bancs touchés 223/223, 0 sortante ; 4 bis à la tête du 39 ; css m2 au jeton App.jsx ; ZF-m1/2/3/5 en V2 | V1 (ZF : V2) |
| D12 | rouges-charge 3/4 | m2/charge-rouges-1112 (train 35) | ba-24 au gel du 38 | vérification seulement | — |
| D13 | décisions Lohn A–G | origin/m2/lohn-entscheide-1111 @f430fb0cae | M3.app37 (ordre M4 20:05Z) | rep, 4b, nav, 7 clés lohn:entscheide_1111_* ÉTEINTES | V2 |
| D14 | l-audit-lohn 1/2/3 | m4/r-paie-d14-39-1113 @a80bd902ec (base 38 @729e94851f) | M4.r-paie-39 (…h4by) | 17 commits repris ; 3 clés AUS neuves (lohn:lnw_zuschlaege_wie_paie, lohn:lnw_bis_2400, lohn:rentabilitaet_wie_paie) + fiches ; 11 rouges → verts ; jeton src/lib (lohn, vertrag, dates, lnw, lnwMaterial) M4 + s-lib37 ; suite entière en cours (84 %) ; ⚠ dates.js : 2 clés pour la même idée (⑦ lohn:minuten_seit_basis_berlin et D3 VITE_DATUM_STRENG) à unifier plus tard ; ⑦b vs D13 décision C : C passe devant | V2 |
| D15 | reste s-lohn04 / ba-03 (lot 1 420700/431250/431260, paie, É1, fzteam2, lohn-04, Q6, ba-03/03b ; paie 3 si absente du 38) | m2/s-lohn04-1113 @73b8e70f30, m2/s-lohn04-paie-1113 @60fd119355, m3/paie-rouges-38-1113 @9a72ad28b3, a/ba11-e1-1111 @f64f2b9738, a/u-app3-fzteam2-1112 @e88cab1776, a/chef-uniques-q6-app-1112 @b75dc72b6c, m1/ba-03-paie-1111 @b1283eea7a | M3.app37 | mig neuves (lot 1), jetons src/lib (echtzeitKarte.js, woche.js si pas au 38), 4b, nav | V2 |
| D21 | a2-partiels-mineures ; A2-ma-19 | a2-partiels @12a982274a = DOUBLON (fautes 12–36 déjà au 38 par a2-durch, s-noms37 …pmhk) ; A2-ma-19 : m1/a2-ma-fix-1113 @249807b4bc | M1.a2-ma (+ aide s-noms37 pour le 4 bis) 
| D22 | T05 | m1/ba-21-T05-37-1113 @2fc7d0d5d7 | M1.ba-21 | jeton App.jsx, 4b, nav ; T10 (@15b3c7ea53) seulement s'il n'est pas au 38 | V1 |
| D23 | ba-05 w2 (K-01, R-02) | m3/ba05-w2-38-1113 @691d7122d9 (0 migration) | M3.rech | 4b + nav au 39 ; ba-05-material = DÉJÀ REMPLACÉ (429310/429410/429420 en prod 37, AUS ; a2-droits …fop5) : reste l'ALLUMAGE de 3 clés (M4/M1.allumage) | V1 |
| D24 | lot j ; T01 hors ligne | lot j : m2/lot-j-39-1113 (s-noms37, JETON App.jsx) ; T01 : m3/t01-warteschlange-38-1113 @3023b2b2ae (FAUTE-ARBEITSUNFALL-01 GARDÉE : pas de photo ; seule la file hors ligne ajoutée) | s-noms37 ; M3.rech | lot j : jeton, 4b, nav ; T01 : 4b, nav | V1 |
| D25 | ba-06 aup-uk/dt-01 + B3 | m3/ba06-b3-38-1113 @59dc6c7b3d | M3.rech (…oft5) | conflits réglés (unterkunft repository, BaustellenPostfach) ; 4 bis ET nav à faire | V1 |
| D26 | anciens : s-flotte 422000/422200 = DÉJÀ REMPLACÉ (lot J 109000/109100 + 422400, en prod ; 58/58 ; reste l'ALLUMAGE geld_sicht.material par M4, a2-droits …icar) ; 429920, 429943, 428600, 404700, 421910–421960, 303000, 426100, 431200 W1 | (par item, A.mig) | renfort SQL anciens + A.mig ; W1 : M3.app37 | numéros neufs > 432910, 4b, nav ; ABANDON déclaré : 429910, 429880, 431370 | V3 |
| D26b | branches de code | travail/chef-39/D26-TRI.md | fix-verw-2 RESTE (AV-08/16/19/20/22/23 ; le reste est au wagon 16 du 38) + banc AD-4 : M3.lnp3 (m3/fix-verw-2-reste-39-1113) ; l-audit-mix → s-wagons37b ; l-revue-b → s-maplan37 (après torWache) ; ba-01-ma-propre → a2-ma (après a2-ma-fix) [OUI M4 …l2e9] | src/lib (jetons) pour l-audit-mix et l-revue-b | V4 |
| E1 | idle_in_transaction_session_timeout 60 s | 20261103180395 (VORSCHLAG S2) | M4 + chef-serveur-2 | observation staging d'abord ; hors train | V5 |
| E2 | admin-accounts avec vérification du jeton | — | M4 | redéploiement staging puis prod ; hors train | V5 |
| E3 | staging : août 2026 geschlossen hors KV, miroir Stammdaten | — | M4 | staging seulement | V5 |
| E4 | paie : tableau prod vs Lohnnachweise, réalignement des PARAMÈTRES par l'app | — | M4 + renfort paie | par l'app seulement, jamais SQL | V5 |
| E5 | patchs ag-E3 (a…e), 98 ancres anc64-train21, h2-ca85 | — | renfort G/tri | à classer : reprendre ou déclarer dépassé | V4 |
| E6 | Wortlaut L-M5 (ÜZ 25 % > 8 h/jour contre n°154) | AUDIT-lohn.md | M4 (acte) | à acter AVANT D2 | V2 (préalable) |
| E7 | 31/32 migrations pré-train 1 | travail/M1.a3-sql/E7-tri.md (liste E7-32.txt) | M1.a3-sql + A.mig (…em4p) | tri fait : couvertes 5, en partie 1 (A5), remplacées/abandonnées 10, À REPRENDRE 14, incertaines 2 ; attend verdicts ligne par ligne + numéros neufs d'A.mig ; QCM K26.7d, K27.6b, W1D.1 sous AUS ; D12 backfill = décision écrite requise | V3 |
| a2m | 439901–439904 | DOUBLON : renumérotées 432800–432830 (m3/a2-sql-min-38-1113, M3.lnp3, au 38) | — | rien | — |
| G | classe G « pris » (koepfe P2, AD-4 prorata, l-perf, vidéo, smart-ki-36, ketten-einmal 431360, 20261108990000, design-stamm5-refus, + 10 abandonnés sans description) | (par item) | M2.chef-37 (tri) puis porteurs | une ligne par item : apport + raison d'abandon ; LAISSÉ si la raison était un défaut non corrigé ; 431360/20261108990000 seulement si plus que la prod (A.mig) | V4 |
| 432670 | hotfix Tank Anfrage | — | (hotfix ce soir, sinon 39) | nav | V1 si pas posée |
| 432620 / gf38 L5–L6 | écran ArbZG-Regelung | — | gf38 | seulement si pas au 38 | V1 |

## Renforts demandés à M4 (4 fenêtres + les fenêtres libres du 38 au gel)
1. R-paie : D1 + D2 avec M3.app37 (la paie est le plus gros bloc ; D1 est une reprise de 14 commits du 07.11).
2. R-client : D9 + D10 (MaStundenV5), puis aide à D5 (vis) avec ba-22.
3. R-sql-anciens : D26 SQL (s-flotte, 429920, 429943, 428600, 404700, 421910–421960, 303000, 426100) + E7, avec A.mig.
4. R-G : le tri de la classe G « pris » et de E5 (une ligne par item : apport, raison d'abandon, verdict proposé).
Au gel du 39 : s-lib37, a2-droits, s-maplan37, a3-lib pour la suite entière en parts (comme pour le 37) ; nav37 et nav37b pour la nav.

## Allumage (hors train) : travail/M1.allumage/PROGRAMME-COMPLET.md (v1, 49 lignes, lots L1–L5). Alerte de M1.allumage : porte c15 e42_40 AUS (une session de compte désactivé lit encore 39 clés et 29 RPC). Décision M4.

## Décisions M4 …yoda (19:47Z) — PLAN-39 v1 accepté
- File du JETON App.jsx du 39 (tenue par chef-39) : 1. lot j (s-noms37, DONNÉ) → 2. A2-ma-19 (a2-ma) → 3. css m2 (chef-39) → 4. T05 (ba-21) → 5. D5 (ba-22). Un jeton à la fois ; remplacer, jamais insérer (22520 lignes).
- T01 : PRIS sans la photo (FAUTE-ARBEITSUNFALL-01 gagne). A2-ma-19 : sous AUS zeiten:ist_offen_bis_antwort + 2 épingles (OUI 19:14Z). D8 : hors train (plan A.mig + M4, staging d'abord). E6 : acté par le propriétaire via M4 ; D2 attend. ZF-m4 : LAISSÉ si A.mig confirme la couverture. D26 : verdicts OUI ; mod-tutorial LAISSÉ (M3 reprend le tutoriel) ; fix-verw-2 à rapprocher du wagon 16 avec lnp3. D7 : lecture prod par M4.
- Base : le 38 a fusionné la prod 51b7 (tête @e3803489d3).
- Renforts : R-client = M1.ba-18 (aide D5) ; R-sql-anciens = M1.a3-sql (E1/E7 + D26 SQL, avec A.mig) ; R-G = M2.s-noms37 après le lot j ; R-paie = fenêtre neuve de M4, avec app37.
- G smart-ki-36 : m2/a2-durch-ki-1113 @e677769900 (38 + m1/a3-lib-ki-1113 @e7a04744df ; 420800 → 432560 déjà) — a2-durch (…7tmm). Manque : JETON src/lib/rechteKatalog.js (2 lignes remplacées, M4) + relecture s-lib37 ; numéro A.mig pour 420600 ; suite entière (> 80 %, 7317, fin ~21:30Z) ; 517 nav chez nav37. smart.kein_modell et smart.auftragsbuch_server restent éteints. V4.

## Abandonnés : verdict M4 …h0qw (19:51Z) — porteurs nommés par chef-39
| item | verdict M4 | porteur | manque | vague |
|---|---|---|---|---|
| koepfe P2 + koepfe-direkt (431370) | PRIS, réécrits sur 432400, numéro neuf | M2.s-noms37 (R-G, après le lot j) | numéro A.mig, 4b, nav | V4 |
| AD-4 prorata (m2/verwaltung-ad4-prorata-1111 @825dde3edb) | LAISSÉ (M4 …qwim, refus écrit du propriétaire 11.11) | M3.lnp3 : SEUL contrôle « rien en prod ne proratise » | preuve | — |
| l-perf (a/l-perf-1111 @3fadf21efd) | PRIS après le hotfix perf index, mesuré par nav37 | M2.chef-serveur-2 | mesure avant/après, on ne garde que ce qui gagne | V4 |
| smart-ki-36 (420600 ; 420800 → 432560) | PRIS ; smart.kein_modell : code oui, clé éteinte | M2.a2-durch (m2/a2-durch-ki-1113 @e677769900) | jeton src/lib rechteKatalog.js, numéro 420600, suite, 517 nav | V4 |
| design-stamm5-refus | PRIS, jeton App.jsx + contrôle visuel | M3.css37b | file du jeton App.jsx du 39 : rang 6 (après D5) | V4 |
| mod-tutorial | PRIS comme base du tutoriel 13 chapitres ; 12 chapitres corrigés avant montage | M3.tuto37 (m3/tutorial-13-39-1113) | jeton src/lib/tutorial + relecture, rendu visé 22:30Z | V4 |
| zero-g38 PDF (429880), 431360, 20261108990000 | PRIS seulement si apport absent de la prod (A.mig), sinon doublon prouvé | M1.a3-sql (R-sql-anciens) + A.mig | preuve d'apport | V3 |
| la vidéo | ABANDONNÉE, définitif (propriétaire 19:58Z, M4 …u3qg) | — | — | — |
LAISSÉS (définitif) : 030100 ; 57 numéros remplacés + branches dépassées ; 429910 (sous 431350) ; ketten-einmal (431340 en prod) ; T45 ; k3/deploy-t27 ; R1 unterkunft ; kvs:lohnsaetze ; Q1/Q4 ; s-lib37-waise-brouillon ; ZF-m4.
Autres rattrapages M3 (…b4he) : T40 étape 5 (M3.t40e5, m3/t40-e5-39-1113, jetons src/lib) ; T36 W3 (gf38, jeton App.jsx après L07) ; lot H reste F-S5 (css37b) ; D1 → M3.paieA39 ; D2 → M3.paieB39 ; app37 : paie 3 → D15 → D13 → D14.
File du jeton App.jsx du 39 (mise à jour) : lot j → A2-ma-19 → css m2 → T05 → D5 → design-stamm5-refus → T36 W3.

- 19:58Z : M5 (autre compte) arrive comme adjoint de M4 pour le suivi du 39 (adresse bus M5).
- A2-ma-19 + FG du jour + brouillon Team : m1/a2-ma-fix-1113 @83b62c0d26 (tous AUS) → 39 sans rien refaire (M4 …9gs3, a2-ma …7vdf) ; 4 bis par s-noms37, nav par nav37 (~21:45Z) ; App.jsx rang 2.
- 20:08Z : nouvelle prod @4c2d28014c (ln-css, sakra, GF+pause, 432660) : le 39 la contient (merge à la création si le 38 ne l'a pas).
- D5 : conditions …auih remplies @0c92882c7c (d5-wer-unter-aus 4/4, d5-veraltet-kopie-unter-ein 15/15).
- D10 RENDU node (a3-sql …java) : 906/906, 0 rouge de sa faute ; nav 179 chez nav37b. À SURVEILLER au gel : lauf4/leser-anker-poser ⑬ rouge AUSSI sur la prod 51b741141d (pas dans les rouges acceptés du 37 : vient des hotfix d'après le 37 ?) → à vérifier sur 4c2d au gel du 39.
- ba-05-material : déjà remplacé (429310/429410/429420, AUS) ; reste l'allumage de 3 clés (M4).
- a3-lib (m1/a3-lib-38-1113 @f28aa348b9) : au 39 (ba-24 …e65s) ; M1.a3-lib arrêtée (incident nav n°2) → reprise par M1.a3-sql ; relectures s-lib37 (akte.js, baustellenArchiv.js) ; App.jsx rang 8. V4.
- File du jeton App.jsx du 39 : lot j → A2-ma-19 → css m2 → T05 → D5 → design-stamm5-refus → T36 W3 → a3-lib.
- D5 : épingle d4 6→8 OUI (banc neuf du lot ; 8 vérifiées par nom et ordre).
- Lot j RENDU m2/lot-j-39-1113 @cbc4410971 (App.jsx 2 lignes remplacées, 22520 ; 4 bis 2116/2116, 5 rouges = base e380 ; nav 251 en attente). JETON App.jsx n°2 → a2-ma (…exwf) à 20:21Z.
- D1 : 8 clés lohn:* AUS OUI (une par règle) SAUF lohn:urlaub_anteilig, sortie du 39 (contredit le refus du propriétaire du 11.11, AD-4) ; question à M4 (…yhaj).
- JETON App.jsx : n°2 (A2-ma-19) rendu SANS usage (MaPlan.jsx) ; n°3 css m2 FAIT m2/d11-39-1113 @95dd62a6b1 (lot j fusionné ; 1 ligne remplacée ; 22520 ; bancs 26/26) ; n°4 → T05 ba-21 (…ve8d) à 20:23Z.
- D9 RENDU node (ba-18 …g9kh) : 3637/3637, 0 rouge neuf (5 = base 38).
- T10 Kaution RENDU (ba-22 …89mk) : m1/ba-22-T10-37-1113 @6d79a7e2e7, 4 bis 3857 (md5 7f5e9894), 0 rouge neuf, nav 202/202. Prêt V1.
- M4 …l2e9 : lohn:urlaub_anteilig LAISSÉ ; AV-02 : la prod (p046) gagne, lnp3 retire AV-02 du wagon 16, ba-24 vérifie ; porteurs D26 OUI. File App.jsx : rang 9 = ba-01-ma V-18/19.
- D1 : m1 (Urlaub au prorata) SORTI par paieA39 (…r3pz) ; 7 clés lohn:* AUS restent.
- A2-ma-19 4 bis (s-noms37 …qatl) : 1518/1518, 0 rouge neuf ; nav 190 en attente.
- D4 point 2 @029217a44e (…2kz5) : sonde corrigée dans 432930 (relecture A.mig) ; c-eventlog ⑤ : acte de registre AU GEL DU 39 par le chef (101→102, trg_12_fuelreq_rueckzahlung_genehmigt) ; 99→101 = rouge du 38 (ba-24 au gel).
- verw-c @5963b21cbd (s-wagons37b …gdys) : part au 39 ; node 4209/4209 accepté ; nav 294 chez nav37b (RENDU à chef-39).
- Décisions M4 20:45Z (relais M5 …a1ss) : (1) sans-npx @cbbd44f3b8 (nav 8/8) → 39 V1, merge par le chef ; (2) gf38 L6 (roles.js l.223, GfCockpit) → 39 ; (3) smart.auftragsbuch_server reste INTERDIT, ses 3 gestes de levée au 39 (M1.allumage) ; (4) lohn-pause (b) : correction d'écran + 4 épingles → 39 ; (5) gel du 38 avec sceaux-morts ② déclaré (10 → 12), rejeu des 2 cellules du 04.12 au 39 ; (6) a3-lib : PASSÉ direct à a3-sql ; (7) D3 : porte c15 e18_t1 (DECISIONS n°23) demandée à M4 par s-droits37 ; (8) L-D7 v2 : personne ne perd le Brutto libéré, pose avec le 39.
- 20:49Z : chef-39 = CLONE sur le compte M5 (PASSÉ origine @95dd62a6b1).
- D3 (s-droits37 …j8mn/…klhi) : c15-e21 rouge → avis chef-39 = A (porte c15 e18_t1 + jeton rechteKatalog) envoyé à M4 20:57Z ; attend M4.
- smart.auftragsbuch_server, levée au 39 (M1.allumage …owsj ; détail inbox/M4 …8r5n) : (1) sonde M4 staging puis prod sur smart_konto_schreiben et josan_gedaechtnis_schreiben, attendu pt409=t, reste_40001=f ; (2) bancs node verts sur la tête du 39 : src/__tests__/smart-srv/auftragsbuch-pglite.test.js + wortlaut-532 ⑪ → dans la suite entière du 39 (chef-39 les nomme dans le RENDU) ; (3) ligne de registre LEVÉE (M4 seul). Puis allumage staging, err24, contrôle visuel (chefin + MA, 390/1440, clair/sombre), prod. Chef-39 prévient M1.allumage quand (2) est vert.
- paie 3 (M3.app37 …osuq) : m3/paie-38-rouges-1113 @5617f5c754, 4 bis 6075 (0 rouge neuf, 0 sortie), src/lib woche.js (jeton M4 …3a4l, OUI s-lib37), echtzeitKarte à régénérer au montage ; nav 333 chez nav37b (~21:20Z). → V1 après le nav.
- T36 W3 (M3.gf38 …a8zm) : wip @fb0338c00d ; réécriture déclarée de 8 bancs lecteurs de MsgsView (via t36/appMitMsgsView.js) JUGÉE OK par chef-39 21:05Z (compte des expect identique fichier par fichier, aucune assertion retirée). Clé AUS komm:nur_eigene_nachrichten gardée (nom à confirmer par M4 à l'allumage). Garde écran seulement (pas de garde serveur state:msgs). App.jsx rang 7 de la file.
- express rech n°3 Rechnungsausgang v5 (M3.rech …968l, copie) : BON à M4 @0963a84c22 sur prod 4c2d, 0 rouge neuf, AUS. Hors train (express M4) ; au gel du 39 : merger la prod qui le contiendra.
- D15 (M3.app37 …civs) : build 141>140 → voie sans fichier neuf demandée (fzteam dans le chunk FuhrparkBereich) ; sinon hausse sw.js = décision M4 (avis NON) ; App.jsx rang 10 ; rechte.js + 432720/730/740 demandés à M4 21:10Z.
- M5 …t7br (21:11Z) : prod = coord/train-ecrans-5 @46b5f01613 depuis 21:03Z → le 39 doit la contenir (merge de la prod au gel) ; D3 = option A (porte c15 e18_t1) ; D15 MAX_ASSETS = décision M4 n°26 (même borne que le hotfix perf 2).
- D3 v2 option A (s-droits37 …sho2) : @6376bb932d, porte e18_01 (contrainte du nom), 432920 v2 md5 b722a9e1 (OUI v1 tombe → re-relecture A.mig) ; bancs 46/49, 3 rouges = ligne manquante rechteKatalog.js ; jeton src/lib (M4, après a2-durch) demandé.
- D15 (app37 …vkjv) : borne 140 tenue SANS hausse (fzteam aiguillé dans le chunk FuhrparkBereich, import statique) @cbf2222227 local ; App.jsx 2 lignes remplacées ; 165/165 ; 4 bis lancé (6693, nav 370). La question MAX_ASSETS à M4 (…c6ow c) tombe.
- 21:40Z V1 MONTÉE : a/train39-1113 @560eac8b99 (base 38 gelé 4d2b6100ca) = D11+lot j+css m2, D9, D10, D2, T10, A2-ma-19, verw-c (union fuhrpark/repository.js), sans-npx (déjà couvert), D23, D25, T01. FAUTE : 19 signatures via D23/D25 → branche propre m2/train39-v1-propre-1113 @a74ee8a08c (arbre identique) ; nom du 39 à trancher par M4 (…r6k1). 2 rouges lauf4 (banc-spielen ③, un-trou-de-motif ③) = rouges du 38 gelé.
- Décisions M4 21:22Z (M5 …3ca6) : lot chunk-plan (chef-serveur-2) AVANT D15 fzteam et hotfix perf 2 ; D15 : rechte.js donné ; l-audit-mix : 8 fichiers tout de suite, 4 après la paie ; D3 : porte e18_01, rechteKatalog.js à s-droits37 ; r-paie-39 : suite entière sous piège OUI ; ba-01 : épingle OUI.
- T48 Bautagebuch v2 (M3.rech …syok) @417d1ba4af, 432760, AUS : MONTÉ en V1 sur la branche propre @d0c56b143b ; nav 281 à jouer au 39.
- D13 (app37 …7zoa) : ordre D13 PUIS D14 sur lohn.js (OUI) ; 5 jetons src/lib chez M4 (…rwcb).
- l-audit-mix (s-wagons37b …7729) : T-12 sort (JA01 deutsch 4<5) ; pas d'objection ; faute ouverte « traduire le corps des manuels ».
- T40 e5 (M3.t40e5 …76ud) : m3/t40-e5-39-1113 @8ec68e07c9, 0 signature ; edge ks-schaetz-waechter JAMAIS déployée (M4) ; AUS ; ROUGE DÉCLARÉ t40-regel-graph-rein jusqu'au jeton src/lib (vertrag.js, rechteKatalog.js — file M4 : après a2-durch, avant t40e5) ; nav 74 chez nav37. Monté quand le rouge est levé.
- 21:48Z M5 …d0bt : branche propre vérifiée par M5 (0 signature) ; nom du 39 = DECISIONS n°34 chez M4 ; 19 commits d'auteur git « Claude » restent dans l'histoire (merge simple) → règle M4 attendue. D15 : s-lib37 NON de forme sur rechte.js ; D1 : insertions au milieu de src/lib à replier — pas de montage avant leur OUI. a3-lib : M1.a3-sql après E7 (…n29m).
- T40 e5 (…9inn) @b7b9c5ef02 : rechteKatalog.js remis (jeton passé par s-droits37, OUI s-lib37) ; reste vertrag.js (jeton après paiea39 → r-paie-39) ; 1 rouge déclaré seulement.
- D3 v2 @333749d670 : nav 317 en file chez nav37b (…1v9g), départ tard.
- 22:20Z : décision M4 n°34 → TRAIN 39 = a/train39b-1113 @c7399935ec (auteurs neutres ; T10, verw-c, D23, D25, T01, T48 en squash ; arbre = V1 propre). a/train39-1113 abandonnée. Signalé à M4 et ba-24 : 31 commits d'auteur Claude sur 46b5..4d2b (38).
- 22:23Z : jeton App.jsx n°4 REPRIS à ba-21 (jamais accusé, muette depuis 11:05Z) → DONNÉ à ba-22 (D5), base a/train39b-1113 @c7399935ec ; T05 après D5 (porteur à confirmer par M5).
- M4 22:01Z (M5 …dpss) : B5 = lot neuf au 39 (paiea39, écran de décision du Lohnmanager) ; meine_dokumente 433050 OUI sous AUS au 39 ; A5/g24 abandon ; ba-03/paie 3 (42 commits d'auteur tiers) → squash au montage.
- L07 Josan G3 (M3.josan37 …8fwx, M3 …o45g) : sorti du 38 sans gel → PRIS AU 39. m3/josan-g3-38-1113 @a60b32b57b, AUS josan.antrag_arten, patch App.jsx md5 4e0d3e7a (2 remplacements) → jeton App.jsx RANG 11 ; nav 177 + visuel inscrits chez nav37 (DEMANDE 22:17Z).
- l-audit-mix vague 1 (…914a) : m2/l-audit-mix-39-1113 @cb14660bfc sur a/train39b, 0 signature ; node 4059 + nav 224 en cours ; RENDU après OUI s-lib37.
- L07 : josan37 ARCHIVÉE ; M3 la désarchive quand chef-39 lui donne le jeton rang 11 → écrire à M3 (pas à josan37) au moment du jeton.
- 22:30Z : TUTORIEL 13 chapitres (M3.tuto37 …s3x3) MONTÉ en squash → a/train39b-1113 @9e0d3a17ff ; bancs tutoriel 18/18 ; nav-tuto13 demandée à nav37. Restes hors périmètre : src/lib/tutorial/seiten.js non revu, HORS-PERIMETRE-1111.md, scripts/tutorial/texte.mjs cassé (src/i18n.auto.js absent).
- D5 @3cb64f9f12 : nav 334 en file 39 chez nav37b (…3yui).
- 22:36Z : SMART-KI (a2-durch …iv62) MONTÉ → a/train39b-1113 @dbdebc79b4 (merge propre, 0 auteur tiers, migration 432960, clés éteintes) ; 28 lecteurs de rechteKatalog : 264/264 ; nav 517 chez nav37 en attente. a2-durch LIBRE.
- A2-ma-19 nav (nav37 …j80s, s-noms37 …gzbd) : 2568/2571, 1 rouge v10.loi ③c = WORTLAUT-ABDECKUNG dérivé (du 38) → régénéré au gel du 39 (kette). A2-ma-19 PROPRE.
- nav37 (…34m6) : L07 et tutoriel inscrits après la passe 102.
- 22:47Z : D4 rueckzahlung-garde (a2-droits …3uxl) MONTÉ → a/train39b-1113 @ec626b1503 ; conflit manifest-abweichungen.json = côté train + seule entrée D4 (ausstehend 432930) ; bancs D4 + lecteurs du manifeste 9/9, 113/113 ; nav 294 chez nav37 ; migration 432930 : pose M4. Acte c-eventlog ⑤ (101→102) au gel.
- a2-ma-fix (…t98l) : merge du 38 gelé en cours chez a2-ma ; nouvelle tête à remonter quand rendue (delta = 38 seulement).
- D1 (M3 …0e8e) : doublon du RENDU …b72x, déjà jugé (…pxdd).
- 22:53Z : jeton App.jsx bien accusé par ba-22 à 22:14Z (relance de 22:49Z = erreur de chef-39, annulée). D5 : App.jsx 22 lignes remplacées @3cb64f9f12, 283/283 ; 4 bis ~23:40Z ; RENDU ~00:15Z.
- 23:01Z : ba-01-ma (a2-ma …cn3z) MONTÉ → a/train39b-1113 @184122e42e (merge propre, 0 auteur tiers ; 11 bancs du lot 77/77) ; rouge neuf liens ⑦ = registre LIENS décalé → régénéré au gel (kette) ; nav chez nav37b ; patch App.jsx V-18/19 au jeton RANG 10.
- l-audit-mix v1 (s-lib37 …lu51, copie) : NON de forme (insertions au milieu de 5 fichiers src/lib) → repli par s-wagons37b avant montage.
- l-audit-mix v1 repliée @9de2ed10c1 : OUI s-lib37 (…aseq, 320/320) ; montage au RENDU complet de s-wagons37b (node + nav).
- a3-lib × D11 (a3-sql …d6ek) : conflit management.js l.196/468 ; OUI (a) chef-39 23:16Z : ml1-zwei-listen ⑤ fige `!istStorniert(D.status)` (attendu remplacé, pas retiré ; ③ et g3 prouvent le comportement). App.jsx a3-lib rang 9.
- D3 (s-droits37 …ur6d) : @0eaad36a18 = v2 + merge 38 gelé ; hors-nav sur v2 FINI 0 rouge D3 ; rejeu hors-nav sur la nouvelle tête fin ~23:50Z ; nav 321 nav37b ; A.mig OUI 432920 v2, s-lib37 OUI rechteKatalog. Note : merge-tree 38/prod 46b5 conflit manifest-abweichungen.json (préexistant au 38).
- D13 (app37 …puyr) : m3/paie-39-d13-1113 @2950ab9c8a = 38 gelé + D1 replié ; OUI s-lib37, jetons src/lib M4 21:41Z ; 157/157 ; 4 bis du delta à venir. Montage : D1 → D13 → D14 en squash (histoire D1 avec auteurs tiers). a3-lib (…v781) a demandé son App.jsx à M4 : place déjà donnée par chef-39 = rang 9.
- 23:28Z : PROD n°3 @dcbc08928a (hotfix tank 432670 + quelle-dokumente) MERGÉE dans le 39 → a/train39b-1113 @c26e119e3e. Conflits : kraftstoff/repository.js (union : ligne D4 l.3660 + bloc hotfix tank en fin) ; manifest-abweichungen.json (fusion 3 voies par clé : + ausstehend 432670). 81 lecteurs kraftstoff/manifeste/D4 : 82 fichiers, 1034/1034. Auteurs : 0 tiers dans les wagons du 39 ; les 62 occurrences prod..39 sont TOUTES du 38 gelé (prod..4d2b), déjà signalées à M4 et ba-24.
- M4 TOUR 23:26Z (…2nzo) : prod n°4 à 23:40Z (lohn-pause, Planungsassistent) ; n°5 ~00:20Z (rech, Datencenter, lnp3, ausgabe-art, ArbZG) → re-merge de la prod dans le 39 après chaque pose. a3-lib App.jsx OUI (rang 9 chez chef-39). l-revue-b src/lib OUI (25 fichiers, forme s-lib37). ml1 ⑤ RÉÉCRITE DÉCLARÉE (= décision chef-39). E7/432980 : voie (a) OUI (banc c15-e21 reconnaît la garde T12 en tête, 2 mutants, 18 sous AUS) — écrite par a3-sql, coordonnée avec D3 (même banc). 38 posé par UN squash (0 auteur Claude).
- 23:45Z : PROD n°4 @718cd806cf (lohn-pause, Planungsassistent css) mergée dans le 39 sans conflit → @6e8c3d108e (local) ; lecteurs node du delta (3066) en cours AVANT push.
- D5 (ba-22 …g1uk) : conteneur redémarré, 4 bis relancé sur 39 @c26e ; RENDU ~00:45Z ; jeton App.jsx toujours chez lui.
- a3-lib (…5ewq) : épingle audit1011 ③ (l.30) à réécrire déclarée (data.weeks) → jeton src/lib/__tests__ demandé à M4.
- E7 c15-e21 voie (a) FAITE (…ai9q) @0e126a56fb : T12 en tête seulement, 2 mutants, 18 sous AUS, 16/16 ; reste delta + nav37b (~03:00Z). D3 ne touche pas ce banc (…kjti) ; après montage D3 + E7, jouer c15-e21 ①b (e18_01 = exactement 2 droits). Conflits E7 = ceux du 38 + ausstehend du manifeste (union).
- lot H reste (css37b …gyvi) : m3/lot-h-reste-39-1113 @05f0bcf73b, 1 banc + rapport, 0 signature, 0 rouge neuf ; nav 182 non joués (optionnels) → à monter.
- T31 (css37b …f6p8) : les 2 rouges nav = vieille base (verts depuis le 37). Branche m3/t31-39-1113 depuis a/train39b-1113, 3 conflits hors App.jsx réglés, App.jsx CÔTÉ 39 ; puis la part a11y d'App.jsx (4 dialogues) au jeton RANG 13.
- l-revue-b (s-maplan37 …bypd) @9a17bb3528 repliée, jeton n°47 ; relecture s-lib37 + suite node (~02:00Z) + nav 522 (rang nav : après les passes du 39 déjà en file) ; RENDU complet ensuite.
- D5 (…ut8r) : RENDU repoussé ~01:35Z ; 1 rouge neuf corrigé (gardien f2-08, commentaire) @81c0bf3908. Chef-39 demande le retour du JETON App.jsx tout de suite (part App.jsx finie) pour débloquer la file (css37b rang 6).
- 23:58Z : a/train39b-1113 @6e8c3d108e (prod n°4 718c mergée, 0 conflit) POUSSÉE ; lecteurs node du delta prod (3066, liste par nom) relancés en 3 tranches JSON dans un worktree à part (1re passe coupée par la limite de 20 min, sans résumé) ; rejeu complet au gel de toute façon.
- LOT H reste (css37b …gyvi) MONTÉ → @5a99c078f1 (0 auteur tiers ; s1-waechter-uhr 11/11).
- 00:06Z : jeton App.jsx rendu par ba-22 (D5 @81c0bf3908, 22 l. remplacées) → DONNÉ à css37b (rang 6, design-stamm5-refus), vérif. de non-chevauchement avec D5 demandée ; rendre le jeton dès la part App.jsx poussée.
- verw-c nav (nav37b …2gj3) : 293/294, 0 rouge de code ; verw-c-sondes.rouge demande un dist sondes → nav37b le construit sous le piège (bauen-sondes.mjs) et le joue seul sur 39 @5a99.
- 00:16Z : PROD n°5 @4220f6b695 (rech register v5 AUS, connexion lueur, filtres Datencenter 390 ; touche App.jsx et src/lib/geld.js) MERGÉE → a/train39b-1113 @9e4c86bdbd (seul conflit : ANKER, côté train). css37b prévenu (jeton App.jsx). Lecteurs node du delta n°5 (1522) après la passe n°4.
- D14 + L-D7 v2 (r-paie-39 …qudj) : D14 @be467f2db6 (= D13 + D14), L-D7 v2 @3c77d10fd9 (433000, OUI A.mig) ; 0 rouge propre à D14 ; MAIS suite entière arrêtée à 6709/7628 (gardien Chromium) → 919 restants à jouer (non-nav) ; 5 rouges « venus de D1 » à rejouer sur @be46 (3 annoncés réglés par paiea39). Montage D1 → D13 → D14 en squash, après jeton lohnMineurs.js.
- D14 précision (…ilr0) : 4 des 5 rouges D1 VERTS sur @be46 ; reste sim5-verlauf-spanne-appelants (buero.js:810 cité) rouge aussi sur D13 seule → demandé à paiea39 + app37 (remettre la ligne). verw-c complet hors banc sondes (…x69h).
- 00:25Z : verw-c COMPLET (nav37b …vqne) : banc sondes vert seul sur 39 @5a99 et @5963 → nav 294/294, node 4209/4209, 0 rouge.
- 00:28Z : jeton App.jsx rendu sans usage par css37b (design-stamm5 pas prêt) → DONNÉ à gf38 (rang 7, T36 W3), base @9e4c. sim5 réglé par paiea39 (m3/d13-sim5-39-1114 @c4bae9bcea) → app37 le prend dans D13.
- sim5 : corrigé par app37 dans D13 @e29e1484b9 (fait foi) ; r-paie-39 la merge dans D14 ; branche de paiea39 m3/d13-sim5-39-1114 abandonnée.
- D13 tête = @0ba8eece21 (merge des 2 correctifs sim5, arbre identique).
- 00:42Z : 38 REGELÉ a/train38-1113 @772a87ee85 (regel 1/3 ancres T07, 2/3 acte gs0-d2 ④ 298→300, 3/3 torWache 432530, + prod n°5) MERGÉ → a/train39b-1113 @51b40de7b9 ; conflits ANKER (côté train) et manifeste (3 voies : + ausstehend 432530) ; lecteurs 59 fichiers 196/196. a2-ma-fix @54f13a3614 (…pdcx) = merge du 38 seul, rien à remonter ; nav 386 chez nav37.
- T31 (css37b …ehzy) : rouge neuf t31-dialog-fokus (MaPlan revenu au 37) → correctif 5 lignes MaPlan + épingle t36 maplan-e1 réécrite DÉCLARÉE (commit à part) : OUI (A) chef-39 00:47Z ; gf38 prévenu.
- B5 (paiea39 …aq74) : m3/b5-entscheidung-39-1113 @efb4cd207c ; jeton src/lib backup.js l.320 demandé à M4 ; echtzeitKarte.js régénéré AU GEL par chef-39 ; migration 433060 (A.mig, pose M4).
- ACTE c-eventlog ⑤ AU GEL (chef-39, une fois pour tout le train) : D4 trg_12_fuelreq_rueckzahlung_genehmigt + B5 trg_17_urlaubkuerzung_garde — compter sur la tête gelée, nommer chaque déclencheur.
- T31 : M3 aussi OUI (A) (…fewi) ; épingle maplan-e1 à ACTER au montage (commit à part en tête du RENDU).
- 00:55Z D14 @1a6180fdb0 (= be467f + D13 0ba8ee) complet node : 919 joués, 0 rouge propre, sim5 vert. Reste nav 46+11 (nav37). Montage D1 → D13 → D14 en squash après jeton lohnMineurs.js (M4) et paie 3.
- 01:09Z prod n°6 @9af8019d5b mergée → 39 @d420a94717 (merge simple, 0 conflit, 0 signature, 22520/21440/1901, lecteurs touchés 31/31). Demande M4 …ol4w : jeton kvEigen.js l.26 (L-D7 v2) + ordre D14 → T40 (union lnOptimierung.js l.38). B5 étape 1 @b5c8ad03a7 reçu (7 au gel). E7 @e23f67e465 reçu. D5 RENDU ~02:45Z.
- 01:25Z T36 W3 (gf38) @92e169d8d7 monté → 39 @354fa246b7 (merge, 0 signature, 0 conflit, wc ok, 11 node 82/82). Jeton App.jsx n°8 → a3-lib (D1 sauté, attend lohnMineurs.js). M4 01:18Z : kvEigen.js l.26 → L-D7 v2 ; ordre D14 → T40 (T40 remplace lnOptimierung.js l.38 après) ; D5 echtzeitKarte régénéré au gel ; épingle maplan-e1 recalculée UNE fois après D5 + T31, actée. ANCIENS-39 : A1 OUI (StammdatenSchirm l.557/1193), A3+A4 OUI (mesure d'abord), A6 OUI, A5 → M4 (K3), A7 assistenz.js sans jeton (.jab dl/dt/dd), A8 = banc pas l'app. D3 hors nav fini, nav chez nav37b.
- 01:42Z Lecteurs prod n°4 (6e8c, 3066) : 35941/35965, 8 fichiers rouges (rejeu-presumes, leser-anker, sceaux-morts, praefixliste, banc-spielen, n297 ⑫, c-eventlog ⑤, gs0-d2 ④) → rejeu sur 39 @354f et prod 9af8 en cours. Jeton App.jsx : a3-lib sans accusé → repris, donné à ba-01-ma (a2-ma). A1 + A2 (même StammdatenSchirm.jsx) : fixture t36 stammdaten-e1.json régénérée UNE fois au montage par le chef. A7 @25fe736a79 rendu (nav à venir). A8 @332ede1036 = banc.
- 01:54Z Rejeu des 8 rouges (39 @354f / prod 9af8) : prod aussi = sceaux-morts ②, c-eventlog ⑤ (gel) ; charge = banc-spielen, gs0-d2 ; 39 seul = leser-anker ①③ + m4-rejeu-des-presumes (registres, gel) ; VRAIS : praefixliste (T01 josan:arbeitsunfall:warten:) + n297 ⑫ (D11 data-anker schale-abmelden) → m2/rouges-p4-39-1114 @e0a792aa57 (2 lignes remplacées, 868/868), OUI M4 demandé …4rba pour l'épingle n297. ba-01-ma @c59c229e75 monté → 39 @ef9e8c791d (1 ligne App.jsx, ba01 70/70). Jeton App.jsx n°9 → D15 (app37). T31 @12005a71c6 rendu (monte après D5). A3 @31ba7fbe59 rendu (nav). Lecteurs prod n°5 (1522) lancés sur @ef9e en 4 tranches.
- 01:58Z prod n°7 @1c3b16b892 (ausgabe-art, module material seul) : pas de re-merge (règle M4). D5 @609e693108 rendu : monte après OUI M4 n462 ⑧ + nav37b 336 + 4 bis 354f ; c-eventlog ⑤ = 103 avec D5 (+2 déclencheurs à acter au gel).
- 02:13Z D15 @0bcc3d8bb7 (6 l. App.jsx) + a3-lib @d09782d982 (WORTLAUT côté train) montés → 39 @abe2f9b850 (0 signature, wc ok, 31 fichiers 227/227). Prod n°8 @41551759f5 (rech Storno, register_v5 allumé) : hors App/Erloes, pas de re-merge. Lecteurs prod n°5 (1522) sur @ef9e : 15072/15083, rouges = leser-anker (gel), n297 ⑫ + praefixliste (corrigés @e0a792aa57, OUI M4 attendu), tl-antraege-schirm = banc navigateur refusé par sa garde hors lanceur (nav, pas un rouge). Jeton App.jsx n°10 → L07 (josan37, réveil M3). 38 posé par M4 → merge de sa tête dans le 39 avant le gel. Acte c-eventlog du gel : trg_15u (432670) + trg_12_fuelreq_rueckzahlung_genehmigt (432930) + B5 trg_17.
- 02:28Z josan37 a accusé le jeton App.jsx n°10 (L07). D15 4 bis 6693 sans rouge neuf, 370 nav à jouer. E7 @e23f67e465 rendu (5 migrations OUI A.mig, 3 conflits de registre au merge) : monté après D3. ba-01 lecteurs App.jsx 0 neuf. 38 = @945914d17c (pas de merge avant sa pose par M4).
- 02:42Z L07 @df757e4e47 (2 l. App.jsx) monté → 39 @11726733ea (0 signature, wc ok, 3 fichiers 26/26). Jeton App.jsx n°11 → M3.rech l.17228 (onglet 2025, OUI M4 02:32Z), avant T31. M4 02:32Z : A1 puis design-stamm5 (@e516739152, css37b, StammdatenSchirm + épingles t36) ; avec A2 : épingle stammdaten-e1 recalculée UNE fois après A1 + A2 + design-stamm5. D15 @b89c3f5bcf (banc de rendu) : remerger après nav37b. 38 : pose prête chez M4 (24/24) au BON.
- 02:57Z rech onglet 2025 @e8902c0214 (l.17228) monté → 39 @adbf79ed9d (23/23). Jeton App.jsx n°12 → T31 (css37b). A3 : pas de correctif pour l'emoji qui défile ; correctif @31ba7fbe59 monté seulement avec la preuve nav37 ; A4 clos (déjà corrigé). l-revue-b : RENDU ~05:45Z, pas de remontée. ba-01 Heute : OUI pilote à horloge fixée (copie locale non commise).
