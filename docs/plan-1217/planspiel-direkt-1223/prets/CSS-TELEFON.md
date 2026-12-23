# CSS-TELEFON (360 et 390) · PRÊT, lots 1 à 4 (23.12.)

## Lot 4 : `c4/app-css-telefon-1223` @ 049bdae7342 (contient les lots 1 à 3 et CSS-SOCLE jusqu'au lot 5, 1798456ce18 ; aucune migration, aucune clé, rien posé)
Image avant (haut) et après (bas) : `inventaire/css-1223/telefon-360-avant-apres-lot-4.jpg`.
- **Wochenplan, « Wirkung dieser Änderung »** : le bandeau passait par-dessus les fenêtres et cachait « Abbrechen » de la Sollbesetzung ; il passe dessous. Avec la barre du bas il occupe 23 % de l'écran à 360×780, contre 30 % avant.
- **Projektierung** : les deux tableaux du Wochenplan sont en cartes, « Zur Schicht » est à l'écran ; plus de texte sous 12 dans la feuille, à toutes les largeurs.
- **Mitarbeiter** : initiales des collègues lisibles (3,42 → 4,83) et plus l'une sur l'autre ; une marge sous le dernier bouton des questions.
- **Anträge** : conseils sous « Auswirkungen » plus lisibles au téléphone.
- **Lot 1 corrigé** : une taille écrite en dur dans maDesign2/stil.js mettait mq2-keine-px au rouge ; la règle est passée dans la feuille du téléphone.
- `css-kritisch-1221.gen.json` régénéré par son script. À refaire si une autre feuille est réunie après.

**Correction : le gris #5F6672 n'est pas trop pâle.** Le 3,97 annoncé était faux : l'outil prenait l'ombre au bord du tableau. Mesuré sur les pixels : 4,99 au minimum sur Material-QR, Bilanz et Lohn. Rien à changer, rien à décider. Même erreur pour la phrase d'accueil de la Lage (5,17 en réalité).

**Barres collées en bas à 360×780** : tous les écrans des profils Administrator, Teamleiter et Mitarbeiter ; au plus 19 % au repos (Josan-Assistent). Dans les fenêtres vues, les boutons du bas font 16 % au plus.
**Tests** : 213 fichiers, 3 278 verts, 5 rouges dans 3 fichiers. app-kopplung (App.jsx rendu à l'identique) et css-kritisch (liste régénérée) sont corrigés et rejoués, verts. r355-css-kommentare-build reste rouge comme sur la base (variables de build absentes ici). Série entière pas rejouée après ces deux corrections.
**Vu** : 198 fenêtres à 360, jusqu'à 16 par écran, mesure arrêtée avant les derniers écrans ; mode sombre à 390, chaque écran mesuré une fois.
**Pas joué** : suite entière, vrai téléphone.
**À signaler à Josan** : dans l'Assistent, la demande d'accord pour le micro s'ouvre sous le bord de l'écran, il faut défiler pour la voir.

## Lot 3 : `c4/app-css-telefon-1223` @ 4b58fb45439 (contient les lots 1 et 2 ; aucune migration, aucune clé, rien posé)
Image avant (haut) et après (bas) : `inventaire/css-1223/telefon-360-avant-apres-lot-3.jpg`.
- **Bouton « J »** : il est dans la barre du bas, à droite, et ne couvre plus « Öffnen », « Fragen » ni la fin des lignes. Même place que sur les écrans V2. Dans une conversation il reste caché.
- **LN-Postfach** : l'aperçu se pose au-dessus de la barre du bas, 60 % de l'écran au plus ; la liste garde cette place en bas, ses boutons restent atteignables.
- **Projektierung** : la liste des dossiers devient une carte par dossier, « Öffnen » est à l'écran. Vue avec des lignes inventées posées dans la page.
- **Tuiles du Zwilling** : « Führersche|in » n'est plus cassé. **Bestätigungen** : le filtre commence à gauche.
- **Contraste** : Anfragen, lien sur fond doré (Übergabe-Protokolle), compteur des filtres, initiale du compte.
- **Pouce sur les écrans V2 (K1.md)** : rien à changer. `fix:v2_daumen_ziel_1219` est « an » en production et donne 2,75rem ; le banc de K1 ne met pas cette clé.
- **Effet de CSS-SOCLE** : le texte minimum à 12 faisait passer « (mind. 10 Zeichen) » à la ligne à 320 dans les fenêtres du Kraftstoff ; corrigé dans belegKommentar.css.

**Tests du lot 3** : 102 fichiers, 1 709 verts, 2 rouges. L'un (kommentar-label) est corrigé et rejoué, 25 sur 25. L'autre (r355-css-kommentare-build) est rouge aussi sur la base : il manque des variables de build ici. Trois bancs ont changé parce que la place du « J » a changé : t3-zentrale-regeln, t3-zentrale-chromium, feinschliff-portee-1219.
**Vu** : tous les écrans ouverts par huit profils à 360, le haut de page (328 vues, faites avant ce lot). Après ce lot : les écrans de l'image, et les trois premiers en sombre à 390.
**Pas joué** : suite entière, vrai téléphone.

## Lots 1 et 2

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

(La question du gris posée ici est retirée, voir lot 4.)
