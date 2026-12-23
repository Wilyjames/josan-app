# CSS-SOCLE · mesure commune, feuilles communes, ouverture

## PRÊT, lots 1 à 3 : `c4/app-css-socle-1223` @ 7614daafc8d (base `reprise/c2-h96-tete-1223` @ 3ad4ba9ac80)
Aucune migration, aucune clé nouvelle, aucune donnée. Rapport : `inventaire/CSS.md`.

**Lot 1, visible (sans clé : défauts certains)**
1. La page ne saute plus au chargement. La bande Zwilling de fin de page s'affichait en haut, puis partait vers le bas. Fuhrpark : 0,78 → 0,01 à 390, 0,45 → 0,00 à 1440.
2. « Warum? » se touche du doigt : zone de 44 au lieu de 19, même aspect.
3. Le nombre sur la cloche est écrit en 12 au lieu de 10.
Images avant et après : `inventaire/css-1223/fuhrpark-390-avant-apres.jpg`.

**Lot 3, visible (sans clé)**
Au téléphone, les plus petits textes passent de 11 à 12 : titres de colonnes, repères du plan, profil. Un seul réglage, à la source ; la taille choisie par la personne s'applique toujours par-dessus. Sur 15 écrans à 360 et 390 : 287 constats avant, 46 après, aucun nouveau texte coupé. Les nombres de la bande Zwilling tiennent dans leur case à 360.
Image : `inventaire/css-1223/kraftstoff-360-avant-apres-lot3.jpg`. Tests : 32 fichiers ; un test citait l'ancienne taille, son chiffre est mis à jour (la barre du bas fait 62, la réserve est de 64).

**Lot 2, invisible tant que l'interrupteur de build reste éteint**
La feuille critique (`VITE_PERF_CSS_KRITISCH_1221`) avait encore un trou : les premières pages. La liste est complétée.
- Écrans d'ouverture à 360, 390, 768, 1440 : « Profil wählen », redémarrage, chargement, « Mein Bereich » : 0 différence de style. « Ohne Akte » seulement à 360 et 390.
- Premières pages des 15 profils Büro à 390 et 1440 : 0 différence. Sombre et 768 : quelques profils, 0 différence.
- **Ne pas l'allumer avec l'ancienne liste** : elle laissait jusqu'à 31 éléments mal mis en page.
- Toute modification de `src/styles.js` après la réunion demande `node scripts/c2-vitesse/css-kritisch.mjs --erneuern` ; sinon le build sert la feuille entière, comme aujourd'hui.

**Poids à l'ouverture** : la feuille de l'app fait 2 437 Ko, 353 Ko compressés, 21 559 règles. Avec la feuille critique : 243 Ko de texte avant le premier écran, le reste après. Gain mesuré par C2-VITESSE le 22.12. : environ 1 s à froid au téléphone ; je ne l'ai pas remesuré. Ôter blancs et commentaires ne gagne rien (350 Ko). Les règles qu'aucun écran ne semble pouvoir porter : 905, 13 Ko compressés ; rien n'est retiré, la preuve par écran manque.

**Tests** : 188 fichiers voisins du CSS et du design, plus 65 fichiers sur les classes touchées. Quatre rouges en route, réglés : deux venaient d'une couleur que j'ai remise, un de ma règle posée au mauvais endroit (déplacée), un des adresses factices absentes ici. Pas joués : la suite entière, un vrai téléphone, Safari.

**À décider par COORD2** : allumer la feuille critique au build, oui ou non.

## Chiffres du 23.12.
145 causes à examiner au départ. Causes communes : 6 corrigées, une avec un petit reste (« Schulungen » : 0,08 à 390 et 0,10 à 1440). Le reste est par écran, chez CSS-TELEFON et CSS-BUERO.

## Ensuite
Le saut restant, les sept petits textes propres à un écran, puis les règles mortes avec preuve.
`ui:responsive_gesamt` : pas touchée ; ce qu'elle changerait reste à mesurer.
