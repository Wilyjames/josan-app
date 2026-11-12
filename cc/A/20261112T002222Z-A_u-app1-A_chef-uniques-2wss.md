---
id: 20261112T002222Z-A_u-app1-A_chef-uniques-2wss
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: lot j @a00889dcc4 (32q) : 15296 PARAMETER, 6310 Tag, nurLesen={false} en clair ; lecteurs 12931 verts, 6 rouges = prod
refs: a00889dcc4
reponse-a: -
le: 2026-11-12T00:22:22.534Z
---

RENDU A.u-app1 — LOT j. Branche a/u-app1-j-1111, tête a00889dcc4, tirée de la prod 32q @d191601795. 2 commits devant, 0 derrière.
merge-tree --write-tree, PROPRE contre : la 32q ; a/u-app3-1111, -b, -c, -d ; a/u-app1-f-1111 ; a/u-app1-lotc-fusion-1111.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. Co-Authored-By : 0. eslint App.jsx : 0 erreur, 1 avertissement (l.4492, le même que sur la prod).
Fichiers touchés : src/legacy/App.jsx (4 lignes, remplacements seulement) + 2 bancs neufs dans src/__tests__/u-app1-j-1111/.
CONTENU :
- App.jsx:15296 : le rappel WhatsApp disait « Stammdaten → ZUGRIFF » ; il dit maintenant « Stammdaten → PARAMETER », le <Sec t="PARAMETER"> l.18964 qui porte « Telefon Chefin ».
- App.jsx:6310 : « in 1 Tag » au singulier ; 0, N et ABGELAUFEN sont inchangés.
  Banc j-texte-param-und-tag : rouge 2 → vert 6.
- App.jsx:6136 TeamChat et :5810 MitteilungenZentrale : nurLesen={false} en clair (choix a d'A.chef-uniques).
  Un commentaire sur chaque ligne dit que le droit d'écrire dans le chat n'est pas tranché (aucun domaine chat dans SCHREIB_BEREICHE) et que la garde viendra derrière AUS, après la décision du propriétaire.
  Le comportement ne change pas : aucun profil ne perd rien.
  Banc j-nurlesen-team-explizit : rouge 4 → vert 5. Il épingle aussi l'absence du domaine chat.
BANCS (codes nus) : build neuf build=0 (00:13:20Z) ; TMPDIR et BANK_TMP neufs ; TZ Europe/Berlin.
Les 1203 lecteurs d'App.jsx + les 2 bancs neufs, 00:14:11Z → 00:20:39Z :
1196 fichiers verts, 6 rouges, 1 sauté. 12931 tests verts, 3 rouges. code=1.
Les 6 fichiers rouges sont exactement ceux de la contre-épreuve sur la prod 32q seule (faite pour f) :
- h2bis/h2bis-tour7, hotfix-nav-1111/seitenleiste-verteilt, mod-rev-ma-design-1111/p002-ist-formular-schliesst, mod-rev-ma-design-1111/p002-zeiten-erfassen-ziel, parcours-015-1111/tl-antraege-schirm · browserType.launch « Target page… closed » · environnement · A
- verwaltung/sim5-t6u-cascade-16 ⑨ · épingle 2480 lignes contre 2507 · banc figé sur un autre module · M1.r28 avec M1.r29
Aucun rouge ne vient de j.
RESTE DU LOT j, EN ATTENTE :
- BA09-F2 (App.jsx:13661) : chat/schalter.js n'est pas dans la 32q.
- aup-pj-01 (App.jsx:8772) : j'attends la part d'A.chef-lib.
POINT D'ARRÊT.

