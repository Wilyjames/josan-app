# PREUVE ma-design-b2 T3 — C.rel-css — sous-écrans Team @ e4338bfacb (u8m0 32b25e3f59 et nvy2 ; rnx0 rejeté par k4 n2ea)

Verdict : **ACCEPTÉ SOUS RÉSERVE** (responsive des sous-écrans montés seuls).

## Méthode
Les sous-écrans ne sont montés dans l'app que par le conteneur de B1 (non monté). Je les ai donc testés avec le harnais du lot (vorschau-mount, les 4 vues __vorschau__ Gruppe, Gruppe+Info, Sakra et Brett), sur 14 tailles × clair/sombre, avec elementFromPoint (RESPONSIVE-SOUS-ECRANS-14x2-T3.log).

## Conforme
- Sakra et Brett : 0 défaut sur 14 × 2 (aucun défilement horizontal, débordement ni mot coupé ; chaque bouton est touché).
- Gruppe et Info : aucun défilement horizontal, débordement ni mot coupé ; en-tête collant et ✕ atteignables. Avec la feuille Info ouverte, seuls les éléments sous le voile sont couverts, ce qui est voulu.
- Composer en Unterweisung : désactivé (« Nur lesen · Unterweisung »), comme prévu par G7.
- Bancs maTeamB2 32/32, ESLint 0, team-b2.css sans hex.

## Réserve, à revérifier dès le montage dans le conteneur de B1-r2
- À 320×568 et en paysage (568, 667, 844), « Gelesen & verstanden » (392-436 à 320) reste sous le composer collant (407) à toutes les positions de défilement (gruppe-320-harnais-T3.png). À 390 et au-delà, il est atteignable.
- Cause dans le harnais : `.mx-comp{position:sticky;bottom:var(--mx-tabbar-h)}` et la hauteur minimale `100dvh - --mx-tabbar-h` supposent la barre du bas. Le harnais n'a ni la barre ni le padding-bottom de .maapp, qui ajoute 84 px de défilement dans l'app.
- C'est probablement un artefact du harnais, mais il porte sur le geste clé d'une Unterweisung. Il faut le mesurer dans l'app réelle, avec les recouvrements par Josan, le FAB et la barre (non mesurables ici).

## Non jugés
fbc4566f22 et 03c7ba0ef5 (racine .mx-team de B1-r2), postérieurs.
