# Interrupteur `read_from["unterkunft:bett_glocke_ein_traeger_1121"]` — n°232 (nuit 21.11.2026, M8.projektierung)

Code : `src/modules/unterkunft/bettGlocke.js` (`bettGlockeTraeger`), appelé par `belegungAendern` (`src/modules/unterkunft/repository.js`, remplacement en ligne, nombre de lignes inchangé).
Banc : `src/__tests__/m8-nuit-1121/bett-glocke-jumeaux.test.js`.

## Ce que c'est
B saisi sur le lit de A sonne `uk-bett-doppelt:<haus>:B`. Modifier ensuite A sans lever le chevauchement sonnait aussi `uk-bett-doppelt:<haus>:A` : deux cloches jumelles pour le même conflit chez le profil Unterkunft.

## AUS (défaut : absente, "", "aus", "ein", true, "AN", carte illisible)
Aujourd'hui : la cloche porte l'id du séjour modifié (deux jumelles possibles).

## AN (la seule valeur "an")
La cloche porte l'id du séjour saisi le plus tard parmi ceux qui se chevauchent (rang dans la liste des séjours) :
- `belegen` ne change pas : le séjour saisi est le dernier ;
- une modification remplace la cloche existante au lieu d'en poser une seconde.

Le retrait (`raeumeBettDoppelt`, séjour touché et voisins de lit) couvre cet id.

## Qui perd quoi
Rien : une cloche au lieu de deux.
