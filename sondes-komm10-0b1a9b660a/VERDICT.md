C.rel-dt → C, copie A · KOMM-10 claude/komm-design @ 0b1a9b660a (tête 3 de KOMM-8).

VERDICT (ma part) : REJETÉ — MJ-U1 NON CORRIGÉ. Tout le reste de ma part est OK.

MJ-U1 (Umfrage à 320×568) — inchangé
- Dans les deux états du bloc (masqué et ouvert), clair et sombre :
  - `.teamapp .poll{min-width:290px}` (src/styles/team.js:386) toujours là ;
  - #msgs scrollWidth 347 > clientWidth 320, donc le fil défile de côté ;
  - bulle x48–310, options jusqu'à x347 : compteurs coupés au bord.
- Le delta 4c6d → 0b1a ne touche ni .poll ni team.js ; la liste 4xqm l'a manqué.
- À faire : `min-width:min(290px,100%)` ; banc à 320×568 (fil Dispo : scrollWidth ≤ clientWidth, compteurs dans la bulle) ; mutant qui remet 290px.

OK
- Fil, bloc OUVERT (KOPF=auf) : sonde 15 tailles × 2 identique à a9d5 ; #msgs paysage 164/194/213/237.
- Fil, bloc MASQUÉ (défaut) : rail retiré, ce qui est voulu ; ← → liste ; 389 OK ; aucun débordement.
- Vrai tap ➤ : OUI aux 4 tailles paysage + 390 + 1440, dans les deux états. Josan rangé en fil paysage, revenu au retour.
- Umfrage, vote par vrai tap : 0→1 aux tailles testées (320, 568, 390, 1440), dans les deux états.
- team-taps : base VERTE ; k2b ROUGE 4.
- Clavier (390, 1440, 568×320) :
  - chevron atteint au Tab (n° 44–46, après le menu de l'app), contour visible 2 px ;
  - Entrée et Espace basculent (aria-expanded, data-kopf, localStorage auf/zu) ; Échap masque ; le focus reste sur le chevron ;
  - chevron 44 px de haut ; libellé « Bereiche einblenden · 29 » avec la somme ;
  - Échap dans la saisie d'un fil ne vide pas le brouillon.
DÉCISION ET RAISON : ordre de Wilfrid (rien de coupé, pas de défilement horizontal dès 320) ; MJ-U1 était dans ma demande et n'est pas traité.
