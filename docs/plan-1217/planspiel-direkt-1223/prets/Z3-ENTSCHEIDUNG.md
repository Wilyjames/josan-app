# Z3-ENTSCHEIDUNG · Entscheidungen

**EN COURS · lot 1, l'écran avec un exemple inventé** · `c4/zwilling-neu-entscheidung-1223` @ 1b7db9bf109, base c8df5beecde. **Pas à poser : monté nulle part, aucune vraie donnée.**
- `src/modules/zwillingNeu/entscheidung/` : `modell.js` lit l'objet du Planspiel (`FAELLE`, `ENTSCHIEDEN`) sans deuxième calcul ; `Entscheidungen.jsx` ; une seule feuille, `stil.js`.
- Chaque Weg dit : personnes, heures sauvées, véhicule, trajet, lit, coût ou « nicht gelesen ». La décision dit qui décide, jusqu'à quand, ce qui arrive si rien n'est fait, puis ce qui a été décidé et l'issue observée.
- Un Weg impossible n'est pas offert (Schicht passée, 0 heure sauvée, personne exclue) ; sa raison est dite plus bas.
- Le choix a la forme de « In der App übernehmen » (`geste/vertrag.js`), relue par `wahlLesen` dans le test. Le bouton n'ouvre encore rien.
- `direkt/teile/faelle_werkzeug.js` : champs ajoutés aux étapes (début, fin, chantier, conducteur, identifiants), rien de changé ni d'enlevé.
- Mesuré sur un banc (pas l'app montée), 360 × 780 : le premier bouton finit à 447 px, en-tête d'essai de 56 px ; rien ne déborde à 360, 768, 1440.
- Tests : dossier 11/11 en UTC ; dossier et Fälle 50/50 en heure de Berlin ; ESLint propre. Suite du dépôt : pas jouée. Vitesse : pas mesurée.
- Images : `compte4/captures/zwilling-1223/z3-entscheidung-*.png`, noms inventés.

**Reste :** lecture en direct, clé de Z0 et branchement, bouton réel, décisions du dossier V2, coûts d'un Weg (aujourd'hui toujours « nicht gelesen »), app montée avec les 15 profils, inventaire.
