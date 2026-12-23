# « In der App übernehmen » joué pour de vrai (STAGING, 23.12.2026, 09:35 à 10:38)

App du staging = la même que la production (3ad4ba9ac80, page `direkt-8fe87695.js`). Comptes d'essai seulement (`*.invalid`), aucune inscription aux notifications push, aucun envoi hors de la base.
Deux Schichten d'essai (« PROBE-GESTE-1223 offen » le 24.12., « PROBE-GESTE-1223 ersatz » le 26.12.) et une absence d'essai.

## Ce qui a été prouvé en base
| Geste | Avant | Après le Ja | Rückgängig |
|---|---|---|---|
| Personne interdite par le serveur (Plansperre) | place vide | « Nichts wurde geändert », la raison est dite, les pas suivants ne partent pas | rien à défaire |
| Place vide → personne | version 20, 0 envoi, 72 Aufgaben | personne inscrite, 2 envois, 2 Mitteilungen, 73 Aufgaben | non joué : la liste était fermée (voir plus bas) |
| Absent → Ersatz, « Plan senden » refusé à la question | version 22 | « abgerechnet » rempli, rien envoyé, version 23 | case vide à nouveau, version 24 |
| Ersatz au téléphone (360×780), « Plan senden » laissé de côté | version 24 | version 25 | version 26 |
| Réglage « Zeit, einen Mangel zu bewerten » 5 → 6 | 0 ligne | 1 ligne `zwilling_frist`, 1 ligne au Verlauf (qui, avant, après) | ligne inactive, 2e ligne au Verlauf |
| Stopp d'un Bereich, par l'écran (app construite avec `c4/direkt-stopp-h96d-1223` @ a8aa3b917ed) | 0 ligne | question de l'app, puis 1 ligne `zwilling_bereich_stopp`, 1 au Verlauf, la page montre « gestoppt · seit … » | « Wieder starten » : 0 ligne, 1 de plus au Verlauf, la page montre « läuft » |
| Stopp, droits (fonctions du serveur) | | Einsatzleitung refusée (42501), Lohn refusé (0A000) | |
| App construite depuis cette branche : une personne reprend les deux Schichten d'une autre | version 31 | la liste dit 1 personne, l'app demande pour 1, la même ; réponse « Abbrechen » : 0 Mitteilung, 0 cloche | « Alles ist zurückgenommen. » en 5,4 s, version 35 |

## Corrigé dans cette branche (app)
- `hand/handgriffe/plan.js` et `hand/index.js` : « Plan senden » comptait l'état d'avant les autres pas. La liste disait « geht an 1 Person » en nommant quelqu'un d'autre que la personne choisie, puis l'app demandait pour 2. Elle compte maintenant avec la fonction de l'app (`planSendenLage`) sur la semaine telle qu'elle sera après les pas d'avant : qui entre est compté, qui n'a plus de Schicht ne l'est plus. L'état relu au « Ja » reste l'état brut. Une première version (48c2319a8e7) comptait encore la personne entièrement remplacée ; vu en jouant l'app construite, corrigé.
- `planspielFassung/geste/uebersetzen.js` : l'Aufgabe s'appelait « Weg C: 1 Person springt ein: 1 Punkt klären ». Elle ne disait ni la Baustelle ni le jour, et une deuxième Schicht était refusée (« Diese Aufgabe ist schon offen »). Elle nomme maintenant la Baustelle, le jour et la chose (lu dans l'app construite : « …, Do 24.12. und 1 weitere Schicht: 2 Punkte klären »).

## À reprendre dans la page (`in-app.patch`, fichier `seite/in-app.js` du bus)
Après le Ja, la page restait dans la Simulation, fenêtre ouverte : la ville montrait encore, 168 secondes plus tard, le cas que l'app avait déjà réglé. Avec le correctif, la fenêtre se ferme, la page revient à « Jetzt » et prend le nouvel état toute seule (essayé sur le staging : le cas a disparu 47 secondes après le Ja, machine très chargée).

## Reste ouvert
- `GesteEmpfang.jsx`, fonction `zu` : fermer la liste jette le résultat, donc « Rückgängig » n'est possible que tant qu'elle est ouverte. Après, il faut passer par le Wochenplan.
- La page propose des personnes que le serveur refuse (Plansperre « fehlt ») et dit « Alle Nachweise gelten » : 2 propositions sur 3 dans le staging. Rien de faux n'est écrit, mais le Ja échoue.
- `planspiel:fassung_stopp_1223` : aucun code ne lit cette clé dans 3ad4ba9ac80. Il est dans `c4/direkt-stopp-h96d-1223` @ a8aa3b917ed, qui se réunit sans conflit avec cette branche. Selon la fiche du lot, les anciens Abläufe du Netz v1 ne sont pas arrêtés par ce Stopp : la phrase « Alles in diesem Bereich steht sofort auf Stufe 0 » dit plus que ce qui est fait.
- Lu dans le code (`planSenden.js`, `planAnAlleSenden`), pas joué : la liste compte encore quelqu'un que la garde d'envoi de l'app écarte ensuite (absence approuvée, Schicht refusée). La question de l'app, elle, donne le bon nombre.
- Pas essayé : le réglage et le Stopp au téléphone, et ces trois gestes avec le profil Einsatzleitung dans l'écran.
