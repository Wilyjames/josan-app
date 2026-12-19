# A-PARTIELS : A12, A19 et A28 de CORRECTIONS-AUDIT, côté compte 2 (C2-A-PARTIELS, lot I81), 19.12.2026

Branche : `reprise/c2-a-partiels-1219`.
- Créée depuis `reprise/pose-1218-n-essai` @ **101168038d**, la tête du moment.
- On y a fusionné `reprise/c2-allumage-pose-n-1219` @ 4131c4860a (l'outil d'allumage I39 et ALLUMAGE-POSE-N-C2.md, absents de n).

Aucun fichier de l'app n'est modifié : seulement des docs et des bancs de script (`git diff --name-only` contre n). L'app est donc identique à l'octet, clé ou pas. Paie : rien ouvert.

## Ce qui manquait exactement

| A-id | Ligne CORRECTIONS-AUDIT | Ce que faisaient nos commits (A-IDS-C2 e8cab19fcc) | Constat le 19.12 (plan-1217 @ eedb208e2c, allumage-pose-n.md de C du 02:17) | Fait ici |
|---|---|---|---|---|
| A12 | audit_14_15_1219, audit16_1218, perf:lauf_worker_1218, g7_vorpruefung_1218, neuberechnen_1219 absentes des `allumage-pose-*.md` | 2 des 5 (les clés c2) dans ALLUMAGE-POSE-N-C2 | **Les 5 sont maintenant dans `allumage-pose-n.md` de C.** Rien ne manque | rien à patcher : déjà fait par C |
| A19 | 21 clés de correction absentes des `allumage-pose-*.md`, et ETAT-CIBLE chat_ereignis_1219 | ETAT-CIBLE fait (fe03034fb6, c2-f55-reste) | **Les 21 clés sont dans `allumage-pose-n.md` de C** (contrôle `grep` de chaque clé entre backticks). ETAT-CIBLE : `fe03034fb6` reste à fusionner | rien à patcher. **BESOIN COMPTE 1** : fusionner `reprise/c2-f55-reste-1219` (ETAT-CIBLE) |
| A28 | 7 clés hors allumage, dont k1_zweiter_1218 et g7_vorpruefung_1218 | 5 des 7 dans ALLUMAGE-POSE-N-C2 | les 2 clés du compte 1 sont aussi chez C (14.12 / 14.13) | **ajoutées à ALLUMAGE-POSE-N-C2** (n° 51, 52), après `concept:v2_dossier_1218`, avec la mention « l'ordre de C fait foi, ne pas poser deux fois » |

En passant, le document c2 avait vieilli : la pose n a avancé depuis I39. Corrigé pour que l'outil sorte 0 :
- `audit_12_1219` (n° 4) et `audit_10_4_1219` (n° 40) sont dans n essai : « Dans n » = oui ;
- 3 clés c2 arrivées sur c2-integration @4c34e80f29 après I39, `v2_zugang_1219`, `v2_banc_croise_1219` et `v2_perf_1219`, sont ajoutées en n° 48–50. Leurs fiches portent Profil allemand, Empfehlung: an, Rückweg et « Lohn/Projekte : manuell ».
- Le bloc read_from 3 (n° 48–52) est ajouté. Compte : 52 dans l'ordre, 5 pas à poser, 57 en tout ; « Dans n » : 40 oui, 12 non.

## Bancs (rouge → vert), chacun seul, `--maxWorkers=1`, UTC et Europe/Berlin, `grep -E 'failed|skipped|:: *$'` vide

| Banc | Avant | Après |
|---|---|---|
| `scripts/c2-allumage/a-partiels.test.mjs` (neuf : les 7 clés A28 dans l'ordre ; prérequis dossier_1218 ; `pruefen.mjs --pose=n` sort 0) | **0/3** (rouge) | 3/3 · 3/3 |
| `scripts/c2-allumage/pose-n.test.mjs` (I39, comptes et blocs mis à jour : ⑳ et ㉒) | 9/11 sur le document ainsi complété (comptes figés de I39) | 11/11 · 11/11 |
| `scripts/c2-allumage/pruefen.test.mjs` (F47) | 12/12 | 12/12 · 12/12 |

Sur notre document, `node scripts/c2-allumage/pruefen.mjs --pose=n --check docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md` donne « aucun écart » : sortie 0 (avant : 5 écarts).
Build factice (toutes les `VITE_SUPABASE_*` = `https://faux.supabase.co`) : 192 assets, 0 hôte réel. `bank.supabase.co` est le nom factice de la liste de blocage.

## À relire par C (document de C, lot gardé : AUCUN patch, seulement un signalement)

Notre outil a lu `allumage-pose-n.md` de C (lecture seule), avec `pruefen.mjs --pose=n --check`. Il trouve 52 écarts.
- La plupart viennent d'une autre façon d'écrire : fiches sans la ligne « Empfehlung: an », prérequis allumés dans les listes l et m.
- Deux méritent un regard :
  1. **11.3 `concept:v2_ecran_szenarien_1218` avant son hôte 11.4 `concept:v2_ecran_modi_1218`** : la table de C dit « l'hôte : modi (11.4) » et pourtant 11.3 passe d'abord. Inverser 11.3 et 11.4, ou allumer les deux dans la même minute.
  2. **14.10 `concept:v2_events_factures_1219`** est dans l'ordre de C. Chez nous, elle est « à ne pas allumer » : Rechnung et Auftrag geändert = Projekte, « Lohn/Projekte : manuell, auf Wunsch des Chefs », types retenus par COORD (REPONSES 23:05). À trancher par C1 : la retirer, ou noter la décision.

## BESOIN COMPTE 1

1. A12, A19 : déjà faits dans `allumage-pose-n.md` (C). Rien à appliquer, sauf fusionner `reprise/c2-f55-reste-1219` pour la ligne ETAT-CIBLE de `zwilling:chat_ereignis_1219`.
2. A28 : prendre `docs/plan-1217/compte2/ALLUMAGE-POSE-N-C2.md` et `scripts/c2-allumage/**` de cette branche. Ne pas poser deux fois g7 et k1 : l'ordre de C (14.12, 14.13) fait foi.
3. Regarder les points 11.3/11.4 et 14.10 ci-dessus.
