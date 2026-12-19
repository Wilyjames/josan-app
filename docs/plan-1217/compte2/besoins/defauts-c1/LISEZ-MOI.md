# C2-PATCHS-C1-PROUVES (lot I123, compte 2, 19.12.2026) — les BESOIN COMPTE 1 de C2-SEUL-DEFAUTS

Mesuré dans un arbre jetable (jamais poussé) :
- la tête `reprise/pose-1218-n-essai` @ d48aa44d08 ;
- \+ `c2-zugang-cle-n-1219` @ c269a4e2a3 ;
- \+ `c2-seul-defauts-1219` @ 3d3b1fbb41.

Les fichiers générés (fichenIndex, schalterManifest) sont régénérés par leur script. Chaque banc est lancé seul, `--maxWorkers=1`, en UTC et en Europe/Berlin.

| n° | BESOIN décrit (PRÊT C2-SEUL-DEFAUTS) | état sur d48aa44d08 | patch |
|---|---|---|---|
| 1 | zeit.test : `bestaetigung/hooks.js` → `quellen/bestaetigungVersion.js` + 4 imports de `planspiel1215/host/innenMotor.jsx` | **DÉJÀ LÀ** (compte 1). zeit.test déclare `bestaetigung/hooks.js` (A15 #107) ; les imports d'innenMotor ne sont plus relevés. Arbre jetable : **33/33** | aucun |
| 2 | chiffres-einsatz ⑤ : `planspiel1215/lesen/innen/signalOhneAblauf.js` | rouge : 19/20 | `01-paie-code-casse.patch` → **20/20** |
| 3 | lot6-konvergenz : `bestaetigung/hooks.js` | **DÉJÀ LÀ** (compte 1), il n'est plus relevé | aucun |

## Patch 01 — `src/__tests__/chiffres-einsatz-1215/_paieCode.js` (REPRISE C23, compte 1)

**Cause.** La garde « la paie n'est pas touchée » teste `/lohn/i` sur chaque chemin modifié depuis 68cdb3a561. « signa**lOhne**Ablauf » contient « l » + « Ohne » : c'est un faux positif. Le fichier n'est pas de la paie.

**Correction.** La recherche devient sensible à la casse : `[lL]ohn|LOHN`. Sur tout le diff depuis 68cdb3a561, la seule différence avec l'ancienne expression est ce fichier.

**Banc « même sortie ».** Le patch ajoute `paie-code-casse-1219.test.js` :
- ① ancienne et nouvelle expression rendent la même liste, sauf les chemins en « …lOhne… » ;
- ② chaque nom de paie reste reconnu, y compris `maLohnSicht.js` et les migrations `lohn_` ;
- ③ « signalOhneAblauf » et « digitalOhneDokument » ne sont plus de la paie.

Aucun fichier n'est ouvert : le banc ne lit que des noms.

| banc | sans patch | avec patch (UTC = Berlin) |
|---|---|---|
| chiffres-einsatz-1215 | 19/20 | **20/20** |
| paie-code-temoin | 2/2 | 2/2 |
| paie-code-casse-1219 (nouveau) | 1 rouge (ancienne expression) | **3/3** |
| keine-paie (V2) | 426/427 | 426/427 (inchangé ; zweiterStand est préexistant et pris par le compte 1) |

`git apply --check` passe sur d48aa44d08.

## Hors de la demande, vu en route (compte 1)

lot6-konvergenz est rouge sur la tête, pour d'autres raisons : `src/supabase.js` et `src/components/FaulerBildschirm.jsx` importent `v2/kern/` (A61 #121, `kern/appTor.js`). zeit.test les déclare, lot6-konvergenz non.

## Pour c2-seul-defauts-1219

Sur d48aa44d08, la branche @3d3b1fbb41 est en conflit avec la tête dans zeit.test (même bloc d'hôtes). La résolution est de garder les deux côtés, comme dans l'arbre jetable. La branche est à rafraîchir par `merge` de la tête si la coordination le demande.
