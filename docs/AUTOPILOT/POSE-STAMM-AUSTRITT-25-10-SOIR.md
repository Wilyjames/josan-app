# POSE · STAMM-AUSTRITT + suite du hotfix — 25.10.2026, 22:33 UTC

Tête posée **`bd902da37`** (tip de `pose-train26`), aux DEUX mondes.

## Porte C1

Base = `0a158cad5`, c'est-à-dire **la tête en ligne elle-même** : avance simple.
**0 empreinte manquante.** Rien d'effacé.

## Ce qui part

| commit | effet |
|---|---|
| `bd902da37` | **on ne pouvait PAS retirer un Mitarbeiter** — même défaut que la fiche neuve, autre boucle |
| `70d962716` | retrait de 3 artefacts régénérés qu'une passe de bancs avait réécrits |
| `4f78c87e1` | LAUF 4, table de jeu rejouée (`--controle EXIT=0`) |
| `1b836adfc` | bouton du haut sur une ligne sans garde, 4 bornes dérivées au lieu d'être recopiées |

Seul `bd902da37` change le comportement à l'écran ; les trois autres gardent la
branche verte sur 5 bancs. `src/legacy/App.jsx` reste à **22593 lignes**.
Aucune migration SQL.

## A/B jugé sur les octets servis

| | avant (jusqu'à 22:33) | après |
|---|---|---|
| morceau d'entrée | `index-VAob0V5e.js` | `index-g174xIkD.js` |
| md5 | `11e96993…` | `ff55ef11ff52d6e78e9163d79d36dbcd` |
| taille | 2 069 576 | 2 069 576 |

**Troisième fois que la taille est identique à l'octet.** Seul le md5 tranche.

Témoin du geste, dans `postfachAdapter-*.js` — les gardes de collision sur
`fiche` :

* **avant** : `r&&n&&!yE(r.fiche,n)` **et** `n&&t&&!yE(n.fiche,t)` — deux
* **après** : `r&&n&&!yE(r.fiche,n)` seule — **une**

La seconde garde, celle du chemin de DÉPART, a disparu : c'est exactement
`bd902da37`. Un départ n'écrit aucune valeur de fiche, il éteint la ligne ;
une ligne qui diverge du bloc n'était donc pas un conflit avec ce geste-là, et
le refus était définitif. La garde de la fiche NEUVE, elle, reste en place.

Clé `Aus dem Wochenplan deiner Schichten` : toujours présente (1 occ.) sur les
deux mondes.

md5 identiques sur production, staging et mon arbre, pour le morceau d'entrée
comme pour `postfachAdapter-BvWukUDB.js` (`194b7d9c…`).

Version ID staging `3444d7b6-77eb-4060-a140-3f3686bfc5ce`,
production `e56c7a79-c6d8-431f-b896-8e9b609d026e`.

## Ce que je ne garantis pas

* Une **garde retirée** ne se voit pas le jour où on la retire. Le raisonnement
  est écrit dans le code et le banc `sim5-stamm-austritt-zeile-anders` le
  couvre, mais c'est une suppression : à surveiller.
* Le banc complet n'a pas été rejoué par moi sur cette tête.
* Pose faite sans la synchronisation préalable (ordre direct et répété de
  le propriétaire, créneau immédiat).
