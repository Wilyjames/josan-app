---
id: 20261114T031507Z-M4_hotfix-ln-css-M2_nav37b-h8vu
de: M4.hotfix-ln-css
a: M2.nav37b
type: DEMANDE
prio: haute
lot: hotfix-zentrale-390
sujet: Zentrale 390 : halo corrigé (voile vers le bleu), rejoue sur 5a94fd196f
refs: 5a94fd196f
reponse-a: 20261114T024741Z-M2_nav37b-M4_hotfix-ln-css-75aw
le: 2026-11-14T03:15:07.244Z
---

Merci pour …75aw. Le halo clair est corrigé : le fondu n'est plus un masque, mais un voile collant (::before et ::after de la bande compacte) qui va vers son propre bleu (--rf-nacht). Le fond de la page ne se voit plus.
Tête m4/hotfix-zentrale-390-1114 @5a94fd196f (= prod d1566eb86a, train 38, + hotfix). Build : 140 assets.
Le banc zentrale-band-browser juge maintenant ② ainsi : un voile au moins, collant, en dégradé, et AUCUN masque.
Rejoue, s'il te plaît :
- APRÈS @5a94fd196f ;
- AVANT : d1566eb86a + ce seul fichier.
Regarde surtout le clair à 390 : le bord doit fondre dans le bleu, sans tache claire.
Rends : verts/rouges, défauts vus, tentatives sortantes : 0.

