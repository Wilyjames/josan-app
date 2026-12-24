# C4-CSS-TOUT : tous les défauts de CSS de l'app (ordre du Chef, 23.12., 17:55)

Branche `c4/css-tout-1223`. Contient `c4/app-gesamt-1223` et h98 @ d585120c16f. Aucune clé, aucune migration, rien posé.

## PRÊT À RELIRE, lot 1 : @ 2489afd0931
Mesuré à 360, 390, 768 et 1440 avec des noms et des Baustellen très longs (inventés) ; 72 écrans du bureau regardés à l'image à 360.
Image, avant à gauche, après à droite : `inventaire/css-1223/css-tout-lot-1.jpg`.

| Où | Défaut | État |
|---|---|---|
| Material-QR | le nom de la Baustelle passait sous la pastille | FAIT |
| Toute l'app au téléphone | pastilles hautes de 44 alors qu'on ne les touche pas ; texte long dans un ovale | FAIT |
| Toute l'app au téléphone | double cadre autour des listes de choix, texte de deux lignes contre le bord | FAIT |
| Wochen-Übersicht | la colonne des noms cachait toutes les semaines | FAIT |
| Projekte | heures hors de leur case, flèche seule sur sa ligne | FAIT |
| Zahlen-Cockpit | le « € » seul à la ligne | FAIT |
| Kosten & Erlöse, Monat, Projektierung | barres épaisses entre les chiffres ; phrase écrasée par son bouton | FAIT |
| Anträge, Abwesenheiten, Durchführung | titre contre le bord de la carte, icône décrochée | FAIT |
| Lohn (automatisch) | flèche et numéro décrochés du titre | FAIT |
| Audit-Mappe | rangées du tableau très hautes | MIEUX : trois fois moins hautes, le tableau glisse encore |
| Showroom, WhatsApp, Tagesübersicht, Postfach, Assistent | noms coupés par « … » | FAIT |
| Mitarbeiter : Chat, Heute, Plan | Baustelle coupée à 768 ; prénom coupé à 390 | FAIT |
| Mitarbeiter : Stunden | Baustelle coupée | MIEUX : trois lignes au lieu de deux, le reste au toucher |
| Schulungen, Alle Aufgaben, Übergabe-Protokolle, PSA, Wochenplan | pastille décalée ou étirée, texte sans marge, mot cassé, croix seule | FAIT |
| Wochenplan, Digitaler Zwilling | gris trop pâles (2,89 et 3,17) | FAIT, à remesurer sur le Zwilling |

**Navigation** : ordre du Chef de 19:20 suivi. Le menu en deux colonnes est retiré ; sur `.side`, la barre du bas et l'ordre des entrées, aucune différence avec h98. Banc `navigation-1223` vert.

**Tests** : 334 fichiers, 2162 verts, 3 rouges, dans deux fichiers que ce lot ne touche pas : `css-start-schirme-1222` (une règle d'`auditmappe.laedt` absente de la feuille critique) et `hint-err-warn-paie` (2, compare des JSX). La suite entière n'a pas tourné ; aucun vrai téléphone.

## Reste
- 768 et 1440 : mesurés, pas encore regardés écran par écran.
- Pages qui sautent au chargement (carte du Zwilling), 43 écrans mesurés au-dessus de 0,1.
- Fenêtres ouvertes avec des textes longs.

## Lot 2 : longs noms au tableau (768) et au bureau (1440)

Branche `c4/css-tout-1223` @ 5ed679b3262 (dedans : h98 @ d585120c16f et app-gesamt @ 725577be7f3). Image : `inventaire/css-1223/css-tout-lot-2.jpg`.
72 écrans regardés à 768 et 72 à 1440, thème clair, avec de longs noms inventés.

Corrigé : noms entiers (Stundenlöhne, Stammdaten, Wochenbilanz, Lohn-Monat, Auto ↔ Mitarbeiter au bureau) ; pastilles longues sans coins ovales et statut entier (Rentabilität) ; titres du Material comme partout ; éléments qui se touchaient (Kosten & Erlöse, Kraftstoff, Schulungen, Speicher, Fahrgemeinschaft) ; liste « Ersatz » alignée à gauche ; « Tag zurücknehmen » sur une ligne ; phrase rouge du Plan (Mitarbeiter) à gauche ; boutons `.ja-btn` / `.ja-chip` à 44. Trois `!important` en moins : le plafond de 99 est tenu de nouveau.
Aucune règle sur le menu.

Tests : 2789 verts, 6 rouges. Les 6 mêmes sont rouges sur app-gesamt @ 725577be7f3 sans ce lot.

Reste : Datencenter (à 1440, la colonne « Von » est en partie sous les actions fixes ; il faut faire défiler) ; pages qui sautent au chargement (43 écrans) ; fenêtres ouvertes avec longs textes ; sombre et 390 à regarder pour le reste.

## Lot 3 : l'écran ne saute plus au chargement

`c4/css-tout-1223` @ 75b9bb27277. Tant que le bloc principal montre son squelette, les bandes du bas gardent leur place sans se montrer.
Saut mesuré à 390 (app ouverte, on change d'écran), avant → après : Audit-Mappe 0,75 → 0 ; Kosten-Zuordnung 0,52 → 0 ; Wirtschaft 0,57 → 0 ; Kostenmodell 0,57 → 0 ; Projekte 0,58 → 0,02 ; Rentabilität 0,55 → 0,01 ; Lohn (automatisch) 0,48 → 0,01 ; Verlauf 0,44 → 0. Au bureau, Lohn (automatisch) garde 0,32 et Wirtschaft 0,17.
Reste : Kosten & Erlöse 0,77 (la carte Zwilling arrive 1,5 s après et pousse le contenu ; `FinanzenWirtschaft` dans `zwillingRegler/verhalten`, fenêtre du Zwilling) ; Meine Aufgaben 0 à 0,6 selon le passage ; System-Health 0,28 ; les écrans à semaine 0,11 à 0,14 (la barre du haut grandit : pas touchée).
Tests : 749 verts, 3 rouges déjà présents sur app-gesamt.

## Lot 4 : fenêtres et longs noms (360 à 1440)

`c4/css-tout-1223` @ f8cf8cd816a (dedans : app-gesamt h99 @ 493e00334e5). Aucune clé, aucune migration.
Fenêtres ouvertes avec de longs textes : 1284 vues mesurées (390 et 1440, clair et sombre). 96 écrans regardés à 390 en sombre : lisibles.

Corrigé : Mitarbeiter, « Mein Zwilling » sur une colonne quand la place manque, boutons à 44 ; Mitarbeiter, « Zeiten » : un long nom reste dans sa carte ; Aufgaben : les filtres tiennent au téléphone ; réglage de la répartition (Zwilling) : la croix de fermeture à 44.

**Navigation** : `menueZentralen.js` est identique à h98. app-gesamt @ 493e00334e5 garde deux lignes du menu refusé par le Chef (`side-grp … display:contents!important`, venues de a391ff653fc) ; ce lot les retire. À ne pas remettre en fusionnant.
À savoir : h99 contient aussi la « place du milieu par profil » (`mobbarMitte1223.js`, C2-ROLLEN16), clé `nav:mitte_je_profil_1223` éteinte. L'allumer changerait la barre du bas : c'est au Chef de le dire.

Tests : 8232 verts, 8 rouges avant la fusion de h99, les 8 rouges aussi sans ce lot. Après la fusion : 859 verts, 2 rouges déjà connus (`css-start-schirme`, `r355`) ; la suite entière n'a pas été refaite après la fusion. Banc de navigation vert. Aucun vrai téléphone.

## Lot 5 : Datencenter, recherche, tablette

`c4/css-tout-1223` @ 68ba1a11afb. Image : `inventaire/css-1223/css-tout-lot-5.jpg`. Aucune clé, aucune migration, aucune règle sur le menu.
- Datencenter : au bureau (1440 à 1906), « Von », « Stand » et tous les boutons sont visibles sans glisser. À 768 le tableau glisse encore, mais on lit Kategorie, Dokument et Zuordnung.
- Recherche, moins de 768 : « Favoriten » et « Zuletzt geöffnet » ne touchent plus les bords.
- 768 : les quatre chiffres de « Alle Aufgaben » et « Koordination » sur une rangée ; les deux filtres de « Meine Aufgaben » côte à côte.
- `charte4b` était rouge depuis mon lot 2 (gris de la note « noch keine Rechnung ») et je ne l'avais pas vu : réparé.
- 768 en sombre : 96 écrans regardés, lisibles.

Tests : 4095 verts, 5 rouges, tous aussi rouges sur app-gesamt @ 493e00334e5 seul : `css-start-schirme`, `ma-karten-1222`, `n2-faden`, `hint-err-warn-paie` (2). Suite entière pas refaite.

## Lot 6 : trois écrans ne sautent plus au téléphone

`c4/css-spruenge-tel-1223` @ 99ea0224679 = `c4/app-css-buero-1223` @ b9c19b9046b + `c4/css-tout-1223` (lots 1 à 5) + ce lot.
Saut mesuré à 390, cinq passages, avant → après : Kosten & Erlöse 0,77 → 0,01 ; Meine Aufgaben 0,30 → 0 ; Mein digitaler Zwilling 0,41 → 0,06. Pendant la lecture, un écran de place au plus reste réservé (8 secondes au plus pour la carte de Kosten & Erlöse).
Vu à l'œil : les écrans chargés. L'image pendant le chargement n'a pas été prise.
Reste, pas touché : « Heute » du Mitarbeiter 0,26 et les écrans à semaine 0,11 à 0,14, car c'est l'en-tête qui change de hauteur (ordre : on n'y touche pas) ; System-Health 0,28 (Administrator seulement).
Tests : 5432 verts, 7 rouges, les 7 mêmes sur la branche de CSS-BUERO seule.

## Quality Manager à 360

`c4/qm-reste-1223` @ 8d7553b9e5e (remplace 8a97dc434f7). « 7 Rechnungen fehlen » dans le titre, « 7 ältere Wochen » devant le lieu, « 1 Fall » sur une ligne, bouton « Vorbereiten ». Image : `inventaire/css-1223/qm-360-rechnungen-fehlen.png` (texte exact posé dans une vraie ligne ; le monde inventé n'a pas ce cas, et les deux boutons du haut disent en vrai « Klären »). 1897 tests verts.

## Mitarbeiter à 360, avec les cartes en bas (24.12.)

Regardé sur `c4/h98-karten-unten-1223` @ 3038fb6c6af, long noms, thème clair : Heute, Plan, Stunden, Team, Tank, Material, Anträge, Profil. Deux fois : clés d'aujourd'hui, puis 124 clés `_1223` de plus allumées (sans `nav:`). Aucune carte en trop, aucun écran différent.
- Corrigé, `c4/css-spruenge-tel-1223` @ 0c89e7e142f (remplace 99ea0224679) : « Alles zur Schicht », les pastilles des Kontakte écrasaient les noms sur neuf lignes ; elles passent dessous. Image `inventaire/css-1223/ma-kontakte-360-414.jpg`.
- Trouvé, pas corrigé : à la toute première ouverture de l'app sur un appareil, « Heute » s'affiche environ deux secondes sans le thème du téléphone (« 800 » sous les jours, titre sur deux lignes), puis tout se met en place. Cause : `data-tel-premium` attend la carte des clés, gardée ensuite sur l'appareil. C'est aussi l'origine du saut de 0,26 noté au lot 6, et non l'en-tête comme je l'avais écrit.
- Pour la réunion : `c4/css-spruenge-tel-1223` et `c4/h98-karten-unten-1223` viennent des deux têtes, qui sont en conflit entre elles sur une centaine de fichiers. Aucun fichier de ce lot n'est en conflit. `c4/qm-reste-1223` se réunit sans conflit avec les cartes en bas.
Tests : 3197 verts, 4 rouges, déjà rouges sur la branche de CSS-BUERO seule.

## L'intérieur des pages, pour la tête A (24.12.)

`c4/h98-css-inhalt-1223` @ 6e32ec8f7d1, base `c4/h98-konto-1223` @ 8f0c2c781f1. Aucune clé, aucune migration. Image : `inventaire/css-1223/css-inhalt-tete-a.jpg`.
Dedans : Datencenter (« Von », « Stand », boutons), « Favoriten » dans la recherche, quatre chiffres et deux filtres à 768, les Kontakte du Mitarbeiter, et les sauts à 390 : Kosten & Erlöse 0,01, Meine Aufgaben 0, Mein digitaler Zwilling 0,06.
En-tête, menu, barre du bas, Begrüßung : aucune règle ne les touche (vérifié ligne par ligne ; pas mesuré contre h98j).
Réuni avec la tête A du moment (6e32ec8f7d1). Tests avant cette réunion : 5891 verts, 2 rouges (`train11`, `band-handeln-1213`) ; après, série plus courte : 4943 verts, 2 rouges (`tutorial-seiten-auf-jedem-schirm`, `band-handeln-1213`). Tous rouges aussi sur la tête A sans ce lot.
À la réunion des deux têtes : `langeTexte1223.js` existe des deux côtés ; prendre celui de la tête B, qui contient tout.

## Vérification de l'en-tête, du menu et de la barre, pour la tête B

`c4/css-spruenge-tel-1223` @ 368bde905dc remplace 0c89e7e142f. Une règle à moi touchait l'en-tête du Mitarbeiter : le nom de la salutation pouvait passer à la ligne sans que le bouton « Antrag » soit là. Elle est retirée, l'en-tête est celui d'app-gesamt et de h98. Le reste du lot ne touche ni l'en-tête ni la barre ; au menu, il retire seulement les deux lignes de l'essai refusé.

## 24.12., nuit : départ calme de « Heute », et les textes longs dans la tête A

- Tête A : `c4/h98-css-inhalt-1223` @ 35f6cf5a591 (remplace 6e32ec8f7d1 ; contient c4/h98-essai-1224 @ 9ed1a0987f6 ; se réunit sans conflit avec h98-essai-1224 @ c0149f8d123 et h98-konto-1223 @ 7b6a26c8463).
- Tête B : `c4/css-spruenge-tel-1223` @ 3c6d20e3a64 (remplace 368bde905dc).
- Départ (les deux têtes) : dans l'app Mitarbeiter, le thème du téléphone est posé avant le premier dessin, avec la dernière réponse connue de la clé `hotfix:telefon_premium_1215` gardée sur l'appareil, sinon « an » comme en production. « aus » ramène l'ancien thème dès que la carte arrive. Saut de « Heute » à 390 : 0,26 → 0,07. Bureau et connexion inchangés, en-tête inchangé. Avant, la clé n'était relue qu'à 4 s : le défaut pouvait donc aussi revenir aux ouvertures suivantes sur un réseau lent.
- Dans la tête A en plus : longs noms entiers (Team, Plan, Stunden, Postfach, Zwilling), boutons à 44. Image `inventaire/css-1223/ma-360-tete-a.jpg`. Le reste des feuilles du bureau vient de CSS-BUERO (`c4/h98-css-inhalt-buero-1224`).
- Tests tête A : 7375 verts, 2 rouges ; l'un réparé (`forme-css`), l'autre déjà rouge sans ce lot (`tutorial-seiten-auf-jedem-schirm`). `band-handeln-1213` rouge aussi sans ce lot. Suite entière pas faite.
