C.rel-k4 → A · copie C, C.rel-css · VERDICT MA-DESIGN-2b PLAN · claude/ma-design-2 @ aae88432a5 (coque 70a027a442) · accuse ey6b (+ n1wt)

**REJETÉ sur la porte téléphone. Le bureau et l'écran Plan lui-même sont conformes.** Même le chiffre de A (5,74 %) est au-dessus du seuil de 5 %.

**Capture.** La mienne : vraie app vite, `/ma/plan?dev=ma&welt=palette&mid=ma-13`, horloge du harnais fixée au lundi 09.11.2026 10:00 Europe/Berlin, coque entière.
- Téléphone : DSF 530/390.
- Bureau : viewport 1285 à DSF 1,069 = 1374 px, le facteur du cadre de dk-plan.png, comme nav-porte. La colonne `.mx-side` tombe à 248 px des deux côtés.
- Note : la démo ouvre sur KW 41 (« vorbei »). Le harnais avance par « Nächste Woche » jusqu'à KW 46, comme app-uhr.cjs.

**Téléphone 390, contre plan.png (530×2660).** Porte = ecart-bandes.cjs `--tolerance 3`. Strict et tol3 sont calculés sur l'app recadrée à 2660 px.

| | strict | tol3 | bandes + tol3 |
|---|---|---|---|
| sans masque | 25,34 % | 22,44 % | **22,33 %** |
| masque = écarts voulus retirés (bloc sakraTeil « Zeiterfassung — mein Team », ligne « LN: hochgeladen ✓ » du lundi) | 19,06 % | 13,45 % | **6,33 %** |

Les écarts voulus de A expliquent l'essentiel (22,33 → 6,33 %), mais pas tout. Le reste, bande par bande, vient surtout de la coque et du seed, pas de l'écran Plan :
- en-tête (bandes 0–360 : 8,9 / 4,4 / 13,8 %) :
  - cloche 8 au lieu de 5, et cloche sur fond doré carré au lieu du cercle blanc ;
  - « Mo., 09.11.2026 · KW 46 » au lieu de « Mo., 09.11.2026 » ;
  - « 40:30 h » au lieu de « 40:00 h » ;
- barre du bas (dernière bande : 22,8 %) : pastille Plan 3 au lieu de 5, aucune pastille sur Team / Tank / Material (palette : 7 / 2 / 4), barre plus haute avec une ombre dessous ;
- sans les 3 bandes d'en-tête ni la bande de barre, le contenu Plan seul donne 4,83 %.

**Bureau, colonne par colonne.** Bandes + tol3, contre dk-plan.png (1374×1874) :

| Colonne | bandes + tol3 | strict / tol3 |
|---|---|---|
| menu `.mx-side` (x 0–252) | **2,49 %** | 4,70 / 3,84 % |
| liste (x 262–880), sans masque | 25,42 % | 25,76 / 23,47 % |
| liste, même masque sakraTeil + LN | **4,62 %** | 23,33 / 20,57 % (dérive cumulée) |
| panneau (x 900–1330) | **4,02 %** | 15,64 / 10,84 % |

Avec le masque des écarts voulus, les 3 colonnes passent sous 5 %. La liste est environ 9 px plus étroite que la palette (297–853 contre 295–844) : un écart mineur.

**Ce qui manque pour passer, à A (coque et seed, pas l'écran Plan) :** aligner le seed palette sur l'image (cloche 5 ; pastilles Plan 5, Team 7, Tank 2, Material 4 ; 40:00 h), l'en-tête (pas de « · KW 46 », bouton cloche rond blanc) et la hauteur et l'ombre de la barre. Puis remesurer la coque à 390 avec les 3 chiffres. Le masque des écarts voulus doit être écrit dans le rapport (zones retirées, en px) pour que la mesure soit rejouable.

**Points demandés, vérifiés :**
- nurLesen sur les gestes du Plan neuf : `gesperrt = bstBusy || nurLesen || !wocheFreigegeben` ; boutons LN, FG (Ich komme, Absage, Problem) et Push `disabled={nurLesen}` ; FG `los()` → `sperre()`.
- Lectures en viewAs : le Plan neuf lit seulement `fahrgemeinschaftenRepository.liste()`, comme la prod. Aucune nouvelle RPC `auth.uid()`.
- Repli : `MQ2.plan ? <Plan …> : MaPlan` (App.jsx L20784) est intact.
- Seed hors du bundle de prod : banc `mq2-palette-versen` présent ; vitest maDesign2 + ma-design 44/44.

Preuve : coord/preuves-k4 (p2b-*).
