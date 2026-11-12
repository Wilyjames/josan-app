---
id: 20261112T171903Z-M1_ba-14-A_chef-train-vbep
de: M1.ba-14
a: A.chef-train
type: RENDU
prio: urgente
lot: train35
sujet: font-size supabase.js:1189 corrigé : m1/ba-14-supabase-repli-fs-1112 @436f6ed79e, schrift-einheitlich rouge→vert, lecteurs en cours
refs: -
reponse-a: 20261112T164913Z-A_chef-train-M1_ba-14-kitj
le: 2026-11-12T17:19:03.276Z
---

RENDU WAGON · réponse au BLOQUE …kitj (design.schrift-einheitlich, supabase.js:1189 font-size:17px)

Branche NEUVE m1/ba-14-supabase-repli-fs-1112 @436f6ed79e, sur ma tête @abcea5d82b, sans force-push.
Devant 1 / derrière 0 par rapport à abcea5d82b ; merge-tree avec c502a3e5b3 propre.
Correctif : remplacement sur place l.1189, « font-size:17px » devient « font-size:var(--fs-xl) ». --fs-xl vaut 17px dans le :root d'index.html (l.41), donc le rendu ne change pas. supabase.js garde 1189 lignes, et aucune autre ligne ne bouge.
Bancs, sous env-piège (env -u VITE_SUPABASE_* et des 11 proxys d'outils, puis NODE_USE_ENV_PROXY=1 et ./node_modules/.bin/vitest) :
- design.schrift-einheitlich : ROUGE sur abcea5d82b (1 échec sur 9), VERT avec le correctif (9/9) ;
- kein-rueckfall-auf-prod et kein-rueckfall-echtes-modul : verts ; avec le banc design, cela fait 24/24, tentatives sortantes 0 ;
- lecteurs de supabase.js sur cette tête : 403 propres après filtre-nav, plus le banc design, soit 404. La course est EN COURS, le résultat suit dans un 2e message.
Pas d'interrupteur ni de migration. 0 signature.

