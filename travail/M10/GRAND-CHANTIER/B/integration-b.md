# Intégration ÉQUIPE B — m10/b-integration-1204 (M40-BI) — LIVRAISON PARTIELLE

**Tête : `ba52c2e80d`** (poussée, origin/m10/b-integration-1204).
**Base prod : `24e94a47d2`** (journal CMP-PAIE-1122, V-C2-5 ; verrou LIBRE 20:33:28Z, revu 04.12 23:10Z).
Historique de base : brief b0470d0c47 périmé → 9011ce845a → 6e93260ea5 (train17) → 24e94a47d2 (D6, M40).

## Lots fusionnés (merge, jamais rebase ; ordre)
| commit intégration | lot | tête |
|---|---|---|
| 679e160e6e | B1 plan-dispo | (puis porte BV1) |
| 35a9e359ea | B2 ln-rechnung | (puis porte BV1) |
| 28c4106dd4 | prod 24e94a47d2 | — |
| 3b0c64f049 | B1 final | @e10ca498d1 |
| e33143b759 | B2 final | @ac390b15b9 |
| a0b6405561 | B3 projekte-nachtrag | @084e306211 |
| 98734f3f34 | B4 personal-rechte (BV2) | @d9ca3c15cc |
| bf3083085c | B5 echtzeit-nav | @de51775d0f |
| ba52c2e80d | correctif eslint du banc B3 (import/aides inutilisés ; 4 `expect(` inchangés, banc 2/2 vert) | — |

## Conflits
- Un seul : `docs/schalter/ETAT-CIBLE.md` (merge B4), union sans doublon — l. 62–65 : avis_eine_pro_woche_1204, fond_lesen_ohne_cas_1204 (B1), rt_wieder_lesen_1204, nicht_planbar_rueckzug_1204 (B4).
- `git merge-tree` contre m11/projekt-format-1204, m12/projekt-format-1204, m13/ln-format2-1204 : **0 conflit** à chaque lot, sur la chaîne et sur la tête finale.

## Migrations
Aucune (pas de diff sous supabase/) → pas de db-manifest vergleich.

## Clés (toutes AUS ; AUS = hier) et ordre d'allumage (à M3)
1. `glocke:panel_v2` = an (si pas déjà an en prod), PUIS `einsatzsteuerung:avis_eine_pro_woche_1204` (D1).
2. `planung:fond_lesen_ohne_cas_1204` (contrôle à deux navigateurs).
3. `verwaltung:nicht_planbar_rueckzug_1204`.
4. `rechte:rt_wieder_lesen_1204`.

## Build / lint
- `npx vite build` rc=0, **140 assets** (MAX_ASSETS 140 inchangé). Aucun lookbehind ajouté dans src.
- eslint : 3 erreurs du banc B3 corrigées (ba52c2e80d). Reste `UrlaubAenderungen.jsx:20` (react-refresh) — héritée, déjà notée par B4, non touchée.

## Bancs — passage final sur ba52c2e80d (1 042 entrées, --maxWorkers=1, flock)
**UTC : fini.** Test Files 8 failed | 2500 passed | 12 skipped (2521) ; Tests 4 failed | 25714 passed.
**Europe/Berlin : en cours** (reste à jouer — résultat livré dès la fin).
Rappel B1 seul : 495 fichiers / 5 028 tests verts UTC et Berlin.

### Classement des rouges UTC
| banc | classement | preuve |
|---|---|---|
| lauf4/banc-befunde K6 ①②, banc-doublon ②, banc-last, banc-spielen | **exigent Berlin par conception** | message « TZ=Europe/Berlin attendu (décalage mesuré 0 min) » ×5 ; rouges aussi sur prod nue en UTC ; banc-befunde/banc-spielen verts en Berlin sur l'intégration (passe B2) |
| lauf4/kontrollen ① | **hérité** | rouge sur prod nue 9011ce845a UTC et Berlin : ancre `ProjekteBereich.jsx` 1013→1018, fichier non touché par B |
| tagesbericht/erfassungs-stand ⑤ | **hérité** (pas rouge dans ce passage) | rouge sur prod nue UTC et Berlin (A12-APP-PATCH, App.jsx) |
| **lauf4/kontrollen ⑦** | **CAUSÉ PAR B3** | motif `projekteRepository.varianteAnnehmen#kontrolle` (« Keine Berechtigung: ein Auftrag wird nur von der Geschäftsführung… ») plus à sa ligne : `projekte/repository.js` +42/−13 par B3 |
| **lauf4/liens ⑦** | **CAUSÉ PAR B3/B4** | « registre en retard sur le code » : ancres de `projekte/repository.js` (106,117,118,136,160,232,…) et `UrlaubAenderungen.jsx:28` décalées |
| **lauf4/liens ⑧** | **CAUSÉ PAR B3** | 7 liens neufs sans geste : `projekteRepository.loeschen>kv:state:notifv2`, `>lokal:josan.glocke.rueckzug`, `>lokal:josan.glocke.warteschlange`, `>lokal:v2:boot_auto_neu_laden`, `>lokal:v2:schalter_gemerkt`, `verwaltungRepository.dokumentPruefen>lokal:v2:boot_auto_neu_laden`, `>lokal:v2:schalter_gemerkt` (B3 1417641ae8 : la suppression d'un projet fait taire les cloches) |
| m8-1124/lohn-konto-profile | **probable charge** — à rejouer seul | « Worker exited unexpectedly » + `doc.getElementById is not a function` (BOARD_STIL_ID) |
| ln/hotfix-1113-register-v5-rendu-browser | **charge** | ENOENT /tmp/rech-v5-dist ; vert sur base et vert sur tête rejoué seul (UTC) |

## Reste à jouer
1. Fin du passage Berlin + classement.
2. Rejouer seuls (UTC et Berlin) : lohn-konto-profile, hotfix-1113.
3. kontrollen ⑦ / liens ⑦⑧ : **non corrigés** (aucune assertion touchée). Remède indiqué par le banc : régénérer le registre (`node scripts/v10/lauf4/liens.mjs`) et les fichiers de jour kontrollen, puis rendre les 7 liens neufs de ⑧ dans la table de jeu. Je ne le fais pas sans accord (voir Q1).

## Questions
- **Q1 (M40/M10)** : autorises-tu la régénération des registres lauf4 (liens + kontrollen) sur la branche d'intégration, ou est-ce aux lots B3/B4 ?
- Transmissions des lots à M3/M9 : App.jsx (intouchable, patch A12), main.jsx bfcache, Lexoffice, le 📤 de `UnbestaetigtBoard.jsx:684` (figé par deux bancs, D3 → icônes plus tard), `UrlaubAenderungen.jsx:20` (lint hérité).
