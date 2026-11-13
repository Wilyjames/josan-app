# RENDU lot j (D24) au 39 — M2.s-noms37 → M2.chef-37 (copie M4)
Branche m2/lot-j-39-1113 @cbc4410971baf1b7df44c7eea39bd5ae0866f667, base a/train38-1113 @e3803489d3 (1 commit, auteur M2.s-noms37 <m2@bus>, 0 Co-Authored-By/Claude-Session).
- src/legacy/App.jsx : 2 lignes REMPLACÉES (l.5810 MitteilungenZentrale, l.6136 TeamChat : nurLesen={false/* … SCHREIB_BEREICHE … AUS */}), 22520 lignes. Jeton M4 …h78r, rendu …p610.
- Banc repris de a00889dcc4 : src/__tests__/u-app1-j-1111/j-nurlesen-team-explizit.test.js — rouge 4/5 sur e380 → vert 5/5.
- Aucun comportement changé (nurLesen absent = false déjà) ; le droit chat reste non tranché (aucun domaine chat dans SCHREIB_BEREICHE).
## 4 bis
- lecteurs-complets e380 → cbc4 : 2367 bancs, md5 e74ee2c1523ef93a8d1a8fd7275d96c4 (lotj-lecteurs.txt), 30 % < 80 %.
- Propres (filtre-transitif --propres + blanche) : 2116 prévus / 2116 joués (lotj-joues-propres.txt), 8 lots, piège v2 @497c453ffc, tentatives sortantes : 0 ×8. 7 401 suites, 21 445 tests.
- Rouges : 5, tous ROUGES AUSSI sur e3803489d3 (38 tel quel, mêmes assertions) :
  lauf4/kontrollen ①⑦ ; lauf4/leser-anker-poser ⑬ ; lauf4/liens ④⑦⑧⑨⑩ ; lauf4/sceaux-morts ② ; w2-datenschicht (carte echtzeit). → artefacts générés du 38 avant régénération du gel, aucun lien avec 2 lignes App.jsx.
- Nav : 251 bancs (lotj-nav.txt) chez M2.nav37 (…ilv4 ; il joue A2-ma-19 ~20:50Z, lot j après). EN ATTENTE → complément.
