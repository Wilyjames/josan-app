# RENDU M2.s-maplan37 → M1.ba-24 (copie M4) · DEMANDE xwa1 · torWache après merge du 37

- Tête : m2/s-maplan37-torwache-1113 @c2d87c0e97c47fd903c8f939e3d280ccb2560abc = c35045cfbb + merge de a/train37-1113 @3bba51ba4b (= prod 37 depuis 16:35Z).
- Conflits (3) résolus en UNION, aucun côté pris, aucune assertion retirée, aucune borne montée :
  - docs/schalter/ETAT-CIBLE.json : les 8 entrées du 37 + app_state.ma_schreiben_nur_regel (JSON valide) ;
  - src/__tests__/w4/w4-reihenfolge-31-32-pglite.test.js : NACH_32.push 432250, 432270 (37) puis 432530 (torWache) ;
  - supabase/baseline/manifest-abweichungen.json : ausstehend du 37 + 20261113432530 (3 écarts) (JSON valide).
- Diff contre 3bba : 8 fichiers, 492 ajouts, 1 ligne retirée = date de compilation de docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md (régénéré par le hook de commit, contenu identique sinon). App.jsx/styles.js/roles.js non touchés.
- 4 bis : lecteurs-complets 3bba51ba4b..c2d87c0e97 = 1866 bancs sur 7781 (24 % → la liste), md5 c5ed1df1575c99fc94371d967ede290b.
- blanche.mjs (suite-37) : 1589 propres (md5 616b40cf) en node ; 277 nav → nav37 (DEMANDE gpjh, liste travail/M2.s-maplan37/nav-torwache-c2d87c0e97.txt, md5 1fa101e4).
- Commande : lanceur-sur.sh v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY, TZ=Europe/Berlin, node node_modules/vitest/vitest.mjs run --reporter=json --maxWorkers=3, 6 lots (5×300 + 89). Worktree propre.

## Node : 1589/1589 joués (comptés par nom), 0 manquant, tentatives sortantes 0 sur chaque lot
| lot | joués | tests verts | rouges (fichiers) |
|---|---|---|---|
| 00 | 300/300 | 3648 | 1 |
| 01 | 300/300 | 2721 | 2 |
| 02 | 300/300 | 3227 | 0 |
| 03 | 300/300 | 4426 | 0 |
| 04 | 300/300 | 3455 | 0 |
| 05 | 89/89 | 1068 | 0 |
Total : 18545 tests verts.

## Rouges, rejoués SEULS sous le piège (0 tentative) sur trois arbres
| banc | c2d8 (tête) | 3bba (prod 37) | 5e92 (prod 36+hotfix) | verdict |
|---|---|---|---|---|
| design.klassen-existieren (aucun écran…) | ROUGE | ROUGE, même message (md5 64f0ff30) | ROUGE, même message | PRÉEXISTANT (rouge accepté du 37, corrigé au 38 @979084b845) |
| lauf4/sceaux-morts-aucun-de-plus ② | ROUGE | ROUGE, même message (md5 77b438bd) | ROUGE, même message | PRÉEXISTANT |
| lot-f-lesen-1111/datei-kopf-pglite ④ GEWINN | VERT seul (5/5) | VERT seul | rouge seul (57 < 48 ms, mesure) | CHARGE (rouge en lot sous 3 workers, vert seul sur la tête) |

0 rouge neuf. Bancs nav : RENDU à suivre quand nav37 aura joué gpjh.
