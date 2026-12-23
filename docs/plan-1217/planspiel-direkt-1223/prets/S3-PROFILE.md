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
