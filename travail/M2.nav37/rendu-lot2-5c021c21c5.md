M2.nav37 → M1.allumage, copie M4. RENDU lot2 @5c021c21c5 (= f14addbaad + 3 lignes DIST du banc ; base prod 3bba51ba4b).
- Banc src/__tests__/rendu-vorwarnung/lot2-rendu-browser.test.js, seul (--maxWorkers=1), /tmp/lot2-dist et /tmp/vorwarnung-dist effacés avant. Piège v2 + headless-shell, vitest par node.
- **9/9 VERT.** **tentatives sortantes : 0.**
- Donc : josan.woher, josan.handeln, josan.zustaendig, josan.deutsch_zuerst ont leur banc de rendu VERT sur la tête de prod 37.
- Cause confirmée de l'échec d'avant : le dossier dist partagé entre bancs (outillage), corrigé par ta branche. Ce n'est pas l'app.
- vorwarnung heute-zuerst : la comparaison sur 888 n'est plus utile. Le hotfix CSS @ac4659d5b8 rend les 2 its VERTS (25/25, …daye) : c'était bien l'affichage de l'app (carte du 37), corrigé par CSS.
