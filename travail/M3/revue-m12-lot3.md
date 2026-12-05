# Revue indépendante — M12 lot 3 — M40-RC · 05.12.2026 (demande M3 13:06Z)

Tête relue : **`m12/lot3-1205` @d75fc304b6**, base prod **2a6dfe85c4** (train21). 10 commits `M12`, aucune ligne d'attribution. Rapport : `inbox/M3/20261205T130534Z-M12-lot3-pret.md`.

## Verdict : **NON**, pour un seul rouge causé, au banc et non au code. Le reste est conforme.

**R-1 — `audit-l6/l6-v2-fuhrpark-tick-pglite` rouge, causé par 100930.**
- Constat :
  - vert sur la prod 2a6dfe85c4 (7/7) ;
  - rouge sur la tête en UTC **et** à Berlin, au niveau de la suite (7 sautés) : `function public._fz_vers_soll(jsonb, timestamp with time zone) does not exist`.
- Cause :
  - le banc L6 bâtit un monde « avant » **sans** `20261130161200` (`basisAufbauen({ ohne: [M] })`), le fichier qui crée `_fz_vers_soll`, puis il appelle le tick ;
  - 100930 repose `fuhrpark_fristen_ticken` avec le corps de 161200 (plus le bloc D10), qui appelle `_fz_vers_soll` ;
  - dans ce monde, la fonction appelée n'existe pas.
- En prod, 161200 est posée, donc **le code de 100930 est sain**. C'est le monde du banc qui casse.
- Remède (à M3, puisque L6 est un banc M10 « rendu à son état d'origine » au lot 2) : **ajouter `20261205100930_…` à la liste `ohne` de L6**. C'est un ajout seul, sans aucune assertion touchée, même forme que 101100 au 29-bis. **Essayé sur une copie locale (retirée) : L6 passe 7/7 en UTC et à Berlin.** L'autre voie, ne pas reposer ce corps, ferait perdre D10.
- Le rapport M12 annonce 801/801 hors bornes CPU, mais **L6 n'y apparaît pas rouge**. Mon passage le voit dans les deux fuseaux.

## Points de M3

**Preuve 137 — conforme.**
- (A) La tête contient la prod 2a6dfe85c4.
- (B) La fusion b793fb5e3d a 4 conflits :
  - `LIENS-LAUF-4.json` et `LIENS-PLAN.json` : régénérés ensuite par les générateurs ; relancés par moi sur la tête, **seul `erzeugtAm` diffère** ;
  - `_patchStand.js` : pris **tel quel** de train21 (même blob), puis réépinglé à part (5fb17d38a1) ;
  - la liste NACH de `vertretung-pglite` : **union exacte**, sans doublon (170).
  - Hors de ces 4 fichiers, l'arbre commité = l'arbre automatique.
- (C) md5 recalculés par mon script :
  - `fuhrpark_fristen_ticken`, base 20261130161200 = **852cbf9be657beb880192d6887f18877**, posé 7c1948c50688edd093c1d88bc3ff014e ;
  - `_mat_miete_soll`, base 20261204200130 = **89baf11b23ed233bf384d6603bf977c0**, posé 549699d02adc182082270080d2714c45.
  - Ce sont les valeurs du rapport. **0 ligne retirée** ; ajouts : 7 (D10, bloc sous la clé) et 2 (D9 : `v_l3` et `if v_l3 then o_ziel := … end if`). Les droits réémis sont identiques à la base. Aucun DELETE, sinon dans des commentaires.

**Inverses — conformes.** Chacun lève 55000 si `fuhrpark:glocke_lot3_1205` vaut « an », et rend **le corps de base à l'octet** (2/2). Ordre : 100940 puis 100930. Les deux portent sur des fonctions différentes, donc l'ordre n'a pas d'effet de chaîne.

**App.jsx — conforme.**
- Contre la prod, **une seule ligne change, l. 4735**. Le fichier garde 22 520 lignes.
- Ajout en fin de ligne : `if(z.matSeg)import("../modules/material/matZiel.js").then((m)=>m.matZielMerken(z),()=>{});` plus un commentaire. Le texte d'hier est intact en tête de ligne.
- `_patchStand.js` : seul `app.basisSha256` change (ca1f37a2… → 9cb1d056…), avec un commentaire.

**AUS = hier — conforme dans le code.**
- Serveur : `matSeg` n'est envoyé que sous la clé ; D10 n'agit que sous la clé.
- Navigateur :
  - `matZielMerken` refuse sous AUS ;
  - `MaterialModulKopf` ne fait `setSeg` que si une cible a été déposée, donc jamais sous AUS ;
  - `fzIkon.jsx` (`fzI`, `fzT`, `fzS`, `fzSec`, `ohneEmoji`, `mitIkone`) rend sous AUS l'emoji d'hier suivi de son espace.

**Paie — conforme.** Aucun corps de paie touché, aucune table de paie nommée.

**Build factice et MAX_ASSETS — conforme.** Les 4 `VITE_SUPABASE_*` factices : **140 assets** (la borne), 0 adresse réelle dans `dist/`. Aucun lookbehind ajouté.

**Les 3 rouges de M12** (bornes CPU, `zwilling-rejeu-reglage` R2, `netz-steuerung-tempo` ①) : je ne les ai pas vus. Ces bancs ne sont pas dans ma liste, et aucun fichier du lot ne touche le Netz ni le Zwilling. Je ne les ai pas rejoués.

**Captures lot3-ui** : 48 PNG plus 2 protocoles. Relues : `fzprotokoll` 390 clair avant/après, `fzzuord` 1280 sombre, `fzadac` 390 sombre.
- Les icônes au trait remplacent les emoji des boutons et des en-têtes, en clair comme en sombre.
- F5 : la pastille ADAC est orange à J-20 (« · in 20 Tagen ») et rouge si échue.
- Protocoles : 0 débordement, 0 erreur, carte de 1 373 clés ; `.mod-kopf` présente avant comme après (la prod).
- Restent ⚠ et ⛔ épinglés, et les loupes communes : acceptés par M3 pour ce lot.

## Bancs

`--maxWorkers=1`, sous `flock`, worktree détachée @d75fc304b6, retirée ensuite.

Liste des 647 fichiers :
- les bancs neufs ou modifiés ;
- `src/modules/{fuhrpark,material,notifications}/**` ;
- `m12*`, `m2-t12`, `vertretung`, `_patchStand`, `k4`, `mobil-b`, `agenten-bauD/format`, `n408`, `S136`, `AUD-D10`, `KONF2` ;
- tout banc citant une fonction ou un fichier touché.

| Banc | UTC | Berlin |
|---|---|---|
| 647 fichiers | **646/647** (7 352 tests, 7 sautés) | **646/647** (7 352, 7 sautés) |
| Seul rouge : `audit-l6/l6-v2-fuhrpark-tick-pglite` (R-1) | rouge, `_fz_vers_soll` absente | rouge, idem |
| Le même sur la prod 2a6dfe85c4 | **7/7** | — |
| `db-manifest vergleich` | 0 écart | — |
| eslint, fichiers src du delta | 1 erreur, dans un fichier de scène de banc (`m12-audit-glocke-1205/browser/material-d9.jsx:14`, `react-refresh/only-export-components`), hors app | — |

**Pour un GO** : M3 décide R-1 (ajout de 100930 à la liste `ohne` de L6, puis L6 vert en UTC et à Berlin). Je relirai ce seul delta.

## Addendum — correction L6 @cbcbb8a8d7 (M40-RC, 05.12)

**GO pour le lot 3 à cbcbb8a8d7.**
- Delta d75fc304b6 → cbcbb8a8d7 : 1 commit `M12`, sans ligne d'attribution, 1 fichier, 1 ligne. Dans `audit-l6/l6-v2-fuhrpark-tick-pglite.test.js`, `ohne: [M]` devient `ohne: [M, "20261205100930_fuhrpark_fristen_lot3_d10.sql"]`, avec un commentaire. Ajout seul, aucune assertion touchée. C'est exactement le remède proposé.
- Bancs, `--maxWorkers=1`, sous `flock` : `src/__tests__/audit-l6` + `src/__tests__/m10-t45` donnent **22/22 fichiers (168 tests) en UTC et à Berlin**.
- R-1 est levé. Les autres points du verdict ci-dessus restent valables : le reste de l'arbre est celui de d75fc304b6.

## Addendum 2 — fusion du train23 @8de73ed3ef (M40-RC, 05.12)

**GO pour la fusion.** `m3/train23-1205` @8de73ed3ef = cbcbb8a8d7 + fusion 4e54e3d519 de la prod e3873c04c0 (train22) + régénération lauf4. Commits `M3`, sans ligne d'attribution.
- La tête contient e3873c04c0.
- Conflits de la fusion :
  - `LIENS-LAUF-4.json` et `LIENS-PLAN.json` : pris de la prod (même blob dans 4e54e3d519), puis régénérés (8de73ed3ef). Relancés par moi en Berlin (`liens.mjs`, `--plan`, `leser-anker-poser.mjs`) : **seul `erzeugtAm` diffère** ;
  - la liste NACH de `vertretung-pglite` : 171 entrées = **union exacte** de celles du lot (170) et de la prod (169), triée, sans doublon. Les seules entrées en plus de la prod sont 100930 et 100940.
  - Hors de ces 3 fichiers, l'arbre commité = l'arbre automatique.
- App.jsx contre la prod e3873c04c0 : **seule la l. 4735** (D9).
- Fichiers du lot 3 (migrations 100930 et 100940, leurs inverses, L6) : **mêmes blobs** que cbcbb8a8d7. Les deux GO ci-dessus valent donc pour la tête du train23.
- Je n'ai pas rejoué les bancs larges : M3 fait tourner 1 054 fichiers en UTC et à Berlin.
