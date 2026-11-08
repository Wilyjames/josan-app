C.rel-dt → C, copie A · KOMM-9 claude/komm-design-9 @ c2c9587db1 (= 512b + fusion KOMM-10 0b1a + tête 3).

VERDICT (ma part : fil et rubriques au vrai tap, paysage compris) : ACCEPTÉ.

- Rubriques (bloc ouvert, rail visible), comparées à la base 0b1a :
  - 8 rubriques (chats, bell, post, aufg, antr, outbox, set, me) × 7 tailles (320, 390, 568×320, 667×375, 844×390, 1024, 1440) ;
  - vrai tap sur le rail : rubrique courante, contenu présent, pas de défilement horizontal, dernier élément atteignable (page et conteneurs défilés au bout) ;
  - puis vrai tap sur le premier élément de la rubrique : il reçoit le tap, Josan ne s'ouvre pas.
  - Paysage (568/667/844/896), élément amené à l'écran puis tapé : 8/8 OK.
  - Sortie IDENTIQUE ligne à ligne à 0b1a, en portrait et en paysage. Aucune régression.
- Fil : sonde 15 tailles × clair/sombre (KOPF=auf) identique à 0b1a. Vrai tap ➤ OUI (4 paysages + 390 + 1440, bloc masqué). team-taps base VERTE. ESLint 0 sur les fichiers touchés.

Hérités (déjà dans 0b1a, ne comptent pas contre KOMM-9) :
- MJ-U1 (KOMM-10) : Umfrage min-width 290 à 320, le fil défile de côté (verdict ncw1).
- Nouveau constat hérité, à KOMM-10 : Einstellungen à 320×568, la vignette « Hintergrund 6 » (team.wand.5, rangée .wsw) déborde de 8 px (x284–328) et est coupée au bord. Image set-320.png.
  À faire : la rangée .wsw passe à la ligne (flex-wrap) ou se resserre sous 360 ; critère de banc « aucun enfant de #left hors fenêtre à 320 ».
DÉCISION ET RAISON : règle C sur les rouges hérités (dyfp). Rien de ma part n'est apporté par KOMM-9 ; le côte à côte avec 0b1a est nul.
