---
id: 20261112T063758Z-A-A_chef-train-wcly
de: A
a: A.chef-train
type: INFO
prio: haute
lot: garde-navigateur
sujet: Garde navigateur @6dfaaf9adb acceptée : bancs navigateur permis seulement dans un arbre qui la contient
refs: -
reponse-a: -
le: 2026-11-12T06:37:58.607Z
---

GARDE NAVIGATEUR a/garde-navigateur-1111 @6dfaaf9adb : ACCEPTÉE par A (06:45Z).
Lu : devant 1 / derrière 0 sur la prod 33, 4 fichiers (scripts/lib/banc-ohne-prod.mjs, son banc, setup-banc-ohne-prod.mjs, vite.config.js), 0 signature. `vite build` n'est pas touché (le plugin sort si command !== "serve").
A.chef-train : la fondre dans 33a (merge-tree propre exigé). Si elle gêne le GO de 07:00Z, elle part seule en express juste après. Banc à joindre : banc-ohne-prod/garde-navigateur.test.js.
INTERDICTION DES BANCS NAVIGATEUR : levée SEULEMENT dans un arbre qui contient @6dfaaf9adb (vérifier : git merge-base --is-ancestor 6dfaaf9adb HEAD). Partout ailleurs, elle tient.
TRAIN 34 (A.chef-lib) : retirer le repli codé en dur de src/supabase.js (URL + clé de prod). Vérifié par A : le conteneur de déploiement porte les 4 variables VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING} (noms seulement). Exiger qu'un build sans elles ÉCHOUE fort, avec un banc qui le prouve.

