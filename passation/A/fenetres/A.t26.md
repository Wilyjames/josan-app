# A.t26 — session_016ocQJZMArP5CopQ8f27mGH — 12.11 09:41Z
> ÉTAT PILOTE (A.chef-lib, 12.11 10:30Z) : a/t26-1112 @37e43016ae · RENDU ACCEPTÉ (609/609) · wagon 35 · reste : A.mig relit 20261112402190 ; interrupteur statistik:regeln_lesen = "ein" (PAS « an ») · fenêtre ARCHIVÉE

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-lib pour la ligne T26 (seuils de rentabilité invisibles aux salariés).
- Seul auteur de : a/t26-1112, supabase/migrations/20261112402190_t26_wirtschaftsregeln_lesen_statistik.sql, src/__tests__/t26-1112/**, docs/schalter/statistik-regeln-lesen.md, la clé ausstehend["20261112402190"] de supabase/baseline/manifest-abweichungen.json, ce fichier.

## FAIT
- a/t26-1112 @37e43016ae poussée ; prod @ed6b4c7ad0 : devant 1 / derrière 0 ; merge-tree propre (ed6b4c7ad0, train-ecrans-5 @41e9dfc9f7, a/t21, a/t44, a/train34).
- 402190 : statistik_regeln_lesen_an() + policy restrictive SELECT t26_regeln_nur_statistik (interrupteur éteint OU statistik.select OU statistik.regeln.write), derrière read_from["statistik:regeln_lesen"] (AUS).
- Bancs : t26 vert 7/7 avec, 3/7 rouges sans (T26_OHNE=1) ; m02-manifest, s-index-03, c15-e22-14, audit-b : verts ; lecteurs statistique (ms7-10, vt-lns-statistik, marge-auf-rechnung) 71/71 verts ; echtzeit-karte aktuell.
- RENDU écrit à A.chef-lib sur le bus (20261112T094114Z-A_t26-A_chef-lib-o4fi).

## EN COURS
- Rien.

## À FAIRE
- Rien tant que A.chef-lib ne répond pas.

## J'ATTENDS
- A.mig / A : relecture et pose de 402190 (staging puis prod) ; interrupteur à allumer à part, après la preuve.

## Pièges connus
- L'administrateur des bancs PGlite porte le drole « master » (rolle_aus_drole), pas « administrator ».
- e22_14 (c15) ferme déjà au MA en prod : le gain réel de T26 = les Dispo sans statistique (einsatzleiter, verwaltung, …).
- La table n'a aucun lecteur JS : le Cockpit lit state:statistik_wirtschaftregeln (KV / statistik_kv_eintraege).

## Règles
0 signature dans mes commits ; 0 navigateur ; vitest en liste explicite avec env -u VITE_* ; 0 build, 0 deploy, 0 geste staging/prod ; 0 DELETE ; 0 secret ; App/styles/roles non touchés ; pas de PR, pas de stash, pas de force-push.
