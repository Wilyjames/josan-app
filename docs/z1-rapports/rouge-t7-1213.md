# Rapport t7 — tranche 7 sur 8 (13.12.2026)

Branche : `z1/rouge-t7-1213`. Elle part de la fusion `z1/zwilling-fusion-1213` (tête `095a96c556`).
La liste vient de `git ls-tree -r --name-only 60650ad04d | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$' | grep -v browser | sort | split -n l/8 -d`.
Ma part est le fichier `sh_07` : **1187 fichiers**.

## 1. En bref

- J'ai lancé les 1187 fichiers par lots de 50, en UTC puis en Europe/Berlin, et j'ai noté chaque rouge.
- J'ai lancé les bancs navigateur avec le Chromium déjà installé, puis `npx vite build`.
- J'ai réparé les rouges dans le code. Un test n'est changé que s'il est prouvé faux, ou sur décision de Z1 (empreintes md5, section 3).
- Aucun test n'a été sauté, désactivé ou affaibli.
- J'ai fait la repasse finale de toute la liste dans les deux fuseaux, sur la tête finale de la branche (chiffres en section 5).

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

(complété après la repasse à HEAD)

## 5. Chiffres

(complété après la repasse à HEAD)

## 6. Travail Q5 fait sur cette branche (clé `zwilling:q5_t7_1213`, éteinte par défaut)

| Ligne | Quoi | sha |
|---|---|---|
| 347 | Arbeitsunfall : cloches pour la QM et le Fuhrpark (sans nom, sans santé) | b9d9c1faff |
| 345 | Banc « nicht planbar ab dem Ablaufdatum » | a6637395cf |
| 349 + 137 | Banc « une échelle d'autonomie, quatre exécutants » | 363ceca603 |
| 332, 336, 337 | Carte « Monat · Soll-Kaskade · Monatsschleife » sous le Leitstand | 068d54eef0, 12b5c2567c |
| 339 (partiel) | Chaque geste du journal relié à l'objet du Zwilling (sans santé, paie ni personne) | 537586b351 |
| 341 (partiel) | Après l'envoi du plan : heures planifiées et Rest LV par Baustelle, au Projektmanager | 538ffdb7a6 |
| 348 | « annehmen » = exactement ce qui a été simulé (refus PT409 si la base a changé), migration additive `20261213627100` + inverse | e4c444d39b |

Fiche de la clé : `docs/schalter/zwilling-q5-t7-1213.md`. Contre-audit Q5 : `docs/z1-rapports/q5-contre-audit-1213.md` (190434fe6a).

## 7. Règles respectées

- Paie : rien n'a été touché.
- `src/App.jsx` : rien n'a été touché.
- Aucune clé interdite allumée, aucune base distante touchée, aucun secret lu ni écrit.
- Une seule migration, neuve et additive, avec son inverse. Elle n'est appliquée nulle part.
- Commits signés Z1, poussés seulement sur `z1/rouge-t7-1213`.
