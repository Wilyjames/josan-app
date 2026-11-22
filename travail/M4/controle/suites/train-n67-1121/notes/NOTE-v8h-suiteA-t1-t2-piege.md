# v8h · tranches 1/8, 2/8 et passe piège · suite-A (note écrite par M6 d'après son message de 01:52Z ; la fenêtre ne commite pas)
Tête 563ba21285, arbre 50ae4ee51760586c29dfb2355b22fffcc4c20232 aux trois passes. dist vidé, build aux adresses fausses vert, script du bus identique.
T1 : EXIT=1 · Test Files 1 failed | 1142 passed | 6 skipped (1149) · Tests 1 failed | 9787 passed | 3 expected fail | 72 skipped (9863).
- Rouge : phasec/f1-der-knopf-hing-an-keinem-draht ⑥ (double clic). VERT seul (7). Instable sous charge, déjà vu en v8f4 et v8g.
T2 : EXIT=1 · Test Files 3 failed | 1140 passed | 6 skipped (1149) · Tests 1 failed | 9852 passed | 33 skipped (9886).
- m2-s-chantier/komm-lesen-seite-pglite ③ (l.120, team_anforderungen fahrgemeinschaft : deux listes de 60 non égales). NOUVEAU par rapport à v8g. VERT seul (4). Rejeux en cours (3× sur v8h, 3× sur 71d1) et lecture de l'ordre du test.
- parcours-015-1111/tl-abwesenheiten-schirm et tl-antraege-schirm : garde de LANCEUR, rouges seuls ; leur verdict est la passe piège.
PIÈGE : EXIT=0 · 6 fichiers, 38 tests, 0 rouge, « tentatives sortantes : 0 ». Elle couvre les gardes p015 (T2, T3) et verw-c-sondes (T5).
Sautés : la liste habituelle (T1 : 6 fichiers entiers + 3 partiels ; T2 : 6 entiers + 1 partiel).

## Rejeux de komm-lesen-seite-pglite ③ (suite-A, 01:55Z)
- Sur 563ba21285, seul : 3/3 VERT. Sur 71d1beb295, seul : 3/3 VERT.
- Cause, lue dans le journal de T2 : un seul champ diffère, faelligkeit.rest_minuten, décalé d'1 minute (horloge réelle) entre la lecture entière et la lecture paginée. Le test neutralise « jetzt » (ohneZeit l.75), pas rest_minuten. Le tri nachId se fait sur le contenu ; les doublons sont contrôlés.
- Verdict M6 : instabilité préexistante du BANC, sans lien avec v8h. Correctif de banc (neutraliser rest_minuten ou figer l'horloge) pour M8, en v8i.
