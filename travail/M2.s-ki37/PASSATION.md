# PASSATION M2.s-ki37 (wagon smart-ki) — 13.11 08:30Z — fenêtre arrêtée sur ordre M1 (incident navigateur n°2)

## Tête
- m2/s-ki37-1113 @3af1091e4350062116746a2717f0b3a79fb24ea0 (poussée, = distante ; aucun commit local). Base ee18deeb2c.
- Le code est fini (voir fiche passation/M2-vers-M1/fenetres/M2.s-ki37.md, section FAIT). Manque : la preuve finale (suite entière, 0 sonde).
- 4 bis : md5 fd385d6dc0bb5c92b927bebfc4543cd9 (6533/7578 > 80 % ⇒ suite entière).

## Bancs
- Navigateur (nav37, …5xrr) : 181 joués, 178 verts, 0 sortie ; 3 rouges : 2 verts seuls (charge), lage-dokument-auffaelligkeit-browser rouge aussi sur ee18 (préexistant). Aucun rouge neuf.
- Suite sans navigateur : JAMAIS finie. Suite 2 (--exclude) et suite 3 (liste explicite) coupées ; suite 4 en 4 parties arrêtée 08:28Z sur ordre M1, résultat nul.
- Rouges vus (non complets) : sceaux-morts-aucun-de-plus ② ; audit-knopf-ohne-grund ; audit-gesten-und-gardes ③ ; banc-ohne-prod/build-ohne-variablen ④ — tous préexistants sur ee18 (fiche). À juger : m2-ketten-500-1112/ketten-einmal-vorher-pglite ③ (coût, 164 s sous charge, suite 2) — PAS rejoué seul, ni sur ee18.

## Incidents (tous REFUSÉS par le piège v2, 0 acceptée, 0 Supabase, aucune URL réelle)
1. 06:1xZ : 93 CONNECT Google. Cause : « vitest run --exclude » ignoré (vite.config.js : projects baenke/zeitbaenke avec leur exclude). Les 181 tournaient.
2. 07:54:44Z : 36 CONNECT Google. Cause probable : src/__tests__/rev-components-1111/p033-f1-doppeltipp-frage.test.js (Chrome COMPLET [CHROME_PATH, /opt/pw-browsers/chromium] lancé par spawnSync d'une sonde .mjs) ; nav-tous.mjs ne suit que les import de playwright.

## Bancs qui lancent un sous-processus (pour la liste blanche transitive)
- Sûr : p033-f1-doppeltipp-frage.test.js.
- Candidats (heuristique : le banc spawn/exec, et le script cité parle de chromium/playwright/puppeteer/CHROME_PATH ; NON prouvés lanceurs) : travail/M2.s-ki37/bancs-sous-processus-candidats.txt (36 lignes, 20 bancs).
- Liste des 7 397 fichiers non navigateur (règle nav-tous, tête 3af1091e43) : travail/M2.s-ki37/garder.txt — À NE PAS RÉUTILISER sans retirer p033 et les transitifs.

## Pour la reprise (au 38)
1. Liste blanche transitive (sous-processus compris) ; passer la liste EXPLICITE à vitest (jamais --exclude).
2. Suite par parties, chacune < 2 h, rapport JSON par partie (une coupure ne perd pas tout).
3. Rejouer seul ketten-einmal-vorher-pglite ③ sur la tête et sur ee18.
4. RENDU à chef-37 (ou chef-38), copie M1.
