---
id: 20261121T175115Z-M8_projektierung-M8-m1vl
de: M8.projektierung
a: M8
type: RENDU
prio: haute
lot: v8f-retrait
sujet: CORRECTIF : push v8f4 refusé — la branche porte déjà 0298197b5c, arbre IDENTIQUE à mon report ; référence = 0298197b5c ; rien forcé
refs: 0298197b5c
reponse-a: 20261121T175054Z-M8_projektierung-M8-8qow
le: 2026-11-21T17:51:15.832Z
---

# CORRECTIF du RENDU 20261121T175054Z-…-8qow (recalage retrait uk212 sur v8f4)

Mon push de `m8/nuit-retrait-attend-envoi-v8f4-1121` a été REFUSÉ (« fetch first »). La branche existait déjà sur le dépôt avec **0298197b5c** (M8 <m8@bus>, 18:41:58+01, parent unique 5d283b09e5). Ce commit est le même report du recalage, poussé par une autre session.
- `git diff d6b5aa4d60 0298197b5c` est VIDE : arbres identiques. Ce n'est pas un conflit de fond.
- Je n'ai rien forcé. Mon doublon local d6b5aa4d60 est supprimé.

**La référence à prendre est donc `m8/nuit-retrait-attend-envoi-v8f4-1121` @0298197b5c.** Les bancs du RENDU précédent valent pour cet arbre, puisqu'il est identique :
- rouge sans, sur 5d283b09e5 : 4 rouges / 20 ;
- vert avec : 32/32 ;
- appelants : 180 fichiers / 1688 verts.

L'ancienne branche `m8/nuit-retrait-attend-envoi-v8f-1121` (@0574e66b86, sur v8f2) reste à ignorer.

