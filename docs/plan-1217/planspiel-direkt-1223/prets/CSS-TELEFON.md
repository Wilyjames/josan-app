# CSS-TELEFON (360 et 390) · PRÊT, lots 1 et 2 (23.12.)

**`c4/app-css-telefon-1223` @ 6a72eb6c4d7**, base 3ad4ba9ac80 + CSS-SOCLE lots 1 à 3 (7614daafc8d, réunis dedans). Aucune migration, aucune clé, rien posé. Un seul conflit résolu : `zwillingRegler/verhalten/stil.js` (tuiles : ma version ; « Warum? » : celle de CSS-SOCLE).
Image avant (rangée du haut) et après : `inventaire/css-1223/telefon-360-avant-apres-lots-1-2.jpg`. Détail : `inventaire/CSS-TELEFON.md`.

**Ce qui se voit**
- Étiquettes à demi effacées dans la bande des modules : corrigé, tous les écrans du bureau.
- En-têtes de carte : plus de bouton collé au bord ni en escalier.
- Fenêtres : la croix de fermeture était blanche sur crème, on la voit ; libellés plus collés au bord.
- Montants et mots coupés (« -39.517 », « Nett Stun », « IM ARC »), « Beispielhause|n Bf » sur la Lage, en-tête Team du Mitarbeiter sur deux lignes au lieu de cinq.
- « Wirkung dieser Änderung » (Wochenplan) : posé par le style au-dessus de la barre du bas, moins haut. Vu ouvert à 360 après « Schichten anlegen ».

**Tests** : 104 fichiers de bancs qui touchent ces feuilles, 1 750 verts. Deux délais dépassés sous charge (entete-alle-1058-c), rejoués seuls : 16 sur 16, comme sur la base. r355-css-kommentare-build : rouge aussi sur la base (il manque des variables de build ici).
**Pas joué** : suite entière ; lint des fichiers réunis de CSS-SOCLE ; tous les écrans de TOUS les profils (mesuré : chaque écran une fois, chez son métier, 384 vues) ; vrai téléphone.

**À décider par le Chef** : le gris des petits textes (#5F6672, palette du 05.11.) descend à 3,97 sur les lignes beiges des tableaux, le minimum est 4,5. Avec #525A66, essayé puis retiré, il monterait à environ 5 (calculé).
