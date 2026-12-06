# M10 · BRANCHEMENT D1 — 06.12 (ordre de la propriétaire « programme le branchement de D1 »)

Branche `m10/d1-branchement-1206` @ **f593f8841a**. Base : la prod a436ae41f5 (D1), puis merge de la prod 4673161e5a (S80), qui ne touche aucun fichier de projekte ni de lib/lv. Commits signés M10.

## Ce qui change (front seul, sous la clé `projekte:ln_abruf_vorschlag_1204`, AUS à la pose)
- `src/modules/projekte/components/AbrufVorschlaege.jsx` (neuf), à partir du diff (a) du rapport D1 :
  - il lit `state:dokumente` SOUS la clé seulement et montre les LN freigegeben du projet, proposés au Los, avec les libellés du LV ;
  - une ligne « zuzuordnen » a un choix de position ;
  - « Übernehmen » passe `abrufHinzufuegen(abruf)` à la porte existante `onLos` (idempotent : deux clics donnent un Abruf) ;
  - un LN confirmé puis retiré ou relibéré est signalé (`abrufAbweichungen`), et rien n'est écrit ;
  - aucun nom de personne à l'écran.
- `LvLosePanel.jsx` : `LosBlock` reçoit `projekt` ; le bloc est monté juste avant « Leistungsnachweis erfassen », sous `darf && projekt && lnAbrufVorschlagAn()`.
- `NachtragModellPanel.jsx` : même montage dans l'onglet Los du modèle, sous `lnAbrufVorschlagAn()` (déjà dans `darf`).
- Aucune migration, aucune edge, aucun fichier intouchable touché.

## Bancs (TZ=UTC puis TZ=Europe/Berlin, --maxWorkers=2)
| banc | UTC | Berlin |
|---|---|---|
| src/modules/projekte + src/lib/lv + src/__tests__/offenbach-circuit-1204 (180 fichiers) | 1455 verts, 17 expected fail, 9 rouges | idem |
| les 9 rouges : offenbach-tracker-1204-defauts (4), offenbach-mail-1204-defauts-pglite (3), -defauts-schirm (2) | **identiques sur la prod a436ae41f5** (diff vide) | **identiques** (diff vide) |
| ln-abruf-vorschlag-1204-aus (AUS md5, empreintes de la base, clé absente ET AN sans documents) | 4/4 | 4/4 |
| neuf `src/lib/lv/__tests__/ln-abruf-branchement-1206.test.jsx` (SSR du vrai panneau, Modell AUS et AN : AUS octet pour octet avec ou sans documents ; AN : proposition, libellés du LV, select de la lettre K, aucun nom ; LN déjà Abruf ou non libéré : rien ; darf=false : rien) | 8/8 | 8/8 |
| neuf `src/modules/projekte/__tests__/d1-abruf-uebernehmen-1206.test.jsx` (Übernehmen : un updater, idempotent ; zuzuordnen part seulement avec une position ; aucun document : null ; LN retiré : signalé, rien envoyé) | 4/4 | 4/4 |
| build (VITE_SUPABASE_*_PRODUKTION/_STAGING factices, D70) | 140 assets = MAX_ASSETS 140 ; 0 URL de projet réelle dans dist ; l'URL factice est présente | — |
| eslint (6 fichiers) | 0 | — |

## Garde ⑧ du banc D1 (changement voulu, à relire)
La garde « aucun fichier de l'app n'importe le module » ne pouvait plus tenir une fois D1 branché, comme le rapport D1 l'annonçait. Elle devient :
- une **liste fermée** de 3 importeurs (AbrufVorschlaege, LvLosePanel, NachtragModellPanel) ;
- plus une garde neuve : **chaque** `<AbrufVorschlaege` est monté derrière `lnAbrufVorschlagAn() &&`.

L'absence de coût hors clé reste prouvée à l'octet par le banc AUS md5. Aucune borne relevée, aucun it.fails changé.

## Restent ouverts (inchangés)
- Les bancs « DÉFAUT D1 / C1-D1 » de C jugent l'écran d'hier : ils restent rouges sous AUS, sans changement. On pourra les passer en `it` sous AN après l'allumage.
- Questions 1 et 2 du rapport D1 (ZSS par groupe, heures de M) : codées telles quelles, rien n'est inventé.
- Lettre K, nuit, jour férié : « zuzuordnen » tant que le papier et le contrat manquent.

## Avant l'allumage de la clé
1. Relecture du code par K1 (il a relu D1).
2. Porte visuelle par M40-P8 (même harnais que C-versand) : bloc « Abruf-Vorschläge », clé AN, 390 et 1280, clair et sombre, avec un LN freigegeben de démo et une ligne « zuzuordnen ». La propriétaire exige un rendu « premium » avant la prod.
3. Pose (front seul) par M3, clé AUS ; puis allumage après la porte visuelle.
