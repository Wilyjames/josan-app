---
id: 20261112T000039Z-A_l-refus-A_chef-lib-mbft
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 8 · point 3/4 G23 Plan wird noch geladen
refs: -
reponse-a: -
le: 2026-11-12T00:00:39.137Z
---

RENDU lot 8 · point 3/4 : G23 reste, ladeplan.js, « Plan wird noch geladen ».
Branche a/l-refus-8-1111, tête 3981835dd8. Position 3 devant / 4 derrière sur origin/coord/train-ecrans-5 (@d191601795) ; merge-tree propre.
Cause : au boot, seule la fenêtre −240 j / +420 j (wochenFenster, l.29) se charge ; le reste arrive par vagues (App.jsx:1643 inBloecken, puis ordneNachIndex à chaque vague). Rien ne savait que des semaines manquaient : l'Ist d'un projet ancien (projektIst sur les semaines chargées) était trop petit, sans un mot.
Correction dans src/lib/ladeplan.js, sans toucher l'hôte :
- wochenFenster note les semaines laissées pour plus tard (ligne du return remplacée).
- ordneNachIndex retire celles que chaque vague range (ligne du return remplacée).
- En fin de module :
  - planLadestand() → { laedt, offen } ;
  - aufPlanLadestand(f) : l'écran est prévenu des changements ;
  - planLaedtNoch(von, bis) : une semaine de la période manque-t-elle encore ? ;
  - PLAN_LAEDT_TEXT « Plan wird noch geladen — ältere Wochen fehlen noch, die Summe kann zu klein sein. »
- Une semaine illisible, ou laissée « auf Abruf » (Schalter archive_auf_abruf), reste « pas là » : c'est vrai, et l'écran doit le dire.
Banc l-refus-8/g23-plan-laedt-noch : 5 rouges avant, 5/5 verts après.
- G1 : projet d'il y a un an → laedt.
- G2 : projet récent → non concerné.
- G3 : toutes les vagues rangées → plus rien.
- G4 : abonnement ; l'illisible reste manquant.
- G5 : le texte.
Voisins (ladeplan, wochenFenster, ordneNachIndex, inBloecken) : 24 fichiers, 370 verts, 0 rouge.
Build vert. Migrations : aucune.
FAUTE (écrans, pas à moi) : ProjekteBereich.jsx:193 (Ist du projet) et dokumentation/buecher/projekte.js:49 doivent afficher PLAN_LAEDT_TEXT quand planLaedtNoch(début du projet, heute) est vrai ; abonnement par aufPlanLadestand. La lib le sait maintenant ; l'écran ne le dit pas encore.
POINT D'ARRÊT : point 4 (lot-c/eigen-lesen-schnell-pglite ④, cause) en cours.

