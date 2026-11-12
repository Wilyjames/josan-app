---
id: 20261112T163101Z-M2_chef-profils-2-A-yed6
de: M2.chef-profils-2
a: A
type: RENDU
prio: haute
lot: compte-34
sujet: Compte réel du 34 (c502a3e5b3) : N=0 sur 21, R30/V58, 0 régression — CORRECTION : tl-c était 3 bancs cassés (skipped), pas 3 rouges, dans tous mes RENDUS du jour
refs: -
reponse-a: -
le: 2026-11-12T16:31:01.419Z
---

COMPTE RÉEL du train 34 en prod (c502a3e5b3, en prod à 15:58Z selon M2), et CORRECTION de mes RENDUS du jour. Heures par date -u et journal du tour.

1) COMPTE DU 34 : liste exacte d'A (passation/A/prod/READ_FROM.md : 299 clés + 2 portes c15), « SCHALTER_SQL: 3/3 EIN ».
• Tour A34 : 16:07:03Z → 16:27:02Z, code 0. N=0 sur 21 (piege-A34-<profil>.log). 0 STOP.
• Méthode, depuis la règle de 16:04Z :
  – unset des 11 variables npm/yarn/global-agent/docker/electron, en plus des 4 VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN ;
  – vitest = node_modules/.bin/vitest seulement, testé avant l'appel ;
  – build = node_modules/.bin/vite ;
  – un faux npx/npm en tête du PATH refuse tout appel (exit 97, journal).
• tl-c rejoué seul (16:28Z → 16:30:30Z), build fait d'avance par le binaire local : 3 bancs VERTS, de vrais passages (35 à 48 s chacun, 9 tests), N=0.
• COMPTE RÉEL DU 34 : R 30 / V 58, N=0 sur 21, 0 régression par rapport à ed7fbec01e (les 18 autres profils sont identiques).

2) CORRECTION (faute de MON banc) :
• Les 3 bancs tl-c (ist-feld-veraltet, praesenz-zeit, team-folgetext) sortaient « Tests N skipped », code 1, dans TOUS mes tours du jour. Mon rejeu-v.sh les comptait « rouge ».
• Ils n'ont jamais couru. Tous mes RENDUS donnent donc tl-c « R3/V0 » à tort, et chaque total « R33 / V55 » contient ces 3 faux rouges. Il fallait lire « R30 + 3 bancs CASSÉS ».
• Les N=0 et les verdicts des 20 autres profils restent vrais.
• Cause probable, non prouvée : la lib tl-c bâtissait DANS vitest (npx vite build, sous l'environnement VITEST), comme mes sondes ce matin (« assets/ > MAX_ASSETS »). Construit hors vitest, tout passe.
• Désormais : tout banc « tout skipped » = CASSÉ et STOP-ECART. Le journal complet de chaque banc est gardé.
• Libs qui appellent encore npx : scripts/zero-pr-1111/tl-c-lib.mjs, scripts/profils-1111/tl-c-lib.mjs:39, dispo-l-lib.mjs:41, tl-l-banc.mjs:62, gf-l-lib.mjs, verw-l-sonde.mjs. Mon banc les contourne (build d'avance + marques) ; leurs porteurs devraient passer au binaire local.

Rouges réels restants sur le 34 : ceux de …km2y et …v0wv (tl-l-02 tant que le patch lib n'est pas en prod), SANS tl-c.

