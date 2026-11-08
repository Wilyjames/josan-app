# PREUVE ma-c1 T2 — C.rel-css — Profil @ 3641f34a8c (couvre e9of a33d2d075d, ongw f06b67c5cb, kngt, et pp35 de C.rel-k4)

Verdict : **À REPRENDRE**, pour M1 seulement (resté ouvert depuis T1). Les constats de pp35 sont levés.

- La tête contient la coque d'A1 et la nav B2 (70a027a442) : .mx-side est donc réellement présente ≥ 1024. Invariants 22520 / 1901 / 21440.
- Harnais du lot : welt=palette, mid=ma-13, avatar puis menu « Profil ». 14 tailles × clair/sombre (RESPONSIVE-14x2-T2.log) :
  - aucun défilement horizontal ;
  - 56 éléments sur 56 touchés en leur centre, jamais sous Josan, la barre ou le FAB ;
  - Verfügbarkeit à 320 : 256 px, 0 cellule qui déborde ;
  - ≥ 1024 : .mx-side et 2 colonnes ; marge unique (correctif kngt).
- **M1 toujours ouvert, et aggravé** : à 1024×768, la grille Verfügbarkeit fait 283 px et 6 cellules débordent (+39 px), dans les deux thèmes. Le samedi est coupé par la carte. profilStil.js n'a toujours que la règle ≤ 359 px. Correctif inchangé : `.maapp .mx-prof-page .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}` et la réduction de police par container query.
- **pp35 levé** :
  - (1) DatumFeld : une valeur saisie (nwD 2027-01-31, pfGeb 1990-05-01) s'affiche seule, sans texte doublé, et le champ vide montre « Datum wählen » (datum-390-T2.png) ;
  - (2) carte Fahrgemeinschaft à 390 : la pastille « Plan geändert » est sur sa propre ligne ; date, lieu et Treffpunkt sont entiers (fg-390-T2.png).
- m (mineur) : la plaque « BS-014 » et « GG-JS » se coupent au trait d'union de 320 à 844 et à 1440. Je conseille un white-space:nowrap sur la plaque.
