# La page gelée 18350d405ee, jugée dans l'app de production (029389d24a4) · 23.12.2026, 17:00

Banc : base locale, données inventées, cartes de clés de la production. Page « Fassung 23.12.2026 16:31 · d50f9f2e ».
**Verdict : pas encore bon à poser. Trois corrections, toutes petites. Rien n'est perdu.**

## Ce qui l'empêche
1. **Un faux zéro.** Bande des moteurs, « Was kostet es? » : la Geschäftsführung et l'Administrator lisent « 0 € », les autres « 0 km in 2 Fahrten », alors que les distances manquent. `motoren-vorn.js:31` : pour les kilomètres, `k.unvoll` n'est pas regardé du tout. Attendu : aucun chiffre tant que rien n'est connu (« fehlt · Entfernung nicht gelesen »), « mind. » dès qu'une partie est connue.
2. **Un faux état.** Einsatzleitung, Fuhrpark et Lohn lisent « Autopilot: Pause, bis ein Mensch ihn freigibt · ruft dich ». Au même moment la Geschäftsführung lit « 15 warten ». L'autopilote n'est pas arrêté : ces profils n'ont pas le droit de lire ses règles. `motoren-vorn.js:33` (`s.z === 2`). Attendu : « für dein Profil nicht sichtbar », sans « ruft dich ». La pièce Autopilot dit la même chose fausse, déjà en production.
3. **« Mit dem Dringendsten anfangen » n'ouvre pas le plus urgent au Fuhrpark.** Le bouton ouvre la liste « Schaden und Werkstatt ». Le TÜV abgelaufen, qui bloque une Schicht demain à 07:00, est quatrième dans « Zuerst bei dir ». Image : `seite-gefroren-1223/fuhrpark-1440-dringendstes.jpg`.

## En dix secondes
| Profil | Ce qui ne va pas | Pourquoi | Quoi faire |
|---|---|---|---|
| Geschäftsführung 1906 | oui | oui, premier cas lisible | oui, geste sous le cas |
| Einsatzleitung 1906 | en gros (4 sur 11 sûres) | « Das brennt » est sous le bord | un clic |
| Einsatzleitung 390 | en gros | aucun cas visible sans défiler | un clic |
| Fuhrpark 1440 | non, le TÜV de demain est trop bas | non | non, mauvais premier geste |
| Lohn 1440, Administrator 1440 | oui | oui | oui |

La page en ligne nomme tout de suite un cas et son meilleur Vorschlag. La nouvelle montre d'abord un résumé. Le clic suivant ouvre le cas complet, avec le Vorschlag (essayé pour l'Einsatzleitung et la Geschäftsführung).

## Contre la page en ligne
18 cas sur 18 et 135 places retrouvés (Geschäftsführung). Deux maisons ont changé de nom : « Alle Abläufe », « Alle Signale ». Légende, recherche, Vollbild, neuf moteurs, Regelkreis, Simulation et fenêtre « Übernehmen » marchent pour la Geschäftsführung et l'Einsatzleitung. La Tour s'ouvre ; je ne l'ai pas jouée jusqu'au bout.

## Ses reproches
| Reproche | Verdict | Constat |
|---|---|---|
| informations pauvres | mieux | Warum, dran, Quelle et geste à chaque cas |
| mal classées | mieux, sauf Fuhrpark | aujourd'hui et demain d'abord |
| moteurs cachés | mieux | les neuf en haut, avec nombre et état |
| nombres sans sens | mieux pour la plupart, pire pour deux | points 1 et 2 ; « Engpass: Zusagen 32,4 Std. fehlen » reste obscur |
| laid | mieux | moins de cadres ; barre grise vide sous le titre au Fuhrpark |
| lent | pareil | 7,2 s la première fois, 1,4 s la deuxième, onglets et cas de 30 à 80 ms, sur ma machine |
| « il faut que ça aide » | mieux à l'ordinateur, pareil au téléphone | voir « En dix secondes » |

Images : `seite-gefroren-1223/gf-1906-vorher-nachher.jpg` et `einsatzleitung-390-vorher-nachher.jpg`. À gauche, la page d'avant est h96l, pas h97a, prise pendant sa lecture : comparer la forme, pas les nombres.

## Plus petit, peut suivre
- Geschäftsführung : « Mit dem Dringendsten anfangen » ouvre un cas noté « 6 von 15 ».
- « Ziele erreicht: 0 von 3 Zielen erreicht » se répète.
- « eine Helfer » dans la Simulation.
- Le même TÜV vaut 45 Std. pour la Geschäftsführung et 16 Std. pour le Fuhrpark (étape 2 des droits).

## Pas vu
Teamleiter, Verwaltung et les autres profils ; tous les boutons sur cette page ; Zusage et Absage en direct sur cette page.

---
# Suite, 17:17 : h97c 3fa9753750d (page 594780e)
**BON sur les trois points.** Vus dans l'app, données inventées.

| Point | Vu |
|---|---|
| Faux zéro | « unbekannt · Entfernung fehlt für 4 Fahrten » (Geschäftsführung), « für 2 Fahrten » (Einsatzleitung, Fuhrpark, Lohn) |
| Autopilot | cadenas, « Für dich nicht freigegeben » (Einsatzleitung, Fuhrpark, Lohn) ; « 15 warten » (Geschäftsführung) |
| Fuhrpark | titre « Fehlt oder darf nicht fahren: 2 », TÜV en premier ; le bouton ouvre ce cas, « 1 von 3 » |

Images : `baender-h97c-3fa9753.jpg` (quatre profils, de haut en bas : Geschäftsführung, Einsatzleitung, Fuhrpark, Lohn), `fuhrpark-1440-h97c-3fa9753.jpg`.
Places de la Geschäftsführung : 135 sur 135, rien de perdu contre la production.
Sur la tête d'avant (4ca87019ea1) : Légende, Tour (ouverte seulement), recherche, Vollbild, neuf moteurs, Regelkreis, Simulation et fenêtre « Übernehmen » marchent (Geschäftsführung 1440, Einsatzleitung 390).

## Deux nombres ou phrases qui trompent, déjà en production
1. **« TÜV abgelaufen » : « Bester Vorschlag: Ida Fantasius springt ein ».** Une personne ne remplace pas une voiture. `seite/klar.js` (fonction `vorschlag`, ligne `const ti`) n'écrit que les personnes dès qu'il y en a une, et laisse tomber `o.f`, les voitures. À confirmer : que le plan de ce cas contient bien une voiture.
2. **« Der beste Plan » se contredit dans le même écran :** « Bis zu 112,5 Std. von 112,5 Std. lassen sich retten », puis « 67 Std. 30 Min. möglich » et « Rest: 45 Std. in 2 Schichten ohne Vorschlag ».
