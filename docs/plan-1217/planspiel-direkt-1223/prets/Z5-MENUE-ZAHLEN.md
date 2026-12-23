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
