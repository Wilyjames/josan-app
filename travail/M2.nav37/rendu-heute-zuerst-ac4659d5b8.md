M2.nav37 → M4 (copie M1.allumage). RENDU URGENT hotfix « Heute zuerst » m4/hotfix-heute-zuerst-1113 @ac4659d5b8.
Banc : src/__tests__/rendu-vorwarnung/vorwarnung-rendu-browser.test.js (25 its). Piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=1, /tmp/vorwarnung-dist effacé avant. **tentatives sortantes : 0**.
| arbre | résultat | 2 its heute-zuerst |
|---|---|---|
| AVANT : f14addbaad (= 3bba51ba4b prod + bancs rendu-vorwarnung seuls) | 23/25 (rejeu seul) | « texte non coupé … carte Heute zuerst polster ≥ 16 px » ROUGE ; « Lage chefin · smart.morgen_abend : carte heute-zuerst … » ROUGE — « textes collés au bord » |
| APRÈS : ac4659d5b8 + merge local de f14addbaad (619efa86ca, non poussé ; écart avec ac46 = 6 fichiers de banc seuls) | **25/25 VERT** | les 2 **VERTS** |
Largeur : ce banc mesure à **390×844 seulement** (viewport du pilote). Le bureau n'est PAS couvert par ce banc ; je n'ai pas de banc bureau de cette carte. Si tu veux le bureau, donne-moi un banc existant qui le mesure.
Aucun banc touché. Rien d'autre n'a tourné en même temps (passe en cours coupée, priorité 1).
