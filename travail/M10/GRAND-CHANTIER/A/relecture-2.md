# Relecture indépendante n° 2 — lots livrés pour l'intégration 6 · M40-R2 · 04.12.2026

Relecteur : M40-R2 (second compte, lancé par M40). Lecture seule : aucun code écrit, aucune branche de lot poussée.
Base de comparaison : prod `ecb654f141`. Têtes relues : T7 @d63dabb36c, T12 @fc01fd03f8, T15 @59dd2d6297,
T16 @d3f78dd6e8, G1-bis @0a43c1f225, T6a @6efe659f62, **T3 @710b83d430** (tête actuelle d'origin ; le rapport t3.md cite 7bfd91365e).

## 0. Méthode
- Sources lues : `A/relecture.md` (A15, en entier), `M3/ARBITRAGE-FUSION-M10-1204.md`, `DECISIONS-M10-1204.md` (1–78),
  `PORTE-VISUELLE-1204.md`, `M3/POSE-DEUX-COMPTES-1204.md`, et le rapport de chaque lot (`A/<lot>.md`).
- Une worktree par lot + une par base nue (ecb654f141, 0f97a0f99a, b65216a37e, 51589e0973), `node_modules` du dépôt en lien.
- **Delta propre** = base propre du lot → tête (T7 : 0f97a0f99a = prod+T9 ; T12 : b65216a37e = prod+T13 ; T15 : 37461f5b8e = prod+T4+T5 ;
  G1-bis : 51589e0973 = train13-g1-attente+prod ; T16, T6a, T3 : ecb654f141).
- **Balayage automatique** du delta propre : fichiers intouchables (`src/legacy/App.jsx`, `styles.js`, `roles.js`, `AuthGate.jsx`,
  `src/index.css`, `src/App.css`, Istzeit), lookbehind `(?<=`/`(?<!`, DELETE/TRUNCATE/DROP TABLE/DROP COLUMN en migration et inverse,
  motifs de secrets, `create or replace` (fonction neuve ou redéfinie ?), cron, bancs existants modifiés, fichiers existants
  modifiés, timers/abonnements, écritures client, mots de paie en migration, auteurs et lignes d'attribution des commits.
- **Numéros de migration** : collision cherchée sur TOUTES les branches `origin/m10/*` et `origin/m3/*` (blob par blob).
- **Paire AUS** : le banc AUS md5 du lot est rejoué sur la branche, puis copié (banc + aide + empreinte, et le seul module de clé
  quand le banc l'importe) sur la base nue : les cas « AUS = base » doivent passer, la contre-épreuve « AN change » doit échouer.
- Bancs : `TZ=UTC` puis `TZ=Europe/Berlin`, `--maxWorkers=1`, tous sous `flock /tmp/banc.lock` (un à la fois ; aucun autre banc
  sur la machine : conteneur propre à ce compte, donc toutes les mesures valent « --seul »). `banc.sh` n'existe pas dans ce conteneur :
  `npx vitest run` direct.
- Captures : `travail/M10/captures-visuel-1204/<lot>/` sur le bus, regardées à l'œil.

## 1. Tableau des verdicts

| lot | tête | verdict code | porte visuelle | remarques bloquantes |
|---|---|---|---|---|
| T7 | d63dabb36c | **GO avec remarques** | **NON : aucune capture** (V5 en cours sur `m10/a-visuel-6-1204`) | ancien G1 via T9 |
| T12 | fc01fd03f8 | **GO avec remarques** | **NON : aucune capture** (V5 en cours) | ancien G1 via T13 |
| T15 | 59dd2d6297 | **GO avec remarques** | sans objet (aucun écran) | **ancien G1 via T4+T5 — non signalé par A15** |
| T16 | d3f78dd6e8 | **GO avec remarques** | **NON** (ids translittérés ; décision 71 non visible sur la carte) | — |
| G1-bis | 0a43c1f225 | **GO avec remarques** | **NON : aucune capture** (V5 en cours) | assertion « aucun Worker » remplacée |
| T6a | 6efe659f62 | **GO avec remarques** | **NON : aucune capture** (V5 en cours) | — |
| T3 | 710b83d430 | **voir §8** | **NON : captures périmées** (avant décision 73, contredisent la tête) | — |

(Rempli au fil de l'eau ; les bancs lourds sont dans chaque section.)

## 2. Constats communs
- **Aucun fichier intouchable**, aucun lookbehind (0 occurrence ajoutée, même dans les bancs), aucun DELETE/TRUNCATE/DROP TABLE/DROP
  COLUMN dans les migrations ni les inverses, aucun motif de secret, aucun cron, sur les 7 deltas propres.
- **Aucune fonction existante redéfinie** par aucun des 7 lots : tous les `create or replace` portent sur des fonctions neuves
  (vérifié : leur nom n'apparaît dans aucune migration de la prod ecb654f141). Le contrôle « corps à l'octet » est donc sans objet.
- **Numéros** : 200500 (T16), 200600 (T3), 200700 (T6a), 200900 (T7), 201300 (T15) → minutes 05, 06, 07, 09, 13 : aucune dans {0,1,14}.
  Un seul fichier par numéro sur toutes les branches `m10/*` et `m3/*`, sauf 200500 : `zw-verteilung-1204` porte une autre version
  (blob 22f08c4ac0) — collision connue, réglée par l'arbitrage M3 (condition 1 : `zw-*` jamais posée) ; l'intégration 6 porte bien la
  version de T16 (blob a3ddf5f0a0, identique).
- **Inverses** : présents pour les 5 migrations ; chacun refuse 55000 sous la clé AN ; ils ne font que `drop function` / `drop trigger` /
  `drop index` ; les tables neuves restent (0 perte de données).
- **Commits** : auteurs `M10-A<n> <m10@bus>`, `M10`, `M3`, `M13` ; 0 ligne Co-Authored-By / Claude-Session / nom de modèle.
- **`vertretung-pglite.test.js`** : T7 ET T16 y ajoutent chacun `20261204300000` (rouge préexistant de la prod) en plus de leur
  numéro → l'intégrateur ne doit le garder qu'une fois (condition 7 de l'arbitrage M3).
