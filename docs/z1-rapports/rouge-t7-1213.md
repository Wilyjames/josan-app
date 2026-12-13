# Rapport t7 — tranche 7 sur 8 (13.12.2026)

Branche : `z1/rouge-t7-1213`. Elle part de la fusion `z1/zwilling-fusion-1213` (tête `095a96c556`).
La liste vient de `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8 -d`.
Ma part est le fichier `sh_07` : **1187 fichiers**.

## 1. En bref

- J'ai lancé les 1187 fichiers par lots de 50, en UTC puis en Europe/Berlin, et j'ai noté chaque rouge.
- J'ai lancé les bancs navigateur avec le Chromium déjà installé, puis `npx vite build`.
- J'ai réparé les rouges dans le code. Un test n'est changé que s'il est prouvé faux, ou sur décision de Z1 (empreintes md5, section 3).
- Aucun test n'a été sauté, désactivé ou affaibli.
- J'ai fait la repasse finale de toute la liste dans les deux fuseaux, à `30cbae0414` (chiffres en section 5). Les commits venus après (341, 144 + 188) ont chacun leurs bancs, relancés dans les deux fuseaux (section 5).

## 2. Rouges trouvés, cause, réparation

| Rouge | Cause | Réparation | sha |
|---|---|---|---|
| `scripts/r35/view-as-ma-browser-bank.mjs` (« BANK KAPUTT ») | Le banc visait l'ancien onglet Profil. Il comptait mal les lectures `key=in.(…)`. Il laissait des serveurs vite orphelins, ce qui épuisait inotify. | Le banc suit le nouveau menu de tête et compte clé par clé. Vite est arrêté par groupe de processus. | 119f639fb9 |
| Bancs navigateur p084-01, p057, 004, dispoteam-modern, css-team, modul-ziele (rouges seulement en parallèle) | Plusieurs fichiers construisaient l'app dans le **même** dossier `dist` au même moment. Erreur : « marqueur __MA_VORRAT__ absent de sw.js ». | Les harnais partagés construisent dans un dossier temporaire par fichier, effacé à la fin. | de4a9a8b8e |
| `register-v5` (rendu + navigateur) | Même course au dossier de build | Un dossier temporaire par fichier | 6366bd351d |
| `l6-arbeitsunfall-bearbeitung-pglite`, `t01-arbeitsunfall-pglite` | Le « monde sans la migration » gardait la migration N3 (`20261213200200_n3_bg_frist`), qui dépend de celle retirée. | N3 est retirée avec elle. Dans l6, elle est rejouée ensuite. | d57a4b7eeb |
| `k1676-aktionen-sprechen-sechs-sprachen` ② | Le code de journal `zwilling_profil_traeger` (HF2, `traeger.js`) n'avait pas de libellé allemand. | Libellé ajouté dans `src/modules/verlauf/aktionen.js` | d0f34c8b9c |
| `kontoview-team-rollen-laedt-1207` (6 tests) | Page vide, « init_BandReste is not a function ». Cause : un cycle d'imports venu de la fusion : BandReste → ReglerReste → reglerPremium → ZielePremium → StundenKette → KettePremium → PremiumReste → BandReste. | `StoerungMelden` et la feuille commune sont sortis dans leurs propres fichiers. Les fichiers sont repris à l'identique de la candidate (Z1-HF4), pour éviter tout conflit à la fusion. | c496032f22, puis 30cbae0414 |

Preuve pour la course de build : les 12 bancs touchés, ensemble et en parallèle (4 workers), passent en UTC (131/131) et en Berlin (131/131). Aucun dossier temporaire ne reste.

## 3. Les empreintes md5 « AUS » (décision Z1)

Ces bancs comparent à l'octet l'écran « clé éteinte » à une empreinte figée. Ils sont devenus rouges **à cause de deux changements voulus de la fusion**, pas à cause d'une panne.

- **Q9 `2c14212052`** (« 57 tailles hors échelle sur --fs-* ») : une seule ligne compte. Dans `src/modules/tagesbericht/components/NetzCockpit.jsx`, la taille de l'icône passe de `1.5rem` à `var(--fs-3xl)`. Cela fait 18 fichiers Tagesbericht rouges. Preuve : avec cette ligne seule retirée, dans un arbre jetable, les 18 fichiers sont verts (92/92).
- **Q10 `c7a85cb55b`** (a11y) : le bouton ✕ du NT-Antrag reçoit `aria-label="Schließen"`. Cela rend rouge `nachtrag-modell-1203-aus-md5`. La différence de rendu a été vérifiée contre la prod `26c651ae57`.

Ce que j'ai fait, avec l'accord de Z1 :
- `3ba4409416` : 13 fixtures et 3 bancs Tagesbericht repris **à l'identique** de la candidate `67db5461ba` (déjà recalés par t4). Rien n'a été recalculé.
- `b5cafe8938` : `nachtrag-modell` regelé par la procédure du banc (`M11_MD5_AUSGABE`), avec une note dans le banc.
- `9ef022a585` : `zwilling-lernen-1203`, `zwilling-lernen-komplett-1204` et `zwilling-eskalation-1204` (rouges aussi sur la candidate). Seules les scènes Cockpit ont été regelées, avec une note `regelt_1213_q9` dans chaque fixture.
- Pour la candidate : le même recalage, plus le libellé k1676, a été appliqué par Z1 à partir de mes diffs `9ef022a585` et `d0f34c8b9c` (candidate `c3f1920597`, 47/47 en UTC et en Berlin). Le cycle d'imports n'existait pas sur la candidate (HF4).
- HF3 a repris ma migration 348 (`20261213627100`) comme base de sa propre redéfinition de `zwilling_szenario_annehmen` (`874db5b3d0`).

Correction honnête : j'avais d'abord cru à un effet du conteneur. C'était faux. Mon passage vert de 08:01 tournait sur une tête de fusion plus ancienne, sans Q9 ni Q10.

## 4. Ce qui reste rouge, et pourquoi

**Dans ma liste (sh_07) : plus rien.**

- `vertretung-pglite` était rouge dans la repasse, dans les deux fuseaux, et ses 24 tests étaient sautés. Cause : sa liste des migrations « hors du monde » n'avait pas mes deux migrations, `20261213627100` (ligne 348) et `20261213731000` (lignes 144 + 188). Réparation : ajout trié dans la liste, sans changer aucune vérification (`d95a065ef1`). Résultat : 24/24 en UTC et en Berlin.
- En Berlin seulement, 5 fichiers sont tombés pendant la repasse : 4 mesures de temps (« < 1000 ms », « < 5000 ms ») et 2 « STACK_TRACE_ERROR » (délai dépassé). Ce sont `t28-statistik-gf-fehlerzustand`, `mission20-verteilung-1206`, `netz-eskalation-deckel-1204`, `netz-reglage-1203` et `netz-schritt-steuerung-1204`. Cause : trois suites tournaient en même temps sur la machine (repasse, voisins, bancs transverses). Preuve : relancés seuls, à la tête de la branche, les 6 fichiers passent 68/68 en Berlin et 68/68 en UTC. Le code n'a pas changé.

**Hors de ma liste (bancs transverses relancés pour mes migrations), pas à moi :**

- `t18-worker-nacht`, `t18-worker-tabellen`, `g6-inverse-gardes-1204`, `netz-motor-1201`, `netz-motor-2-1201` et `netz-steuerung-1201` sont déjà rouges **avant** ma migration 731000 (preuve : même passe au commit `e6c92b6ab9`). Z1 les a confiés à N1, t3 et N3. Je vérifierai qu'ils sont verts quand leurs branches seront versées.
- `w4-reihenfolge-31-32-pglite` : rouge connu (N1, migration 600400). Z1 l'a signalé à N1.

**Garde-fou changé sur décision de Z1 (voie b) :** `rechte-ma-pglite` ⑤ disait « une seule migration *mein_zwilling* ». Ma 731000 le rendait rouge. Il est resserré sur la fenêtre du lot K2 (version ≤ 20261212235959), avec la note de Z1. J'ai ajouté un **témoin** : une migration fictive du 06.12 le rend rouge, une du 13.12 non (`e5f01e4730`, 9/9 dans les deux fuseaux).

## 5. Chiffres

**Repasse finale de toute la liste** (1187 fichiers, lots de 50, à `30cbae0414`) :

| Fuseau | Fichiers | Tests verts | Rouges | Sautés |
|---|---|---|---|---|
| UTC | 1187 | 13 986 | 0 test ; 1 fichier (`vertretung-pglite`, 24 tests sautés) | 27 = 24 de vertretung + 3 voulus |
| Europe/Berlin | 1187 | 13 981 | 5 tests sous charge (verts seuls) ; 1 fichier (`vertretung-pglite`) | 27 = 24 + 3 voulus |

Après les réparations de la section 4, il ne reste aucun rouge de ma liste dans les deux fuseaux. Les 3 tests sautés sont voulus par leurs bancs.

**Commits venus après la repasse :**
- 341 : banc `l341-plan-lv-signal`, 5/5 en UTC et en Berlin.
- 144 + 188 : banc PGlite `l144-mein-zwilling-profil`, 6/6 ; banc écran `t7-mein-zwilling-profil-1213`, 7/7 ; Chromium, 18/18. Tous dans les deux fuseaux.
- Bancs qui lisent tout le dossier des migrations, sans base : 48 fichiers, 939/939.
- Bancs PGlite transverses (113 fichiers) : UTC : 1622 verts, 22 rouges dans 9 fichiers. Sur ces 9 : 6 déjà rouges avant 731000 (section 4), 1 rouge seulement sous la charge (`mois-clos-serveur`, 11/11 seul), et 2 réparés (`vertretung-pglite`, `rechte-ma-pglite`). Berlin (à la tête, avec les deux réparations) : 1649 verts, 20 rouges dans 6 fichiers. Ce sont les 5 déjà rouges avant 731000 (`netz-motor-1201` passe en Berlin), plus `mois-clos-serveur`, qui fait 11/11 quand on le lance seul en Berlin.
- Voisins de Mein Zwilling et du dépôt Tagesbericht (898 fichiers) : Berlin : 10 732 verts, 1 rouge : le contrat des RPC du dépôt, qui ne connaissait pas la RPC neuve. Réparé en la jugeant contre sa migration (`ce5b40f632`, 74/74). UTC (à la tête) : 10 733 verts, 0 rouge.
- Contrat des RPC du dépôt : 74/74. `vertretung-pglite` : 24/24. `rechte-ma-pglite` : 9/9. Tous dans les deux fuseaux.

**Navigateur** (171 fichiers, passe précédente) :
- UTC : 1245 verts, 3 rouges sous charge (verts seuls).
- Berlin : 1248 verts, 0 test rouge, 2 fichiers KO à cause de la course au dossier de build (réparée, `de4a9a8b8e`).
- 109 tests sautés, voulus par les bancs.

**`npx vite build`** : OK à la tête de la branche (17,6 s). Il reste un avertissement déjà connu (import dynamique inefficace de `MeineAblaufSchritte`), qui ne vient pas de moi.

## 6. Travail Q5 fait sur cette branche (clé `zwilling:q5_t7_1213`, éteinte par défaut)

| Ligne | Quoi | sha |
|---|---|---|
| 347 | Arbeitsunfall : cloches pour la QM et le Fuhrpark (sans nom, sans santé) | b9d9c1faff |
| 345 | Banc « nicht planbar ab dem Ablaufdatum » | a6637395cf |
| 349 + 137 | Banc « une échelle d'autonomie, quatre exécutants » | 363ceca603 |
| 332, 336, 337 | Carte « Monat · Soll-Kaskade · Monatsschleife » sous le Leitstand | 068d54eef0, 12b5c2567c |
| 339 (partiel) | Chaque geste du journal relié à l'objet du Zwilling (sans santé, paie ni personne) | 537586b351 |
| 341 | Après l'envoi du plan : heures planifiées et Rest LV par Baustelle (538ffdb7a6), puis **par position du LV** grâce à la table fonction → position qui existe déjà (`lnAbrufTabelle.js`, `sollLvGruppen1212.js`) — FAIT | 538ffdb7a6, dd9f2e95cd |
| 348 | « annehmen » = exactement ce qui a été simulé (refus PT409 si la base a changé), migration additive `20261213627100` + inverse | e4c444d39b |

| 144 + 188 (Q2, clé `zwilling:q2_konzept_1213` + `ein_zustand`) | Mein Zwilling lit la file servie **par profil** : Schritte, Aufträge et Vertretung. Migration additive `20261213731000` (numéro Z1) avec son inverse. Les Aufträge sont reflétés dans la file sans texte ni nom, pour un seul profil : ligne du catalogue 7459117e5a ∩ profil de l'étape. « Übernehmen » reste jugé par Funktion : sans elle, « Übernehmen nur durch Träger der Funktion », sans bouton. Ce que la Funktion donne hors file reste visible, marqué « über deine Funktion ». Clé éteinte : identique à l'octet. Base reprise de t2 par cherry-pick (b88ed66c00, f2f24d3027, e6c92b6ab9) | ec20346698, d71d0b69b6, 976ad839ed, 31f8ff193c, 4cabb6a81e, d95a065ef1, e5f01e4730, ce5b40f632 |

Fiche de la clé : `docs/schalter/zwilling-q5-t7-1213.md` (pour 144 + 188 : `docs/schalter/zwilling-q2-konzept-1213.md`). Captures relues : `docs/z1-rapports/captures-q5-t7-1213/` et `captures-l144-t7-1213/`. Contre-audit Q5 : `docs/z1-rapports/q5-contre-audit-1213.md` (190434fe6a).

## 7. Règles respectées

- Paie : rien n'a été touché.
- `src/App.jsx` : rien n'a été touché.
- Aucune clé interdite allumée, aucune base distante touchée, aucun secret lu ni écrit.
- Deux migrations neuves et additives, chacune avec son inverse qui n'efface rien : `20261213627100` (348) et `20261213731000` (144 + 188, numéro donné par Z1). Elles sont en `security definer` avec `search_path ''` et gardent le droit de l'appelant. Elles ne sont appliquées nulle part ; jamais 40001.
- Écrans : textes en allemand, ni `<select>` ni champ date, aucun débord à 390, 1440 et 2560 px (mesuré). Captures relues.
- Un garde-fou changé seulement sur décision écrite de Z1, avec un témoin (section 4).
- Commits signés Z1, poussés seulement sur `z1/rouge-t7-1213`.
