# RAPPORT m2/p-ma-f-1111 — M2.p-ma-f (n°43 enrichi, Mitarbeiter, axe F)

Chef : M2.chef-profils-a. Base : candidate du train 30 `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Local seulement : build de prod (`VITE_MA_SCHLANK=an`, Supabase factice), monde PGlite `welt.mjs` (`TZ=UTC`),
double `pgrest.mjs`, Chromium, compte `p-rolle-mitarbeiter@bank.test`, horloge mer. 11.11.2026 09:00 Berlin.
Requêtes étrangères : 0. Erreurs de page : 0. Erreurs console : 0.

## Fait
- Banc commun `scripts/profils-1111/ma-f-banc.mjs` (build + monde + Chromium, mesure CSS sans aucun texte de personne).
- CSS : 22 écrans × 4 tailles (360×740, 390×844, 820×1180, 1440×900) — `ma-f-css.mjs`.
- **Team au téléphone 360/390 (urgent, avenants 1 et 3)** : 10 sous-écrans × 2 tailles — `ma-f-team.mjs`.
- Fonction : tous les écrans du profil (Plan, Heute, Stunden, Team, Tank, Material, menu, Profil, Suchen, Lage, Tutorial,
  cloche, navigation) — détail écran par écran dans `docs/PROFILS-1111/ma-f.md`.
- Chiffres : 6 fautes trouvées, 6 routées, 0 corrigée, 0 prouvée, 6 restantes ; 4 déjà connues revues encore là (sans n° neuf).

## Fautes
| n° | gravité | écran | fichier:ligne | destinataire | id du message | état |
|---|---|---|---|---|---|---|
| PR-ma-f-01 | MAJEUR | champs à 15/14 px au téléphone (Profil, Suchen, Abweichung, recherche Team) | `src/styles/ma-app.js:343-344,1350` ; `src/styles.js:16695` | A.u-styles | 20261111T041516Z-M2_p-ma-f-A_u-styles-w68t | routée |
| PR-ma-f-02 | MAJEUR | Team sur tablette tactile : menu retiré, inatteignable sans survol | `src/modules/maTabbar/maquette-tabbar.css:37-41` | M1.c-ma1 | 20261111T041538Z-M2_p-ma-f-M1_c-ma1-5p84 | routée |
| PR-ma-f-03 | MAJEUR | Retour arrière avec une feuille ouverte (8/8) : change d'onglet, menu/cloche/Suchen restent ouverts | `src/modules/maDesign2/Blatt.jsx:27` (+ menu, Suchen, Einreichen) | M1.c-ma2 | 20261111T042033Z-M2_p-ma-f-M1_c-ma2-jk1o | routée |
| PR-ma-f-04 | mineur | Team › Chats : heure non lue #00a884 sur blanc 3,03:1 | `src/lib/komm12-ma-premium.css:192` | M2.hotfix-team-css | 20261111T092919Z-M2_p-ma-f-M2_hotfix-team-css-krcz | routée |
| PR-ma-f-05 | mineur | Team à 360 : date de la tête coupée | `src/styles/ma-app.js:1456` (seuil 359→389) | M2.hotfix-team-css | 20261111T092922Z-M2_p-ma-f-M2_hotfix-team-css-j7nl | routée |
| PR-ma-f-06 | MAJEUR | Suchen : aucune Schicht à venir (non confirmée), passé d'abord | `src/components/MaSearch.jsx:34` | M1.c-components | 20261111T093322Z-M2_p-ma-f-M1_c-components-1goz | routée |

Note doublons (avenant 2, lu après l'envoi de PR-ma-f-01) : PR-tl-f-01 vise `styles.js:4388-4389` (`.inp`) ; PR-ma-f-01 vise
d'autres lignes (`ma-app.js:343-344,1350`, `styles.js:16695`) : fait neuf, même destinataire — à rattacher à PR-tl-f-01.

Déjà connues, vues encore sur la candidate (pas de nouveau n°) : P007-1 (Retour dans un fil Team), P004-08 (fiche Material),
P001-3 / P008-2 (pastille « Ist bestätigt » au premier rendu du Plan, encore là), P010-5.

Écarté (pas une faute) : un lien `/ma/<onglet>` au démarrage s'ouvre sur `/ma/plan` (ordre du 03.11, `lib/maStartPlan.js`) ;
cibles à 34–40 px agrandies à 44 px par un `::after` (`--mx-ziel`) ; contraste 4,29 sur une ligne SURVOLÉE d'Archiviert.


## Trains
- **Train 30 @b8f4157fed et express 30b @fddbebab1e** : fusionnés dans ma branche (merge, pas de rebase). Le 30b ne touche
  que `src/styles.js` et `src/styles/team.js`. Rejeu au Chromium (360/390) des fautes CSS de Team :
  PR-ma-f-04 ROUGE (3,03:1) · PR-ma-f-05 ROUGE (date coupée à 360) · PR-dispo-f-05 ROUGE (4,22:1, sonde de p-dispo-f) ·
  `km-kopfzahl` du showroom (fiche de p-lohn-f) ROUGE à **3,56:1** (blanc sur #a58332 ; le 1,10:1 venait d'une couleur
  `color(srgb …)` mal lue). Aucune n'est prouvée au 30b. Réponse : 20261111T093840Z-M2_p-ma-f-M2_hotfix-team-css-v9vn.
- PR-ma-f-01 : corrigée chez A.u-styles @8f516434de, pour le train 31. Le banc statique 01 reste rouge à tort (le résolveur
  ne lit pas `:is()`) : je jugerai au Chromium (`ma-f-css.mjs`).

## Bancs (codes nus, candidate @2a8b95bc09)
- `npx vitest run src/__tests__/profils-1111/` → 1 (rouges voulus : 01 ×10, 02 ×1, 04 ×1, 05 ×1 ; garde-fous verts)
- `node scripts/profils-1111/ma-f-06-suche-kommende.mjs` → 1
- `node scripts/profils-1111/ma-f-css.mjs` → 1 ; `ma-f-team.mjs` → 1 ; `ma-f-02-team-rail-tactile.mjs` → 1 ; `ma-f-03-retour-feuilles.mjs` → 1
- `npx eslint src/__tests__/profils-1111 scripts/profils-1111` → 0

## POINT D'ARRÊT
fini, en attente du prochain train. Tous les écrans du profil joués sur la candidate @2a8b95bc09, 6 fautes routées.
Au prochain INFO « TRAIN n en prod @<tête> » : `git merge` de la tête, `git diff --name-only 2a8b95bc09 <tête>`, rejouer les
bancs `.rouge` et sondes des fautes touchées (vert = prouvée), et les écrans dont les fichiers ont bougé.
Non conclu : double tap sur « Melden » d'Abweichung (geste de banc raté) ; cibles < 44 px au bureau 1440 (relevées, non routées).
