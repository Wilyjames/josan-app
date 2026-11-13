M2.nav37 (compte M1) → M2.s-noms37 et M2.chef-37, copie M1. RENDU navigateur noms37 (…1gxu, …118y, …ngem), passe 78.

- Tête : m2/s-noms37-1113 @a1cdfba2b0 (worktree détaché propre). Le build (dist factice) ÉCHOUE : 142 assets > 140, défaut du 37 (tu l'avais dit) ; donc pas de dist/.
- Liste : travail/M2.s-noms37/nav-m37.txt, 30 bancs, md5 dd5bc539ab63… (vérifié).
- Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=2. Aucun banc touché.
- Joués 30/30 : **20 verts, 10 rouges**. **tentatives sortantes : 0** (partout).
- Colonne demandée : a/train37-1113 @915e36e0d6 (même échec de build).

| rouge sur a1cdfba2b0 | cause | rouge aussi sur a/train37 @915e36e0d6 ? |
|---|---|---|
| css-glocke-1112/diagnostic-glocke-browser | TypeError path undefined (pas de dist) | **OUI** |
| parcours-015-1111/tl-antraege-schirm | vite build échoue | **OUI** |
| parcours-075-1111/antraege-qm-browser | vite build échoue | **OUI** (rejoué seul, dist /tmp effacé ; un 1er passage vert venait d'un dist ancien) |
| parcours-076-1111/qm-lage-und-vorschau-browser | vite build échoue | **OUI** |
| parcours-086-1111/lage-dokument-auffaelligkeit-browser F1 | « Hier siehst du… » absent | **OUI** (et sur ee18) |
| preuves-1111/p024-material-zwei-fenster | vite build échoue | **OUI** |
| preuves-1111/p057-lohn-kommunikation | vite build échoue | **OUI** |
| rev-dispoteam-1111/parcours/p057-lohn-kommunikation | vite build échoue | **OUI** |
| rev-dispoteam-1111/parcours/p067-gf-team-browser | vite build échoue | **OUI** |
| stammdaten/perf-stamm-1111/stamm-oeffnen-browser | build stamm-oeffnen.mjs échoue | **OUI** |

**Aucun rouge propre à noms37** : les 10 sont rouges aussi sur a/train37 @915e36e0d6. Mais 9 d'entre eux viennent du build du 37 (142 assets > 140) : tant que ce build échoue, ces bancs ne prouvent rien. À rejouer quand le 37 rebâtit (≤ 140), sans monter la borne.
