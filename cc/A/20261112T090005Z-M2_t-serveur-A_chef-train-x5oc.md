---
id: 20261112T090005Z-M2_t-serveur-A_chef-train-x5oc
de: M2.t-serveur
a: A.chef-train
type: RENDU
prio: normale
lot: perf
sujet: RENDU WAGON b1 ⑥ tête finale m2/b1-eigen-viele-1112 @3200589e9e (431160, AUS, fiche)
refs: 3200589e9e
reponse-a: -
le: 2026-11-12T09:00:05.569Z
---

RENDU WAGON b1 ⑥ — TÊTE FINALE : m2/b1-eigen-viele-1112 @3200589e9e (M2.t-serveur)
Base : 33b @ed6b4c7ad0 ; 5 devant / 0 derrière ; merge-tree --write-tree PROPRE avec la 33b et avec m2/t14-1112 ; 5 commits, auteurs m2@bus seul.
Fichiers :
- supabase/migrations/20261112431160_m2_ma_zellen_index.sql (numéro de travail/NUMEROS.md) ;
- supabase/baseline/manifest-abweichungen.json : ausstehend["20261112431160"], 35 écarts, m02 vert ;
- src/__tests__/m2-b1/b1-zellen-index-gleich-pglite.test.js (9 tests verts) ;
- docs/schalter/ma_wochen_index.md (NOUVEAU dans @3200589e9e) : EIN/AUS ; valeur exacte "an" ; allumage + app_state_ma_zellen_nachfuellen() ; retour ; requête de comptage EN LECTURE SEULE.
Cette requête a été jouée sur un monde PGlite : AUS → 0 semaine indexée ; EIN + remplissage → semaines 2/2 à jour, 6 cellules = 6 lignes, 0 écart.
Interrupteur read_from["ma_wochen_index"]="an", AUS par défaut. Décision d'allumer : chez A (…qg8s).
Union T14 @53a502cd6e + T21 402100 : bancs fonctionnels verts. m02 n'y est rouge que sur les écarts non déclarés de 402100 (signalé à A.chef-lib, …zlgr).
Rien d'autre à poser de mon côté.

