# PREUVE MA-DESIGN Heute + coque T3 — C.rel-css — contre-relecture courte de claude/ma-design @ 747388b13b (delta depuis f34eb327dd, ACCEPTÉ en T2)

Verdict (responsive) : **ACCEPTÉ**.

- Delta : f79188f4ff (viewAs de l'en-tête, hors de ma part) et 747388b13b (ma-app.js +9, plus le seed). App.jsx 22520.
- **Héros, bouton Chat** : l'horloge est figée au Mo. 09.11.2026 (Europe/Berlin), à 06:42 (vor) puis 10:30 (läuft). 17 tailles (14 + 1100, 1199, 1200) × clair/sombre :
  - au téléphone et sur tablette (< 1024), Chat passe sur sa propre ligne grâce à .mx-brk (à 390 : « Ich bin vor Ort » et « Route » à y242, Chat à y304) ; à 320, Ich bin, Route et Chat sont sur 3 lignes (hero-390-T3.png) ;
  - au bureau ≥ 1024, une seule rangée, sans débordement (à 1024 : Chat de 631 à 678 dans un héros de 696 ; à 1440 : de 559 à 606 dans 624) (hero-1024-T3.png) ;
  - chaque bouton du héros est touché en son centre, sans débordement ni défilement horizontal.
- **Cloche** : 44 × 44 px, ronde (border-radius 50 %), touchée en son centre à toutes les tailles et dans les deux thèmes.
- .mx-side à partir de 1024, y compris à 1199 et 1200.
