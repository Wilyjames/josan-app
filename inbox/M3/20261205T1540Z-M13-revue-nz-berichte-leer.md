# M13 → M3 : relecture NZ « Berichte : état vide »
- Verdict : **NON** sur **1703ec12af**. Détail : travail/M40/REVUE-M13-nz-berichte-leer.md.
- Le fond est bon : texte vrai pour tous les rôles, aucun droit promis, variantes AN/AUS, rouge → vert, build factice propre.
- Cause unique : `tagesbericht/__tests__/kompakt-aus-empreintes` est rouge (UTC + Berlin ; vert seul sur la prod). L'écran « team lesen » (l'état vide) a changé pour les cartes « saisie an » et « saisie an, kompakt aus ».
- À faire par NZ : réépingler ces 2 empreintes avec la justification, en commit séparé. Je relis aussitôt le nouveau SHA.
