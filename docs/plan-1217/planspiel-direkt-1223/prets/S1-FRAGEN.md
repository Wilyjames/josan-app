# S1-FRAGEN : le catalogue des questions (V5 §4.2) et la grammaire (§6)

- Branche `c4/smart-josan-fragen-1223` @ f77980307fedfe107ed54ddd50517ffde17a44ac
- Base : `reprise/c2-h96-tete-1223` @ c8df5beecde, et S7-EINS (`c4/smart-josan-eins-1223` @ b5d402101da) réunie dedans : **poser S7 d'abord**. La tête actuelle (3ad4ba9ac80), S2, S3, S5 et S6 se réunissent sans conflit (essayé avec git, pas testé).
- Clé : `josan:zwilling_eins_1223`, créée par S7, seulement lue ici. Aucune migration, aucune clé neuve, rien de posé ni d'allumé.

## Ce qui est fait
- **Les 107 questions du catalogue ont une réponse courte**, avec sa source et l'heure de lecture. Plus deux nouvelles : « Wie steht die DB-Erklärung? » et « Wie mache ich …? ».
- Ce qui n'est pas lu se dit « nicht gelesen », jamais zéro. Ce qui ne peut pas se mesurer se dit aussi (« lässt sich noch nicht sagen »).
- Une réponse ne lit que ce qu'il lui faut, au moment où on la demande.
- Jour, semaine, mois, personne, Baustelle, client, véhicule, matériel : compris et montrés, corrigeables d'un clic. « Und am Samstag? » suit la question d'avant.
- Pas compris : jusqu'à trois questions proches à toucher.
- La paie d'une personne n'est ni lue ni montrée ; d'une absence, jamais la raison. Les droits sont ceux d'aujourd'hui. Aucun modèle.
- La question et le début de la réponse arrivent en haut de l'écran.

## Vu dans l'app montée (base inventée, clés de la prod)
- Direction, 360 : 98 questions posées, 98 réponses, 0 débordement, réponse en 0,15 s d'ordinaire, 0,9 s au plus. System avec l'Administrator (5), Mitarbeiter (9), Fuhrpark, Statistik et Einsatzleitung (6 chacun, refus compris).
- Largeurs 360, 768, 1440 ; clair et sombre à 360 et 1440.
- Clé éteinte, comparée à la base (S7 sans moi) : 94 réponses sur 98 au mot près ; les 4 autres disent l'état du moment (journal, cloche, bilan de la semaine). Un test tient que le catalogue n'est alors pas chargé.

## Tests
- L'Assistent, Smart et 105 fichiers voisins : 4446 verts en UTC et autant en Europe/Berlin, sur la version finale. Les bancs du découpage : 41 verts dans les deux fuseaux.
- Un test ou plus par question ; eslint propre sur mes fichiers.
- Joués aussi : la compréhension sur 1950 phrases (six langues), 0 fausse ; 458 phrases de tous les jours, 0 fausse.
- **Pas joués** : la grande série entière ; `integration-josan-reiter-1213-browser.test.jsx` (il cherche un navigateur 1248, ici il y a le 1243) ; Projektmanager et les autres profils à l'écran ; 768 en sombre. Les lectures n'ont jamais touché de vraies données.

## Ce qui n'est pas parfait
- **Phrases libres** : à la première lecture de phrases jamais vues, 59 sur 91, 71 sur 100, puis 24 sur 50 avec des tournures plus familières. Elles sont apprises depuis ; compte sur environ la moitié à deux tiers pour des phrases neuves, le reste reçoit souvent une proposition proche.
- **Blocages de plus de 200 ms** : il en reste dans un très long fil (39 sur 98 questions de suite, contre 26 clé éteinte). Le calcul des réponses n'y est presque plus pour rien (5 à 7 fois plus rapide qu'au départ) : c'est la mise en page de l'app et, à la première question, le chauffage de la ville (S7).
- **Deux chiffres à accorder, pas dans mon lot** :
  1. Leistungsnachweise manquants : l'alarme de la Lage dit 4, le LN-Management 2 (plus 1 refusé et 2 à vérifier). Josan dit ceux du LN-Management.
  2. Anträge ouverts : la ville (S7) dit 3, le module 4 ; elle ne compte pas l'avance sur salaire. Avec S7, c'est la ville qui répond à cette question et à quatre autres (Nachweise, Tankanfragen, Tankbelege, Abweichungen).
- Refus : « Niemand zuständig » est suivi de « Zuständig: … ». C'est l'écran d'hier, pas touché.
- À 360, le bouton « J » couvre une partie de « Fragen » (pour S5-LAGE).
- Limites dites dans les réponses elles-mêmes : pas de marge sans coût du travail déposé, pas de seuil pour « trop de tâches », dernière connexion seulement, matériel planifié et non consommé.

## Fichiers partagés touchés
`faktenraum.js`, `formulierung.js`, `vollHandeln.js`, `smart/katalog.js`, `KatalogSchirm.jsx`, `AssistentFrage.jsx`, `scripts/lib/chunk-plan.mjs`. Les gardes qui figent `AssistentFrage.jsx` ont leur liste fermée complétée, S7 compris (`c2-parcours-1222/_komplemente.js`) ; la garde de l'Erfahrung nomme mon lecteur.

## Captures
`compte4/captures/zwilling-1223/S1-fragen-*.jpg` ; `…-vorher-…` = clé éteinte.

## Poids
Les questions : 72 Ko et 7 Ko compressés, chargés seulement avec la clé. Au démarrage : +5 Ko bruts. Pour cela `scripts/lib/chunk-plan.mjs` a un groupe de plus, `geteilt-josan` (sans lui : +420 Ko bruts pour tout le monde, même clé éteinte).


**FINI** : tout est poussé, rien ne tourne.
