lot-00 : 5371 verts / 2 rouges / 1 sauté ; 0 tentative sortante
  audit-gesten-und-gardes ③ — rouge base ee18 OUI, prod a594 OUI → préexistant
  audit-knopf-ohne-grund — rouge base OUI, prod OUI → préexistant (déclaré 00:58Z)
c4 @a003fc2f80 (worktree wt-c4) : 10 fichiers, 16 occ. ; 42 lecteurs à rejouer après les lots
lot-01 : 5642 verts / 0 rouge ; 0 tentative sortante
colonne prod = ee18deeb2c (signal M2 03:48Z) ; les rejeux faits sur wt-base valent colonne prod
lot-02 : 5404 verts / 3 rouges / 4 sautés ; 0 tentative sortante
  lauf4/banc-vergleich ② — rouge sur ee18 (prod) OUI → préexistant
  lauf4/sceaux-morts-aucun-de-plus ② — rouge sur ee18 OUI → préexistant (déjà rouge AVANT dans v3b)
  lot-f-lesen-1111/datei-kopf-pglite ④ GEWINN — vert sur ee18 ; vert 2/2 SEUL sur la tête → instable sous charge (fichier non touché), à rejouer en fin
lot-03 : 3993 verts / 2 rouges / 12 sautés ; 0 tentative sortante
  n486 ④ — rouge sur ee18 (prod) OUI → préexistant (hérité du lanceur, déjà signalé par M1.ba-02)
  m2-s-komm/lot4-dispo-gruppe-seit-pglite (mesure ×2) — vert sur ee18 ; vert SEUL sur la tête → instable sous charge (fichier non touché), à rejouer en fin
lot-04 : 3055 verts / 0 rouge ; 0 tentative sortante
lot-05 : 7410 verts / 1 rouge / 4 sautés ; 0 tentative sortante
  t36/e1-stammdaten-gleicher-text ① sha — VERT sur ee18 (prod), ROUGE sur la tête → ROUGE NEUF, causé par @1daeb06d4e :
    13 mots changés dans src/modules/stammdaten/StammdatenSchirm.jsx, tous « prénom du propriétaire → Proprietaire » (commentaires), rien d'autre (word-diff vérifié).
    Le banc compare le sha du texte de la fonction à la fixture fixtures/stammdaten-e1.json (texte d'App.jsx @d819f17877). L'autre test (aufloesung) est vert.
    BLOQUÉ : décision M1 — (a) StammdatenSchirm.jsx devient une exception (on remet ses 13 mots, comme kontrollen.mjs), ou (b) OUI écrit pour réécrire le sha de la fixture.
lot-06 : ARRÊTÉ à 04:48Z (relève), non fini. Lots 06 à 12 : NON LANCÉS.
lot-06 : 6224 verts / 1 rouge ; 0 tentative sortante (compte M1, @1f6aa2c056, lanceur v2)
  wortlaut-532-stammdaten-fiche-pglite ⑪ — rouge sur ee18 (prod) OUI → préexistant (rouge déclaré du 35, sous AUS)
lot-07 : 6533 verts / 0 rouge / 0 sautés ; 0 tentative sortante
lot-08 : 5483 verts / 0 rouge ; 0 tentative sortante
lot-09 : 5912 verts / 0 rouge ; 0 tentative sortante
lot-10 : 4626 verts / 0 rouge ; 0 tentative sortante
lot-11 : 5565 verts / 0 rouge ; 0 tentative sortante
lot-12 : 1567 verts / 0 rouge ; 0 tentative sortante
LOTS 06-12 FINIS (compte M1, @1f6aa2c056, lanceur v2 @497c453ffc, env -u CHROME_PATH).
@aaba581c00 : 50 lecteurs (StammdatenSchirm + t36/* + 42 c4, sans les 2 nav) 592 verts / 0 ; 2 instables rejoués seuls (maxWorkers=2) : 9 verts / 0. 0 tentative sortante.
Compte prénom du propriétaire sur @aaba581c00 hors supabase/migrations : 77 fichiers / 921 occ. = BEWEIS 37/456 + drehbuch 30/364 + ORAKEL 1/3 + exceptions 9 fichiers/98 (kontrollen.mjs 76, StammdatenSchirm 13, DispoChatFaeden 2, wortlaut-225 2, gate-sweep.json 1, nur-staging/20260924150000 1, APPLY-ALL-v2.sql 1, dispoteam/audio 1+1) ; ailleurs 0.
