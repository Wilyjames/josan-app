# planspiel:ville_module_ressourcen_1222 — Planspiel : ce que Josan fait dans chaque module, vu dans la ville (V1 ch. 6)

**Clé** : `read_from["planspiel:ville_module_ressourcen_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/plan1222/compte4/lots/ville-module-ressourcen.js` (branchement commun `compte4/tor.js`).

**Base** : `reprise/c2-hotfix-h94-1222`. La branche porte aussi les paquets K1 et K2 (leurs clés, leurs fiches).

**Retour / Rückweg** : « aus » ou absente → `teil.js` n'est jamais chargé : aucun module inscrit, rien de chargé ni de lu, aucun pied,
aucune pastille sur la carte (banc AUS). Retrait complet : le dossier `ville-module-ressourcen/`, `compte4/lots/ville-module-ressourcen.js`, cette fiche ;
`ville-module/`, `host/pied1221/villeModul1222.js` la ligne `A.villeModul` (`p1b-app.js`) et `modulPillen` (`p3-karte.js`) sont
communs à K1, K2 et K3 : ils partent avec le dernier paquet.

**Pourquoi** : recette 9.1. Concept V1 ch. 6 : « Aucun module ne reste en dehors. Pour chacun, voici ce que le Zwilling y fait. » Les
règles existaient dans l'app (`zwillingRegler/verhalten/`), pas dans la ville.

## Ce que fait la clé AN

1. **Sur la carte**, une pastille s'accroche à l'étiquette du bâtiment : « 5 Fälle warten » (rouge ou jaune) « alles frei » (vert) ou
   « nicht alles geprüft » (une règle ou une source manque). Rien n'est
   écrit tant que rien n'est lu. Aucune étiquette ne bouge : la pastille prend une place libre (ni étiquette, ni bâtiment, ni nom dessous) ; s'il n'y en a pas
   pour la phrase, le nombre seul ; sinon elle attend qu'on approche. La rue, elle, est toujours dans le bâtiment.
2. **Dans le bâtiment**, sous l'intérieur d'hier, la section « Was Josan hier tut » : une rue dessinée par module — le module, ce que
   Josan a lu, ce qu'il a vérifié et quand, les cas arrêtés devant la barrière, la porte du module. Toucher un cas ouvre sa fiche seule
   (qui, quoi, « Wartet, weil … »). Plus de huit cas : un groupe avec son nombre, qu'on ouvre par pas.

La rue ne remplace pas l'intérieur du lieu ni un autre pied : elle se pose dessous.

Modules : Ressourcen (Fuhrpark, Fahrgemeinschaft, Material, Unterkunft), Verwaltung et Konformität (Stammdaten et Nachweise, Datencenter,
Dokumentation, Audit, Notation, Rechte et Konto, Verlauf), Kommunikation et Smart (Mitteilungen, Chat, Josan, Erfahrung, Diagnose) :
`plan1222/ville-module-ressourcen/module.js`. La Personalakte, la paie et les textes des messages ne sont jamais lus ni montrés. Chaque résultat vient de la règle de l'écran de l'app, avec ses propres
entrées ; rien n'est recompté. Une source tombée : « nicht gelesen », jamais 0. **Rien n'est écrit, aucun montant n'est lu pour l'affichage.**

**Inventaire** (AU-5.9, AU-5.10) : `ville-module-ressourcen/inventar.js`, repris par `scripts/c4-inventar/gemeinsam.mjs` (K1) ; les 23 dossiers du concept de ces trois quartiers et de la Diagnose tiennent dans 16 rues.

**Profil** : un module ne se lit et ne se montre qu'à qui a son écran (`lib/roles.js#ansichtenVon`) ; les noms suivent
`host/namenRecht.js` (sans le droit : « Eine Person », sans détail).

**Lecture** : après l'ouverture de la ville, une fois par minute au plus ; chaque source une fois par passage.

**Dépend de** : les intérieurs du Planspiel (`innen_univers`, déjà en service) pour la rue ; aucune autre clé.

## Empfehlung

**Empfehlung: an** — lecture seule, règles déjà en service dans l'app.

## Bancs

`src/modules/planspiel1215/host/plan1222/ville-module/__tests__/ville-module.test.jsx`,
`src/modules/planspiel1215/host/plan1222/ville-module-ressourcen/__tests__/ressourcen.test.js` et `befunde.test.js` (UTC et Europe/Berlin).
