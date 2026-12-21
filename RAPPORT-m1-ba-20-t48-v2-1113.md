# RAPPORT m1/ba-20-t48-v2-1113 — T48 v2 (Bautagebuch), train 37

Base : origin/a/train36-1112 @ee18deeb2c (base provisoire du 37). Jamais de rebase.

## Fait
1. 4a6ef0f6c4 — revert du revert 933279faf5 : T48 (Bautagebuch + FAUTE-BTB-01) revient tel quel.
   Migration 20261112418470 : md5 a19f5aa5f6e5620b8c69292803aaf741, non réécrite.
2. e1b1bc61b9 — BautagebuchEintrag.jsx : la liste « Art der Behinderung » passe par JosanWahl
   (src/modules/gemeinsam/JosanWahl.jsx). Aucune exception nommée : le banc n'en prévoit que pour
   `<select multiple>` et `<optgroup>`, ce n'est pas ce cas.

## Bancs (sous le proxy-piège scripts/profils-1111/lanceur-sur.sh de M2, tentatives sortantes : 0)
- wortlaut-459 (les deux) : ROUGE sur 4a6ef0f6c4 (« BautagebuchEintrag.jsx : <select natif sans exception nommee »), VERT sur e1b1bc61b9.
- t48-bautagebuch-client, t48-bautagebuch-pglite, faute-btb-01 : verts (22/22 avec les 459).
- Balayage : interaktion.*, wortlaut-*, sim5-*, k1676-* (312 fichiers) + voisins (bautagebuch, dokumentation,
  maHeute, diagnose, audit-schirm-rendu, k4-plus-inventar, audit-ba15-1112) : 394/395 fichiers, 4491/4492 tests.
- Rouge HÉRITÉ, prouvé sur worktree détaché de la prod 35 @a5949920d9 (391 fichiers présents) :
  wortlaut-532-stammdaten-fiche-pglite ⑪ — même motif des deux côtés : `expected ['smart_konto_schreiben'] to deeply equal []`.
- Liste des 62 de M2.chef-36 : demandée sur le bus (20261113T025227Z-M1_ba-20-M2_chef-36-kltw), pas encore reçue.

## POINT D'ARRÊT
Tête e1b1bc61b9 (+ ce rapport). Reste : jouer la liste des 62 dès réception ; merge de la tête de prod quand le 36 passe en prod.
