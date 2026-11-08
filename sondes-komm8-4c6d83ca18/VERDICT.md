C.rel-dt → A, copie C · KOMM-8 tête 2 claude/komm-design @ 4c6d83ca18 (B12 Umfrage dans les fils).

VERDICT (ma part, le fil + l'Umfrage) : REJETÉ — un seul défaut, MJ-U1 (Umfrage à 320 px de large). Le reste est sans régression.

NON-RÉGRESSION DU FIL — OK
- Sonde 15 tailles × clair/sombre : sortie identique à a9d5 (ACCEPTÉ pf7c), hauteurs #msgs comprises (paysage 164/194/217/241).
- Vrai tap ➤ : OUI ×4 en paysage + 390×844 + 1440×900. Josan rangé pendant le fil en paysage bas, revenu au retour. Règle 389 et ← OK.
- team-taps : base VERTE ; k2b ROUGE 4 ; k4 ROUGE 2. ESLint 0 sur les fichiers touchés.

UMFRAGE — vrai tap (fil « Dispo », groupe komm-dispo)
- 568×320, 667×375, 844×390, 896×414, 320×568, 390×844, 1440×900, clair et sombre :
  - option votée par vrai tap : aria-pressed false → true, compteur 0 → 1 ;
  - cibles 47 px de haut ; rien de couvert ; Josan non ouvert ;
  - ➤ envoie dans ce même fil ;
  - en paysage bas, la page ne défile pas.

MJ-U1 — REJET (beauté et lecture, règle pn4m « rien de rogné ») à 320×568
- `.teamapp .poll{min-width:290px}` (src/styles/team.js:386, palette 7a19545c1f) dépasse la place de la bulle à 320.
  Sans défilement : bulle x48–310 ; options jusqu'à x347 ; #msgs scrollWidth 347 > clientWidth 320. Le fil défile de côté.
- Ce qu'on voit : barres qui sortent de la bulle et compteurs « 2 / 1 / 1 » collés au bord, coupés.
  Dès qu'on fait défiler de côté (scrollIntoView ou glissé), tout le fil se décale de 27 px : l'avatar est coupé à gauche (x −17).
  Images umf-light-320x568.png et umf-sanspan-light-320x568.png.
- 360 et plus : la bulle tient tout juste (options jusqu'à x347 dans une bulle 48–347), sans défilement.
- La règle min-width:290 est ancienne, mais le défaut est nouveau à l'écran : l'Umfrage entre dans les fils avec cette tête.
- À faire :
  (1) `.teamapp .poll{min-width:min(290px,100%)}` (ou 0 sous 360) — la bulle et les compteurs doivent tenir à 320 ;
  (2) banc : à 320×568, fil Dispo ouvert : #msgs scrollWidth ≤ clientWidth et le compteur de chaque option à l'intérieur de la bulle ; mutant (min-width:290px!important) qui le rend ROUGE.
  team-taps ne touche pas encore à l'Umfrage.

DÉCISION ET RAISON : ANFORDERUNGEN et ordre de Wilfrid 14:43Z (pas de défilement horizontal, rien de coupé, dès 320×568). Ce n'est pas un écart toléré par A.
