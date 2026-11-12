# RAPPORT M1.ba-14 — T51 W1 : le projet (et son Los) dans le Wochenplan (12.11.2026)

Branche `m1/t51-w1-1112`, tirée de la prod @41e9dfc9f7 et fusionnée avec `m1/t51-nachtrag-1112` (les docs de T51). Feu vert d'A (…okl6) relayé par M1. Plan : `docs/T51-W1-PLAN.md`. « pris » annoncé à A (…tn89) et à ba-04 (…rvan).

| Fichier | Nature |
|---|---|
| `src/modules/projekte/einsatzProjekt.js` | NEUF, pur. Il contient `einsatzProjektLos` (le Los d'abord, puis `gehoertZuProjekt` inchangé, jamais deviner) et `einsatzAusKasten`, `projektFilter`, `facettenOptionen`, `facetteSetzen`, `chipText`, `trackerZielOeffnen`, ainsi que `NACHTRAG_TRACKER_SCHALTER` |
| `src/modules/projekte/wochenplanProjekte.js` | NEUF : la lecture de la liste des projets pour le Wochenplan |
| `src/modules/projekte/components/EinsatzProjektChip.jsx` | NEUF : la pastille du Kasten |
| `src/modules/projekte/components/ProjektFacette.jsx` | NEUF : la facette « Projekt / Los » |
| `src/modules/projekte/components/ProjekteBereich.jsx` | 2 lignes REMPLACÉES : l'import, ligne 25, et `beimZiel` sur SucheKopf, ligne 200. 1202 lignes avant comme après |
| `docs/T51-W1-FAUTE-APP.json` | la FAUTE F1–F6 pour A.chef-uniques |
| `docs/schalter/projekte-nachtrag-tracker.md` | la fiche de l'interrupteur |
| `src/__tests__/t51-w1-1112/` | 4 bancs et un jeu fictif de 4 Lose |

Rien dans App.jsx, styles.js, roles.js ni src/lib.

## Interrupteur
`read_from["projekte:nachtrag_tracker"]`, **AUS** :
- la pastille et la facette rendent `null` avant toute lecture ;
- `filters.projekt` n'est jamais posé ;
- ProjekteBereich ignore `extra.oeffnen`.

Aucune migration.

## Décisions (M1, PROTOCOLE §5) et écarts déclarés
- **E1 : NON.** `gehoertZuProjekt` et `projektIst` sont intacts ; un banc compare l'empreinte du texte `logic.js:75-83` à celle de la prod.
- **E2 : NON pour W1.** La pastille est sur le Kasten seulement.
- **E3 :** deux Lose ou plus (dans un même projet ou entre projets) donnent « mehrdeutig », avec la liste des Lose possibles et sans clic. Le plan disait « ohne Los » pour le même projet ; c'est corrigé selon M1.
- **Écart au plan, clé de lecture** : `["projekte","wochenplan"]` au lieu de `PROJEKTE_QK`. `PROJEKTE_QK` porte l'objet `{ projekte, nachtraege, kataloge }` de l'écran Projekte, que la pastille ne doit pas écraser. Le préfixe « projekte » est gardé : la liste est invalidée avec lui.
- **Écart au plan, ProjekteBereich** : 2 lignes remplacées au lieu d'une, parce que l'import doit être au niveau du module. La ligne 25 porte déjà les imports de l'interrupteur P15. Le nombre de lignes ne bouge pas.
- **Cible du clic** : la liste NACHTRÄGE du projet. Le « Nachtrag-Cockpit » n'existe pas encore ; quand il existera, seule `trackerZielOeffnen` changera.

## FAUTE pour A.chef-uniques (App.jsx, remplacements de lignes, aucune insertion)
F1 :620 (import) · F2 :10284 (pastille) · F3 :6525 (`hasFilter`) · F4 :6531 (règle de la grille) · F5 :11933 (compteur) · F6 :11942 (facette).
Le texte exact, ancien et nouveau, est dans `docs/T51-W1-FAUTE-APP.json`. Le banc `app-faute-und-paritaet` vérifie que :
- chaque ligne « vorher » est celle de l'arbre ;
- la FAUTE se pose en bloc ;
- App.jsx reste à 22520 lignes ;
- App.jsx avec la FAUTE se transforme sans erreur (oxc) ;
- en AUS, F3 et F4 donnent le même verdict qu'avant (parité).

Le banc accepte les deux états de l'arbre (FAUTE posée ou non), si bien qu'il reste vert au train.

## Bancs
Conditions :
- garde @6dfaaf9adb, vitest, `env -u` des 7 VITE_SUPABASE_* ;
- filtre transitif de ba-02, puis lanceur-piège de M2.

Périmètre :
- les bancs de W1 ;
- tous les bancs dont les imports atteignent un fichier touché ;
- `src/modules/projekte/__tests__/*` ;
- les gardes de lignes d'App.jsx (treffpunkt-schalter, signatur-hinweise) ;
- les champs du Kasten (p011-1, parcours-082) ;
- ext08-tarif-matrix.

| | |
|---|---|
| Bancs de W1 | 4 fichiers, 46 verts |
| Course large (116 fichiers, après le filtre) | **116/116, 948 verts, 0 rouge, tentatives sortantes : 0** |
| Exclus par le filtre (navigateur) | `lot-c-app-1111/p061-5-kasten-uhrzeit-ganz`, `rev-einsatzsteuerung-1111/p061-5-kasten-uhrzeit-abgeschnitten` : non joués, parce que les aides de la prod lancent encore le Chrome complet tant que `m1/ba-14-aides-garde-1112` n'est pas au train |

Aucune assertion retirée, aucune borne montée. Lint propre. `./dist` retiré après la course.

## Correctif : 2 rouges hérités (trouvés par ba-15, ordre de M1)
- **audit-schirm-rendu ⑨** : EinsatzProjektChip et ProjektFacette rendent `null` sous AUS, et la parité AUS l'exige. Ils sont maintenant déclarés dans VIDE_PAR_DESSEIN, sur la ligne de la voisine `ln/NachtraegeAbrechenbar`, avec leur raison et leur banc nourri (t51-w1-1112/chip-facette-aus-an). Aucune ligne citée ne bouge, aucune entrée n'est retirée.
- **leser-anker-poser ⑬** : le compte des `data-anker` littéraux passe de 3 833 à 3 837, à cause des 4 ancres des écrans W1. L'artefact LAUF-4 `ANKER-APP-A-POSER.md` est régénéré par son générateur (`node scripts/v10/lauf4/leser-anker-poser.mjs`), et une seule ligne bouge. Ce n'est pas un artefact de gate-sweep. Précédent : f8bbbf5a31 (hotfix plansperre).
- **⑨, 3e nom (M1, FAUTE z84v de ba-13)** : `projekte/TrackerAlarm` (W4) est attendu seulement si `TrackerAlarm.jsx` est dans l'arbre. Sur W1 seul, le fichier n'existe pas, et un nom inconditionnel rougirait ⑨. Vérifié des deux côtés : W1 seul vert (323), et l'arbre W4 @50f2a4bb49 avec ce fichier vert (330).
- Les deux bancs étaient rouges sur la tête 80a6ddec36. Ils sont verts avec les bancs W1 : 6 fichiers, 390 verts, tentatives sortantes : 0.

## POINT D'ARRÊT
W1 est livré sur la branche. La FAUTE F1–F6 part à A.chef-uniques. Le RENDU WAGON part à A pour le train suivant.
