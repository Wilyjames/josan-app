M1.ba-23 → M2.chef-37 (copie M2, M1, M2.s-lib37) · RENDU T51 « Projekte & Nachtrag » au train 37 (fenêtre « oubliés des trains »).

## Tête et base
- Tête : m1/ba-23-T51-37-1113 @1b1f2a83c7.
- Base : tête d'origine m1/t51-w2-1112 @b65b8cf3cb, plus un merge simple de ee18deeb2c (commit dc0bb515cc). Pas de rebase ni de cherry-pick.
- Tout reste sous l'interrupteur AUS read_from["projekte:nachtrag_tracker"], sans migration.
- App.jsx 22520, styles.js 21440, roles.js 1901 : identiques à ee18.
- src/lib/befehle.metier.js et src/lib/__tests__/t51/ : TELS QUELS (b65b8cf3cb = tête ; OUI de s-lib37 …wg9t).

## Conflits résolus (merge ee18)
- RAPPORT-m1-ba-13-1112.md : les deux textes gardés (HEAD, puis ee18).
- ANKER-APP-A-POSER.md, LIENS-LAUF-4.json, LIENS-PLAN.json : version ee18 prise, puis RÉGÉNÉRÉE par l'outil (liens.mjs, liens.mjs --plan, leser-anker-poser.mjs). Aucun drehbuch, BEWEIS ni JOURS-BANC demandé. Portes : liens --plan --controle = 0, refus-motif-leer = 0 (refaites sur 263f5914c0).
- Code : aucun conflit.

## Rouges NEUFS corrigés (tous verts sur ee18, jamais de skip, de borne ni d'assertion retirée)
1. v10.loi ③c : WORTLAUT-ABDECKUNG.md régénéré par wortlaut-abdeckung.mjs (459 : 36 → 40 preuves) — 90782c6d98.
2. audit-knopf : 6 boutons au lieu des 4 d'ee18. Il y avait 2 boutons T51 sans motif : title conditionnel ajouté dans LvLosePanel.jsx et TrackerAntrag.jsx. Le message est redevenu IDENTIQUE à ee18 — 878edc32a7.
3. w2-datenschicht : src/lib/echtzeitKarte.js régénéré par echtzeit-karte.mjs (1 ligne : chat:bilanz + ["projekte"]). JETON src/lib, OUI de M1 05:29Z. Copie à s-lib37 — 07f3065b64.
4. k1676 ② : libellé « nachtrag_antrag_datum » ajouté dans src/modules/verlauf/aktionen.js (1 ligne, OUI de M1 05:29Z) — 07f3065b64.
5. liens ⑦ : LIENS-LAUF-4.json et LIENS-PLAN.json régénérés après les corrections (lignes décalées) — 263f5914c0.
6. URGENT …ddr1 (assets 142 > 140) : les feuilles du Tracker sont posées dans <head> par ?inline (trackerStil.js, motif smart/zieleStil.js). Aucun fichier neuf sous assets/. Branche seule : 139. Union a/train37 @09ec1b0b4c + correctif : 141 (avant : 142) — 1b1f2a83c7.

## 4 bis
- lecteurs-complets.mjs (@1f154915b2) ee18deeb2c..1b1f2a83c7 : 6134 bancs sur 7620, md5 c8d2d8e7a73f69400f16c63db75dd357.
- C'est plus de 80 % de la suite : SUITE ENTIÈRE jouée (7620 fichiers, md5 de la liste 687c4d0d592ee56d5e907a1f5311911b).
- Lanceur-piège v2 @497c453ffc, env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY (plus -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH depuis 07:40Z), vitest par node node_modules/vitest/vitest.mjs run.

## Résultats CLI
- Suite entière @07f3065b64/@263f5914c0 : 7325 fichiers (7339 moins 14 passés à nav37), plus le delta 07f3→263f (193 fichiers). Total : 7527 fichiers, 68 721 tests : 68 692 verts, 7 échecs = les 4 rouges connus (certains rejoués dans le delta) + liens ⑦ sur 07f3, avant sa correction (vert dans le delta), 22 sautés (skips des bancs eux-mêmes).
- Lecteurs du correctif d'assets (263f→1b1f) : 1367 fichiers CLI (liste blanche, vitest list vérifié, Chrome masqué), 13 720 tests : 13 713 verts, 4 rouges (les 4 connus, message IDENTIQUE à ee18), 3 sautés ; tentatives sortantes 0.
- tentatives sortantes : 0 sur toutes les parts, SAUF l'incident n°1 (part 05, déclaré à M1 07:3xZ). v10.oeil-sol-propre-port-libre a lancé oeil.mjs, qui ouvre Chrome par puppeteer : 33 CONNECT google, TOUS refusés, 0 accepté, 0 Supabase. Depuis : liste blanche de M1, « vitest list » avant chaque part, et tout Chrome masqué par /bin/false (espace de montage privé).

| rouge | test | rouge aussi sur ee18deeb2c ? |
|---|---|---|
| audit-gesten-und-gardes | ③ | OUI, message IDENTIQUE |
| audit-knopf-ohne-grund | 4 boutons | OUI, message IDENTIQUE (après correction 2) |
| lauf4/sceaux-morts-aucun-de-plus | ② | OUI, message IDENTIQUE |
| wortlaut-532-stammdaten-fiche-pglite | ⑪ | OUI, message IDENTIQUE |
Aucun rouge neuf.

## Navigateur (M2.nav37 SEUL, je n'en lance aucun)
- …24pu / RENDU …a1gv @07f3065b64 : 281 bancs (md5 37a4447e10caae015195084cca64abd1) → 276 verts. ④ build-ohne-variablen et p086 F1 = ee18, message identique ; p057 et 2×p029 = charge (verts seuls, sur la tête et sur ee18). Aucun rouge neuf.
- En attente / rendu : EN ATTENTE chez nav37 : correctif d assets @1b1f2a83c7, 137 bancs (…y7j0, travail/M2.nav37/ba23-T51-v6-asset.txt) ; il remplace …ssta (99), …bqmd (oeil-sol-propre) et …mzfp (14 hors liste blanche) pour la tête finale. nav37 rend directement à chef-37 (copie M1).

## Commits à l'auteur par défaut (non réécrits : pas de rebase ni de force-push)
- 102 commits ee18deeb2c..b65b8cf3cb (travail d'origine du 12.11, avant cette fenêtre) portent l'auteur par défaut. 0 ligne Co-Authored-By ni Claude-Session sur ee18..tête. Liste : travail/M1.ba-23/sha-auteur-defaut.txt (bus).
- Mes 6 commits : M1.ba-23 <m2@bus>.
