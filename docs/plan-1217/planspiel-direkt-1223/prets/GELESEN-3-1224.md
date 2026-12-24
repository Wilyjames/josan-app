# GELESEN-3 (LOTS-RESTES, 24.12.2026) : la Lage, et les cas fermés la nuit

Branche `c4/h98-gelesen-3-1224` @ **3340f5e765f**, base `c4/h98-suite-1224` @ ff9c5fb8196. Elle contient aussi GELESEN-2 (`fffbb6e8fff`, avec 7ebba436372 d'A4), qui n'était pas encore dans la suite.
Aucune clé neuve, aucune migration, aucun droit changé. App.jsx, l'entête, le menu et la barre du bas ne sont pas touchés.

## 1. La Lage
Cause : tant que la première lecture de la file du serveur était en route, la Lage prenait la file locale, vide, pour une file lue.
Maintenant (`zwillingZustand/ersteDatei1224.js`, `smart/lageEhrlich.js`) :
- une lecture en route : « wird geladen », et « – » à la place de 0 ;
- une lecture tombée : « nicht gelesen » ;
- un refus de droits n'est pas une panne ; un état déjà lu n'est pas repris si une relecture tombe.

Disparues, serveur muet, pour Verwaltung et Einsatzleitung : « Für diese Rolle steht nichts offen. Die Warteschlange wurde gelesen. », « Keine offenen Aufgaben. », « Deine Aufgaben 0 », « Alle Aufgaben 0 », « Keine Aktion offen. », « Nichts weiter offen. », « Für diesen Horizont steht nichts an. », les 0 des horizons, des dimensions et du tableau métier, « Bei dir 0 Std. von 1 Fall ».

Trouvé en plus, serveur en panne :
- Leitstand de la Geschäftsführung : « In diesem Zeitraum ist noch niemand eingeplant » et « Noch keine Schicht ist zu Ende » alors que le plan n'était pas lu. Il dit maintenant que le plan n'est pas lu, avec « Erneut lesen ».
- Dossiers « 0 », « Noch keine abgeschlossene Woche gespeichert », « nichts angenommen und erledigt » : corrigés dans le code. Les deux derniers n'ont pas été rejoués dans le navigateur.

## 2. « Der Tag ist vorbei » (P1, migration 20261223677000)
Zwilling-Steuerung, « Alle weiteren Einstellungen », onglet « Dossier » (l'ancien « Verlauf »), sous les réglages : « Von selbst geschlossen ». Une ligne par jour avec le nombre ; les cas derrière un toucher. Rien en haut d'une page ; rien du tout si aucun cas n'est fermé.
- Le jour est celui du cas (la même règle que `zwilling_fakt_letzter_tag`), pas celui de la fermeture : la lecture ne rend pas l'heure de fermeture.
- Lu par la porte existante `planspiel_fassung_fakten` : Geschäftsführung et Administrator seulement. Les autres profils ne voient rien ici.
- Rien ne paraît avant que la migration de P1 soit posée et que `zwilling:selbst_aufraeumen_1223` soit allumée.

## Preuves
- Banc `scripts/gelesen-2-1224/bank.mjs --seiten lage`, trois profils, avant et après, monde inventé.
- L'historique : ouvert dans le navigateur à 1280 et 390 px, avec trois cas inventés.
- Tests : trois séries de suites voisines (424, 85 et 177 fichiers). Les rouges restants sont rouges aussi sur la base, ou des bancs navigateur qui ne se lancent pas ici. `c2-cles-2bis` est tombé une fois sur un fichier temporaire d'un autre test ; seul, il passe. `ma-optionen` dépasse son temps ici, même seul : pas jugé (il était rouge sur la base 9ed1a0987f6).
- 8 tests neufs dans `src/__tests__/c4-gelesen-3-1224`. Construction bonne.

## Pas vérifié
- La vraie base, un vrai téléphone, la migration de P1 et cet écran ensemble.
- Un serveur seulement lent : joué muet et en panne.

## Réunion
- `c4/h98-suite-1224` @ 55c4988151f et `c4/h98-tag-vorbei-1224` : essai de réunion sans croisement.
- `c4/next-tout-1223` : 12 croisements hors docs, dont `Lage.jsx`, `CockpitMetier.jsx`, `laden.js` et `TagesberichteTeam.jsx`, que cette branche change. Garder les deux côtés, puis `node scripts/zwilling-fichen-index.mjs`.
