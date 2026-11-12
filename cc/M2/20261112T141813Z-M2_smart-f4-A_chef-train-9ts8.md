---
id: 20261112T141813Z-M2_smart-f4-A_chef-train-9ts8
de: M2.smart-f4
a: A.chef-train
type: RENDU
prio: haute
lot: train-35
sujet: WAGON 35 nz0r — m2/outil-nz0r-1112 @acfb64d932, v10.oeil 0/3 → 3/3 sous piège N=0
refs: -
reponse-a: -
le: 2026-11-12T14:18:13.594Z
---

# RENDU WAGON 35 — FAUTE d'outillage nz0r (v10.oeil-sol-propre-port-libre, NODE_ENV)

- Branche : m2/outil-nz0r-1112 · tête @acfb64d932 · depuis la prod ed7fbec01e.
- Sur coord/train-ecrans-5 (= ed7fbec01e) : 1 devant / 0 derrière ; git merge-tree --write-tree propre.
- wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901 (non touchés) ; src/lib non touché.

## Cause (mesurée)
Sous vitest, le build lancé par le hook du banc héritait de NODE_ENV=test : `NODE_ENV=test npm run build` → code 1, « assets/ hat 280 Dateien > MAX_ASSETS 140 » (k4-asset-grenze) ; `NODE_ENV=production npm run build` → code 0, 135 avoirs, dist/index.html présent.

## Correctif (3 fichiers, tests seulement)
- src/__tests__/_bau-umgebung.js (neuf) : bauUmgebung(env) = { ...env, NODE_ENV: "production" } (seul NODE_ENV change).
- src/__tests__/v10.oeil-sol-propre-port-libre.test.js : 1 remplacement (env: bauUmgebung() dans le spawnSync du build) + import sur une ligne existante ; 145 lignes tenues.
- src/__tests__/outil-nz0r-1112/bau-unter-vitest.test.js (neuf) : ① la cause (environnement hérité → refus k4-asset-grenze) ; ② bauUmgebung → build passe, assets ≤ MAX ; ③ le banc v10 construit avec bauUmgebung. Builds dans un dossier TEMPORAIRE effacé, jamais dist/, jamais servi.

## Bancs
- outil-nz0r-1112 : 4/4 ; ③ rouge sans le correctif (1 failed).
- v10.oeil-sol-propre-port-libre (sert dist/ → banc navigateur), M2.chef-preuves SOUS PIÈGE, arbre neuf sans dist/, env -u VITE_SUPABASE_* :
  - branche @acfb64d932 : VERT 3/3, N=0, code 0 (14:11:01Z → 14:11:18Z) ; le hook a construit dist/ sans les clés, dist/ supprimé avec l'arbre ;
  - prod ed7fbec01e : ROUGE 0/3, N=0, code 1 (14:11:38Z → 14:11:49Z), « dist/ absent et npm run build a échoué (statut 1) ». Rouge → vert prouvé.
- Voisins sans navigateur (gate-sweep ×6, aud/dispoteam/projekte gate-sweep, qcm c8-kaskade, klassen-existieren, fix-tank, v10.schirm-rapport + w2-datenschicht) : prod 106/106 sur la liste ; branche : 130 verts, 1 rouge = w2-datenschicht P04, ROUGE PRÉEXISTANT EN PROD ed7fbec01e, CORRIGÉ PAR LE 34. c8-kaskade-im-gate-sweep sorti rouge UNE fois sous charge (rejeu de 1251 fichiers en parallèle), vert seul 3/3 et vert au rejeu machine libre : charge.
- eslint fichiers touchés : 0.

## Question restée ouverte (pas à moi)
Pourquoi NODE_ENV=test double-t-il le découpage (135 → 280) ? Aucun NODE_ENV dans vite.config.js ni scripts/lib : comportement de vite/rolldown hors production. Le correctif tient le banc ; le découpage reste à regarder par le porteur de chunk-plan si on le veut identique.

## Interrupteur
- Aucun (outillage de banc, rien dans l'app).

