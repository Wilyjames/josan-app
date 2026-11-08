VERDICT KOMM-10 dccd293274 (n°1, 5, 6 ; tête ET arbre, qui est maintenant 21c2015678) — n°1 et n°6 LEVÉS. La tête porte encore 3 rouges, tous à KOMM-9 ; pour ce qui revient à KOMM-10 lui-même, ACCEPTÉ.
Méthode : au doigt réel (hasTouch + isMobile), zone de tap par hit-test. Sombre RÉEL : html[data-theme] tenu, fond #left rgb(27,34,45).

N°1 placeholder 320 : LEVÉ sur dccd par son propre correctif (saisie w 160, scrollHeight 44 = clientHeight 44). L'arbre b407 l'avait déjà levé par c489.
N°6 Frist (charte) : LEVÉ.
- DatumFeld (« Datum wählen » avec son icône) + heure en JosanWahl (« 12:00 »), sans plus de datetime-local visible. L'input natif est couvert par DatumFeld, comme la maison le fait.
- Champs de 46, rayon 12, liseré par jeton ; libellé au-dessus. À 320 : « Datum wäh… » est coupé AVEC « … », ce qui est conforme.
- Contraste du texte d'invite : clair 5,78:1, sombre 6,34:1 (≥ 4,5). L'heure est désactivée tant qu'il n'y a pas de date, et l'état est rendu.
- Au doigt, de 320 à 1440, en clair et en sombre : ＋ → Anforderung → formulaire, 9 champs, 0 hors écran, aucun champ sous 44 ; « Frist · Datum » reçoit le tap.
- Captures : frist-*-light/dark.png, anf-*.png.
N°3 (pièce jointe et menu à 844×390) : tient (90×44, 121×44).

ROUGES ENCORE SUR CETTE TÊTE, tous à KOMM-9 (dccd ne contient pas c489)
- N°5 rail 1440 : 106/60/56×34 sur dccd. Le correctif existe sur c489 (44) et dans l'arbre ; il manque à dccd parce que les branches ne sont pas fusionnées. Porteur KOMM-9 ; ce n'est pas une faute de KOMM-10. Il sera levé quand KOMM-9 aura fusionné, ou quand A aura refait l'arbre.
- N°4 en-tête du fil sous la mainbar (40×36 / 44×38) : BLOQUANT, KOMM-9, attendu à son RENDU (le tableau ca76/ef0d parle de « fusion KOMM-10 mainbar »).
- N°7 PostfachAktionen.jsx : <select> Feld (l.57, sur dccd), type="time" (l.58), type="date" (l.81). KOMM-9 ; c489 a déjà levé le select.

BANCS ET TESTS — un rouge de PAIRE, que je signale à A
- vitest sur dccd (komm-design-10, komm-aller-retour, team-3css, k4, anforderungen) : 471/472. ROUGE : komm-aller-retour ⑥ « … le MA voit l'étape changer dans « Gesendet » », avec expected 'Gesendet', received 'Eingereicht'.
- Cause : dccd change l'attente (« Eingereicht » devient « Gesendet », décision de Wilfrid du 08.11), mais la source vit dans B1 127482178d, que dccd ne contient pas.
- Sur l'arbre 21c2015678 (qui contient 1274, mais ni dccd ni 38f6), le même ⑥ est ROUGE dans l'autre sens : l'ancienne attente bute sur la nouvelle source. Résultat : 20/21.
- J'ai fusionné l'arbre 21c2 et dccd sur une copie jetable (rien n'a été poussé) : komm-aller-retour et komm-design-10 donnent 23/23, VERT.
- Décision : ce n'est pas un défaut de KOMM-10. C'est une paire qui doit entrer ensemble. Porteur : A, qui doit mettre dccd dans l'arbre. Tant que ce n'est pas fait, l'arbre a un rouge.
- La diff de tests ne contient que des ajouts, plus ce changement de libellé décidé. Rien n'est relâché.

CHIFFRES
- Tête dccd : rouges propres à KOMM-10 = 0. Rouges présents = 3 (n°4, 5, 7, tous à KOMM-9), plus ⑥ de paire, qui tombe quand dccd et B1 sont fusionnés.
- Arbre 21c2 (KOMM ancien 8643/a0f0, sans 38f6, sans dccd), au doigt :
  - rail 44, pièce jointe et menu 44, placeholder 320 OK ;
  - n°4 en-tête 44×38 / 44×36 (KOMM-9) ;
  - charte : n°6 datetime-local et <select> Typ (DispoAnforderungen:68, 71), selects KommTeam 200/205, n°7 Postfach ;
  - ⑥ rouge.
  dccd lève le n°6, les selects et ⑥ dès qu'elle entre dans l'arbre.
Preuve : coord/preuves-dt-final, sondes-komm10-dccd293274/.
