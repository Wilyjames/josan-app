# RAPPORT m1/ba-03-paie-1111 — audit métier temps et paie (M1.ba-03)

Base : origin/coord/train-ecrans-5 @ c15b37dde7.

## Fait (22:00–22:20Z)
- Aucune branche vivante devant le train ne touche zeitbefund, abwesenheit, antraege, bestaetigung, lohn ou ln (scan de toutes les branches a/, m1/, m2/).
- Bancs vitest des 6 modules sur la base : 677 fichiers, 6662 tests, tous verts.
- Parcours local (build bank, PGlite, réseau coupé hors 127.0.0.1) :
  - niveau menu : 8 profils (MA, TL, EL, Lohn, GF, Admin, Verwaltung, LNB) × 1440/820/390 ; 0 erreur console, 0 requête en échec, 0 défilement horizontal de page ;
  - sous-onglets : 452 + 120 + 240 vues ; 0 erreur console, 0 requête en échec ; les débordements relevés sont dans des conteneurs défilants (zentrale-glieder, table-scroll), donc pas des fautes.
- Wortlaut : les règles « Revier seul » 63, 71, 73, 96, 104, 110, 115 et 179 ont été vérifiées dans le code (absenzRegeln, « am 15. abgezogen », « Schichten ohne LN », etc.) : l'écran existe.

## À vérifier
- Le bouton « ⏰ Fehlende anmahnen » (LnManagementView.jsx:1249) s'affiche « Fehlendeanmahnen » à 390 px. Le texte source porte bien l'espace ; la cause est à chercher (inline-flex de .btn-dark, styles.js = A).

## POINT D'ARRÊT
Tour d'écrans arrêté sur ordre de M1 (22:17Z), après le parcours des segments de « Lohn (automatisch) » pour les profils lohn et chefin. Suite : AV-06 (Urlaub approuvé par le TL, Urlaubskonto non débité), puis l'essai de signature d'un LN au téléphone, puis L14/L15 derrière un interrupteur AUS.
