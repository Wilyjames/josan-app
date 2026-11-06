# Inventaire des défauts de CSS et de texte de la refonte — 06.11.2026

Méthode : 7 agents ont couvert les 67 menus et l'app Mitarbeiter. Pour chaque écran, ils ont comparé la refonte à l'original (version d'avant la refonte) et à la planche validée. Mesures à 1550, 1440, 1024 et 390 px, au toucher et en thème sombre.
Chaque ligne de défaut, avec sa mesure et sa cause (fichier:ligne), est dans les 7 inventaires détaillés : `scratchpad/inventaire/*.md`.

## Résultat
| Famille | Défauts relevés | Corrigés | Restant |
|---|---|---|---|
| Coque (en-tête, barre latérale, bandeau, polices, champs) | 22 | 14 (par K3) | 8 |
| Disposition / Wochenplan | 22 | 7 | 5 (7 autres ne viennent pas de dispo.js, déjà dans l'original ou de la feuille d'une autre famille) |
| Kommunikation / Koordination | 35 | 31 | 4 |
| LN / Lohn / Personal | 39 | 19 | 12 |
| Logistik / Material / Fuhrpark | 23 | 6 | 10 |
| Controlling / QM | 46 | 26 | 11 |
| Verwaltung / Assistenz / app Mitarbeiter | 38 | 18 | 12 |

**Aucune option, aucun bouton, aucun champ de l'original ne manque dans la refonte.** La liste des contrôles a été comparée écran par écran.

## Ce qui est corrigé (branche refonte/k3-coque)
- **Largeur** : chaque écran reprend la pleine largeur, comme l'original (1270 px à 1550). Avant, cela allait de 566 à 1800 px selon l'écran.
- **En-têtes uniformes** : la bande de Ressort est compacte, 56 px, sur tous les menus et sous-menus (ton choix). Avant, elle mesurait de 168 à 276 px.
- **En-tête du haut** : il ne casse plus à 1440 et ne rogne plus « Abmelden » à 1024.
- **Titres de carte en CAPITALES** : ils ne crient plus. Ils passent de 16-24 px gras à 14 px, partout le même. LN compris : « LEISTUNGSNACHWEISE · AUSGABE · … » ne remplit plus la ligne.
- **Textes coupés** : plus de « … » ni de débordement. Ils passent à la ligne : descriptions des Bereiche, pastilles, montants (« 3.791,00 / € »), titres au téléphone, dates de Wochen-Übersicht, app Mitarbeiter.
- **Contenu rogné** : 18 cartes coupaient leur contenu (Lage, Mitteilungen…). Corrigé.
- **Champs et libellés** :
  - une seule taille de champ ;
  - les champs, boutons, titres et cases restés au style natif du navigateur sont maintenant stylés ;
  - un champ de date vide fait 44 px, et non plus 102 ;
  - Berichte : « Status » et « Abteilung » sont stylés.
- **Kraftstoff** : le champ « Freigegeben » (18,69) est de nouveau visible.
- **LN** :
  - la liste est en colonnes stables ;
  - le Zeitraum tient sur une ligne ;
  - plus de bord rogné.
- **Wochenplan** : ⧉ dupliquer, ⟳ Zwilling et × supprimer sont visibles **en permanence** au bureau. Avant, ils n'apparaissaient qu'au survol de la carte, déjà dans l'original : c'est pour cela qu'on ne les trouvait pas.
- **Anträge > Dispo** : les deux colonnes sont revenues.
- **Contraste** : les chiffres dorés sont en or foncé, lisible.

## Ce qui reste — mes propositions (tu tranches)
1. **Titres écrits en CAPITALES dans le texte même** (119 titres de carte) : ils sont maintenant tenus à 14 px. La vraie correction consiste à les réécrire en casse normale (« Kosten-Inventar (9) »). Comme c'est un changement de texte, je le ferai au prochain train si tu dis oui, en vérifiant les tests qui lisent ces textes.
2. **Fil d'Ariane** :
   - le Ressort est en capitales et ne porte pas le même nom que dans le menu (« SMART » au lieu d'« Assistenz », « PLANUNG » au lieu de « Disposition ») ;
   - le module se lit deux fois.

   Proposition : reprendre le nom du menu et retirer le doublon (texte du composant NavFaden).
3. **Bande compacte** : les petites descriptions des modules n'y sont plus visibles. Elles restent lisibles par les lecteurs d'écran. C'est la conséquence de ton choix « bande compacte partout ».
4. **LN** n'a pas la bande de Ressort compacte : il garde sa grande tête de module. Proposition : lui monter la bande compacte comme partout.
5. **Thème sombre** : certains chiffres colorés (Kritisch, Warnungen…) sont peu lisibles, car leur couleur est écrite dans le code. Proposition : passer par une variable avec une version claire pour le sombre.
6. **« Tutorial »** est en bas du menu, comme sur la planche : il faut faire défiler le menu pour le voir. Il reste accessible par 🎓 en haut.
7. **Au téléphone**, les très petites tailles des planches (8,5 à 11 px) sont relevées à 11-12 px pour la lisibilité. Je les ai laissées ainsi.
8. **Petites classes à poser dans le code** :
   - libellés nus → `lbl` ;
   - en-têtes de colonnes de la liste LN ;
   - « Noch kein Leistungsnachweis » lisible en sombre ;
   - table Lohn-Grundlage en cartes au téléphone ;
   - titre court LN « Eingang & Prüfung » de la planche.
9. **Bulle « J »** : elle couvre la fin de certaines pages (Details & Aktionen, pied d'Entscheidungen).
10. **Déjà dans l'original, laissé tel quel** :
    - valeurs coupées par « … » dans certains sélecteurs ;
    - quelques tableaux qui défilent en largeur au téléphone.

## Prod
La prod n'a pas bougé : c'est la refonte avec le train 20. Le coordinateur a mis la version sans refonte sur le staging, pour que tu puisses comparer. Rien ne part en prod sans ton go. Mes corrections passent par le train du coordinateur : staging d'abord, puis prod sur ton mot.
