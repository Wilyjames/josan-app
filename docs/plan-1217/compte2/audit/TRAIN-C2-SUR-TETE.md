# TRAIN-C2-SUR-TETE (I129) — v2 : sur la tête 99059646f0, avec les c2-int

**Ce train sert de preuve. Il n'est pas à poser.**
- Branche `reprise/c2-train-essai-1219` (la v1 reste dans l'histoire, contenu non repris : fusion `-s ours`).
- Base : `reprise/pose-1218-n-essai` @99059646f0 (vague 22).
- Méthode : `cherry-pick -x` dans l'ordre du §2. Générés refaits par leur script ; les deux `--pruefen` sont verts.
- Contrôles par chemin sur les 91 fichiers du diff : aucun fichier de paie (aucun n'a été ouvert), aucun épinglé, aucune zone interdite, 0 lookbehind ajouté dans src.
- Deux fichiers seulement sortent au filtre : un patch dans `besoins/defauts-essai-n/` (patch pour C1), et `supabase/rollback/20261219503600` (rollback seul, de relecture-sql-c2, hors plage interdite).

## 1. Tableau v2

| lot | sha pris | état | conflits | bancs (train, UTC = Berlin) |
|---|---|---|---|---|
| zyklus-couche, lookbehind-banc, garde-cycles, defauts, r33, a06-6+A54, reinheit-1219b, zyklus-traeger, nutzen-bilanz, zeitband, rang, signal-eintraege, fiches-reste | (liste) | déjà posé (ancêtres) | — | verts ; rang-aus-empreinte 5 rouges **aussi sur la tête nue** |
| audit-10-4 1219b | 20f47e88bd 102cf1cfe6 | vide (générés) | — | — |
| ziel-haus | 51f661bda0 | à poser | — | vert |
| einmal seul | d4a4da78dc | **NON pris en v2** : contredit c2-int-einmal-pur (même banc einmal-1219) | einmal-1219.test.js | — |
| appelants-a 1219b | e30ef5b986 | à poser | — | rahmen-leser-a5 vert |
| 403-relance-n2 1219b | 5c6445887d | à poser | scan.mjs : union (+ correctif de résolution 41018339f1 : signature `branche, gegen` de la tête) | c2-403-erschoepft 3/3, c2-403-scan 11/11 |
| rouges-pose-n 1219b | dfab360023 | à poser | — | verts |
| c2-int-mutation-bancs | 19e4b79c04 | à poser | — | verts |
| c2-int-einmal-pur | 471fae5c0a d01a9746c8 | à poser (au lieu de d4a4) | — | einmal-1219 vert |
| c2-int-bancs-paie-coupe | ef2659d5cc | à poser après einmal-pur | — | verts |
| c2-int-ecran-choix | c9a22d4af1 (fiches) | posé ; **7d93cb0c58 NON** (conflit sur la tête nue : Choix.jsx, choixWelt.js, anfrageTor.js, 2 bancs) | — | — |
| c2-int-maquette | aba8f1ac7f | **NON** : conflit sur la tête nue (c2-maquette-choix.test.jsx) | — | — |
| c2-int-audit-reste | bbb7ff732e | **NON** : conflit sur la tête nue (V2Vergleich.jsx, fichenIndex) | — | — |
| c2-int-audit-revue | bc1a56ab21 | posé | — | **audit-revue-1219 6 rouges ; aussi rouge posé SEUL sur la tête** (lot × tête : attend solveur/modellRessourcen, it.fails devenus verts) |
| c2-int-garde-hotes | 18e974022e 502fe060be 522377e158 | à poser | — | verts |
| c2-int-langue | 9b2f94d255 | à poser | — | verts |
| c2-int-paie-garde | 8933ca7705 | posé | — | **paie-garde-graphe 1 rouge ; aussi rouge SEUL** : 4 bancs importent src/lib/woche.js (import cité, cible non ouverte), « import direct nouveau » contre pose-1217-l |
| c2-int-pilot-branche/p3/plan/sens-essai-n (-f5) | 679c417636 04362143c9 c371362cb5 781a050f80 fb8b7a4244 fa9058dbc6 1fcde6615b ae5ba1f405 | à poser (chaîne -f5) | générés refaits | pilot-173-174 : 1 rouge contre 2 sur la tête (mieux) |
| c2-int-relecture-c2-moteurs | 3a97d67bba 28be8e7cbc 88fec797d0 | à poser | — | verts |
| c2-int-relecture-sql-c2 | aa05938a83 59e178f261 | à poser | — | 14 verts + 1 it.fails voulu |
| c2-int-sicht-ma-c2 | 6621d08f2a | à poser | — | vert |
| c2-int-signalplan-cles | f56f15ce98 | posé | — | **c2-cles-2bis 10 rouges ; SEUL : 12 rouges** (lot × tête : liste de 51 clés contre 78 fiches ; clés audit_reste, banc_croise, ziel_haus, zugang absentes de la liste) |
| c2-int-zwei-tabs-c2 | 953e4d347d | à poser | générés refaits | verts |
| c2-int-zyklus-pur | 2b30851223 89320ce787 4de29a5164 | à poser | — | verts |
| déjà dans la tête | 403-c2, fristen-fragil, montages, solveur, solveur-schnell, zwilling-graphe(-tete), zwilling-reel(-tete), zugang-c1-1219b, aus-octet-global | déjà posé | — | — |
| warum-liste-karte | 83371b0b44 ae0b1acbc7 | **NON** : conflit sur 99059646f0 (Teile.jsx, V2LageVoll.jsx, stil.js) ; décision C2 sur les 4 empreintes (v1 §3) | — | — |
| rouges-pose-n | dddd250cef | **NON** : architektur §1b (v1 §3) | — | — |
| 85864e4dd9 | — | **NON** : zone interdite warum/** | — | — |

## 2. Contrôles d'ensemble v2 (train @41018339f1 contre tête nue @99059646f0)

- **Build factice** : rc 0. Les 11 `VITE_SUPABASE_*` sont à faux.supabase.co, 168 assets (≤ 400), seul hôte faux.supabase.co.
- **keine-paie** : 460/460 en UTC et à Berlin.
- **pruefen --check** : 78 fiches pour le train, 76 pour la tête. Les 16 fiches en défaut sont **les mêmes** (diff vide).
- **fichenIndex / schalterManifest --pruefen** : verts.
- **102 fichiers de banc**, UTC et Berlin identiques : 86 verts. Les 16 autres se répartissent ainsi :
  - 2 corrigés depuis (c2-403, par ma résolution) ;
  - 1 it.fails voulu ;
  - 1 skipped déjà dans la tête (perf-0511) ;
  - 8 rouges **identiques sur la tête nue** : liste-h6-appdaten, c2-zugang-chromium, montages-c2, rang-aus-empreinte, inverse-reel, liste-karte, audit06, audit12 ;
  - 1 meilleur que la tête (pilot-173-174) ;
  - **3 rouges lot × tête**, rouges aussi quand le lot est posé seul : c2-cles-2bis, paie-garde-graphe, audit-revue.
- **Rouges créés par une combinaison de lots en v2 : AUCUN.** Le seul couple trouvé est einmal seul × einmal-pur, deux versions du même correctif : il faut en poser une seule.

## 3. Ordre de pose sûr pour C1 (sur 99059646f0)

1. ziel-haus 51f661bda0
2. appelants-a-1219b
3. 403-relance-n2-1219b, scan.mjs par union : garder `branche, gegen` dans la signature
4. rouges-pose-n-1219b
5. c2-int-mutation-bancs, puis einmal-pur (**à la place de** einmal seul d4a4da78dc), puis bancs-paie-coupe
6. c2-int-garde-hotes, langue, relecture-c2-moteurs, relecture-sql-c2, sicht-ma-c2, zwei-tabs-c2, zyklus-pur, ecran-choix c9a22d4af1 (fiches)
7. la chaîne pilot -f5 : pilot-plan-1219-f5 contient branche, p3 et sens-essai-n
8. après réparation par leur auteur : signalplan-cles, paie-garde, audit-revue (rouges lot × tête) ; maquette, ecran-choix 7d93cb0c58, audit-reste (à rebaser) ; warum-liste-karte (à rebaser, avec la décision sur les empreintes) ; dddd250cef (avec §1b).

---

# v1 (historique) — train partiel sur 940486de62, sans integration

**Ce train sert de preuve. Il n'est pas à poser.**
- Branche : `reprise/c2-train-essai-1219`, posée sur la tête `reprise/pose-1218-n-essai` @940486de62 (qui contient f6173a5375).
- Méthode : `git merge-base --is-ancestor` (pointe déjà dans la tête), puis `cherry-pick -x` dans un ordre fixe.
- Un pick vide après régénération des générés compte comme « déjà posé ».
- Générés (fichenIndex, schalterManifest) refaits par leur script après chaque pick ; les deux `--pruefen` sont verts sur le train.
- Paie : aucun fichier de paie ouvert, aucun touché (contrôle par chemin, sur les 41 fichiers du diff). Aucun fichier épinglé, aucune zone interdite, aucun lookbehind ajouté dans src.

## 1. Tableau

| lot | sha | déjà posé / à poser | conflits | bancs (train, UTC + Berlin) |
|---|---|---|---|---|
| zyklus-couche | 7d2cd7fc6b | déjà posé (ancêtre) | — | verts |
| lookbehind-banc | 219e2dbe66 | déjà posé (ancêtre) | — | verts |
| garde-cycles | 7399d46a85 | déjà posé (ancêtre) | — | verts |
| defauts | 3d3b1fbb41 (+fe9b5fb296) | déjà posé (fusion 142) | — | verts |
| r33 | 2492304cde | déjà posé (ancêtre) | — | verts |
| a06-6 (+A54 ddd6faafd4) | 502ebd7a4f | déjà posé (ancêtre) | — | **tafel-a06-6 rouge par warum-liste-karte (§3)** |
| reinheit-paie 1219b | ff3983e6c1 | déjà posé (ancêtre) | — | verts (keine-paie : rouge déjà dans la tête, §3) |
| zyklus-traeger | 668b3b989c | déjà posé (ancêtre) | — | verts |
| nutzen-bilanz | cf08a6bb0d | déjà posé (ancêtre) | — | **nutzen-bilanz rouge par warum-liste-karte (§3)** |
| zeitband | 940368998b | déjà posé (ancêtre) | — | zeit-audit13, zeit.test : 1 rouge chacun, déjà dans la tête |
| rang | 7b4ab60d2a | déjà posé (ancêtre) | — | **rang-aus-empreinte 5 rouges par warum-liste-karte (§3)** |
| signal-eintraege | 983c63cddf | déjà posé (ancêtre) | — | verts |
| fiches-reste | 43dace724e | déjà posé (ancêtre) | — | verts |
| audit-10-4 1219b | 102cf1cfe6 | à poser = **vide** : 20f47e88bd et 102cf1cfe6 sont des générés ; régénérés sur la tête, ils ne changent rien | — | verts |
| zugang-cle-n → warum-liste-karte | ae0b1acbc7 (83371b0b44 + ae0b1acbc7) | **à poser** | fichenIndex + schalterManifest (refaits par script) | zugang-1219, liste-karte verts ; **casse 4 bancs d'empreinte (§3)** |
| einmal | d4a4da78dc | **à poser** | — | einmal-1219 vert |
| ziel-haus | 51f661bda0 | **à poser** | — | voreinstellung-suche-1219 vert |
| §2 rouges-poses-pures | 2d4293adfa, 9f81ae4244 | src déjà dans la tête (useC2Quellen par chatHost, fe9b5fb296/3d3b1fbb41) ; **docs seulement** | useC2Quellen.js : tête gardée ; LISEZ-MOI : version 2d42 (9f81 en est l'ancêtre, à poser AVANT 2d42) | app-ergaenzungen-1219 vert |
| §2 rouges-essai-2 | e13d190143 | src **déjà dans la tête** (et remplacé par einmal/ziel-haus seuls) ; docs seulement | 5 fichiers, la tête est gardée partout ; recette-an-chromium absent de la tête (il part avec integration) | — |
| §2 appelants-a | 9534a7b60c | **à poser** | — | rahmen-leser-a5 vert |
| §2 403-relance-n2 | 258c99bea4 | **à poser** | scripts/c2-403/scan.mjs : union (gardes client de la tête + `erschoepft` + signature `branche, gegen`) | c2-403-erschoepft, lektion-libelle, voreinstellung-1219 verts |
| §2 rouges-pose-n | dddd250cef | **à poser seulement avec §1b** | — | **architektur-16-1-2 rouge (§3)** ; rueckkehr-1219 vert |
| §2 rouges-pose-n | 882827996b | déjà posé (vide : la tête garde le banc de signal-eintraege 983c63cddf) | signal-eintraege-1219.test.js | — |
| §2 rouges-pose-n | 85864e4dd9 | **NON POSÉ : arrêt** | conflit dans `v2/ansicht/warum/__tests__/warum-fahrten-1218.test.jsx` = ZONE INTERDITE | — |
| §2 sens-essai-n | 8af77792f2 | **NON POSÉ : dépend d'integration** | plan.js : ses 4 clés (pilot_p3, neuberechnen, kontinuitaet_experte, zugang_c1) sont des lots d'integration ; 4 fiches docs/schalter en conflit | — |

Les deux bancs a06-6 et audit54 de la liste ancienne ne sont plus dans la tête (fichiers supprimés depuis) : `audit104/relecture-audit104-1219.test.jsx` et `szenario/audit54.test.js`.

## 2. Contrôles d'ensemble (train @cc32ec37b4 contre tête nue @940486de62)

- **Build factice** : rc 0. Les 11 `VITE_SUPABASE_*` sont à faux.supabase.co, 167 assets (≤ 400), seul hôte `https://faux.supabase.co`.
- **keine-paie** : train 438/439, tête 436/437. Le même rouge est déjà dans la tête : `ansicht/zweiter/zweiterStand.js → src/lib/rechte.js → src/lib/lohnKontoProfile.js`. Import cité ; la cible n'a pas été ouverte.
- **pruefen --check** (scripts/c2-fichen/pruefen.mjs) : 69 fiches pour le train, 68 pour la tête. Les 12 fiches en défaut sont les mêmes ; la nouvelle concept-v2-zugang-1219 passe.
- **fichenIndex / schalterManifest --pruefen** : verts.
- **79 fichiers de banc** (ceux des lots, plus keine-paie et architektur) : 63 verts. Les 16 non verts :
  - 2 ABSENT ;
  - 7 déjà rouges dans la tête : chiffres-einsatz-1215, lot6-konvergenz, c2-zugang-chromium (4), zeit-audit13, zeit.test, d2-banc ;
  - 1 « skipped » déjà dans la tête : perf-0511 diagnose ;
  - 1 instable : ablauf-browser-1218 en UTC, rouge une fois puis vert 2 fois sur 2 ;
  - **5 rouges nouveaux** (§3).

## 3. Rouges créés par une combinaison

| rouge nouveau | cause (couple) | preuve |
|---|---|---|
| rang-aus-empreinte-1219 (5/6) | warum-liste-karte 83371b0b44 × rang | rouge dès le seul pick e79ec9e5bd |
| nutzen-bilanz-1219 ① AUS à l'octet | warum-liste-karte 83371b0b44 × nutzen-bilanz | idem |
| tafel-a06-6-1219 empreinte | warum-liste-karte 83371b0b44 × a06-6 | idem |
| fermeture-1219 « Lage même rendu » | warum-liste-karte 83371b0b44 × fermeture (tête) | idem (le 2e rouge, choixWelt.js 87 ≠ 85, est déjà dans la tête) |
| architektur-16-1-2 §5 | rouges-pose-n dddd250cef × tête | la tête a déjà écrit l'arête ressourcen → personal au §1b et dans le banc ; dddd250cef la retire du code |

**Cause du premier groupe.** 83371b0b44 retire de `ansicht/stil.js` les règles 2.75rem, posées sans clé dans la tête. Il les remet derrière `concept:v2_zugang_1219` (AUS = la feuille d'avant zugang), et ajoute un `style` en ligne sur `ol.v2l-kette` quand la clé est AUS. Avec la clé AUS, le DOM et le CSS reviennent à la base d'avant zugang. Ils ne sont donc plus ceux de la tête, sur laquelle les empreintes de rang, nutzen, a06-6 et fermeture ont été prises.

**La décision revient à C2.** Deux voies :
- (a) on garde « AUS = base d'avant zugang » : les 4 empreintes sont à reprendre dans le même train que warum-liste-karte ;
- (b) on ne pose pas warum-liste-karte.

**Second cas.** Ne pas poser dddd250cef sans écrire aussi le §1b d'ARCHITEKTUR-16.md et le banc (arête ressourcen → personal retirée). Autre voie : y renoncer, puisque la tête accepte l'arête.

## 4. Ordre de pose sûr pour C1 (sur la tête du jour)

1. einmal d4a4da78dc
2. ziel-haus 51f661bda0
3. appelants-a 9534a7b60c
4. 403-relance-n2 258c99bea4 (scan.mjs par union)
5. docs seuls : 9f81ae4244 puis 2d4293adfa (useC2Quellen : garder la tête), puis e13d190143 (garder la tête)
6. warum-liste-karte 83371b0b44 + ae0b1acbc7 : **seulement avec la reprise des 4 empreintes** (décision C2), générés refaits par script
7. dddd250cef : seulement avec §1b et banc architektur
- Ne pas poser : 85864e4dd9 (zone warum) ; 8af77792f2 (après integration) ; 882827996b, 20f47e88bd et 102cf1cfe6 (vides).

## 5. Reste à faire (v2 de ce document)

- Depuis cette v1, la tête est passée à 99059646f0.
- Sur origin sont arrivées 29 branches `reprise/c2-int-*-1219` et des versions `-1219b` : 403-relance-n2, appelants-a, rouges-pose-n, zugang-c1.
- Elles entreront dans la v2 du train.
