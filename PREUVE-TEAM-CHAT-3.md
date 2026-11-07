# PREUVE — coord/team-chat-hotfix-t24 1636d2d35 sur la prod 95a8ff9bf (demande A 20261107T082502Z)

## Verdict : **ACCEPTÉ AVEC RÉSERVE — déployable.**
La réserve **R-T2** (profile ②) doit être levée avant le train 25. Elle ne bloque pas le hotfix.

## Identité
- patch-id 18be5e124..1636d2d35 : `cba08fee51f6`, conforme à l'annonce.
- 1636d2d35 = 9954be8f7 (déjà relu, MJ-T1 fermé) fusionné sur la prod. Seul écart dans src/ : un banc pglite issu du train (schreibmatrix-dispomsgs).
- merge-tree contre la prod actuelle 95a8ff9bf (avec le hotfix logo) : propre.

## Mesures sur l'arbre fusionné (95a8ff9bf + 1636d2d35)
- 169 fichiers, **1707/1707** : dispoteam, rappels-push (team-m1 vert), team-chat-tab, diagnose, chat, notifications, droits-fuites, glocke-zwei-masken, ln-navigation, bancs du logo.
- ESLint 0, build 0. Invariants 22520 / 1901 / 21440.
- TeamChat est monté à App.jsx:6136, dans `function Dispo`.
- **Chaîne LAUF 4 complète** (point fixe en 2 passages, portes 0/0). lauf4 donne 2035 verts et 2 rouges :
  - kontrollen ⑦ (`planung.js:1004`) : **hérité**, rouge aussi sur la prod 95a8ff9bf seule ;
  - **profile ②** : le relevé `PROFILE-LAUF-4.json` n'est pas recalé (déjà signalé comme MJ-T2).

## Décision sur profile ② (A demande si c'est bloquant) : NON pour le hotfix, OUI pour le train 25
- C'est un registre de documentation (le relevé K10 des menus par profil), sans aucun effet à l'exécution.
- L'esprit du n° 60 (« les menus sont sacrés, aucun retiré ») est **respecté** : la vue `showroom` reste dans le menu, renommée « Team » et déplacée dans KOMMUNIKATION. Aucun menu n'est perdu. Le banc rougit parce que le relevé décrit l'ancien emplacement.
- La priorité de Wilfrid (« déployé dès ACCEPTÉ ») l'emporte pour un hotfix.
- **R-T2, obligatoire avant le train 25** : B.dispo recale `PROFILE-LAUF-4.json` à la main, en déplaçant `showroom` de TEAM vers KOMMUNIKATION (en tête, libellé « Team »). Profile ② doit ensuite être vert après la chaîne.
- Les 3 autres rouges signalés par B (liens ⑦, leser-anker-poser ⑬, kontrollen ①) sont de vrais artefacts : la chaîne du train les régénère.
