# S3-PROFILE

## Lot 1 · 23.12.2026 : « Dein Tag », matin et soir pour les seize profils
- Branche `c4/smart-josan-profile-1223` @ 019aaa49c8cccefaa171a2e60f431c5fa5eb1198, base c8df5beecde + S7 e783488af57. Clé `josan:zwilling_eins_1223`, éteinte. Aucune migration.
- Remplace « Heute zuerst » dans la Lage quand la clé est AN. `App.jsx` n'est pas touché (il est épinglé).
- Joués, verts : profil et Lage (dont clé AUS et AN pour les 15 profils), `smart/__tests__` et `smart-mass` (383, avant le dernier branchement), les trois bancs d'épingles d'`App.jsx`, ESLint du dossier.
- En cours : la grande série voisine (1 075 fichiers). Résultat ajouté ici dès qu'elle finit.
- Pas essayé : app montée avec les clés de production, temps réel, vitesse avec processeur ×4, mode sombre.
- Lectures du serveur en plus, clé AN : Projektmanager et GF (LV), Statistiker (coûts), Teamleiter (Durchführung, Aufgaben), Lohn (Durchführung). Les autres : aucune, tout vient du cache.
- Fichiers communs touchés : `components/Lage.jsx` (2 lignes, S5), `lib/smart/lage.js`, `components/LageMitarbeiter.jsx`, `lib/entscheidungen.js` (un export).
- Images : `compte4/captures/zwilling-1223/S3-profile-{morgen,abend}-{360,1440}.jpg` (cartes seules, noms inventés).
- Reste : voir `inventaire/S3-PROFILE.md`, colonne MANQUE.

## Lot 2 · 23.12.2026 : la liste commune de Z0, et les manques du §5
- Même branche @ 608dc9edf38 (le socle de Z0 ad7ab93f362 y est fusionné). Même clé, éteinte. Aucune migration.
- La première chose de `listeAusApp` (Z0) est en tête. Si une ligne de la fiche parle déjà du même sujet, c'est elle qui monte, avec la conséquence et l'endroit exact : jamais deux fois. File pas lue : « Nicht gelesen: Was jetzt bei dir liegt ».
- Lignes neuves : leçons du chantier (Einsatzleitung, Teamleiter, LN), Bedarf der nächsten Woche (Material), Tankgeld et Beleg en double (Kraftstoff), Unterkunft vorgeschlagen (Unterkunft), offene Befunde (Statistiker), Soll und Ist je Los (Projektmanager), échéances en marches (Verwaltung), « Geändert seit deiner Bestätigung » avec avant et maintenant (Mitarbeiter, matin et soir).
- **Corrigé du lot 1** : `Lage.jsx` avait une ligne de trop (601) et deux bancs étaient rouges (`entlasten-1215`, `entete-alle-1058-c`) ; la carte générée `echtzeitKarte.js` n'était plus à jour (`w2-datenschicht`). La Lage est revenue à 600 lignes, la carte est refaite par son script. Pour `entete-alle-1058-c`, j'ai ajouté au banc le retrait de mes deux morceaux, comme les lots d'avant.
- Joués, verts : `smart/__tests__` 377 ; `smart-mass`, `w2-datenschicht`, `entlasten-1215` 49 ; profil, `zwillingNeu`, `entete-alle-1058-c` 115 ; ESLint du dossier.
- Cartes seules à 360, 768, 1440, clair et sombre : rien ne déborde, aucune cible sous 44 px.
- Mesuré : 1 500 Belege dont 120 à contrôler, comparaison en 78 ms ici ; avec un processeur 4 fois plus lent, environ 300 ms (calculé, pas mesuré), donc au-dessus de la limite de 200 ms dans ce cas extrême. Elle ne se fait qu'une fois par lecture.
- Lectures du serveur en plus que le lot 1, clé AN : leçons (Einsatzleitung, Teamleiter, LN), Befunde (Statistiker), décisions de logement (Unterkunft).
- En cours : la grande série voisine (1 075 fichiers) sur le code final. La première, sur le lot 1, a été arrêtée en route ; elle avait aussi un rouge dans `p057-lohn-kommunikation` (bandeau push), pas encore comparé à la base.
- Pas essayé : app montée avec les clés de production, temps réel, vitesse mesurée au ralenti.

## Lot 3 · 23.12.2026 : vu dans l'app montée (base inventée, clés de la production H96)
- Même branche @ c59d7ea2cd2. Même clé, éteinte. Aucune migration. Banc : `scripts/smart-profil-1223/mass.mjs`.
- **Ne pas prendre les lots 1 et 2 seuls.** Défauts que seule l'app montée a montrés, corrigés ici :
  1. Le Mitarbeiter ne voyait pas sa carte : en production, Heute passe par `MaHeuteTor`, pas par `LageMitarbeiter`. Elle est maintenant en haut de Heute.
  2. La carte était à 1 500 px (jusqu'à 9 300 px pour la direction) : une règle de `css:neu_unten_1221` la mettait plus bas. Elle est maintenant juste sous le salut, à 379 px au téléphone.
  3. Fuhrpark, Kraftstoff et d'autres voyaient d'abord « Die Rechnung für diese Woche fehlt », le travail du LN-Management. La première place ne prend plus que ce qui est au métier de la personne.
  4. « Lose knapp » comptait un Los et en nommait un autre. Il nomme maintenant celui qu'il compte, avec le nombre de positions.
  5. Les leçons étaient lues une deuxième fois, et le banc `s6-kette-erfahrung` était rouge. Elles viennent maintenant de la coque.
- **À décider** : chez la direction et l'Administrator, le Leitstand reste devant (ordre du Chef), donc la carte est loin en bas, vers 6 000 à 9 000 px. La mettre sous le salut pour eux aussi = une condition à enlever dans `ProfilTag.jsx` (`oben`).
- Montée et relue : les seize profils à 360 (matin ou soir, plusieurs les deux), sept à 768 ou 1440. Rien ne déborde.
- Vitesse, processeur ×4, 360 : Einsatzleitung, carte à l'écran en 1,3 s ; direction, 2,7 s. Blocs de plus de 200 ms : oui, jusqu'à 773 ms avec la clé et 808 ms sans elle pour l'Einsatzleitung. Ils étaient déjà là ; la limite de 200 ms n'est pas tenue par la page. Direction sans la clé : pas mesurée, le navigateur s'est fermé.
- Pas essayé : mise à jour en direct pendant qu'une autre personne agit ; mode sombre dans l'app montée (les cartes seules : oui).
- En cours : la grande série voisine (1 075 fichiers), relancée seule sur c59d7ea2cd2. Les passages d'avant ont été arrêtés : trop de choses à la fois, la mémoire a manqué.

## Lots 4 et 5 · 23.12.2026
- Même branche @ c677b247437, **la seule à prendre**. Même clé, éteinte. Aucune migration.
- Lot 4 : le soir, Material, Fuhrpark et Kraftstoff voient ce qui a été fait aujourd'hui dans leur écran, en nombres. Verwaltung : combien de Schichten déjà planifiées tombent après une pièce qui expire. La base inventée n'a ni l'un ni l'autre : ces textes sont vus aux essais, pas dans l'app montée.
- Lot 5 : **régression des lots 1 à 4, active même clé éteinte, corrigée** : mes six lectures dans un seul fichier faisaient relire plus d'écrans à chaque changement en direct. Une lecture par fichier (`profil/lesen/`) ; `echtzeitKarte.js` est de nouveau celle de la base, à l'octet.
- `LageMitarbeiter.jsx` est revenu à la base (deux bancs lisaient sa ligne). La carte vit dans `MaHeuteTor`.
- **Grande série voisine sur le lot 3 (c59d7ea2cd2), complète : 10 937 verts, 14 rouges dans 8 fichiers.** Tri, chaque fichier rejoué à part sur mon code et, sauf mention, sur la base :
  - de moi, corrigés : `push-einladung`, `d5-push-einladung`, `lesungen-gebuendelt` ;
  - déjà rouges sur la base : les deux `p057-lohn-kommunikation` (bandeau push) ;
  - verts rejoués à part, des deux côtés : `d1-premium-1213` (limite de 20 s), `lage-schnell4-1221-chromium` (page tombée), `e2-stammdaten-gleiches-dom` (6 rouges dans la série, cause non trouvée).
- La même série tourne de nouveau sur c677b247437.
- App montée, 360, soir, sombre (thème de l'app) : dix profils, rien ne déborde.
- La page de la Lage est maintenant celle de S5 (`c4/smart-josan-lage-1223`) : « Dein Tag » y vient sous la liste commune. La question de la place chez la direction (lot 3) se juge dans sa page.

## Lot 6 · 23.12.2026
- Même branche @ 9ea709621c7. Même clé, éteinte. Aucune migration.
- Unterkunft : les cas que le veilleur n'a pas pu juger, avec ce qui manque (son dernier tour, déjà dans le cache). Administrator : « Geändert seit gestern », par domaine (une lecture du journal, pour lui seul). Les deux vus dans l'app montée à 360.
- **Grande série voisine sur c677b247437 (lot 5), complète : 10 926 verts, 6 rouges et un fichier non chargé.** Aucun ne vient de moi :
  - les deux `p057` : déjà rouges sur la base ;
  - `d1-premium-1213` (2, limite de 20 s) : vert rejoué à part ; `lage-schnell4-1221-chromium` : même commit, vert rejoué à part avant la série ;
  - `banc-spielen` (limite de 5 minutes dépassée, puis un essai qui en dépendait) : 165 sur 165 rejoué seul ;
  - `agenten-reparatur-app-worte…` : a lu un fichier temporaire d'un autre banc ; vert rejoué à part.
- Sur le lot 6, la grande série n'est pas rejouée. Joués : `modules/smart`, `modules/verlauf`, `ma-design`, `lib/erfahrung`, `smart-mass`, `c2-cycles`, carte des lectures, `entete-alle-1058-c`.

## Ce qui n'est pas fait, et pourquoi
- Direction, marge des Aufträge : la maison interdit de la recalculer hors de la Statistik (`lib/smart/verbunden.js`, « jamais recalculée »). Il faudrait que la Statistik pose son résultat dans le monde commun.
- Lohn, deux paies côte à côte : le mandat interdit la paie d'une personne.
- Statistiker, écart Plan/Ist : ces règles appartiennent au Lohn, son profil ne les a pas. Droits d'aujourd'hui.
- LN-Management, Vorlagen par client : je n'ai pas trouvé de lien entre une Vorlage et un client dans le registre des Vorlagen (`gabarite.js`).
- QM, DB-Erklärung : aucun registre trouvé dans l'app.
- Administrator, invitations et santé du serveur : elles demandent un appel de plus aux fonctions du serveur ; non fait.
- Pas essayé : mise à jour en direct à deux personnes.

## Retouche · 23.12.2026, après le socle 7 de Z0
- Même branche @ 804b52e078b, **la version à prendre**. Même clé, éteinte.
- Le socle 7 donne un lieu à `frist_droht`. Mon filtre d'avant l'aurait alors laissé passer chez tous les métiers. La première place suit maintenant le champ `meins` de Z0.
- Joué : profil 69 sur 69. App montée à 360, fusion d'essai avec Z0 757f5d41314 (pas poussée) : Fuhrpark, LN-Management et QM n'ont en tête que leur travail.
