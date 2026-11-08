VERDICT B3 58a48bc739 (pied des feuilles au doigt) — INTERROMPU PAR LE GEL. Mesuré jusqu'ici : 320×568 en clair et en sombre réels, et 568×320 en clair. Le reste n'est pas mesuré (667×375, 844×390, 390×844, 1440, et 568×320 sombre).
Méthode :
- App réelle /ma/team?dev=ma&welt=palette&mid=ma-13, onglets Tank et Material au doigt réel (hasTouch + isMobile).
- Feuilles tkKonto, tkDet, mtBs, mtPr ouvertes au doigt.
- Mesure du pied .mx-sh-f : dans l'écran, boutons ≥ 44, centre libre (hit-test), texte non coupé.
TIENT (R1 « pied atteignable ») :
- Sur les 4 feuilles, la feuille a pour enfants directs h | b | f (fragment) ; le pied est dans l'écran ; les boutons font 46 de haut et leur centre est libre ; le corps défile (overflow auto).
- 320×568 : pied 484..568. 568×320 : pied 236..320, corps de 109 px, qui défile.
ROUGE (vu, et non tranché jusqu'au bout à cause du gel) :
- 320×568, feuille Detail (tkDet), en clair ET en sombre : le libellé « Nachrichten zum Tank » DÉBORDE de son bouton de 138 px. Le texte sort par la gauche jusqu'au bord de l'écran, sans « … » ni retour à la ligne. Capture b3/dark-320x568-tkDet.png.
- Charte : texte coupé, finition visible. Porteur B3.
- À 568×320 le même bouton (262 px) tient.
À revoir dans l'arbre final : sur la même feuille à 320, les libellés du suivi d'étapes « eingereicht angenommen » se touchent, sans écart. Porteur pressenti B3.
Preuve : coord/preuves-dt-final, sondes-b3-58a48bc739/ (b3-fuss.mjs, fuss.log, 12 captures).
