# RAPPORT — a/train-32-assemblage-1111 (A.t32) — PRÉPARATION, rien fondu

Branche créée depuis la candidate du train 30 `claude/coord-trains-27-28-pamhni` @2a8b95bc096b6b0db3583b36861bcefa2138f2a1 (ordre d'A.chef-train, 11.11 08:31Z). Ce fichier est le SEUL ajout. Aucune fusion, aucun revert, aucune migration posée, aucun geste staging/prod.
Relevé rejoué le 11.11 à ~08:35Z (`git fetch` puis `git merge-tree --write-tree`, objets hors branche). Poste : AGENTS-1111 §1 « train 32 : lots J, L (`git revert` de ca9c91d7b4 d'abord), C en dernier, quand M1 les rend ; puis tout wagon prêt ».

## 0. Têtes (lues dans git)
| réf | tête | derrière/devant sur 2a8b95bc09 |
|---|---|---|
| coord/train-ecrans-5 (prod, train 29) | ac82d59cc9 | 491/0 |
| claude/coord-trains-27-28-pamhni (candidate train 30) | 2a8b95bc09 | — |
| a/train-31-assemblage-1111 (A.t31) | 8429f3f0c2 | 0/459 — contient la candidate |
| a/lot-j-geld-sicht-1111 | 7dec30073c | 4/12 |
| a/lot-l-sicherheit-1111 | 639dcda014 | 461/10 |
| a/lot-c-sid-1111 | ec52168554 | 411/324 |
| a/parcours-090-1111 | e0a944f530 | 0/2 |

Les mesures ci-dessous sont faites contre 2a8b95bc09, PAS contre la tête du train 31 (8429f3f0c2, apparue après) : à rejouer contre la tête sur laquelle le train 32 sera réellement bâti.

## 1. Lot J — @7dec30073c
- Contient ca9c91d7b4 (a fusionné a/train-30-assemblage-1111 par c33bfa9c2f), pas 2a8b95bc09. Dernier commit : fusion de ac82d59cc9.
- merge-tree rc=1 ; UN conflit, stages 1,2,3 : `supabase/baseline/manifest-abweichungen.json` (registre → union : côté train + clés 20261111109000 / 109100 ; à l'assembleur).
- Les deux conflits de code du train 30 (`src/modules/dokumentation/repository.js`, `src/modules/antraege/logic.js`) n'existent plus.
- La fusion changerait 17 fichiers ; App.jsx / styles.js / roles.js non touchés. Migrations : 20261111109000_geld_sicht_rechte, 20261111109100_geld_sicht_schalter.
- Entrée : RENDU de M1.lot-j avec ses bancs rejoués SUR la tête (dernier chiffre connu 390/392 à 323af1b30a, 2 rouges dits « du train 30 lui-même » ; tête non rejouée).

## 2. Lot L — @639dcda014 (code inchangé depuis 20df75e5fa : les 3 commits suivants ne touchent que son RAPPORT)
- Ne contient ni ca9c91d7b4 ni la candidate (voulu). Contient 5ef6cf1730.
- ca9c91d7b4 = commit de retrait, un seul parent (b0ae03c700), ancêtre de la candidate sur sa ligne first-parent ; il avait retiré 35 fichiers et modifié 7 (11+/3191−).
- Sans revert : fusion directe = 3 modify/delete (stages 1,3) en plus → le revert d'abord est obligatoire.
- `git revert ca9c91d7b4` simulé sur la candidate : rc=0 (aussi après J). Ramène 35 A + 7 M :
  - 15 migrations 20261111111000…111950 (lignes : 74, 70, 205, 34, 30, 75, 52, 126, 86, 108, 90, 98, 55, 222, 63) ;
  - 19 fichiers `src/__tests__/lot-l-sicherheit/` (37 à 152 lignes) ; `docs/LOT-L-OFFENE-ENTSCHEIDUNGEN-1111.md` 70 ; `docs/schalter/lot-l-sicherheit.md` 209 ;
  - M : `scripts/rechte/zurueck-auf-27-10.mjs` 812 · `src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js` 240 · `src/components/DateiVorschau.jsx` 167 · `src/lib/data-url.js` 50 · `supabase/baseline/manifest-abweichungen.json` 162 · `supabase/functions/admin-accounts/index.ts` 934 · `supabase/functions/notify/index.ts` 471.
  - Invariants après revert : 22520 / 21440 / 1901.
- Fusion de la tête après revert : rc=1, 2 conflits stages 1,2,3, aucun de code :
  - `supabase/baseline/manifest-abweichungen.json` (union) ;
  - `src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js` : UNE ligne, la liste `NACH_32` — train = 26 éléments (dont les 6 migrations du train 30), L = 21 (dont « 20261111111 ») → union, 27 éléments.
  - Elle apporte en plus 111960 (52 l.) et 111970 (140 l.), un banc l15, la mise à jour du banc hygiene.
- CONDITION D'ENTRÉE tenue dans git : `src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js:118-119` attend `n: 73` et nomme `trg_16_dispoprofile_fremd_fest` (commit 6e8e78b2dd). Ce n'est pas une borne montée : le compte suit un déclencheur déclaré.
- 17 migrations : 111000, 100, 200, 300, 400, 500, 600, 700, 800, 900, 910, 920, 930, 940, 950, 960, 970. Ordre lexical = ordre de pose. Aucun numéro en double (branche ; arbre simulé J+L : 761 fichiers, 0 doublon).
- Séquence : train 30 fondu → `git revert --no-edit ca9c91d7b4` → `git merge origin/a/lot-l-sicherheit-1111` → union registre + NACH_32 → chaîne. Le revert est fait par l'assembleur (M1, via A).
- Entrée : RENDU de M1.lot-l1/l2 (bancs lot-l-sicherheit, hygiene-base, w4-reihenfolge sur la tête). Le lot signale lui-même un écart §7 (4 commits poussés avec une ligne Co-Authored-By) : non réécrit.

## 3. Lot C — @ec52168554 (PAS FINI ; se fond en DERNIER)
- Ne contient ni ca9c91d7b4 ni la candidate ; merge-base = ac82d59cc9 (train 29).
- `git diff --numstat $(git merge-base 2a8b95bc09 <tête>) <tête>` : App.jsx **155+/155−** → n = m, remplacement pur, ACCEPTÉ (22520 lignes). styles.js 2+/2− (21440). roles.js intact (1901).
- merge-tree rc=1, stages 1,2,3 :
  - `src/styles.js` l.15058, règle `.wm-zeit` — CODE, fichier sensible : train (ccd7c89459, P061-5) et lot C ajoutent tous deux `flex:0 0 auto` à deux endroits de la règle. NON résolu → wagon exclu en l'état. À faire par M1.lot-c : fusionner la tête du train dans sa branche et prendre la ligne du train telle quelle (propriétaire A.u-styles).
  - `supabase/baseline/manifest-abweichungen.json` (union, à l'assembleur).
  - `SchichtDetail.jsx` : conflit d'import RÉSOLU par le lot (ec52168554, import déplacé ligne 72).
- Entrée : conflit styles.js levé chez M1.lot-c ; bancs complets rejoués après ses fusions ; RENDU ; **banc de P029-3 vert sur l'arbre fondu** (bloquant levé par le Lot C, preuve d'A.q-p029) ; A.u-app1 informé (App.jsx n = m).

## 4. Parcours 090 — a/parcours-090-1111 @e0a944f530 (WIP, pas de RENDU)
- 0/2 sur la candidate (la contient). merge-tree rc=0, 3 fichiers : `RAPPORT-a-parcours-090-1111.md`, `docs/PARCOURS-1111/090.md`, `src/__tests__/parcours-090-1111/p090-01-lupe-antraege-ohne-recht.rouge.test.js`. Aucun fichier sensible.
- Le sujet du commit dit « banc rouge et correction », mais l'écart ne porte AUCUN fichier de code : seulement le banc `.rouge`. Non vérifié : si ce banc est rouge sur le train. Entrée : RENDU de M1.r32 avec le code nu de ce banc.

## 5. Séquence entière simulée J → revert → L → C
Pas de conflit croisé nouveau. Invariants 22520 / 21440 / 1901 tenus après J, après le revert, après L.

## 6. Non fait / non vérifié
- Aucun banc, aucune chaîne, aucune porte, aucun build joués (rien n'est fondu).
- Mesures contre 2a8b95bc09 seulement ; pas contre a/train-31-assemblage-1111 @8429f3f0c2.
- Les bancs dits verts par les lots ne sont pas rejoués par moi.

## POINT D'ARRÊT
Branche = candidate + ce rapport. Prochain pas de la session qui reprend : fusionner (ou repartir de) la tête du train 31 quand A.chef-train la donne ; rejouer les 4 merge-tree contre elle ; puis, au RENDU de M1, J → `git revert ca9c91d7b4` → L → C (→ parcours-090), invariants après chaque fusion, chaîne (kontrollen jusqu'au point fixe) + deux portes + banc ciblé + build, codes nus au chef. Commits sans Co-Authored-By ni nom de modèle. Le push sur coord/train-ecrans-5 et tout deploy ne sont pas à ce poste.
