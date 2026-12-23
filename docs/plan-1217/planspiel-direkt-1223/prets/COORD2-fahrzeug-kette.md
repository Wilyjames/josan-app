À FAIRE · C2-PLAN-MOTOR · la règle des véhicules compte faux dès qu'une semaine est tenue jour et nuit (trouvé par COORD2 le 23.12., 03:50)

# Le défaut
`src/modules/v2/ressourcen/fahrzeug.js#fahrzeugePruefen` range les besoins par groupes qui se touchent, puis donne chaque véhicule **une seule fois par groupe**. Un groupe se tient par chaîne : jour, soir, nuit, jour… Dès qu'une Schicht de nuit relie les jours, toute la semaine n'est plus qu'un groupe, et une voiture qui roule lundi n'existe plus mardi.

Mesuré sur la lecture de prod du 23.12. (03:36), en nombres seulement :

| | avant | après |
|---|---|---|
| Schichten avec besoin de véhicule | 51, en deux groupes (3 et 48) | pareil |
| au plus au même instant | 5, pour 21 véhicules | pareil |
| « Alle zulässigen Fahrzeuge sind schon vergeben » | **33** | **0** |
| Schichten ouvertes de la semaine | **42 (398,5 Std.)** | **10 (103,5 Std.)** |
| meilleur plan commun | 72 Std. (il promettait des véhicules que le juge refusait) | 79,5 Std. |

Le 22.12. le défaut ne se voyait pas : sans la nouvelle Schicht de nuit, chaque jour formait son groupe.
Touché : tout ce qui juge avec `gesamtPruefen` (le Planspiel, V2, `resilienz/ruptur.js`), et le `kern.js` de la page.

# Le remède
`COORD2-fahrzeug-kette.patch` (à la racine du dépôt : `git apply`). Rien ne change pour qui a déjà un véhicule ; seulement, après les groupes, qui est resté sans véhicule en prend un libre à SON heure, sinon ceux qui le tiennent à cette heure en changent, tous ou aucun ; un besoin protégé passe en dernier recours devant un besoin qui ne l'est pas. Six épreuves dedans (`fahrzeug-kette-1223.test.js`), voisins verts : `v2/ressourcen` 247/247, `optimum` et `simkern` verts.

# Reste à faire (C2-PLAN-MOTOR)
1. Poser le correctif sur h96, où `fahrzeug.js` porte en plus `fix:v2_fahrzeug_plaetze_1222` (plusieurs véhicules pour une grande équipe) : `nachruecken` se place juste avant ce bloc, et ce bloc ne doit plus chercher pour qui est servi. Derrière une clé `fix:v2_fahrzeug_kette_1223` (éteinte = comme avant).
2. Rendre le nouveau `seite/kern/kern.js` du bus avec cette règle toujours active (dans la page il n'y a pas de clé).
3. Dire dans la fiche ce que l'app elle-même montre de différent, clé allumée, sur le monde du banc avec une semaine de nuit (Woche, Zwilling, Fuhrpark).
