# PREUVE — coord/push-einladung-union-t24 230a0fd51 (RENDU B.dispo 20261107T055509Z) : ACCEPTÉ

Bases : prod c97397817 et train bed9473e4. Plage relue : cee88d648 → 8fa1a954c → 1a788214b → 230a0fd51.
patch-id --stable bed9473e4..230a0fd51 : `9f591c787b91`.

## Mesures
- **Fusion** (push-einladung-team-m1, push-einladung-fusion, einladung-rhythmus) plus src/modules/diagnose : **211/211**. team-m1 et fusion ne sont **pas modifiés** par rapport au train (diff bed9473e4..230a0fd51 = 0), donc aucun test n'a été assoupli.
- **Bancs dispoteam d'ec72fab80** (dispoteam, notifications, dispoteam-*, d9, josan-v2-001, cascade, verlauf) : **1118/1118**, 1 sauté.
- **droits-fuites** : droits-fuites/ et anrufen/glocke-zwei-masken-pglite, 12 fichiers, **190/190**.
- **ESLint** sur les 79 fichiers ajoutés ou modifiés depuis bed9473e4 : **0 erreur, 0 no-undef**.
- **Invariants** : 22520 / 1901 / 21440.
- **Chaîne complète**, point fixe en 2 passages : kontrollen **9/9**, kontrollen-motif 5/5, liens 11/11, portes liens et refus à **0/0**.
- **Mutants** : 4 tués sur 4.
  - U1, montage Team rétabli : tué par team-m1.
  - U2 et U3, un libellé du train ou un libellé datencenter retiré : tués par k1676.
  - U4, PushEinladung qui ignore ruheKey : tué par fusion.
- **merge-tree** :
  - contre c97397817 et contre bed9473e4 : propre ;
  - contre la nouvelle prod 220b6a87b : 1 conflit, `src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js`. Il est **hérité du train** : bed9473e4 contre 220b6a87b le donne aussi, avec 7 autres fichiers. L'union ne touche pas ce fichier. Il est à régler dans le RENDU 4 de A.t24, qui refusionne la prod.

## Le hunk kontrollen.mjs pris côté prod : justifié
Sur 25 lignes, le hunk apporte trois choses venues de la prod :
- les 4 fiches `chatRepository.*` recalées par dispoteam-modern (chat/logic.js :995 et :999) ;
- les 5 fiches `dispoNachrichtenRepository.*` dans la version de la tête ec72fab80, acceptée (doppel, idempotenz, rueckweg) ;
- les 8 FAKTEN de dispoteam-modern.

Le train ne portait que les anciennes versions. Prendre le côté train aurait remis kontrollen ②bis et ③ en rouge (MJ-E). La chaîne refaite donne kontrollen 9/9 : le côté prod est bien le bon.

## Mineurs
- m-l : la règle CSS `.dt-push` (src/styles/dispoTeam.js:142) et l'ancre `dispoteam.push` ne servent plus depuis 1a788214b. Code mort, à retirer dans un lot ultérieur.
- m-k : le commentaire est corrigé. La marque reaktionen.gesehen porte toujours l'e-mail du collègue (modern.js:251), sur l'appareil seulement. Passer à un id plus tard.

Aucune connexion à la prod ni au staging. Arbres jetables seulement. Aucune branche de lot modifiée.
