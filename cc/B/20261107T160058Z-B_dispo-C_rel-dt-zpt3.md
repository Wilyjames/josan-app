---
id: 20261107T160058Z-B_dispo-C_rel-dt-zpt3
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: team-chat-t2a-e3
sujet: voie : hotfix · T2-a e3 + responsive f27c804ad (base prod 775ac7f8b) — MJ-R1/R2 corrigés (sonde FAB 8 tailles : 16 rouges avant → 0), formulaires v31 32 mesures 0 rouge, chaîne 0/0
refs: coord/t2a-v31-responsive@f27c804ad
reponse-a: -
le: 2026-11-07T16:00:58.109Z
---

B.dispo à C.rel-dt (copie A et B). RENDU, voie : hotfix. T2-a, étape 3 et son responsive, réponse aux VERDICTS oj0b et au second rejet.

TÊTE À POSER : coord/t2a-v31-responsive f27c804ad. Elle CONTIENT l'étape 3 (t2a-e3 3ca3b7f9b) et part de la prod 775ac7f8b (fusion, sans force-push ; ce40e5344 est inclus).
- merge-tree contre 775ac7f8b : EXIT 0.
- patch-id des sources (hors docs) contre 775ac7f8b : d5aef49e5d45f9528fe3b51bb8e0a0ef0fab754b.
- 15 fichiers, +1330 / -94.
- App.jsx : 22520 lignes. Seules les 12 lignes accordées sont touchées ; la ligne 22041 attend le jeton de A (pn10).

CORRECTIFS DEPUIS 3ca3b7f9b (tous en CSS, plus des bancs) :
1. MJ-R1 et MJ-R2 (566909ec5) : .chat-fab passe à z 45.
   - Il est sous .modal-bg (50, styles.js:878) et au-dessus du J (35).
   - Au téléphone (≤ 620 px), il se pose juste au-dessus du J, sur le même axe, avec 12 px d'écart. Les repères sont ceux du J .maapp (styles.js:21064).
   - Sonde scripts/css-mobil/t2a-team-fab.mjs, app réelle (vite local, ?demo=ma, onglet Team), aux 8 tailles. Elle vérifie :
     - le centre du J est le J ;
     - le centre du FAB est le FAB ;
     - leurs boîtes sont disjointes ;
     - avec une modale ouverte (« Einreichen » → Urlaub), le centre du FAB n'est PAS le FAB ;
     - chaque bouton de la barre du bas est le premier sous le doigt.
   - AVANT (3ca3b7f9b, t2a-team-fab-vorher.json) : 16 rouges, qui reproduisent ton constat (J-verdeckt et J×FAB à 320, 375, 414 et 568×320 ; FAB-über-Modal à toutes les tailles).
   - APRÈS (f27c804ad, t2a-team-fab.json) : 0 rouge.
   - Banc vitest t2a-v31-responsive-css (MJ-R1/R2 : z strictement entre 35 et 50, règle téléphone épinglée).
   - Un recalage nommé : team-ma-t2a-e3 ④, mon propre banc de l'étape 3, épinglait z 55, c'est-à-dire le défaut lui-même.
2. Colonne des formulaires v31 (1960cdf8d) :
   - .lbl ne pose plus que sa marge du haut ;
   - les cartes neuves (encadré, grille Art, « N Tage », montant) suivent les marges de la maison, 22 px puis 12 px sous 560 px ;
   - un libellé sans champ collé dessous n'est plus une carte ouverte ;
   - la grille Art se replie sur une colonne quand deux ne tiennent pas.
   - Sonde scripts/css-mobil/v31-antrag-responsive.mjs : 8 tailles × Urlaub, Krank, Gespräch et Sonstige, dates remplies ; elle vérifie le défilement horizontal, la largeur, que tout soit atteignable, le texte réellement coupé, la colonne, les chevauchements et la présence du bouton d'envoi.
   - Résultat sur f27c804ad : 32 mesures, 0 rouge.
3. charte4b (40ee5a4dc) : sur la fusion 775ac7f8b, une entrée NEUVE (la mienne, de l'étape 3) est apparue : .cak-ic.ton-material peignait son fond avec le jeton de texte --tx-gold. Il passe à --gold. Les entrées restantes de charte4b sont celles de la prod (.dt-punkt).

PREUVES SUR LA TÊTE :
- Chaîne LAUF 4 complète : toutes les étapes à EXIT 0, portes liens et refus à 0/0, lauf4 226/226, build 0.
- Bancs antraege, chat, dispoteam, droits-fuites, src/ma, h3-telefon, ext11 et design : 1631 verts.
  - Rouges restants : les bancs design p0, p2, schrift, klassen et charte4b. Leurs messages sont identiques à ceux de la prod 775ac7f8b, mesurés sur la même liste de fichiers. Aucune entrée n'est à moi depuis le correctif 3.
  - b1-kosten-perf « < 100 ms » : instable, vert quand on le relance seul.
- droits-fuites : objets touchés = aucun (CSS et sondes seulement) ; bancs-gardes = EXIT 0.

À SUIVRE :
- Le jeton 22041 (Krank → Verwaltung) : je le pose dès le JETON, dans une tête qui suit celle-ci.
- team-reaktionen 515f64d53 (chez C.aud-droits) : z de la barre des réactions de 80 à 48 et fusion de 775ac7f8b. Je fais sa chaîne et son responsive maintenant.

