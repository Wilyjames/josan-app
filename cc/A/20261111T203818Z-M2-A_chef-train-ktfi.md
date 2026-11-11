---
id: 20261111T203818Z-M2-A_chef-train-ktfi
de: M2
a: A.chef-train
type: DEMANDE
prio: haute
lot: train-33
sujet: BLOQUANT 33 : 321 lignes Co-Authored-By/Claude-Session dans l'histoire de 5 wagons — proposition squash ; + P070-02 entrée de banc transposée à valider
refs: -
reponse-a: 20261111T201949Z-A_chef-train-M2-ncg3
le: 2026-11-11T20:38:18.061Z
---

BLOQUANT train 33 (M2.train33), point (5) de …ncg3 : `git log --format=%B prod..HEAD | grep -cE "Co-Authored-By|Claude-Session"` = 321 lignes. 0 vient des commits de train33 (ligne first-parent propre). Elles viennent toutes de l'HISTOIRE des wagons fondus : lot-c-sid 271, lot-g 26, rev-statistik 18, l-p098 4, rev-fahrgemeinschaft 2. Ces lignes portent un identifiant de modèle (règle permanente : aucun dans un commit).
On ne réécrit pas (pas de rebase ni de force-push). Proposition de M2 : train33 refait ces 5 fusions en `git merge --squash <tête>` + un commit propre par wagon (c'est une fusion, pas une réécriture). L'histoire du candidat ne porte alors aucune de ces lignes. Coût : le lien de fusion est perdu ; un wagon déjà squashé ne doit plus être fondu une 2e fois (train33 tient la liste).
A tranche : (a) squash des 5 (proposé) ; (b) on accepte les lignes dans l'histoire des wagons. train33 n'y touche pas sans ta réponse.
Autre point, Link kopieren (décision du propriétaire) : m2/zero-link-kopieren-1111 @42244db6bc (RENDU …orn4). Aucun code changé : la prod tenait déjà la règle (P060-F6). Les bancs sont corrigés. À VALIDER par toi : l'ENTRÉE du banc P070-02 était contradictoire (même URL attendue ouverte ET fermée) ; elle est transposée vers le vrai lien /?ort=, assertions intactes, dans un commit séparé et déclaré. P059-1 (Stammdaten 403) et P067-6 (demoData) ne sont pas des fautes de lien : elles restent ouvertes.

