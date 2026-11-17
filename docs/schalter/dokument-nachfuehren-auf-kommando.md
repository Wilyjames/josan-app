# dokument:nachfuehren_auf_kommando

- **Clé** : `dokument:nachfuehren_auf_kommando` (carte `app_config.read_from`) — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : éteinte.
- **Lecteurs** : `src/lib/dokument/nachfuehrenAufKommando.js` (`nachfuehrenAufKommandoAn`, les marques) ;
  `src/lib/dokument/planFolger.js` (le passage, `nachPlanAktualisieren`) ; `src/modules/phasec/PhaseCSchirme.jsx`
  (Checkliste) ; `src/modules/projekte/components/KontrolleVorbereiten.jsx` (Baustellenkontrolle) ;
  `src/modules/phasec/PlanVeraltetLeiste.jsx` (le bouton, au Baustellen-Postfach).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, décision du propriétaire « tout sur commande »).

## Constat
Sous `ln:auf_kommando` = an, aucune pièce ne NAÎT plus seule. Mais une pièce déjà née (Checkliste, LN,
Baustellenkontrolle, tout document préparé par le Wochenplan) recevait encore une NOUVELLE VERSION toute seule quand
le plan changeait, par trois chemins :
- le passage du Wochenplan (`planFolger.js`, chaîne existante et `stand.veraltet`) ;
- l'écran Checkliste (suivi automatique au rendu) ;
- l'écran Baustellenkontrolle (idem).

## Ce qu'elle change
- **Éteinte** : rien, à l'objet près.
- **Allumée** :
  - Le passage ne réécrit plus une pièce existante. Il la marque « Plan geändert » : marque en mémoire de l'onglet,
    recalculée à chaque passage, y compris au chargement ; aucune écriture.
  - Sans comparatif, chaque demande part avec `nurGeburt` : jamais une version.
  - Les écrans Checkliste et Baustellenkontrolle ne suivent plus le plan seuls ; leurs boutons existants restent.
  - **Baustellen-Postfach** : la liste des pièces marquées, chacune avec **« Nach Plan aktualisieren »**.
    - Le clic rejoue le passage pour SA grappe et SA chaîne seulement, par la même porte (`nachfuehren`), au droit
      de la personne (`dateien`), trace à son nom (`ohneGeste: false`).
    - Pas de naissance au clic. Sans comparatif, le clic n'écrit rien.
    - Bouton désactivé : il dit pourquoi (title + ligne visible).
  - **HF14** (`dokument:akte_mit_checkliste`) : le passage ne lit plus le registre des Akten ; l'Akte de la grappe
    n'est reprise qu'au clic.
  - Une pièce qui attend un clic garde le passage ouvert (pas de signature d'appareil), pour que la marque revienne
    à chaque ouverture.

## Compter ce qui attendra un clic (prod, lecture seule — à jouer par la coordination)
Une pièce attend quand le dernier tampon du plan de sa grappe est postérieur à sa création. Le calcul exact
(`letzterStand`) se fait dans le client ; voir le RENDU pour la requête d'approche.

## Preuve
`src/__tests__/nachfuehren-auf-kommando-1117/nachfuehren-auf-kommando.test.js`.

## Retour arrière
Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes). Les marques disparaissent ; le passage
suivant réécrit comme avant.
