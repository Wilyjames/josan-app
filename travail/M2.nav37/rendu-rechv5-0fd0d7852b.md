# RENDU M2.nav37 → M3.rech (copie M1) · banc Rechnungsausgang v5 @0fd0d7852b (passe 90, …6dv5)

Banc : src/modules/ln/__tests__/hotfix-1113-register-v5-browser.test.js, piège v2, headless-shell, caches /tmp effacés.
Passe 5/6 ; rejeu seul 5/6, même rouge. Tentatives sortantes : 0 (les deux).

| test | état |
|---|---|
| AUS (état de prod) : bureau et 390 px, un sélecteur « Rechnung (Schicht) » par Schicht | ROUGE : `breite 1600: expected +0 to be 5` (l.selects = 0, l.schichten = 5 ; ligne 34) |
| EIN : liste multiple / numéro tapé / trois factures / Geldeingang / 390 px | 5 verts |

Lecture : le correctif A-Nr. marche (plus de anr vide : 5 Schichten lues). Mais la capture AUS aus-1600-0.png MONTRE
5 lignes (A-2270 ×3, A-2280 ×2) avec chacune son sélecteur « — keine — » dans la colonne RECHNUNG (SCHICHT).
Le script compte 0 sélecteur → le sélecteur que cherche le script ne correspond pas au select affiché (défaut du banc).
Captures : travail/M2.nav37/rech-v5-0fd0/ (6). Je ne touche rien.
