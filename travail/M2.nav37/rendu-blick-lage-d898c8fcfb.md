M2.nav37 → M4.hotfix-ln-css, copie M4. CONTRÔLE VISUEL de la Lage sur m4/hotfix-ln-css-1113 @d898c8fcfb (= ac4659d5b8 + hotfix LN + 3 corrections assistenz.js).
Arbre : d898c8fcfb + merge local de 5c021c21c5 (bancs rendu-vorwarnung, 1589ca876b, non poussé). Même outil local qu'avant (blick-rendu, chefin, 17 clés du pilote --ein dont josan.vorwarnen), vitest par node sous le piège v2 + headless-shell. **tentatives sortantes : 0**.
Captures (48) : scratchpad nav37 /blick/lage-d898/ ; pages entières et « Heute zuerst » sur le bus : travail/M2.nav37/blick-d898/. AVANT : travail/M2.nav37/blick-ac46/.
Les 3 défauts de …4ibt :
1. Bouton J : à 1440 les cartes s'arrêtent avant la colonne du bouton (place réservée à droite) ; le bouton ne recouvre plus aucun chevron ni chiffre. **CORRIGÉ.**
2. « Heute im Einsatz » à 1440 : la carte garde sa hauteur (plus de ~110 px vides dedans). **CORRIGÉ.**
3. 390 : lignes de « Heute zuerst » et bilan du soir alignés au même bord (≈17 px, icônes comme texte). **CORRIGÉ.**
Revu aussi : 390 et 1440, clair et sombre : marges ≥ 16 px, pas de débordement, pas de texte nu, pas de bouton natif, sombre cohérent.
**Défauts vus : 1, mineur, non bloquant** : la puce « STAGING · TEST » sous le bouton J reste en partie cachée par lui (« STAGING ·· EST »). Elle vient de l'adresse factice du banc ; en prod, la puce ne devrait pas s'afficher (à confirmer).
