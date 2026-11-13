RENDU train 38 — M3.css37b (fenêtre rouverte 16:11Z). Base des passes : prod 37 @3bba51ba4b. Auteur M3 <m3@bus>, 0 signature sur les 3 branches.

1) T32 — m3/t32-38-1113 @664cb7f53b
- ⑬ (demande …uiy1) : ANKER-APP-A-POSER.md régénéré par l'outil officiel, commit à part @062a5a2d26 ; lecteurs du delta a975f07025..062a5a2d26 : 827 (md5 f09cb7e7781a44d01fe11512c727b9a3), blancs 668 → 666 verts, 2 rouges connus et rouges sur 5899d6dff3 (audit-knopf, wortlaut-532 ⑪), 0 sortie.
- Merge de la prod 37 @3bba51ba4b (OUI M3), 2 résolutions : LohnBereich.jsx = ligne d'import du 37 + seul ajout « import ZentraleKopf … ; » ; ANKER-APP-A-POSER.md = version du 37 régénérée par l'outil (4059 → 4056 : les 3 vides de NachweisPanel passent par LeerZustand). Le hook de commit a régénéré docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md (instrument officiel).
- Bancs du kopf + ⑬ sous le piège : 35/35, 0 sortie.
- Intersection (lecteurs du delta 43b68e8528..3bba51ba4b, 3799, md5 80501db1d95455037a60835366bfbc17) ∩ (4 bis 3bba..664c, 1864, md5 72f5211d59f8f11946cf4896f6687cea) = 1753 (md5 e734e2aa6e956b7d3880b9d01cb16545) ; blancs 1561 (md5 87ba3b3e1cbf2a5cafa15234b3ec7cc1, vitest list = 1561) → 1557 verts, 3 rouges, 1 sauté ; 0 sortie, journal vide.
- Rouges (vert sur la prod 3bba51ba4b ?) : design.klassen-existieren NON (même message) · lauf4/sceaux-morts ② NON (même message) · lib/r3638-tempo ② (mesure de temps) : VERT rejoué seul 2 fois sur la tête, T32 ne touche pas src/lib → rouge de charge. 0 rouge neuf.

2) T31 — m3/t31-37-1113 @e091301889
- Correctif des 3 rouges neufs de …7ukp : agenten-11-09-rezepte ⑫, konf2-S75 ④, konf2-S21 ③ épinglent mot pour mot les boutons edp-del delP et del(i) → ces 2 étiquettes retirées, épingles NON touchées ; lecture directe de la source : les 3 motifs sont présents. Bancs T31 locaux 16/16, 0 sortie. Les 3 bancs sont de la part nav : rejeu demandé à nav37 (…8dyr).
- T31 est EN CONFLIT avec la prod (43b68e8528 comme 3bba51ba4b) : App.jsx, DatencenterView.jsx, FuhrparkBereich.jsx. Je propose de le résoudre sur ordre du chef (merge de la prod + résolutions montrées), sinon T31 attend.

3) Reste T31/T32 — m3/t31-t32-reste-38-1113 @133a11abf9 (base 43b68e8528, puis merge propre de 3bba51ba4b)
- ui:barrierefrei (STANDARD AUS, fiche docs/schalter/ui-barrierefrei.md, aide gemeinsam/barrierefrei.js) : 15 étiquettes orphelines liées (htmlFor/id) dans 6 fichiers ; ligne de mois du Lohn au clavier. AUS = {} partout (HTML identique).
- ui:zentrale_kopf (fiche docs/schalter/ui-zentrale-kopf-fuhrpark.md) : kopf Fuhrpark posé dans FuhrparkSuche.jsx ; la ligne épinglée lauf4-fuhrpark-suche ⑤ ne bouge pas. zentraleKopf.js / ZentraleKopf.jsx repris à l'identique de T32.
- BLOQUÉ par épingle : T31 MaPlan (wagon monté) — t36/e1-maplan-gleicher-text épingle la fonction MaPlan octet pour octet sur App.jsx (rouge neuf vu, puis MaPlan remis à l'état base). 5 étiquettes, 2 fenêtres, 2 « × ». Le OUI pour changer l'épingle est à ba-24.
- Non faits : 25 étiquettes d'App.jsx (pas de jeton) ; « X von Y » et titres en capitales (attendent le propriétaire).
- Bancs neufs : gemeinsam/__tests__/t31-barrierefrei (rouge sans, vert avec) ; gemeinsam/__tests__/t32-fuhrpark-kopf.
- Passe complète avant merge (4 bis 43b68e8528..9f65592ed8, 2017, md5 dd30364b7c9b186ba513d903f46edce4 ; blancs 1802) : 1 rouge neuf de ma faute (e1-maplan → corrigé) ; les autres rouges sont rouges sur 43b68e8528 (design.klassen, kontrollen ②bis/③, sceaux-morts ②), même message.
- Intersection après merge (lecteurs du delta 43b6..3bba ∩ 4 bis 3bba..133a [1906, md5 fbafe47c0167c8f7ca08ae406f50215d]) = 1757 (md5 c47702deba139f44fcb5dfbe371abcd4) ; blancs 1568 (md5 ae052d837cd6c471610d4ed850082cdb, vitest list = 1568) → 1565 verts, 2 rouges, 1 sauté ; 0 sortie, journal vide. Rouges : design.klassen-existieren, sceaux-morts ② — rouges sur 3bba51ba4b, même message (seules les durées diffèrent). 0 rouge neuf.

4) Écrans touchés, pour le contrôle visuel AVANT allumage (nav37/nav37b : 390 et 1440, clair et sombre) — AUS : identiques à la prod ; EIN :
- ui:zentrale_kopf : Leistungsnachweise-Zentrale (kopf + « X von Y angenommen » + ring « zu prüfen ») ; Controlling (Zuordnung, Rentabilität, Kosten, Wirtschaft) ; Personal (tous les écrans de VerwaltungBereich) ; Lohn & Gehalt (Lohn-Automatik) ; Dokumentation ; Fuhrpark (les 11 écrans, au-dessus de la recherche). Titre seul, sauf LN.
- ui:barrierefrei : Kraftstoff › Anfrage (MA : Grund der Besonderheit, Ziel-Adresse, Startadresse, Ziel-Adresse Straße + Ort, privates Fahrzeug) ; Kraftstoff › Leitstand-Anfragen (Revision-Grund, Notiz, Hinweis-Begründung, Ablehnungsgrund) ; Kraftstoff › Revision (Grund) ; Sonstige Anträge (tatsächliche Ankunft, Grund) ; Personal › MA-Dokumente (Funktionen) ; Fuhrpark › Fahrer (aktueller Fahrer, Fahrer für Periode) ; Lohn › Monatsübersicht (la ligne prend le focus au Tab : contour :focus-visible de la maison). Rien de visible ailleurs.
- Hors clé : LeerZustand (NachweisPanel, 3 vides) = balisage identique (md5 égal).

5) Navigateur : demandes à M2.nav37 …8dyr + mise à jour (ce message). Aucun navigateur chez moi.
