# RENDU A2 (train 39, défauts anciens) — Stammdaten master, 20 textes collés à 390 — M2.s-noms37, 14.11 01:58Z
Branche m2/a2-stamm-39-1114 @966de9f385 (base a/train39b-1113 @d420a94717), 2 commits, auteur M2.s-noms37 <m5@bus>, 0 ligne Co-Authored-By / Claude-Session.
- ea9f8f6514 BANC src/modules/stammdaten/__tests__/a2-stamm-karten-390.test.js (lit la source, sans navigateur) : ROUGE sur d420 (6 manques de forme carte, 21 cellules sans étiquette ; (c) CSS présent vert).
- 966de9f385 CORRECTIF src/modules/stammdaten/StammdatenSchirm.jsx, lignes REMPLACÉES (1305 → 1305, 20+/20-) : les 3 tableaux FUNKTIONEN, DOPPELFUNKTIONEN, KOMBINATIONEN passent en « table-scroll ts-karten » + « tbl tbl-karten » + data-lbl sur chaque <td> (modèle de la liste Mitarbeiter, même fichier). CSS : celui de styles.js (≤ 620 px), RIEN touché dans App.jsx / styles.js / roles.js / src/lib. Banc → VERT (3/3).
- Cause (confirmée par nav37 …7wb9) : ces 3 tableaux restaient en <table class="tbl"> à min-width:max-content dans leur section : à 390 leurs colonnes de droite sortent du bord intérieur droit de la carte (règle « kleber » de nav37). Les 20 = 13 « Nachweis (fest) » + 6 paires + « 302 SAS/BAE ».
- Effet : sous 620 px, une ligne = une carte (étiquette au-dessus de chaque valeur). Au-dessus de 620 px : tableau inchangé (les classes n'agissent qu'en media ≤ 620 px ; attributs data-lbl seuls en plus). Aucune donnée, aucun droit, aucune paie ; pas de clé (le rendu ne change que sur le défaut).

## Bancs
- Lecteurs complets d420a94717 → 966de9f385 (scripts/train/lecteurs-complets.mjs, = copie du bus M1.a2-ma) : 1634, md5 e49e75147576eac3ea1de5e9d943f0de (a2-lecteurs.txt).
- Propres (filtre-transitif --propres) : 1448 (a2-propres.txt, md5 3038e03f) — joués 1448/1448 (a2-joues-propres.txt, même md5), piège v2 @497c453ffc, 5 lots, maxWorkers=3, tentatives sortantes : 0 ×5. Tests 14 340 : 14 322 verts, 16 rouges, 2 sautés.
- Navigateur : 186 (a2-nav.txt, md5 9e17faa6) → M2.nav37 (pas joués ici).
- Rouges (9 fichiers), chacun rejoué SEUL sur 966d ET sur la base d420 :
  PRÉEXISTANTS (mêmes comptes sur d420) : lauf4/kontrollen ①⑦ (2), lauf4/leser-anker-poser ⑬ (1), lauf4/leser-anker ①③ (2), lauf4/liens ⑦⑧⑨ (3), lauf4/sceaux-morts-aucun-de-plus ② (1), lib/n297-…-abmelden ⑫ (1), diagnose/praefixliste-faellt-nicht-hinter-dem-code-zurueck (1).
  ATTENDUS (sha / HTML figés de la base T36, verts sur d420) : t36/e1-stammdaten-gleicher-text ① (sha du texte de la fonction) ; t36/e2-stammdaten-gleiches-dom master-voll / master-leer / master-demo / master-ziel (HTML +2090 octets = les data-lbl ; les 4 cas non-master restent égaux). Fixtures stammdaten-e1.json et stammdaten-e2.json NON régénérées (ordre chef-37 …yz2n : au montage, après A1 + A2).
  NEUF : 0.
## Reste
- Passe écran par nav37 / nav37b (master, Stammdaten, 390 et 1440, clair et sombre) : « kleber » de ces 3 sections doit tomber à 0 ; à 1440 rien ne doit bouger. Point à regarder : la dernière cellule vide des 13 lignes « Nachweis (fest) » porte data-lbl="" (bande vide possible dans la carte).
- + les 186 bancs navigateur.

## Après la fusion du 39 (chef-37 …he5q) — 14.11 03:50Z
- Tête m2/a2-stamm-39-1114 @a485d738d5 = 966de9f385 + merge a/train39b-1113 @bfb0ff2e17 (fusion PROPRE, 0 marqueur ; StammdatenSchirm.jsx inchangé côté train ; diff bfb0..a485 = mes 2 fichiers seuls ; App.jsx 22520, styles.js 21440, roles.js 1901 ; 0 signature).
- Lecteurs complets bfb0 → a485 : 1636 (md5 4d22a8cf, a2m-lecteurs.txt) ; propres 1449 (a2m-propres.txt), joués 1449/1449 (liste = joués), dist factice refait, piège v2, tentatives sortantes 0 ×5. Tests 14 366 : 14 347 verts, 16 rouges, 3 sautés.
- Rouges (11 fichiers), chacun rejoué SEUL sur a485 ET sur bfb0 :
  PRÉEXISTANTS (mêmes comptes sur bfb0) : sim5-a18-rechnungsausgang-v3-import (1), sim5-geld-meldung (1), lauf4/kontrollen ①⑦, lauf4/leser-anker-poser ⑬, lauf4/leser-anker ①③, lauf4/liens ⑦ (1, était 3 sur d420), lauf4/sceaux-morts ②, n297 ⑫, diagnose/praefixliste (1).
  ATTENDUS : t36/e1 ① et t36/e2 (4 cas master) — verts sur bfb0, rouges sur a485 = mon changement de DOM ; fixtures NON régénérées (au montage).
  NEUF : 0.
- nav37 joue l'écran et les 186 nav sur @a485d738d5 (…jtd2).
