# PREUVE komm-design T1 — eb0130cc3b (responsive + sombre, C.rel-css)

Contient 69aa34c8c4 ✓. Harnais : vite eb0130cc3b, `/?dev=dispo&welt=komm`, showroom → Team (#komm-maquette dans l'app réelle, SANS le position:fixed de la porte), horloge 12.11.2026 10:00. 14 tailles × 2 thèmes × 9 écrans (8 rubriques du rail + fil « Alle »), vrai tap / clic sur le rail.

## Sain
0 défilement horizontal, 0 débordement hors de #komm-maquette, partout. 360 → 430 portrait et ≥ 1280 : 0 cible couverte.

## Constats
- **K1 (bloquant, 320×568)** : #komm-maquette a une hauteur fixe (420 px sous l'en-tête) ; la liste intérieure ne garde que **96 px** (Chats) et **26 px** (Anträge — le texte des droits remplit le panneau) ; les filtres d'Anträge et 10 lignes de Chats sont sous la barre du bas (.mobbar). Liste pratiquement inutilisable (komm-320-…png).
- **K2 (paysage 568×320, 667×375, 844×390)** : la dernière ligne de chaque liste (Chats M2, Post Fuhrpark, Anträge MA-16, Einstellungen) reste sous le bouton J / hors de portée ; J couvre le statut « offen » de MA-16.
- **K3 (768×1024, 1024×768)** : le bouton « Nach unten » (.down) du fil couvre les puces Empfehlung / Verweis / Erinnerung (768) et Verweis (1024).
- **K4 (sombre, beauté + contraste)** : la carte « Benachrichtigungen über neue Nachrichten erhalten » reste crème (247,241,227) dans le thème sombre (couleur qui jure, komm-sombre-*.png) ; son lien « Auf diesem Gerät aktivieren » passe en bleu clair (164,189,232) sur crème = **≈ 1,75:1**.
- **K5** : rail au téléphone, ☀ (Einstellungen) et avatar DU (Profil) = 32 × 34 (< 44).
- Mineur : au bureau, icônes d'en-tête de liste (Neuer Chat, Suchen, Alle als gelesen) 40 × 40 (souris).
