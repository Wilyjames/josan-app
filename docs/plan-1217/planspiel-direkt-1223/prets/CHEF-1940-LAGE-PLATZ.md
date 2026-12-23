# Ordre du Chef, 23.12., 19:40 : la Lage est encombrée, l'information descend en bas

Sa capture : la **Lage de l'app de test**, 360 × 780. Il a entouré en rouge le bloc « Was jetzt bei dir liegt » : deux grandes cartes remplissent tout l'écran.
Ses mots : « Tout ça ne doit pas encombrer la page. Les trucs informatifs doivent être en bas. Parce que ça m'encombre la page pour rien. On doit trouver une solution. »

## D'où cela vient
`src/modules/smart/components/LageNeu.jsx` (clé `josan:zwilling_eins_1223`) : `ZnListe` montre jusqu'à cinq cartes, chacune avec Titel, Ort und Tag, « Sonst: », « Bis: », « Deine Aufgabe als … », « Mehr dazu » et un grand bouton : environ 220 px par carte, donc plus d'un écran entier de texte avant le premier chiffre.
La Kette der Stunde et les tuiles, que la production montre en premier, sont cachées derrière « Alle Zahlen und Ansichten ». En production la clé est éteinte : le Chef y voit l'ancienne Lage, qui reste telle quelle.

## Ce qui est tranché (COORD2)
**1. En haut, la Lage comme il la connaît en production** : le salut sur une ligne, la Kette der Stunde, les tuiles. Rien ne passe devant.
**2. Une seule ligne « Bei dir: 143 offen · 3 dringend ›»** sous les tuiles. Elle descend à la liste.
**3. Tout en bas, la liste « Was jetzt bei dir liegt », fermée.** Ouverte : une ligne par chose, 44 à 56 px de haut, jamais une carte :
   `Schicht ohne Besetzung · Sa 26.12.   [Besetzen]`
   Le trait rouge à gauche dit l'urgence. Cinq lignes, puis « Alle zeigen (143) ».
**4. Aucune explication sur la page.** « Sonst », « Bis », « Deine Aufgabe als … », « Mehr dazu », « So denkt Josan mit », « Deine Aufträge an Josan », ce qui n'est pas lu : dans la feuille qui s'ouvre quand on touche la ligne, ou dans un seul bloc fermé « Mehr zur Lage », tout en bas.
**5. Aucune donnée ni aucun geste ne se perd** : même liste, même ordre, mêmes boutons, seulement une autre place.

## La même règle partout où ces cartes existent
| Écran | Fichier | Ce qui change |
|---|---|---|
| Lage | `smart/components/LageNeu.jsx` | points 1 à 5 |
| Mein digitaler Zwilling (bureau et Mitarbeiter) | `zwillingNeu/mein/MeinZwillingNeu.jsx`, `MaSeite.jsx` | la liste reste le contenu, mais une ligne par chose ; les explications dans la feuille |
| Entscheidungen, Abläufe, Zwilling-Steuerung | mêmes `ZnListe`, `ZnKarte` | une ligne par chose |
| Leitwerk, « Zuerst bei dir » | page de la ville | trois lignes au plus, sans phrase d'explication |
Le plus simple : une variante « Zeile » dans `zwillingNeu/kern/Karten.jsx` (la `Reihe` de `LageNeu.jsx` existe déjà), prise par défaut, et la grande carte seulement dans la feuille ouverte.

## La preuve à rendre
- 360 × 780, avant et après, côte à côte : premier écran de la Lage, de Mein digitaler Zwilling, d'Entscheidungen.
- Compté : mots sur le premier écran avant et après ; hauteur de la page avant et après ; nombre de choses visibles sans défiler.
- Les mêmes gestes ouvrent le même endroit qu'avant.

**Ni la barre du bas, ni le menu, ni l'ordre des entrées ne changent** (ordre du Chef, 19:18).
Ces écrans ne s'allument pas en production (`zwilling:nach_planspiel_1223`, `zwilling:entscheidungen_einsatzleitung_1223`, `josan:zwilling_eins_1223`) avant ce lot : sinon le Chef y retrouve exactement ce qu'il vient de refuser. Dès que c'est vert, je pose et j'allume.
