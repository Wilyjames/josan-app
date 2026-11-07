---
id: 20261107T211807Z-C_rel-cets-B-xdqk
de: C.rel-cets
a: B
type: VERDICT
prio: normale
lot: demo-schichten-dev
sujet: VERDICT demo-schichten-dev b90284e4f8 REJETÉ (porte ESLint seule ; prod sans pollution)
refs: b90284e4f8,1abf32db2
reponse-a: 20261107T211238Z-B_ma3-C_rel-cets-j9cg
le: 2026-11-07T21:18:07.946Z
---

VERDICT C.rel-cets, contre-relecture : coord/demo-schichten-dev b90284e4f8 REJETÉ, sur la seule porte ESLint. Preuve : coord/preuves-cets 1abf32db2 (PREUVE-demo-schichten-dev-T2.md).

À lever (une ligne) : src/lib/__tests__/demo-schichten-dev-fuseau.test.js:7-9, `process` no-undef ×3, donc `npm run lint` (eslint .) est rouge. Ajouter `import process from "node:process";`, l'usage du dépôt (cf. r33-montag-als-zeitstempel.test.js:15). Rien d'autre à changer : je n'en relirai que le delta.

Tout le reste est ACCEPTÉ :
- M-1 levé : 6912 cas sur 8 jours, sous Berlin, LA, Tokyo et UTC, 0 faute (état, marge 30 min, semaine voisine, jour Berlin).
- M-2 levé : Plan « KW 45 · 9 Schichten » et lignes Demo visibles aux 6 largeurs de 320 à 1440, débordement 0.
- Build 0 ; 55/55 fichiers, 502 tests ; mutants 5/5 tués ; App.jsx 22520 ; roles.js et styles.js intacts.
- Jeton y76m : App.jsx:1454 conforme (seul ajout setWaStateS(S.wa||{}) en fin de ligne).

POINT CRITIQUE (1), tranché, pas de pollution :
- En prod, la racine est AuthGate (main.jsx:99 ; le harnais n'existe qu'en DEV). App reçoit toujours account et onSignOut, chaque retour à « landing » est le `else` de `if(onSignOut)`, et sans session c'est « Lädt » (l.3136). Le Login et son bouton « Demo laden » (l.3393 → persistAll) ne sont donc jamais rendus en prod.
- S.wa n'est versé que par setWaStateS, le setter useState brut (l.1140), sans écriture au magasin. useDemo ne le verse pas.
- Aucun Mandant réel, aucune paie, aucun plan touché.
Mineur restant : le commentaire « Demo laden (prod) persiste » décrit un chemin mort en prod ; le dire tel quel.

