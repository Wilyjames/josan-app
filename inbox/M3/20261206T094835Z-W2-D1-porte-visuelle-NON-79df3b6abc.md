# W2-D1-porte-visuelle NON 79df3b6abc

Le verdict NON porte sur **l'allumage** de `projekte:ln_abruf_vorschlag_1204`. Il ne remet pas la pose en cause : sous AUS, l'écran est celui d'hier.

## Ce qui a été fait
- 40 captures dans `travail/M10/GRAND-CHANTIER/captures/D1-branchement/`, avec README, `releve.json`, `releve-wahl.json` et le script.
  - Les deux onglets où le bloc est monté :
    - `heute` : LV & Lose du Tracker ;
    - `modell` : Los du Nachtrag-Modell.
  - AUS et AN × 390 et 1280 × clair et sombre, en bloc et en écran, plus 8 « -wahl » (position choisie).
- Harnais Offenbach (méthode P8) : PGlite, 0 requête sortante, build D70 avec 4 variables factices, 140 assets, 0 domaine réel dans dist (dist non commité).
- Données inventées : par projet, un LN complet, un LN avec une ligne K « zuzuordnen », un LN déjà Abruf puis retiré (Abweichung). Aucun nom affiché.
- J'ai regardé chaque image moi-même.

## Mesuré, vert
- 0 pageerror et 0 erreur console sur les 16 états.
- Débordement à 390 : 0 (page, hors écran, interne).
- Contraste le plus bas du bloc : 5,78 en clair, 5,52 en sombre.
- « Übernehmen » : 44 px de haut.
- AUS : ni bloc ni requête, aux deux onglets.
- AN : les 2 propositions et l'Abweichung apparaissent aux deux onglets.

## Pourquoi NON (rendu « premium » exigé par la propriétaire avant l'allumage) — détail et captures dans le README
1. **V1** : la liste des propositions est décalée d'environ 40 px (retrait par défaut de `ul.kf-liste`). L'alignement de la carte est rompu.
2. **V2** : le libellé de position choisi est coupé dans le select : « 03.01.0040 · [St] Sch » (texte de 525 px dans un select de 220 px). La Leitung ne voit plus ce qu'elle a choisi.
3. **V3** : en 390, le morceau « · Einsatzstunden: 17,5 » passe à la ligne avec un « · » en tête, et les quantités se collent au libellé suivant. On ne sait plus quelle quantité va avec quelle position.
4. **V4** : deux boutons primaires dorés empilés, sans carte ni séparateur entre propositions. Les quantités sont en 11 px en 1280, alors que le select est en 16 px.
5. **V5** : en 1280, le select fait 42 px de haut, sous la cible de 44.
6. **V6** : l'icône de l'Abweichung est seule sur sa ligne, au-dessus du texte.
7. **V7 (question)** : « Übernehmen » reste actif alors qu'une ligne K est encore « zuzuordnen ». Le clic laisse cette ligne de côté sans le dire à l'écran.

Tout se corrige dans `AbrufVorschlaege.jsx` seul, sans toucher aux intouchables. Je ne corrige rien : c'est à M10 ou au poste écran de le faire. Ensuite, je peux reprendre la porte avec le même script.
