# NZ-berichte-leer — l'état vide de « Berichte » dit la vérité à tous les rôles

Branche `m40/nz-berichte-leer-1205` @ 1703ec12af, depuis la prod 8de73ed3ef. Texte seul : aucune logique de droit changée.

## Ce qui change
- `src/modules/tagesbericht/components/PersonLeser.jsx` : l'état vide (aucune personne choisie) disait
  « Links eine Person wählen — ihr Bericht erscheint hier, nur zum Lesen. ». Il dit maintenant :
  - clé `tagesbericht:dialog` AN : « Links eine Person wählen — ihr Bericht erscheint hier. Schreiben kann ihn nur die Person selbst; Rückmeldungen stehen unter dem Bericht. »
  - clé AUS : « Links eine Person wählen — ihr Bericht erscheint hier. Schreiben kann ihn nur die Person selbst. »
- Le choix dépend seulement de la clé client déjà lue (`tagesberichtDialogAn()`, carte des Schalter déjà chargée). Il n'y a pas de nouvelle requête ni de prop de rôle.
- Le texte ne promet aucun droit : il dit où sont les Rückmeldungen, pas que le lecteur peut répondre. Qui a le droit garde le bouton sous le rapport, comme avant.

## Preuves
- Grep préalable : aucun banc n'épinglait l'ancien texte. design3c-schirme ne vérifie que la classe `tb-lz-leer` et interdit Sie/Wähle, ce qui reste respecté.
- Nouveau banc `src/modules/tagesbericht/__tests__/berichte-leer-text-1205.test.jsx` (4 tests) : **rouge avant** (2/4 avec le fichier de la prod), **vert après**.
- Voisins tagesbericht qui montent PersonLeser (11 fichiers, 169 tests) : verts en UTC et à Berlin, `--maxWorkers=1`, sous flock. Lint OK.
- Build avec les fausses adresses : OK. Aucun domaine de projet Supabase dans dist/ (seulement le domaine de l'entreprise, déjà dans le code source de la prod). dist/ n'est pas commité.

## Captures
Harness m9-kontext, `k=design,dialog`, `team=lesen`, en 1280 et 390, clair et sombre :
- `leitung-demo-*` : démo maison, vue Leitung (compte GF de la démo) ;
- `gf-client-simule-*` : `rolle=gf&namen=1` ;
- `admin-lecture-seule-*` : `rolle=admin&namen=1`. Le nouveau texte se trouve à côté des onglets « Nur lesen » de l'Admin, sans contradiction.

Remarques :
- **390** : la mise en page téléphone ne montre que la liste des personnes. Le panneau de droite (l'état vide) n'est pas affiché, mais le texte est bien dans le DOM. On voit le rapport dès qu'une personne est choisie. Rien n'a changé ici.
- **Büro** : le lecteur d'équipe n'est monté que pour la Leitung (commentaire en tête de PersonLeser). Un compte Büro n'atteint jamais cet écran, donc il n'y a pas de capture Büro. Le texte est le même pour tous les rôles, puisque PersonLeser ne reçoit aucun rôle.

## Après la relecture M13 (NON sur 1703ec12af) → 24fcd6e6e5
- J'avais manqué kompakt-aus-empreintes dans mon grep : il épingle le rendu par empreinte, pas par texte. « team lesen » est réépinglé sous les 2 cartes « saisie an… », dans un commit séparé ; rien d'autre ne bouge.
- 259 fichiers voisins : verts en UTC et à Berlin.
