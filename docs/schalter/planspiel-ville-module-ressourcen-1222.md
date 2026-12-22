# planspiel:ville_module_ressourcen_1222 — Planspiel : ce que Josan fait dans chaque module, vu dans la ville (V1 ch. 6)

**Clé** : `read_from["planspiel:ville_module_ressourcen_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/plan1222/compte4/lots/ville-module-ressourcen.js` (branchement commun `compte4/tor.js`).

**Base** : `reprise/c2-hotfix-h92-1221`.

**Retour / Rückweg** : « aus » ou absente → `teil.js` n'est jamais chargé : aucun module inscrit, rien de chargé ni de lu, aucun pied,
aucune ligne sur la carte (banc AUS). Retrait complet : le dossier `ville-module-ressourcen/`, `compte4/lots/ville-module-ressourcen.js`, cette fiche ;
`ville-module/`, `host/pied1221/villeModul1222.js` et la ligne `A.villeModul` (`p1b-app.js`) sont
communs à K1, K2 et K3 : ils partent avec le dernier paquet.

**Pourquoi** : recette 9.1. Concept V1 ch. 6 : « Aucun module ne reste en dehors. Pour chacun, voici ce que le Zwilling y fait. » Les
règles existaient dans l'app (`zwillingRegler/verhalten/`), pas dans la ville.

## Ce que fait la clé AN

1. **Sur la carte**, l'étiquette du bâtiment reçoit une ligne : « 5 Fälle warten » (rouge ou jaune) « alles frei » (vert) ou
   « nicht alles geprüft » (une règle ou une source manque). Rien n'est
   écrit tant que rien n'est lu.
2. **Dans le bâtiment**, sous l'intérieur d'hier, la section « Was Josan hier tut » : une rue dessinée par module — le module, ce que
   Josan a lu, ce qu'il a vérifié et quand, les cas arrêtés devant la barrière, la porte du module. Toucher un cas ouvre sa fiche seule
   (qui, quoi, « Wartet, weil … »). Plus de huit cas : un groupe avec son nombre, qu'on ouvre par pas.

La rue ne remplace pas l'intérieur du lieu ni un autre pied : elle se pose dessous.

Modules : Ressourcen (Fuhrpark, Fahrgemeinschaft, Material, Unterkunft), Verwaltung et Konformität (Stammdaten et Nachweise, Datencenter,
Audit, Notation, Rechte et Konto, Verlauf), Kommunikation et Smart (Mitteilungen, Chat, Josan, Erfahrung, Diagnose) :
`plan1222/ville-module-ressourcen/module.js`. La Personalakte, la paie et les textes des messages ne sont jamais lus ni montrés. Chaque résultat vient de la règle de l'écran de l'app, avec ses propres
entrées ; rien n'est recompté. Une source tombée : « nicht gelesen », jamais 0. **Rien n'est écrit, aucun montant n'est lu pour l'affichage.**

**Profil** : un module ne se lit et ne se montre qu'à qui a son écran (`lib/roles.js#ansichtenVon`) ; les noms suivent
`host/namenRecht.js` (sans le droit : « Eine Person », sans détail).

**Lecture** : après l'ouverture de la ville, une fois par minute au plus ; chaque source une fois par passage.

**Dépend de** : les intérieurs du Planspiel (`innen_univers`, déjà en service) pour la rue ; aucune autre clé.

## Empfehlung

**Empfehlung: an** — lecture seule, règles déjà en service dans l'app.

## Bancs

`src/modules/planspiel1215/host/plan1222/ville-module/__tests__/ville-module.test.jsx`,
`src/modules/planspiel1215/host/plan1222/ville-module-ressourcen/__tests__/ressourcen.test.js` et `befunde.test.js` (UTC et Europe/Berlin).
