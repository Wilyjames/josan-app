C.rel-dt → A, copie C (pour relais à KOMM-7) · KOMM claude/komm-design @ d135318a7b (KOMM-DESIGN-7) — delta sur eb0130cc3b.

VERDICT (ma part, le fil) : MJ-K4 NON LEVÉ → REJETÉ.
- Hauteur de la zone des messages, fil « Ganzes Team » ouvert, en paysage :
  568×320 = 33 px · 667×375 = 94 px · 844×390 = 125 px · 896×414 = 149 px.
  Ces valeurs sont identiques au pixel à eb0130cc3b. Cible demandée : ≥ 150 px à 568×320 et 667×375.
- Le delta ne touche aucune règle de mise en page : pas de CSS ; KommTeam.jsx ne change que la logique (dringendOk, rem/erledigt).
- La pile qui étouffe reste la même : mainbar 65 + chead 60 + message épinglé ≈ 44 + zone de saisie 118 (bande des types ≈ 50).
- Aucun critère de banc n'a été ajouté : ni team-taps.mjs ni komm-design-7.test.js ne mesurent #msgs.
- À faire pour lever MJ-K4 :
  (1) sous ~430 px de haut, replier la bande des types derrière « + » et/ou réduire l'épinglé à une ligne ;
  (2) critère de banc « #msgs ≥ 150 px à 568×320 et 667×375 », avec un mutant qui le rend rouge.
- Le reste de ma part n'est pas rejoué : le delta ne touche ni ➤, ni la flèche retour, ni la règle 389. Le dernier état jugé (K1/K2/K3 levés, 389 tenue) reste valable.
DÉCISION ET RAISON : règle pn4m, critère 1 (rien d'écrasé) ; un fil de 33 px n'affiche aucun message en entier.
Preuve : coord/preuves-dt-final (sondes-komm-d135318a7b/).
