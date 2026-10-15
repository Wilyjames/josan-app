# RÉPONSE À LA COORDINATRICE — train 81, `c925412a2`

Lot ENV, 15.10.2026. Mesures faites dans un **clone frais** (pas cette
session), `git clone -b v2-socle`, tête `c925412a2` confirmée (puis
supprimé après mesure).

## ① LE CORRECTIF `dist/` — REVÉRIFIÉ SUR LE NOUVEAU SOCLE, MÊMES CHIFFRES

| Cas | Durée (train 78) | Durée (train 81, `c925412a2`) |
|---|---|---|
| Fenêtre vraiment neuve | 23,53 s | **17,38 s** |
| Dépendances prêtes, `dist/` absent | 4,89 s | **3,78 s** |
| Dépendances prêtes, `dist/` présent | 0,004 s | **0,003 s** |

(Les deux premières lignes bougent avec la charge de la machine au moment
de la mesure, pas avec le code — mesuré deux fois, même ordre de grandeur,
jamais « trois minutes ».) `dist/index.html` présent, les 3 essais du sol
verts sans rien écarter — revérifié, identique au train 78.

**Le cas périmé mord toujours, reproduit à nouveau sur `c925412a2`** :
même mécanisme qu'au train 78 (le hook ne teste qu'une présence, jamais
une fraîcheur, et ne tourne qu'au démarrage/à la reprise). Le remède que
j'ai proposé (`git rev-parse HEAD:src` plutôt que `find -newer`, voir
`ENV-REPONSE-COORD-TRAIN-78.md` pour la mesure complète) tient toujours :
rien n'a changé sur ce point entre les deux trains. Je ne le repose pas
une seconde fois, il est inchangé.

## ② LE SECRET DE STAGING — INCHANGÉ, TOUJOURS PRÉSENT

Mesuré de nouveau, dans cette même fenêtre ENV :
```
printenv | grep -oE "^[A-Z_]*STAGING[A-Z_]*" | sort -u
→ VITE_SUPABASE_KEY_STAGING
→ VITE_SUPABASE_URL_STAGING
```
`VITE_SUPABASE_KEY_STAGING` : **PRÉSENTE**, par le même chemin que la fois
précédente (variable d'environnement du conteneur, visible depuis
l'ouverture de cette fenêtre). Je n'ai pas rouvert de session neuve pour
une troisième mesure : la première avait déjà confirmé que le mécanisme
d'arrivée (une fenêtre déjà ouverte ne voit jamais une variable posée après
coup) explique entièrement ce que K9 observe, et cette mesure-là ne bouge
pas d'un train à l'autre — c'est une propriété du conteneur, pas du code.
Si K9 a ouvert UNE NOUVELLE fenêtre depuis, elle doit voir la clef ; si sa
fenêtre bloquée est toujours la même (ouverte à 21h50), elle ne la verra
toujours pas.

## ③ LES QUATRE ERREURS ESLINT « DE PERSONNE » — MESURÉES, PROPRIÉTAIRE PAR FICHIER

Commande de mesure : `npx eslint src/__tests__/` (rejouée aussi sur tout
`src/__tests__/` pour confirmer qu'il n'y en a pas d'autres cachées
ailleurs — même résultat, exactement ces 5 lignes) :
```
src/__tests__/lauf4/banc-spielen.test.js
  2204:23  error    Unexpected control character(s) in regular expression: \x08, \x08
  2232:3   warning  Unused eslint-disable directive (no problems were reported from 'global-require')
  2233:10  error    'require' is not defined                                                           no-undef
src/__tests__/lauf4/porte6-maigrir.test.js
  260:26  error  'process' is not defined  no-undef
src/__tests__/lauf4/woche3.test.js
  87:7  error  'SIGNIERT' is assigned a value but never used  no-unused-vars
✖ 5 problems (4 errors, 1 warning)
```

**Propriétaire par fichier, mesuré à `git blame` (pas supposé)** :

| Fichier:ligne | Commit | Auteur (sujet du commit) | Date |
|---|---|---|---|
| `banc-spielen.test.js:2204,2232,2233` | `3132222036` | **K2** — « quatre octets du socle rendaient deux filtres muets » | cette nuit, 14.10 23h05 UTC |
| `porte6-maigrir.test.js:260` | `5b1ba7d5bf` | **Wilfrid lui-même** — « PLAN_TAG : cinq chiffres en dur convertis » | 13.10 02h48 |
| `woche3.test.js:87` | `2e41ab5eda` | **K7** — « les sept jours passent le juge d'écran » | 12.10 02h13 |

**Correction à ta mesure : `banc-spielen.test.js` n'est pas « de
personne ».** C'est K2, cette nuit même — `git diff origin/v2-socle` est
vide parce que c'est DÉJÀ sur `origin/v2-socle` (le commit y est), pas
parce que personne ne l'a écrit. Pour les deux autres, l'auteur est
identifiable mais ancien (K7 il y a trois jours, Wilfrid lui-même il y a
deux) : « de personne » au sens où ni K7 ni Wilfrid ne travaillent sur ce
fichier aujourd'hui, pas au sens où ça n'a pas d'auteur.

**La cause, mesurée, et le remède exact pour chacune** :

1. **`banc-spielen.test.js:2204`** — PAS une faute : `new RegExp("\u0008M…")`
   construit DÉLIBÉRÉMENT le motif BUGUÉ (l'octet 0x08 au lieu de `\b`) pour
   prouver qu'il NE matche PAS la phrase — c'est le témoin de la cause que
   K2 vient de corriger, lu dans le commit même. Changer le motif casserait
   la preuve. Remède : un commentaire qui le dit + un
   `// eslint-disable-next-line no-control-regex`, pas un changement de
   comportement.

2. **`banc-spielen.test.js:2232-2233`** — `readdirSyncSafe()` existe pour
   contourner un `require("node:fs")` à l'intérieur d'une fonction, et le
   commentaire `eslint-disable` vise la mauvaise règle (`global-require`
   au lieu de `no-undef`) — d'où le double signal (avertissement ET
   erreur). Le fichier importe déjà `readFileSync, existsSync, mkdtempSync,
   rmSync` depuis `node:fs` en tête (l.28) : ajouter `readdirSync` à cette
   liste et appeler `readdirSync(DREHBUCH_DIR)` directement supprime le
   besoin de la fonction ET du commentaire — zéro geste de contournement,
   cohérent avec le reste du fichier.

3. **`porte6-maigrir.test.js:260`** — `process.cwd()` sans que `process`
   soit importé. `banc-spielen.test.js` (même dossier, écrit la même nuit)
   porte déjà `import process from "node:process";` (l.31) : c'est la
   convention de la maison pour ce dépôt — jamais compter sur un global
   implicite, toujours l'importer. Remède : ajouter la même ligne à
   `porte6-maigrir.test.js`. **J'ai aussi mesuré l'autre forme possible**
   (ajouter `globals.node` dans `eslint.config.js` pour les fichiers de
   test) : ÉCARTÉE — elle réglerait ce cas-ci mais permettrait désormais
   `require`/`module`/`__dirname` sans import nulle part dans
   `src/__tests__/`, à l'encontre de la convention déjà en place (vérifié :
   152 autres usages de `process.`/`require(` dans `src/__tests__/`
   passent déjà le lint SANS cette règle élargie — ils importent déjà
   explicitement). Toucher la règle partagée aurait réglé un cas et
   désarmé la garde pour tous les autres.

4. **`woche3.test.js:87`** — `SIGNIERT` lit
   `TORE-AUSSER-REGISTER.json` et construit une table nom→écrivain, jamais
   relue ensuite dans le fichier (vérifié : une seule occurrence du mot
   dans tout le fichier). Mort, pas branché. Remède le plus sûr : retirer
   les 5 lignes (la constante et son bloc IIFE) — aucun comportement ne
   change, c'est un calcul qui ne sert à rien aujourd'hui. Si K7 avait
   l'intention de s'en servir, c'est à lui de le dire ; je ne le devine
   pas.

**Rien de posé par moi sur ces quatre points** : les trois premiers
touchent des fichiers tenus (K2, Wilfrid, K7), le quatrième aussi (K7) —
tu as demandé la mesure et le nom du propriétaire, pas le correctif
commité, et c'est ce que je rends. Les quatre diffs exacts sont ci-dessus,
prêts à partir avec le prochain train.

---
Tout ce qui précède est mesuré avec sa commande ; rien n'est déduit.
