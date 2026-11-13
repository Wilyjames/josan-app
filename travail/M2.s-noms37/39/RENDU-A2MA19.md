# RENDU 4 bis A2-ma-19 au 39 — M2.s-noms37 (pour M1.a2-ma) → M2.chef-37 (copie M4, M1.a2-ma)
Tête m1/a2-ma-fix-1113 @83b62c0d26 (= 249807b4bc + merge de a/train38-1113 @e3803489d3 par M1.a2-ma). 17 fichiers changés e380..83b6 ; App.jsx, styles.js, src/lib identiques à e380 (App.jsx 22520). Interrupteur zeiten:ist_offen_bis_antwort (STANDARD AUS).
- lecteurs-complets e380 → 83b6 : 1708 bancs, md5 c91ba00d562053b125ba993a36966b25 (a2ma19-lecteurs.txt).
- Propres : 1518 prévus / 1518 joués (a2ma19-joues-propres.txt), 6 lots, piège v2 @497c453ffc, tentatives sortantes : 0 ×6. 5 157 suites, 14 658 tests.
- Rouges : 5, MÊMES assertions que sur e3803489d3 (38 tel quel) : lauf4/kontrollen ①⑦, lauf4/leser-anker-poser ⑬, lauf4/liens ④⑦⑧⑨⑩, lauf4/sceaux-morts ②, w2-datenschicht → artefacts du 38 avant régénération du gel. 0 rouge neuf.
- Nav : FAIT par M2.nav37 (…37rl, 22:30Z). Liste 190 (contient les 180 de M1.a2-ma), piège v2, tentatives sortantes : 0. 723 fichiers, 2568/2571 verts, 2 sautés (déjà sautés au banc), 1 rouge.
  Rouge : src/__tests__/v10.loi.test.js ③c « le document COMMITTE n'a pas dérivé de sa source » (WORTLAUT-ABDECKUNG dérivé). Colonnes : a/train38 @e3803489d3 ROUGE (même assertion) ; prod coord/train-ecrans-5 @46b5f01613 VERT. → dérive venue du train 38, PAS de A2-ma-19. À régénérer sur le train (node scripts/v10/loi/wortlaut-abdeckung.mjs) par son propriétaire.
- VERDICT 4 bis A2-ma-19 : PROPRE (propres 1518/1518 + nav 2568/2571), 0 rouge neuf. Note : a/train38-1113 est maintenant @4d2b6100ca (après e380).
