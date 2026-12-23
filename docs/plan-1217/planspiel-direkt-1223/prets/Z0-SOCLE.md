PRÊT · socle 3 · c4/zwilling-neu-socle-1223 @ ad7ab93f362 · « Später » (teile.SPAETER, vertagt), ziel.text, échéance courte · kern 34/34 en UTC et Europe/Berlin ; suite complète et app montée non jouées

PRÊT · socle 1 et 2 · c4/zwilling-neu-socle-1223 @ 4c7e87b72e8 · base c8df5beecde · clé `zwilling:nach_planspiel_1223` éteinte, encore lue par aucun écran

**Dedans** (`src/modules/zwillingNeu/kern/`) : `schalter.js`, `liste.js` (wasLiegtBei), `teile.js` (listeAusApp : la liste depuis ce que l'app tient déjà, aucune lecture de plus), `worte.js` (une phrase, une conséquence et un bouton par sujet), `listeMitarbeiter.js`, `stil.css`, `Karten.jsx`, `beispiel.js` (monde inventé).
**Touché ailleurs** : `planspielFassung/direkt/teile/profil.js`, le comptage est sorti vers `direkt/profile/zaehlen.js`, même résultat voulu.

**Tests joués** : le dossier kern 31/31 en UTC et en Europe/Berlin, dont 15 profils où la liste = la Lage (kompassFuerProfil) = le comptage du Planspiel sur la même file inventée ; profile, nichts-festes et ich du direct, verts en UTC ; contrôles de style du dépôt 137/137 sur le socle 1.
**Pas joué** : la suite complète, le banc PGlite, l'app montée, les vraies données. Les captures montrent les pièces seules, sur le monde inventé, pas un écran de l'app.
**Captures** : `compte4/captures/zwilling-1223/Z0-karten-*.png` (360 clair et sombre, 768, 1440 sombre) ; aucun débordement, aucun bouton sous 44.

**À savoir**
- L'ordre n'est pas celui du Planspiel mot pour mot : une Schicht d'un jour passé compte comme un retard et ne passe plus devant celle de ce soir.
- `offen + lohn` = la Lage. L'écran doit dire que la paie est comptée à part.
- Sans FAELLE et DRAN, la liste ne contient que la file de la Lage et nomme le reste dans `nichtGelesen`. « Niemand eingeteilt » n'existe que dans FAELLE : il manque tant que personne ne le fournit aux écrans hors du Planspiel. À régler avec Z5 et COORD2.
- Le titre d'un cas du Planspiel et le groupe du même sujet peuvent porter deux nombres (Schichten à venir d'un côté, faits ouverts de l'autre). Pas encore réglé.
- La direction ne voit pas les cas « Niemand eingeteilt » des autres profils dans sa liste.
