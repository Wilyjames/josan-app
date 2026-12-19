# N1 — BESOIN COMPTE 1 : « Stand » de la Lage V2 en AAAA-MM-JJ (patch prouvé dans un arbre jetable)

Constat des recettes visuelles C2-RECETTE-N-PLUS, N2 et N-TETE (19.12.2026) : avec les données réelles, la Lage V2 affiche
« Stand: 2026-12-19 » en tête de carte, et la même date brute dans le panneau Experte (« Stand » → `2026-12-19`).
C'est l'ISO de `l.kopf.datum` (`V2LageVoll.jsx:153`), dans une interface allemande dont la maquette demande TT.MM.JJJJ.
Le défaut se voit sur tous les profils, en 390 comme en 1440, dès l'étape 0 de l'allumage. Il est préexistant sur la tête
`reprise/pose-1218-n-essai`.

Propriétaire : `src/modules/v2/ansicht/lage/V2LageVoll.jsx` (REPRISE, V2-TERRAIN lot 3, `80e7c451c1` ;
clé `concept:v2_ecran_lage_voll_1218`).

## Patch (`git apply`, base `reprise/pose-1218-n-essai` @ `ee81027042` ; `git apply --check` OK aussi sur `813997e1de`)

| Patch | Fichier | Changement | Banc ajouté | Rouge avant | Vert après (UTC et Berlin) |
|---|---|---|---|---|---|
| `01-n1-stand-datum.patch` | `v2/ansicht/lage/V2LageVoll.jsx` l.56 et l.133 | une date `AAAA-MM-JJ` devient `TT.MM.JJJJ` ; toute autre valeur passe à l'identique | `lage/__tests__/lage-stand-datum-1219.test.jsx` | 2/3 rouges | 3/3 |

- **0 ligne ajoutée** dans V2LageVoll.jsx (156 lignes avant comme après). Les deux lignes changées sont l'affichage de
  `q.stand` (l.56) et celui de `ex.stand` (l.133).
- Respect des règles : aucune clé ajoutée, aucun lookbehind, aucun px, aucun import.
- Valeurs qui ne changent pas :
  - la copie « Mo 14.12.2026, 18:00 » (`KOPIE_STAND`) ;
  - une date déjà allemande ;
  - `null` / absence.

## Preuve dans l'arbre patché (chaque fichier seul, `--maxWorkers=1`, UTC et Europe/Berlin)

| Banc | Résultat |
|---|---|
| `lage-stand-datum-1219` | rouge avant 2/3 → **3/3** |
| `lage-voll-1218` | 17/17 |
| `lage-null-1218` | 5/5 |
| `rechte-v2-weitere-1219` | 19/19 |
| `glossar-a30` | 7/7 |
| `krise/sprache-1219` | 9/9 |
| `lagegesten/lage-gesten-1218` | 5/5 |
| `keine-paie` | 451/451 |

Rouges **préexistants sur la tête sans patch**, avec un message identique ligne à ligne avant et après le patch :
- `fermeture-1219` 11/12 ;
- `montages-c2-1219` 7/8 ;
- `karte/liste-karte-1219` 8/9.

Recette visuelle : voir `docs/plan-1217/audit/RECETTE-N-TETE.md` (le contrôle « date AAAA-MM-JJ » de la Lage et de
Terrain · Leitung).
