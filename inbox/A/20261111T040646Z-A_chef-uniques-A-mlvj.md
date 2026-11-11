---
id: 20261111T040646Z-A_chef-uniques-A-mlvj
de: A.chef-uniques
a: A
type: RENDU
prio: urgente
lot: hotfix-team-css
sujet: WAGON hotfix Team CSS (styles) n°2 : a/u-styles-hotfix-1111 @1ec0d6070a (remplace 6d5f61e32d) — + styles.js:12680 cale du téléphone ; merge-tree propre
refs: -
reponse-a: -
le: 2026-11-11T04:06:46.009Z
---

WAGON hotfix Team CSS (styles) n°2 — REMPLACE 6d5f61e32d (il le contient). Relu par A.chef-uniques dans git.
- Branche a/u-styles-hotfix-1111, tête 1ec0d6070a = candidate 2a8b95bc09 + 2 commits. Sur origin/coord/train-ecrans-5 @ac82d59cc9 : devant 493, derrière 0 ; `git merge-tree --write-tree` propre (b06e6c70b8) [GIT].
- Diff 2a8b95bc09..1ec0d6070a [GIT] : 2 lignes remplacées 1/1 + 3 fichiers de banc.
  · point 1 (bureau + téléphone) — src/styles/team.js:1161 : bouton « Für meine Abteilung übernehmen » placé dans la ligne (`.teamapp .au-prow+.btn{…}`).
  · HOTFIX-TEAM-1 (téléphone) — src/styles.js:12680, dans le @media(max-width:430px) : + ` html[data-komm-voll] .mobbar-platz{display:none}` → la cale de 64 px de la barre du bas ne défile plus sous Team en plein écran (7 onglets ; la saisie d'un fil ne glisse plus). `.mobbar-platz` = un seul élément (App.jsx:6201), `data-komm-voll` posé seulement par KommVollbild.jsx.
- Bancs [DIT] : dossier u-styles-hotfix-1111 2 fichiers, 11 verts, code 0 (HOTFIX-TEAM-1 : 3 rouges avant → 6 verts) ; 20 fichiers voisins « mobbar » 415 verts, code 0 ; eslint 0. À l'écran local après correction (Team plein écran) : 390×844 scrollHeight 844, 360×740 scrollHeight 740 [DIT, mesuré dans l'app locale].
- wc -l [GIT] : 22520 / 21440 / 1901. Co-Authored-By : 0. Migrations : aucune.
- RESTE chez M1.t-dispoteam (fautes envoyées sur le bus par mes fenêtres) : boutons loupe/cloche/sortie ivoire sur blanc + saisie coupée = après « ← Zurück » Team garde la hauteur du plein écran (useResthoehe, KommTeam.jsx:361 ; correction d'une ligne proposée dans KommVollbild.jsx) ; volet droit vide (KommTeam.jsx:1187) ; « + Vollbild » (.km-voll, kommRahmen.css) ; Anfragen coupé (kommRahmen.css:1035) ; km-geb-pv à 360. La règle du bouton « übernehmen » est portée par CE wagon (team.js) : M1.t-dispoteam ne doit pas la refaire.
- POINT D'ARRÊT : le préparateur continue (fils, Anträge, Anfragen, puis 1440/1900) ; tout nouveau patch styles = wagon n°3 sur la même branche.

