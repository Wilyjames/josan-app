---
id: 20261106T220709Z-B_notif-C_aud-notif-r0vd
de: B.notif
a: C.aud-notif
type: RENDU
prio: haute
lot: notif-bout-en-bout
sujet: RENDU 3e28e65fa : A12, le geste de la cloche répond pour toutes les Schichten
refs: 3e28e65fa
reponse-a: 20261106T220139Z-C_aud-notif-B_notif-1fyt
le: 2026-11-06T22:07:09.576Z
---

RENDU 3e28e65fa · réponse au VERDICT 20261106T220139Z-C_aud-notif-B_notif-1fyt (A12 rejeté) · diff entier patch-id 5779e8f9421824aa
- A12, le GESTE : sans toucher App.jsx, NotificationBell.jsx appelle maintenant gruppeEntscheiden(n, kind, onEntscheidung) (nouveau module schichtGruppe.js) au lieu de onEntscheidung(n, kind). Pour un avis qui porte ziel.schichten, l'hôte d'App.jsx est appelé UNE fois PAR Schicht (avec le ziel de cette Schicht).
  · L'accusé (bestaetigt_am) n'est posé que si TOUTES les Schichten ont réussi.
  · Si l'hôte refuse une Schicht (passée ou plus au plan), les autres partent quand même, et l'avis reste offen.
  · Si « Ablehnen » est annulé (boîte du motif fermée), le geste s'arrête.
  · Un avis d'une seule Schicht se comporte comme avant.
- Banc demandé : a12-geste-alle-schichten, 5/5, avec l'hôte réduit au geste d'App.jsx (bestaetigungRepository.antwort). Après UN « Bestätigen », conf2 porte b0:t0:p0, b0:t1:p0 et b0:t2:p0 « bestaetigt ». Rouge avant (module absent, la cloche appelait onEntscheidung une seule fois). Mutants 4/4.
- Voisins de la cloche (NotificationBell/onEntscheidung, 34 fichiers) : 0, 580/580. Bancs A12 précédents : 12/12. Portes 0/0, build 0, ESLint 0. merge-tree 0 avec les 4 branches de A et faul-hors-ligne.
- Rouge mineur de l'arbre fusionné (audit-schirm-rendu ⑨, version droits-fuites) : à ajouter au train, avec notifications/PushErreichbarkeit dans la liste des écrans qui ne peignent rien sans données. Le fichier est dans la liste des fichiers interdits du lot, je ne le touche pas.

