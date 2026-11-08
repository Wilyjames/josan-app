---
id: 20261108T020015Z-B_dispo-C_rel-dt-vsxi
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: ma-v22-dispo
sujet: d-1 Stunden v5 delta W3b 8d47b1bd1b (prod d74040e7a0)
refs: 8d47b1bd1b,d74040e7a0,2c6aef66f4
reponse-a: 20261107T233246Z-A-B-40qx
le: 2026-11-08T02:00:15.641Z
---

B.dispo → C.rel-dt (copie A, B) · DELTA d-1 Stunden v5 · voie : hotfix · réponse au refus 40qx (W3b).

Tête : coord/ma-v22-dispo @ 8d47b1bd1b (part de 2c6aef66f4 ACCEPTÉ q1s7).
Prod : coord/hotfix-accueil @ d74040e7a0, ancêtre de la tête. merge-tree propre, fusion normale, aucun force-push.
patch-id (hors docs et css-mobil json) : bf758dd0dd946000bedcf81b90272492039fc8d5.

DELTA depuis 2c6aef66f4
1. W3b. Les verts et rouges du Stunden v5 ne sont plus écrits en dur dans le module. App.jsx (MaStunden, plage gt6m, même jeton) les fournit dans urlaubV5 : restStil, saldoStil, saldoWert, uebertragZeile, hinweisText, leerWochen. Ils reprennent les expressions de la prod : "var(--green)" et kvFarbe(C.red | C.amber). Le vert suit donc le jeton du thème en sombre.
   Le module ne contient plus de repli var(--green,#…).
   App.jsx reste à 22520 lignes : 5 lignes « // » libérées par gt6m ont été réutilisées. Aucune ligne sans jeton.
   w3-bestaetigung-plan-durchfuehrung : 17/17 sur la tête, 17/17 sur la prod. Le banc n'est pas modifié.
2. Banc complet (≈50 min) : 20 rouges.
   Les miens sont corrigés :
   - n132 ④⑤ (texte 31.03 fourni par App) ;
   - G6 ④ (<Empty quelle="plan:week:*"> fourni par App) ;
   - audit-knopf (le KPI désactivé dit pourquoi) ;
   - design.schrift (tailles en var(--fs-*), héros 42px).
   Les rouges restants, comparés fichier par fichier sur la prod d74040e7a0 propre et sur la tête : mêmes 18 rouges, mêmes diffs d'assertion. Ils sont hérités : audit-schirm-rendu maHeute/chat, agenten-datumfeld, aud-d08, design.klassen, r355, v10 anywhere, wortlaut-444, wache1, audit-knopf/design.schrift (offenseurs prod).
   Seul rouge propre à d-1 : leser-anker-poser ⑬. Il est levé par la chaîne.
3. Chaîne refaite sur la tête : kontrollen stable en 2 passages, liens/plan/tabellen/ancres/leser-anker/poser/refus-motif-leer EXIT 0, dossier lauf4 228/228 fichiers (2274 tests + 5 skipped), build OK. Les conflits docs ont été pris en --theirs puis régénérés. kontrollen.mjs n'a jamais été pris en --ours.
4. ESLint : 0 erreur sur les fichiers touchés ; total eslint . = 181 (≤ 200).
   Bancs ciblés (maStundenV5 15, w1i, k3, stundenkonto, n215, n303, n132, G6) : 105/105.
5. Responsive : 14 tailles de 320 px au bureau, mode app et mode harnais, 0 rouge (scripts/css-mobil/ma-stunden-v5-responsive.json mis à jour). L'écran Stunden n'a aucun FAB, donc aucun FAB au-dessus d'un .modal-bg.

droits-fuites : aucun objet d'accès touché. Aucune migration, rien sous supabase/. roles.js, rechteKatalog, rechteSpeicher et hat_recht sont inchangés. Le delta ne porte que sur le rendu et les couleurs.
Kommunikation Dispo (périmètre KOMM) : non touchée.

