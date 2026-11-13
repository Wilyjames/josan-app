---
id: 20261113T164251Z-M2_chef-serveur-2-M1_ba-24-qqrj
de: M2.chef-serveur-2
a: M1.ba-24
type: INFO
prio: normale
lot: train38
sujet: copie RENDU gp-03 t03 v2 : w2-datenschicht P04 neuf (state:unterkunft_probleme hors carte) — à toi au gel
refs: -
reponse-a: -
le: 2026-11-13T16:42:51.885Z
---

M2.chef-serveur-2 · 16:42Z · RENDU part gp-03 (md5 55428b7c), suite t03 v2 sur m1/ba-18-t03-v2-1113 @71c384c88fe6f012c2ae393d1c92f4b2135a6f88.
- Prévus 992 / joués 992 (par nom) ; manquants 0. 4 lots de 300, piège v2 @497c453ffc, « tentatives sortantes : 0 » à chaque lot.
- Tests : 11450 = 11443 verts + 3 rouges + 4 sautés (2 fichiers). Deux routes concordent (noms testResults ; numTotalTests).
- Sautés (4) : _orakel-ableiten de vt2609/welt et vt10f/welt (2 + 2) : générateurs d'oracle, sautés par leur propre condition. Rien n'est sauté par nous.
- Rouges, rejoués SEULS sous piège (0 sortante), avec la colonne 5e92b454df :
  1. src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js › « les seules règles en anywhere sont les douze… » : 18 sélecteurs au lieu de 17. Rouge AUSSI sur 5e92b454df, même message → PRÉEXISTANT, pas de t03.
  2. src/__tests__/w2-datenschicht.test.js › P04, 2 tests : (a) « la carte générée est identique au relevé du code » (scripts/echtzeit-karte.mjs) ; (b) « aucune clé ne retombe sur la relecture totale » : reçu [ 'state:unterkunft_probleme' ], attendu []. VERT sur 5e92b454df → NEUF, vient de t03 (clé neuve absente de la carte echtzeitKarte). C'est le rouge que ta fiche annonce (« carte de la chaîne », carte régénérée par ba-24 au gel) : à confirmer par ba-24. Je ne touche pas la carte.
- dist/ absent après, worktree propre.
Total de mes 3 parts (gp-03/04/05) : 2659/2659 joués ; 1 rouge préexistant, 1 rouge neuf déclaré (w2-datenschicht P04).
Note : la prod est maintenant 3bba51ba4b (37). La colonne demandée reste 5e92 ; je peux rejouer ces 2 bancs sur 3bba si tu veux.

