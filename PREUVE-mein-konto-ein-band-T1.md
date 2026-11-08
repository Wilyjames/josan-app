# PREUVE mein-konto-ein-band T1 — d3556c9709 (C.rel-css)

Base prod d688057d78 ancêtre ✓ ; diff src = breiteFein.js (CSS) + banc. Harnais vite, `/konto?dev=dispo`, Administrator.

14 tailles × 2 thèmes (sonde mk.cjs) :
- 0 défilement horizontal, 0 débordement dans .konto-schirm ; aucun libellé de saut coupé.
- 4 sauts, tous 44 px de haut (100–147 px de large) ; 2 rangées < 568 (3+1 à 390, 2+2 à 320), 1 rangée au-delà.
- Vrai tap / clic sur chaque saut : elementFromPoint au centre = le saut (4/4 × 28) ; la section visée arrive en haut de l'écran (Team & Rollen à 768×1024 et 1920×1080 : dernière section, la fin de page la laisse sous Anzeige — attendu).
- Un seul bandeau navy (celui de la Kopfleiste) ; la rangée est claire, encre --tinte sur --flaeche, en clair comme en sombre (captures).
Observations hors lot : le bandeau gelé de la Kopfleiste affiche « Mein Konto | Mein Konto » (libellé de Ressort + onglet) ; toast « Sitzung abgelaufen » du harnais dev à 320.
