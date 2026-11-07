# PREUVE — coord/team-chat-t2a 4822a10f2 (T2-a étapes 1+2 corrigées + E1-E4 ; RENDU B.dispo jrho) : **ACCEPTÉ**

patch-id contre a9295e063 : `a3dc7014b46a` ; contre bbce2589b : `77ef3a0c2100`. Tous deux conformes à l'annonce. App.jsx : 22520 lignes ; contre la prod, exactement les 9 lignes accordées. Aucun SQL, aucun droit.

## Arbre jetable : 4822a10f2 + prod a9295e063 + T2 droits 90146f583 (merges propres)
- **Condition de train** : `t2b-einreichen-kreuz` est **VERT, 3/3**. Il était rouge (2) sur la fusion avec ae770590c.
- Bancs : 202 fichiers, **2310/2310** (1 sauté). Ils couvrent kreuz, team-chat-t2, chat, ma, navigation, r355, be-semoirs, r35, konf2, n302/n303, kraftstoff, dispoteam, rappels-push et droits-fuites.
- lauf4 et gate-sweep, avec les artefacts **tels que livrés** : 2076 verts. Le seul rouge, kontrollen ⑦ (planung.js:1004), est hérité de la prod.
- Portes liens et refus : 0/0. ESLint 0, build 0. Invariants 22520 / 1901 / 21440.
- **Mutants : 4 sur 4 tués.**
  - A1 : bouton « Meine Anträge » retiré.
  - A2 : retour à la clé `tausch`.
  - A3 : la vue empruntée ne peut plus lire « antr ».
  - A4 : la vue empruntée peut déposer un formulaire.

## Constats précédents
- **MJ-A1 fermé** : le relevé K10 du profil MA est recalé (la barre ; antr et profil en ohneMenue, avec leur entrée nommée). profile ② est vert.
- **MJ-A2 fermé** : « 📋 Meine Anträge » en tête de Team ouvre l'onglet antr, donc la liste des Anträge, MaStellungnahme et MaNkErklaerungen. La vue empruntée peut lire, mais ne dépose rien (A3/A4).
- **MJ-D1 fermé** : `einreichen.js` importe `einreichenZiel.js`, la source unique partagée avec T2 droits (même blob), avec la clé `schicht_tausch` et la cible `disposition`.

## Note (pas un défaut)
/ma/antr reste l'écran Anträge caché, puisque les notifications y mènent. Les sondes navigateur qui cliquent ma-tab-antr ou ma-tab-profil sont à recaler par leurs propriétaires (liste dans zcy4).
