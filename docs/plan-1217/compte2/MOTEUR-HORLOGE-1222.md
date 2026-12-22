# Moteur du Planspiel (plan1222) : la règle de l'horloge, à porter dans h94

Trouvé le 22.12.2026 en corrigeant la maquette après l'audit V2 du Chef. Rien de cela n'est en production : h94 (`reprise/c2-hotfix-h94-1222` @ b9a53bf7539) est en pause, la production est h93c.
Le correctif vit pour l'instant dans le noyau de la maquette (copie locale de 50f7da4be46). Le diff complet est à côté : `MOTEUR-HORLOGE-1222.diff` (4 fichiers, +36 −12, du code seulement, aucune donnée).

## La règle (celle de la maison, appliquée à la minute)
1. **« Was schon läuft, läuft zu Ende. »** Un poste déjà commencé finit normalement : les heures faites ne se perdent pas. Une absence ou une panne supposée maintenant vaut pour les postes qui n'ont pas commencé.
2. **Rien de ce qu'on décide maintenant ne commence avant maintenant.** Un remplaçant ou un véhicule donné à un poste arrêté compte à partir de l'heure du calcul, pas depuis le début du poste.
3. **Un seul plan pour la même semaine.** Un événement qui rouvre tout le tableau (chantier fini, poste annulé, nouvelle personne) fait la même recherche que la semaine entière, véhicules compris.

## Les cinq changements
| Fichier | Changement | Pourquoi |
|---|---|---|
| `optimum/kombination.js` (causes) | `rollt(e)` : un poste commencé n'est rouvert ni par `FAHRZEUG_WEG` ni par `FAHRZEUG_OFFEN` | l'équipe est sur place ; un véhicule qui ne sert plus compte pour les postes à venir. Sans cela, le plan changeait le véhicule d'un poste qui finissait 27 minutes plus tard et lui attribuait 8 heures « sauvées » |
| `optimum/kombination.js` (`optionBauen`) | plancher `jetztSpaet` pour un poste arrêté déjà commencé | le début d'une étape n'est jamais avant l'heure du calcul |
| `simkern/ereignisse.js` | `anwenden(…, { jetzt })` : une absence ne retire pas la personne d'un poste commencé ; une panne avec date vaut à partir de la fin du poste qui roule | avant, une panne supposée maintenant comptait comme perdues des heures déjà travaillées |
| `simkern/index.js` | passe `jetzt` à `anwenden` ; `ganz = opt.umfang === "alle" \|\| A.auchOffene` | avant, « semaine entière » et « poste annulé » donnaient deux plans différents pour les mêmes heures (onze changements de véhicule d'un côté, un seul de l'autre) |
| `optimum/schwach.js` | les sondes « qui ou quoi peut tomber » partent de la fin du poste en cours | avant, 11 pannes sur 33 « coûtaient des heures », toutes sur un poste déjà en cours : aucune n'était réelle |

## Mesuré sur la copie du 22.12.2026, 14:03 (aucun nom, aucun montant)
- Meilleur plan de la semaine : 87,9 h sauvées sur 103,5 h ouvertes, 19 étapes (2 personnes, 2 véhicules sur 10 postes), aucune étape sur un poste commencé pour son seul véhicule, aucune étape qui commence avant 14:03.
- Résistance : 33 absences ou pannes essayées, aucune ne coûte d'heure (25 sont « knapp »).
- Prochaine heure : 3 lignes rouges au lieu de 4 ; 13 postes et 17 personnes dans l'heure.
- Les 16 scénarios : 291 valeurs sur 296 identiques à l'enregistrement de l'app ; les 5 qui changent sont les phrases du meilleur plan, maintenant égales partout.
- Tests du moteur (`optimum/__tests__` + `simkern/__tests__`, 15 fichiers) : 379 sur 379, lancés seuls avec `--testTimeout=90000` ; sous charge, `szenarien-1222 > reglerRechnen` dépasse ses 20 s (12 sur 12 quand il tourne seul).

## À faire en portant dans h94
- Ajouter les tests unitaires de la règle : (a) poste commencé + véhicule sans TÜV : aucune cause, aucune étape ; (b) absence supposée maintenant : le poste en cours reste, le suivant s'ouvre ; (c) panne avec date : vaut à la fin du poste qui roule ; (d) poste annulé : même plan que la semaine entière ; (e) aucune étape avec `beginn < jetzt`.
- `optimum/suche.js` ne connaît pas le plancher de l'horloge : le classement peut être sous-optimal dans un conflit d'un seul véhicule entre un poste commencé et un poste à venir. Les chiffres annoncés sont justes.
- L'app calcule sa prévision à l'heure murale : c'est juste dans l'app (elle vit). Dans une copie figée, il faut passer l'heure de la copie (`eingang.jetzt`).
- Défaut à confier : une ligne rouge de la prévision (poste de 22:00 sans véhicule utilisable) n'a ni signal ni cas correspondant dans le Planspiel. Dans la maquette, la ligne renvoie à l'étape du meilleur plan de la semaine (mêmes heures).
- Défaut de libellé à corriger dans `simkern/optionen.js` (`optionTitel`) : il compte les personnes distinctes mais, pour les véhicules, le nombre de postes (« 10 Fahrzeuge wechseln » pour 2 véhicules sur 10 postes). La ville écrit « 2 Fahrzeuge wechseln (in 10 Schichten) » ; la maquette reprend cette forme partout.
- La référence `kern/daten/gegenprobe-neu.json` de la maquette vient du moteur non corrigé : à régénérer.
