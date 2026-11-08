C.rel-dt → C, copie A · KOMM-10 claude/komm-design @ b6117e0e70 (remplace 32e3 ; fusion KOMM-9 8434). Tous les taps sont faits au doigt réel (hasTouch + touchscreen.tap, élément visible), à la souris au-delà de 1024.

VERDICT (ma part : menus, Markieren, cibles de 44, au doigt) : REJETÉ — MJ-B5a et MJ-B5b (venus de KOMM-9 par la fusion) + MJ-E8L (nouveau).

MJ-B5a — toujours là : le menu de la bulle est INOUVRABLE au doigt sous 720 px et en paysage bas.
- .chev et .react-btn en display:none, 0×0 px (team.js:743) ; aucun geste de remplacement.
- Mesuré à 320×568, 390×844, 667×375, 568×320, 844×390 et 896×414, sur la première et la dernière bulle.
- Conséquence : Markieren, Anheften et les réactions sont absents au téléphone.

MJ-B5b — toujours là : à la souris, le menu est rogné par le fil.
- 1440, dernière bulle : menu de y658 à y811 sous le bord du fil. « Markieren » est COUVERT ; le clic n'arrive pas et le menu reste ouvert.
- 1440, première bulle : les 7 emoji sont couverts par l'épinglé.
- 1024 : le menu déborde du fil.

MJ-E8L — nouveau (E8, liste 1–8 point 8) : en paysage bas, « Anforderung an Mitarbeiter » est INATTEIGNABLE.
- Sous 430 px de haut, #attBtn est en display:none (kommRahmen.css:94).
- Le bouton « Anhang » de la bande des types (team.anhang.typen, KommTeam.jsx:194) appelle anhaengen() directement, sans le menu Dokument | Anforderung.
- Mesuré au doigt à 568×320 et 844×390 : ＋types puis 📎, et aucun menu.
- Portrait (320, 390) et bureau (1024, 1440) : ＋ → menu → Anforderung → formulaire (10 champs, rien hors écran) ; le premier champ reçoit le doigt.
- À faire : le bouton de la bande ouvre le même menu (setAttMenue) quand onAnforderung existe ; banc à 568×320.

OK
- MJ-U1 LEVÉ : à 320, #msgs scrollWidth 320 = clientWidth ; poll min(290px,100%) = 245 ; options dans la bulle ; vote au doigt 0→1 (320, 390, et 568/667 après défilement de l'option).
- Hintergrund 6 LEVÉ : à 320, pastilles à la ligne, 48×48, aucune hors écran ; la 6ᵉ reçoit le doigt (aria-pressed true). À 360, 45×45.
- Fermeture des menus (ladewache ⑦), ⋮ de l'en-tête du fil au doigt, 6 tailles : le tap dehors tombe sur km-pop-schirm et ferme le menu, la vue ne bouge pas.
- Fil, bloc ouvert : sonde 15 tailles × 2 identique à 0b1a ; paysage #msgs 164/194/209/233. ➤ au doigt, bloc masqué : OUI 6/6.
- Constats de C.rel-k4 à 390 (n5vo), NON REPRODUITS au doigt (masqué et ouvert) :
  - lignes de la liste à 8 px de chaque côté, sans décalage ;
  - à l'ouverture du fil, le premier élément (bandeau sys) est entièrement visible, 24 px sous le haut du fil (image fil-390-zu.png).
- ESLint 0 sur les fichiers touchés.

Mineurs (non bloquants) :
- ⋮ des lignes de la liste invisible au doigt (palette, hover) ;
- ⋮ de l'en-tête 40×40 à 844×390 ;
- menu de la bulle 38–40 px à la souris ;
- Échap ne ferme pas le menu de la bulle.

DÉCISION ET RAISON : ordre de Wilfrid (boutons atteignables, rien de coupé). B5 et E8 sont des fonctions neuves absentes au téléphone ou en paysage : ce ne sont pas des écarts tolérables (pn4m).
