# L'ouverture de l'app : ce qui est lu, ce qui ne servait pas (Z1, 25.12.2026)

Banc, réglages de la production, données d'essai, Ko compressés, première minute. « Avant » : zug45-stand-0350. « Après » : c7c7ca91c20, `lesen:nur_neues_1225` et `lesen:still_1225` allumées.

## Les 647 et 736 Ko étaient une première fois

Ils viennent d'un appareil neuf : catalogue, têtes des documents et premiers paquets de la ville arrivent, puis restent sur l'appareil. L'ouverture de tous les jours (l'app déjà ouverte une fois) :

| Poste | Avant | Après |
|---|---|---|
| Chefin, bureau | 308 Ko, 187 appels | 219 Ko, 184 appels |
| Einsatzleiter, bureau | 268 Ko, 140 appels | 184 Ko, 139 appels |
| Mitarbeiter, téléphone | 59 Ko, 49 appels | 39 Ko, 51 appels |

## Ce qui ne servait pas à l'écran d'accueil

1. « Mein Zwilling » (12 à 18 Ko), trois à cinq fois : pour une ligne fermée en bas de la Lage. Elle lit maintenant quand on l'ouvre.
2. La file des cas (5 à 7 Ko), deux à quatre fois mot pour mot en dix secondes : le serveur répond « pareil ».
3. La carte des clés (21 Ko) et la table des droits (10 Ko), entières à chaque ouverture : gardées sur l'appareil, par compte, effacées à la sortie, servies seulement si le serveur nomme la même empreinte. Contrôlé : une clé ajoutée et un droit retiré entre deux ouvertures arrivent tout de suite.
4. Après 38 s, la page redemandait 49 fichiers (29 Mo de code) déjà gardés par l'app : seulement ceux qui manquent. Contrôlé par essai, pas au banc (il coupe le Service Worker).

## Les « 30,4 Mo » et « 14,3 Mo »

Je n'ai pas trouvé d'où viennent ces nombres. Ce que je mesure de plus proche : le code JavaScript, décompressé, que la page charge (zug44 : Chefin 29,1 Mo, dont 11,5 exécutés ; Mitarbeiter 13,5 Mo, dont 4,4 ; zug45, Chefin : 25,0 Mo, dont 10,5). Ce ne sont pas des données. C'est le travail de K7 ; ce lot n'y touche pas. Restent au bureau : deux fils de calcul (liste du Zwilling, ville) chargent chacun le même moteur, 13 Mo.

## Laissé

- Les trois paquets d'ouverture (95 Ko) : l'état de l'app, relu entier à chaque ouverture. Le garder sur l'appareil voudrait dire y ranger des données de personnes : pas fait.
- La première ouverture sur un appareil neuf.
- Les semaines du plan, demandées par plusieurs écrans avec des fenêtres différentes : environ 20 Ko à la Chefin.
