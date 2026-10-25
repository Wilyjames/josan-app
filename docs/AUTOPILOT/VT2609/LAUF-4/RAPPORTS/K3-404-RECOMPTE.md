# Recompte des refus sur la tête du jour `cf8ed842e`

K3, 13.10.2026. Ordre de la coordination : rejouer le classement sur la tête du jour, parce que le câblage de `FAKTEN.ansicht` et `.anker` par K4, fondu au train 14, pourrait avoir fermé une grande part des 238 « le refus juge l'entrée ». Arbre séparé sur `cf8ed842e`, propre avant et propre après, mon classement rejoué sans qu'une ligne soit reclassée à la main. Données dans `K3-404-RECOMPTE-cf8ed842e.json`.

## La réponse courte : le câblage n'a rien fermé, et le recompte ne peut pas le juger

Deux choses, et la seconde compte plus que la première.

## 1. Les comptes, et aucune ligne n'est partie

| Famille | `133a70cf4` | `cf8ed842e` | |
|---|---|---|---|
| Garde réellement absente | 0 | **0** | inchangé |
| Le refus juge l'entrée | 238 | **239** | ne tombe pas |
| Une autre garde a mordu d'abord | 28 | 24 | |
| Même garde, mot différent | 42 | 43 | |
| À trancher à la main | 99 | 117 | |
| **Total** | **407** | **423** | |

Au niveau des identifiants, ce qui est la seule lecture qui vaille : **zéro ligne partie**. Pas une des 407 n'a quitté le tas. Seize lignes sont arrivées, portées par les trains, et cinq ont changé de famille, dont quatre par un simple glissement de mon propre classement sur un texte légèrement réécrit. L'espoir d'une fermeture en masse ne se vérifie pas.

## 2. Mais 24 des 28 fichiers n'ont PAS été rejoués, donc ce recompte ne juge pas le câblage

C'est le fait qui doit décider de la conduite. Entre ma tête et `cf8ed842e`, **quatre fichiers de comparaison sur vingt-huit ont changé**, ceux du 04, 05, 06 et 07.12, et exactement quatre preuves de banc ont changé avec eux. Les vingt-quatre autres sont identiques à l'octet près à ceux que j'avais comptés. Un fichier qui n'a pas été régénéré ne peut rien dire d'un correctif fondu après sa génération : pour ces vingt-quatre jours, le recompte ne mesure pas le câblage, il relit la même sortie.

Pire pour la lecture : **le comparateur lui même a changé de quatre-vingt-neuf lignes** depuis mon compte. Les vingt-quatre fichiers inchangés ont donc été produits par une version antérieure du juge, et ils ne reflètent même pas les règles de jugement d'aujourd'hui.

**Sur le seul échantillon valide, les quatre jours rejoués, le câblage n'a rien fermé non plus** : 97 lignes avant, 113 après, zéro partie, seize arrivées, et la famille « le refus juge l'entrée » passe de 53 à 54. C'est un petit échantillon, mais c'est le seul qui ait été mesuré après le câblage, et il ne montre aucune fermeture.

## Ce qu'il faut faire avant de conclure, et avant de retenir des fenêtres

Régénérer les vingt-huit comparaisons sur la tête courante, puis rejouer ce classement. Tant que ce n'est pas fait, retenir K5, K6A, K6B, K6C et K7 sur ce recompte les retient sur un instrument périmé pour vingt-quatre jours sur vingt-huit. Mon classement est reproductible et coûte une seconde : il se rejouera sur les fichiers frais dès qu'ils existeront.

## Mon instrument, vérifié avant de rendre ce chiffre

Le comparateur ayant changé, j'ai vérifié que mon classificateur lit toujours la bonne chose. La phrase sur laquelle il s'appuie, « refus attendu pour … obtenu … », n'est pas écrite par le comparateur mais par le **banc**, dans `scripts/v10/lauf4/banc/ergebnis.mjs`, et ce fichier est identique dans les deux arbres. Mon classement s'applique donc aussi aux fichiers frais. Sans cette vérification j'aurais pu rendre un recompte que le changement de juge avait silencieusement vidé de sens.
