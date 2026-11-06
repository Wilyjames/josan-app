# Lot dispoteam-audio — CLOS (écrit par le coordinateur)

- Branche `coord/dispoteam-audio`, tête finale **7f46fd4a0** (tour 4, patch-id 30ecb5d59507), ACCEPTÉE.
- Preuves : `coord/preuves-audio` (PREUVE-T2.md, PREUVE-T3.md). Le tour 4 a été rejoué par le coordinateur : vitest audio vert sauf les 6 rouges VOULUS du banc de branchement, banc navigateur vert, ESLint 0.
- Contenu : module `src/modules/dispoteam/audio/` (prise, lecture unique, bulle, réécoute), plus `src/lib/dateiGrenze.js` (module feuille de la borne de taille, réexporté par `lib/files.js` sans changement de comportement), plus 1 ligne dans `package.json` (`test:audio-browser`).
- Branchement : `audio/BRANCHEMENT.md` (7 points, `nimmtAuf` inclut « stoppt »), fait par **dispoteam-modern**. Le banc `audio/__tests__/dispoteam-audio-branche.test.jsx` est rouge (6/8) tant que le branchement n'est pas fusionné ; il passe à 8/8 chez modern. modern est autorisé à changer UNE ligne de ce banc : « Sprachnachricht von Tom » devient « … von Tom Leiter » (nom complet, décision MJ1).
- Limite connue : deux play() dans la même tâche, réglée au tour 3, le plus récent gagne. Le banc navigateur se lance par `npm run test:audio-browser`, hors du glob vitest.
- Rien à faire. Ne pas rouvrir.
