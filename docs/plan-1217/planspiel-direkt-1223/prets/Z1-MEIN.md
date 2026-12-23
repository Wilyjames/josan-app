# Z1-MEIN · Mein digitaler Zwilling

**EN COURS · lot 1, l'écran avec un exemple inventé** · `c4/zwilling-neu-mein-1223` @ 2054506dd1a, base c8df5beecde. **Pas à poser : monté nulle part, aucune vraie donnée.**
- `src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx` : cinq choses au plus, puis ce que le Zwilling a fait, puis ce qui vient. La même pièce pour la page, la carte du Tagesbericht et le Mitarbeiter. Une seule feuille, `stil.js`.
- Mesuré à 360 × 780 sur un banc (pas l'app montée) : premier bouton visible sans défiler (il finit à 286 px, avec un en-tête d'essai de 56 px), rien ne déborde à 360, 768 et 1440.
- Tests : 7 sur 7, UTC et Berlin ; ESLint propre sur le dossier. Suite du dépôt : pas jouée. Vitesse : pas mesurée.
- Images : `compte4/captures/zwilling-1223/z1-mein-*.png`, noms inventés.

**Pour Z0 :** j'utilise la forme du contrat, avec un ajout : `ziel.text`, le mot du bouton (« Ersatz auswählen ») ; sans lui, le bouton dit « Öffnen ».

**Reste :** clé et branchement dans l'app, vraies données (liste de Z0, lecture de Z5), « Rückgängig » réel, page du Mitarbeiter, carte du Tagesbericht, ordres groupés, app montée avec les 15 profils, inventaire. `ZwillingAuftraege.jsx` : attend le commit de COORD2.
