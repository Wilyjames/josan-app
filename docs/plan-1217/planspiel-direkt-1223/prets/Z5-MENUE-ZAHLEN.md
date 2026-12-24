# Z5 : les nombres du menu, 15 profils du bureau

`c4/fix-menue-zahl-1223` @ 78108efbdf5 · base c4/zwilling-smart-tete-1223 @ 0076c02751d · aucune migration · clé `fix:netz_schritt_eins_1223` (éteinte : l'app d'hier).

J'ai lu chaque pastille avant et après avoir ouvert son écran, et comparé avec ce que l'écran annonce (app montée, base inventée).

**Trouvé et réparé**
1. **Un pas d'un Ablauf comptait pour sept.** Le menu lisait « Schritt 2 von 7 » comme sept cas. Cockpit : Fuhrpark et Material 16 → 2, Verwaltung et Projektmanager 10 → 2, Statistiker 9 → 1, Unterkunft et LN-Management 7 → 1, Lohn 6 → 1. (Avec les préavis comptés une fois.)
2. **Un nombre en retard.** Einsatzleitung, Disposition : le menu disait 6, l'écran 10. Il suit maintenant (10 et 10), avec la ligne de `Z5-menu-z4.diff` dans `App.jsx` (chez Z4).

Après cela, les pastilles font la même somme que « Offene Aufgaben » : Fuhrpark 8, Verwaltung 9, Lohn 8.

**Pas des erreurs**
- Einsatzleitung, Bestätigungen passe de 2 à 7 : l'app vient de créer quatre cas pour une personne malade.
- Verwaltung, Anträge : 2 au menu, 4 à l'écran. Le menu ne compte que ce que ce profil décide.
- Material : « Nachbestellen » ne compte pas au menu, règle d'avant.

**À d'autres**
- LN : le menu dit 16, les onglets 4, 6 et 7. C'est la ligne de S5 (« un seul nombre partout »).
- Stammdaten : le menu dit 4 (clients sans type de Nachweis), mais l'écran qui s'ouvre ne le montre pas. Libre.

Essais : 3 à moi, 1 827 voisins verts. Quatre rouges, les mêmes sur la tête seule : cycles-scenes-1219 (deux, `alarmZentrale` et `nachtragModell`), entete-alle-1058-c, ueberwachung-r8. Pas essayé : vraie base.

## Rejoué le 24.12., 15 profils du bureau, c4/h98-naechste-1224 @ 808d41c8980 (clés de production H96)

Chaque pastille lue, son écran ouvert, le nombre comparé avec ce que l'écran liste. Le nombre ne bouge plus à l'ouverture, chez aucun profil.

| Pastille | Menu | À l'écran | Verdict |
|---|---|---|---|
| Stammdaten | 4 | « 4 Kunden ohne LNW-Typ », nommés | juste (réparé dans 0d54ec56111) |
| Kommunikation | chefin 10, Einsatzleitung 9, Verwaltung 6 | somme de ses lignes : 3 chats + Bestätigungen + Anträge + Abwesenheiten | juste |
| Anträge | chefin 4 | 2 offen, 1 Tausch, 1 Vorschuss | juste |
| Bestätigungen, Abwesenheiten, Kraftstoff, Leistungsnachweise | 2, 1, 2, 4 | pareil | juste |
| **Cockpit** (Lage) | Fuhrpark 14, Material 14, Verwaltung 8, Projektmanager 8, Statistiker 7, LN 5, Unterkunft 5, Lohn 4 | **2, 2, 2, 2, 1, 1, 1, 1** | **faux tant que `fix:netz_schritt_eins_1223` est éteinte** ; allumée, juste chez les huit |

La clé `fix:netz_schritt_eins_1223` a déjà le BON et un oui écrit (CLES-ETEINTES-C4). Elle manque dans la carte H96 ; je ne sais pas si elle a été allumée depuis.

**Peut prêter à confusion** : dans Team, le nombre doré à côté de « Chats » (chefin 18) compte les rubriques repliées, pas les chats : 3 chats, 2 Meldungen, 11 Aufgaben, 2 Anträge. La somme est juste, mais on la lit comme 18 chats. À décider ; je n'ai rien changé.

## Décidé et fait : le nombre à côté de « Chats »

`c4/h98-chats-zahl-1224` @ 02ac62f0c79, clé `fix:team_chats_zahl_1224`, éteinte. Le nombre compte les chats seulement : chefin 18 → 3, vu dans l'app montée à 1440 et 390. Comme les autres rubriques sont repliées à l'ouverture, un petit point sans nombre dit qu'il y reste quelque chose ; il est rouge si une Anforderung est en retard. Dépliées, elles gardent chacune leur nombre.
