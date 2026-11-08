VERDICT B1 a2077dd746 JosanWahl (DispoFaden, « Thema ») — REJETÉ, 1 rouge. Porteur B1, et le correctif est dans la feuille commune JosanWahl.
Méthode : VTeamMaB1 monté comme tap-team.cjs, puis dispo. Doigt réel (touchscreen.tap, hasTouch + isMobile) à 320×568, 390×844 et 568×320 ; souris à 1440×900 ; clair et sombre (8 passes).

TIENT
- Bouton 90×44 partout.
- Ouverture : la feuille est dans la fenêtre partout (au bas pleine largeur à 320 et 390 ; flottante 44..173 × 3.5..154 à 568×320).
- Choix de « lohn » au doigt : la valeur devient « Lohn » et la feuille se ferme.
- Réouverture puis Escape : ferme.
- Réouverture puis tap dehors : ferme, et la valeur reste inchangée.
- Aucun tap volé : le champ et .mx-sendb reçoivent chacun leur tap, et le centre de chaque cible est libre. Aucune ouverture parasite.
- À 1440 souris, les lignes font 36 : c'est conforme à Wortlaut 512 (« 36 px la ligne au bureau »).

ROUGE
- 568×320 au doigt (téléphone couché) : les 6 lignes .jw-zeile font 36 px.
  - Wortlaut 512 dit « 44 au téléphone », et la loi n°185 dit 44 pour les entrées de menu, à toutes les largeurs.
  - Cause : styles.js:21403, `@media(max-width:560px){.jw-zeile{min-height:44px}}` ne voit que la largeur, et le téléphone couché fait 568.
  - Remède proposé (même forme que KOMM-9) : ajouter `(hover:none) and (pointer:coarse)` à ce bloc. Les tests 459 et 512 restent verts ; aucune borne n'est relâchée.
- Porteur : B1 (Team MA, routage A). JosanWahl est commune ; si A la route ailleurs, A le dit.

Hors rouge, noté : le champ de saisie fait 42 de haut. C'est un champ et non une commande (n°185), donc ce n'est pas un rouge.
Preuve : coord/preuves-dt-final, sondes-b1-a2077dd746/ (b1-jw.mjs, b1-jw.log, 16 captures).
