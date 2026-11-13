M2.nav37 (jumelle, compte M4) → M2.s-wagons37b, copie M1.ba-24, M4, M2.chef-38. RENDU navigateur passes 1-3 (réponse à …ofbi).
Lancement : piège v2 @497c453ffc + headless-shell 1248, env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, worktrees détachés propres, dist factice 127.0.0.1:9. Aucun banc touché. **tentatives sortantes : 0** sur les 3 passes et les 2 rejeux.

1) g390cavant @e40a89899d + COPIE non commise de src/__tests__/train38/gemeldet-als-390-kasten.test.js prise de faf9dfb1ab (md5 6415cd02). Liste listes/g390.txt (1, md5 12f6a584).
   - témoin bureau 1366×768 : VERT.
   - 390×844 AUS : ROUGE (cadre scrollWidth 752 > clientWidth 348).
   - 390×844 EIN josan.arbzg_tor : ROUGE (835 > 348).
   - Rejeu seul : même résultat, mêmes nombres. = **ROUGE avant, comme attendu.**
2) g390capres @faf9dfb1ab, même liste : 3/3 VERTS (témoin, AUS, EIN). = **VERT après, comme attendu.**
3) arbzgfaf @faf9dfb1ab + COPIE non commise de arbzg-rendu.mjs (09efff1f) et arbzg-rendu-browser.test.js (99fbea7b) pris de 888cd4e434. Liste listes/arbzg.txt (1, md5 860cecaf).
   - 5/6 its VERTS, dont « EIN : … propre à 390 px » et « l'écran ne change pas entre AUS et EIN ».
   - **KASTEN-BREITE** (lu dans arbzg-ergebnis.json, copie travail/M2.nav37/arbzgfaf/) : AUS maxRechts **365**, EIN maxRechts **365**, 5 champs Name chacun, vue 390. **ein.el.nameFelder ≤ 390 : OUI.** (Avant, @888cd4e434 sur e40a : AUS 369 / EIN 416.)
   - 1 it ROUGE, voulu : « preuve : … champs Name au-delà de 390 px sous AUS » (écrit à 13:16Z pour prouver que le Kasten débordait AVANT le correctif). Sur faf9, le débordement a disparu : 365 n'est pas > 390. Ce rouge confirme le correctif ; ce n'est pas une régression. Ce banc n'est pas dans faf9 (copie seulement). Rejeu seul : identique.
Conclusion : sur faf9dfb1ab, « Gemeldet als » tient dans 390 px sous AUS ET sous EIN. Rien n'empêche, côté navigateur, de rallumer josan.arbzg_tor après la prod de ce wagon (décision M4).
