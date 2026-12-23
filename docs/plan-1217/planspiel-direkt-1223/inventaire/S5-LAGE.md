# S5-LAGE : FAIT / MANQUE (V5 §2.2, §2.3, §12), lu dans c8df5beecde le 23.12.2026

Mesuré dans l'app montée (base inventée, `CLES-PROD-1223-H96.tsv`), à 360 × 780, 15 profils et le Mitarbeiter :
`scripts/smart-lage-1223/mass.mjs` sur `c4/smart-josan-lage-1223`. FAIT = vu à l'écran. Le reste est MANQUE, même si le code existe.

## La Lage (§2.3)
| Ce que le V5 demande | État | Preuve |
|---|---|---|
| Une Lage par profil, écran d'arrivée | FAIT, 15 sur 15 au bureau | tous arrivent sur `/lage` |
| Lisible au téléphone | MANQUE | hauteur de la page : de 8 402 px (Fahrgemeinschaft) à 33 523 px (Administrator), soit 11 à 43 écrans |
| D'abord ce qui est à la personne, avec un geste | MANQUE | à 360 px, la direction voit le salut, la « Kette der Stunde » et des Stunden ; aucune tâche dans le premier écran |
| Une seule liste | MANQUE | au moins quatre listes : « Heute zuerst », « Jetzt erledigen », « Deine Aufgaben », « Jetzt zuerst » (`Lage.jsx` 292, 252, 446, et le Regelkreis) |
| Même chiffre | MANQUE | même minute, Einsatzleitung : « 1 Schicht heute offen » dans la phrase, « 0 unbesetzte Schichten » dessous, 13 sur le bouton J, 21 sur le bouton J du Wochenplan |
| Les horizons Heute, Woche, Monat | MANQUE à l'écran | code présent (`lib/smart/lage.js` 82), replié sous « Mehr », tout en bas |
| Les sept dimensions avec leur compte | MANQUE à l'écran | même endroit replié (`Lage.jsx` 560) |
| Le livre des ordres de Josan | MANQUE à l'écran | même endroit replié (`Lage.jsx` 569) |
| Mitarbeiter : horizons et dimensions dans Heute | code présent (`ma-design/DeineLage.jsx`), pas encore vu par moi | le compte arrive sur `/ma/plan` |

## La bande « Josan denkt mit » (§2.2)
| Demandé | État | Preuve |
|---|---|---|
| Jamais en haut (ordre 556) | FAIT | posée après le contenu, repliée en une ligne |
| Une à trois phrases des sept dimensions | FAIT dans le code, clé allumée | `bandSieben.js` 108 ; Wochenplan : « Schicht ohne Besetzung · 25.12.2026 +20 » |
| « Warum? », « Erledigen », « Später » | FAIT | `JosanBand.jsx` 70 |
| Elle aide aussi quand rien n'est ici | MANQUE | Dokumente : « Hier ist nichts zu entscheiden; in deiner Lage wartet etwas. 7 » : ni quoi, ni jusqu'à quand |
| Même liste que la Lage | MANQUE | la bande lit la file, la Lage lit la file, le plan et le Regelkreis |
| Une chose réglée disparaît partout | MANQUE | dépend de la liste de Z0 |

## La mesure (§12)
| Chiffre | État |
|---|---|
| 1 écrans avec bande et bouton, 2 profils avec Lage, 3 objets avec « Verbunden », 4 catalogue | MANQUE : aucun compte tenu nulle part |
| 5 phrases montrées, suivies, reportées, refusées, taux de silence | MANQUE : rien n'est enregistré |
| 6 ce qui a été évité | code présent (`lib/smart/bilanz.js`), quatre profils, replié sous « Mehr » |
| 7 captures téléphone et bureau | `mass.mjs`, 360 fait |

## La vitesse
| Lecture | À l'ouverture | Ensuite |
|---|---|---|
| `josan_gedaechtnis_lesen` | 3 (une par liste) | 3 de plus après chaque minute (`speicher.js` 97) |
| `smart_konto_lesen` | 2 (une par liste) | 2 de plus après chaque minute (`speicher.js` 111) |

Trois passages donnent les 9 et 6 du Chef : une ouverture d'un peu plus de deux minutes suffit. Correction : UNE lecture pour les cinq listes, puis plus rien
tant que la personne reste sur l'app ; relecture au retour sur l'app et avant une écriture en conflit.

## Ordre de travail
1. Vitesse (une lecture) · 2. la Lage neuve sur la liste de Z0 · 3. la bande et le bouton J sur la même liste · 4. la mesure du §12 · 5. le Mitarbeiter.
Clé : `josan:zwilling_eins_1223` (S7). Éteinte : l'écran d'hier. L'ancienne Lage reste entière, un clic plus loin.
