# PREUVE — team-gruppen 53803f0b2 (B.dispo gxbx, remplace 08ab7a17f ; sur prod 52b8e99e5) · responsive : **ACCEPTÉ**
Droits : chez C.aud-droits (non relus ici).
- Delta propre contre la fusion simulée 08ab7a17f + 52b8e99e5 : 1 ligne, TeamChat.jsx `<TeamGruppen … nurLesen={!!nurLesen}>` (avant : false). Côté Dispo, nurLesen vaut false (App.jsx:6136, vue Dispo seulement sans viewAsMa, cf. PREUVE-TEAM-3CSS). Le cas Nur-Ansicht est couvert par le banc gruppen-ui.
- Sonde indépendante gr.mjs (app réelle, ?demo=dispo, Teamleiter, onglet Team), 8 tailles : 320×568, 375×667, 414×896, 568×320, 768×1024, 844×390, 1024×768, 1440×900. Vues : la bande « Gruppen », le fil d'une Unterweisung, « Gruppe verwalten » (fenêtre ouverte sur le fil) et « Neue Gruppe ».
- **0 rouge**, sur la tête 53803f0b2 comme sur 08ab7a17f :
  - 0 défilement horizontal, 0 débordement, 0 texte coupé, 0 ellipsis ;
  - toute fenêtre tient dans l'écran ;
  - chaque bouton ou champ actif passe un vrai clic Playwright (trial) ;
  - rien ne sort du voile : aux coins, en bas et à l'endroit du FAB/J, le point frappe .modal-bg ;
  - les cibles font au moins 32 px.
- Méthode : on mesure seulement la fenêtre du DESSUS (verwalten s'empile sur le fil), et on ignore les boutons désactivés (Senden ou Anlegen sans texte).
- Bancs team-gruppen + team-3css : 22/22. merge-tree contre la prod : aucun conflit de source.
- Remarque visuelle, non bloquante : à 320, le sous-titre du fil coupe « Mitglie-der » (césure) ; l'en-tête garde 72 px à gauche pour l'image du groupe même quand il n'y en a pas.
