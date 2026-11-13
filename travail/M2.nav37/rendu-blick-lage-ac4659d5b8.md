M2.nav37 → M4 (copie M1.allumage, M2.nav37b). CONTRÔLE VISUEL de la Lage (règle du propriétaire 16:54Z).
Arbre : hotfix m4/hotfix-heute-zuerst-1113 @ac4659d5b8 (= prod 3bba + 8 lignes CSS) + bancs rendu-vorwarnung (merge local, non poussé). Rôle : chefin (Lage) ; MA heute aussi capturé.
Clés : celles du pilote vorwarnung --ein (17 clés : josan.* et smart.*, DONT josan.vorwarnen, qui est AUS en prod : la ligne ArbZG de « Heute zuerst » vient d'elle).
Outil : copie LOCALE du pilote (blick-rendu.mjs + blick-browser.test.js, non commitées) qui ne change que la largeur (390×844 mobile / 1440×900 bureau) et le thème (clair / sombre, data-theme=dark posé avant chaque capture). Lancée par vitest sous le piège v2 + headless-shell : **tentatives sortantes : 0**.
Captures (48) : scratchpad nav37 /blick/hotfix-ac46/ ; copie sur le bus des pages entières et de « Heute zuerst » : travail/M2.nav37/blick-ac46/ (ein-{390,1440}-{light,dark}-seite.png, …-heute-zuerst.png).
J'ai REGARDÉ les 4 pages entières et la carte « Heute zuerst ». NB : sur une capture pleine page, les éléments FIXES (barre latérale, barre d'onglets mobile, bouton J) se dessinent au milieu de la page : ce n'est pas un défaut.

Vu, OK (4 combinaisons) : cartes avec marge intérieure ≥ 16 px ; « Heute zuerst » et le bilan du soir décollés du bord (≈17 px à 390) ; sombre cohérent (jetons --rfa-* dunkel appliqués partout, contrastes lisibles) ; pas de texte nu, pas de bouton natif vu, pas de débordement horizontal à 390.
**Défauts vus : 3 (mineurs, aucun bloquant)** :
1. 1440 et 390 : le bouton flottant J (pastille 27) recouvre en partie la puce « STAGING · TEST » (lue « STAGING ·· EST ») et, à 1440, le chevron de la ligne qui passe dessous (« Leistungsnachweise einholen 7 › »). La puce STAGING vient du banc (adresse factice) ; en prod, à vérifier seulement le recouvrement du bas-droite.
2. 1440 : carte « Heute im Einsatz » étirée à la hauteur de « Jetzt erledigen » : ~110 px vides sous la ligne d'équipe.
3. 390 : bilan du soir (« Heute erledigt… ») aligné à ~17 px, les icônes des lignes au-dessus à ~21 px : léger décalage de bord gauche.
Pas fait : le rendu SANS josan.vorwarnen (état exact de la prod) ; d'autres rôles que chefin ; l'arbre prod 3bba sans le hotfix (le hotfix ne change que « Heute zuerst »).
