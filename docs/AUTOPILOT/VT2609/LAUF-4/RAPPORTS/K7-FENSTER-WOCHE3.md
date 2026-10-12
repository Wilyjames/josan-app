# K7 · La question de la troisième semaine, pour la fenêtre de coordination

Écrit par le lot K7 le 12.10.2026, sur décision de Wilfrid : « la fenêtre de coordination doit trancher ». Rien n'a été déplacé dans les fichiers de K7 en attendant. Branche `lauf4-k7-woche3`.

## 1. La question, en une phrase

Le sol du monde (lot K3) et la troisième semaine (lot K7) ne disent pas la même chose de deux chantiers : le sol arrête B01 à B07 le 09.12 et place le nouvel Auftrag B08 à Ludwigshafen avec sa semaine **planifiée** du 04 au 08.01.2027, tandis que la troisième semaine fait un Restabbau sur B03 le 10.12 et fait **travailler** B08 Heidelberg du 13 au 16.12. Il faut choisir lequel des deux déplace, parce que les deux ne peuvent pas être vrais ensemble.

## 2. Les faits, chacun relu à sa source

1. **Le sol arrête les sept chantiers le 09.12 et le garde refuse l'après.** `src/__tests__/vt2609/welt/generieren.mjs:87` pose `BAUSTELLEN_ENDE = "2026-12-09"`, et le garde de `:277` jette « jeton « … » après la fin des chantiers » pour tout jeton de chantier au delà. Un Restabbau le 10.12 n'existe donc pas dans le plan du sol.
2. **Le sol facture les sept chantiers en entier, et une Rechnung de plus compterait deux fois.** `generieren.mjs:383` : « chacun des sept chantiers est facturé pour tout son Leistungszeitraum (26.11 au 09.12) par les huit Rechnungen du sol, la dernière le 08.12 ».
3. **Le sol pose B08 autrement.** `generieren.mjs:392-397` : `VT2609-B08 Ludwigshafen`, Kunde `DB InfraGO · RB Südwest`, `A9001008`, budget 14 500 €, Projekt le 11.12, `planung` le 14.12, `leistungszeitraum` du 04 au 08.01.2027, avec son motif écrit : « une Schicht planifiée en 2026 ouvrirait une ligne de chantier de 2026 ».
4. **Les cibles du cahier sont tenues par un banc qui n'est pas de K7.** `src/__tests__/vt2609/welt/vt2609-welt.test.js:88` affirme `CAHIER_B.TOTAL = 91500`, et `:294` « baustellenBasis rend les sept parts du cahier et 91 500 € ».
5. **Les chiffres de l'autre chemin viennent de K3 et n'ont pas été relus ici** : Lohn 96 772,80 € (+5 272,80), Kosten 136 182,80 (+5 352,80), Erlös 190 700 (+1 400), Gewinn 54 517,20 (−3 952,80), marge 28,59 % au lieu de 30,89 %, une huitième ligne de Rentabilität et neuf Rechnungen. Ses clefs `orakel.json#k7Konflikt` et `datensatz.json#woche3.k7Entscheidung` ne sont pas dans l'arbre de K7 (branche `lauf4-k3-orakel`, tête `e43cd721a`), donc seuls les faits du sol ci-dessus ont été vérifiés, pas ces montants.

## 3. Ce que cela pèse dans les fichiers de K7, mesuré

| Mesure | Valeur |
|---|---|
| Gestes d'argent acceptés sur B03 après le 09.12 ou sur B08 | 26 (K3 en compte 15 : il ne lit que les sept `*.woche3.json`, sans les perturbations, et laisse de côté la planification de B08) |
| Gestes de K7 qui citent ces 26 dans leur `nach` | 100 |
| Gestes qui nomment B08 | 238 woche3 et 37 stoerung, de 15 le 10.12 à 57 le 16.12 |
| Gestes qui nomment B03 après le 09.12 | 106 woche3 et 12 stoerung, dont 43 le 10.12 |
| Dont des gestes à porte acceptés | 122 sur B08, 46 sur B03 après le 09.12 |
| Chaînes qui passent par ces deux chantiers | T15 78 gestes, T16 74, T17 35, et douze autres chaînes plus légèrement |
| Autres lots touchés | aucun : B08 et B03 après le 09.12 ne paraissent dans aucun geste de v3, deckung ou regression |

La décision n'est donc pas « déplacer quinze gestes » : **les trois chaînes neuves de la troisième semaine reposent sur ces deux chantiers.** T15 est la fin d'un chantier (B03), T16 le nouvel Auftrag (B08), T17 l'arrivée de M16, dont la première Schicht est sur B08 le 15.12.

## 4. Les trois voies, et ce que chacune coûte

1. **Le sol fait foi, K7 déplace.** Le Restabbau de B03 du 10.12 disparaît (8 gestes d'argent, 43 gestes qui le nomment ce jour là) ainsi que la Schlussrechnung RE-VT2609-9003-S du 14.12 et son Leistungszeitraum du 15.12. La planification de B08 reste dans la fenêtre, telle que le sol la veut, mais son exécution part au 04.01.2027 : 11 gestes d'argent et la substance des 13 au 16.12 sur ce chantier. B08 change aussi d'identité (Ludwigshafen, DB InfraGO RB Südwest, A9001008, 14 500 €). T15 garde ses actes de clôture, que le sol joue lui même après le 09.12 (Auszug le 10.12, véhicules libérés le 11.12). T17 garde l'onboarding de M16 mais perd sa première Schicht. Les cibles du cahier et `vt2609-welt.test.js` restent intacts.
2. **La troisième semaine fait foi, le sol déplace.** Les 26 gestes restent, et c'est `vt2609-welt.test.js` qu'il faut réécrire de sept à huit chantiers, avec les cibles du cahier (les montants du point 2.5, à faire confirmer par K3). Ce banc n'est pas de K7 ; le lot qui le tient doit l'accepter.
3. **Les deux à moitié.** Garder la planification de B08 dans la fenêtre (ce que le sol veut déjà) et ne déplacer que son exécution, et renoncer au Restabbau de B03 et à la neuvième Rechnung. C'est la voie 1 énoncée au minimum : 19 gestes d'argent touchés au lieu de 26, les cibles du cahier tenues, et la troisième semaine garde « la fin des chantiers » par ses actes de clôture plutôt que par un dernier jour travaillé.

## 5. Ce qui ne dépend pas de cette décision

Les deux constats du verrou du mois, joués le 16.12 de 09:15 à 09:40, portent sur B05 et la facture RE-VT2609-9005 : ils ne touchent ni B03 ni B08, et aucune des trois voies ne les change. La correction mesurée par K3 sur la réouverture d'octobre est déjà faite et poussée (§7 septies du compte rendu K7).

## 6. Ce que K7 fera, sur un mot

Le lot est prêt à exécuter la voie choisie, et seule la fenêtre tranche. K7 ne déplacera rien de lui même : les trois voies changent la substance de la troisième semaine, que le §5 du compte rendu soumet justement à l'intégration. L'envoi de session à session est refusé depuis ce conteneur, donc ce fichier est le canal : il est sur la branche `lauf4-k7-woche3`, poussé.
