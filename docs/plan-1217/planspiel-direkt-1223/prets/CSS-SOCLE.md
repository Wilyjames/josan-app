# CSS-SOCLE · mesure commune, feuilles communes, ouverture

## PRÊT, lots 1 à 5 : `c4/app-css-socle-1223` @ 1798456ce18 (base `reprise/c2-h96-tete-1223` @ 3ad4ba9ac80)
Aucune migration, aucune clé nouvelle, aucune donnée. Rapport : `inventaire/CSS.md`.

**Lot 1, visible (sans clé : défauts certains)**
1. La page ne saute plus au chargement. La bande Zwilling de fin de page s'affichait en haut, puis partait vers le bas. Fuhrpark : 0,78 → 0,01 à 390, 0,45 → 0,00 à 1440.
2. « Warum? » se touche du doigt : zone de 44 au lieu de 19, même aspect.
3. Le nombre sur la cloche est écrit en 12 au lieu de 10.
Images avant et après : `inventaire/css-1223/fuhrpark-390-avant-apres.jpg`.

**Lot 3, visible (sans clé)**
Au téléphone, les plus petits textes passent de 11 à 12 : titres de colonnes, repères du plan, profil. Un seul réglage, à la source ; la taille choisie par la personne s'applique toujours par-dessus. Sur 15 écrans à 360 et 390 : 287 constats avant, 46 après, aucun nouveau texte coupé. Les nombres de la bande Zwilling tiennent dans leur case à 360.
Image : `inventaire/css-1223/kraftstoff-360-avant-apres-lot3.jpg`. Tests : 32 fichiers ; un test citait l'ancienne taille, son chiffre est mis à jour (la barre du bas fait 62, la réserve est de 64).

**Lot 4, visible (sans clé), points de CSS-TELEFON, à 360**
1. La semaine se lit en entier : « KW 52 · 21.12-27.12.26 » au lieu de « 21.12-27.1… ».
2. Wochen-Übersicht : « Archiv » sortait de l'écran ; les deux boutons ont la même largeur.
3. « Lohnabrechnungen » tient dans la barre du haut (131 de texte pour 128 de place avant).
4. Boutons d'en-tête : plus d'escalier, chaque rangée finit au même bord droit. 38 en-têtes de 60 écrans comparés : aucune hauteur ne change.
Image : `inventaire/css-1223/entetes-360-avant-apres-lot4.jpg` (avant, puis après, trois fois).
Mesure : 16 écrans à 360, 390, 768, 1440 : texte coupé 109 → 104, aucun nouveau. Tests : 73 fichiers voisins, tous verts à la fin ; le test « Wortlaut 311 » gardait l'ancienne marge, il garde maintenant la nouvelle règle. La suite entière n'est pas jouée.

**Lot 5, visible (sans clé), points de CSS-TELEFON**
1. Benachrichtigungen : la croix reste sur la ligne du titre, à toutes les largeurs (à 360 elle finissait seule en bas). Image : `inventaire/css-1223/benachrichtigungen-croix-lot5.jpg` (360 avant, après ; 1440 avant, après).
2. Wirtschaft, « Wer trägt die Lücke » : les lignes déjà comptées ailleurs ne sont plus pâlies ; bord en tirets, contraste 5,26 en clair et 6,99 en sombre (mesuré sur une ligne d'exemple, le banc n'en a pas).
3. « Leistungsnachweise » tient dans la barre du haut à 360 (13 au lieu de 14 sous 380 de large).
4. Repris de CSS-TELEFON (4b58fb45439) : le libellé Kommentar à 320. Le lot 3 l'avait mis au rouge ; à prendre avec, c'est déjà dans la branche.
Tests : 251 fichiers verts, dont les tests navigateur qui lisent ces feuilles ; les cinq premières parts avant la correction 3, la dernière et ceux de l'en-tête après. 45 fichiers voisins sont exclus par la configuration du dépôt (scripts/*-ausschluss-1219.json), donc pas joués, dont ceux de la cloche. Pas joués : la suite entière, un vrai téléphone, Safari.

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
145 causes à examiner au départ. Causes communes : 6 corrigées, une avec un petit reste (« Schulungen » : 0,08 à 390). Le reste est par écran, chez CSS-TELEFON et CSS-BUERO.

## Points clos sans changement
- **`ui:responsive_gesamt`** : reste éteinte, et elle est verrouillée dans l'app (`src/lib/gesperrteSchalter.js`). Son effet, simulé sur 15 écrans à 390 et 1440 : aucun texte coupé de moins ; les titres de chiffres rétrécissent (13 → 12 au téléphone, 11,5 → 11 au bureau) ; quelques pastilles bougent. Rien ne justifie de l'allumer. Deux écrans à 1440 (Cockpit, Lohn-Automatik) chargeaient encore pendant la mesure : leur ligne ne compte pas.
- **Saut sur « Schulungen »** : 0,08 à 390, 0,00 à 1440. Le contenu est plus court qu'une page, la fin remonte une fois. Laissé.
- **Assistent** : la page descend seule à l'ouverture, c'est voulu (fin de la conversation).
- **Règles mortes** : 905 candidates, 13 Ko sur 353. La preuve écran par écran manque, donc rien ne part. Le gain est du côté de la feuille critique : environ 1 s à froid au téléphone, mesuré par C2-VITESSE, pas par moi.

## Chez d'autres
- Bouton « J » au téléphone : FAIT chez CSS-TELEFON, dans la barre du bas.
- « Projektierung » (textes de 10,5 à 11,5) a sa propre feuille : CSS-TELEFON.

## Textes de l'app Mitarbeiter
Réglé par l'ordre : jamais sous 12. CSS-TELEFON le fait, la case trop étroite à 390 lui est signalée.
