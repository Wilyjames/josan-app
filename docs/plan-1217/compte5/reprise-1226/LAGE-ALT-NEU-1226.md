# La Lage : ce que montrait le 22.12. et ce que montre le nouveau (CSS-BUERO, 26.12.)

Comparé dans le code : 22.12. = a638160e5ba (`Lage.jsx`, `JosanBand.jsx`) ; nouveau = ma réunion 4524b806a (`c4/css-buero-lage-1226`). Pas encore comparé à l'écran.
**Résultat : le nouveau ne montre pas tout. Les deux anciens blocs restent, tous les deux.** Dans 4524b806a ils sont là, entiers.

## « Die sieben Dimensionen » (ancien) et « So denkt Wily mit » (nouveau)
| Ancien | Dans le nouveau ? |
|---|---|
| le nom de la dimension (Zwilling, Vorschau, Kompass …) et son signe | **non** : seulement le titre clair (« Berechnete Fälle » …) |
| la phrase qui explique | oui ; celle de Vorschau est réécrite |
| le nombre | oui, mais compté autrement (voir plus bas) |
| « nicht gemessen » avec la raison | **en partie** : « nicht gelesen », sans la raison |
| le bouton d'où vient le nombre, avec « Was wäre, wenn » et la première affaire | **non** |
| « Öffnen » vers l'écran de la dimension, toujours | **en partie** : seulement quand elle est à zéro ou pas lue |
| les lignes elles-mêmes | nouveau seulement |

## « Vorschau » (ancien) et « Was kommt » (nouveau)
| Ancien | Dans le nouveau ? |
|---|---|
| Heute, Diese Woche, Dieser Monat | oui |
| Ohne Datum | oui, à ouvrir |
| Später, comme onglet avec son nombre | **non** dans 4524b806a ; oui dans la branche à moitié faite de K7 (e5003fdb8da) |
| la ligne : phrase, nombre, noms, « Bis » | en partie : ce qui manque, où, quand |
| « Warum? » : cause, pourquoi toi, Verantwortlich, Frist, « Abgeschlossen, wenn » | **non** |
| « Später » (repousser l'affaire) | **non** |
| « Dossier öffnen » | **non** |
| le geste direct (« Erledigen ») et Wily qui règle sur place | **en partie** : la ligne ouvre l'endroit |

## Ce qui reste laid tant que les deux sont là
Le même mot compte deux choses : l'ancien compte autrement que la phrase du haut. Solution sans rien cacher : l'ancien bloc prend les nombres du nouveau, comme « Deine Aufgaben » le fait déjà avec `LageBestand` (`lageBestand1224.js`).

## Mise à jour, 26.12., après la réunion de A6 (2c53ddd44)
- **« Die sieben Dimensionen » : tout est maintenant dans « So denkt Wily mit »**, sans clic : signe, nom, phrase d'origine, nombre ou raison, « Warum? » (origine et « Was wäre, wenn »), « Öffnen ». Le deuxième nombre porte son mot (« Fälle: 171 » à côté de 34 Sachen). L'ancien bloc ne s'affiche donc plus quand le nouveau est là ; sinon il revient. Essai : `src/__tests__/a6-smart-1226/alt-bleibt.test.jsx`, tous les profils qui ont la Lage. Vu à l'écran : chefin et lohn à 1440 clair, chefin et qm à 390 sombre. « Warum? » et « Öffnen » vus, pas appuyés par moi.
- **« Vorschau » : l'ancienne reste.** Il manque toujours « Warum? », « Später » (repousser) et « Dossier öffnen » dans « Was kommt ».
