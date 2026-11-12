# Les trois droits d'écran du train 3 — **rattachés, 0 sans décision**

**Lot** B (intégration) · **lecture seule**, rien touché · 23.10.2026
Pas demandé : rattacher `abwesenheiten × qm`, `antr × qm` et
`stamm × einsatzleiter` à leur décision écrite, ou dire qu'il n'y en a pas.

> **Les trois en ont une, et c'est le mot de le propriétaire, dans ses propres
> commits.** Mieux : la décision est recopiée **sur la ligne de code
> elle-même**, donc elle se lit sans quitter `roles.js`.

## 1. Les deux décisions

| heure | décision, les mots de le propriétaire | commit | auteur |
|---|---|---|---|
| 22.10, 23 h 20 | « le profil QM doit avoir accès au anfrage de tank et aux urlaub » | `c5135e23e` | **le propriétaire** |
| 22.10, 23 h 25 | « le einsatzleiter doit pouvoir voir les stammdaten » | `c5804cc13` | **le propriétaire** |

Toutes deux dans `CONSIGNES-SIM5.md` (branche `sim5-koord`, l. 352 et 354),
sous l'en-tête **« DROIT donné par le propriétaire (ses mots) »**. Ce sont donc des
commits **de le propriétaire lui-même**, pas des transcriptions : la provenance est
la plus forte de la campagne.

## 2. Les trois paires, et où la décision est écrite

| paire | décision | où elle se lit dans le code |
|---|---|---|
| `antr × qm` | 23 h 20 | commentaire de fin de la ligne `qm` |
| `abwesenheiten × qm` | 23 h 20 | idem |
| `stamm × einsatzleiter` | 23 h 25 | commentaire de fin de la ligne `einsatzleiter` |

Les deux commentaires citent le §0 bis, l'heure, le nom de le propriétaire et ses
mots — et ils ajoutent la portée : **« LECTURE seule »**, avec la liste des
domaines qui restent fermés.

## 3. Le code, par la mesure

Un seul commit pose les trois : **`09f59bc96`**, « Les trois droits de
le propriétaire — QM lit Tank + Urlaub, l'Einsatzleiter lit Stammdaten », 22.10 à
20 h 52 — **31 minutes** après les deux décisions de 20 h 21. Le titre
annonce trois droits ; la mesure en trouve exactement trois. Rien de plus
n'a été pris au passage.

`git show --stat` : **2 insertions, 2 suppressions** — deux lignes
**remplacées**, aucune insérée. Les citations par ligne ne bougent pas.

## 4. La promesse « LECTURE seule » est tenue — vérifiée, pas supposée

Le commit **ne touche aucune ligne de `SCHREIB_BEREICHE`** (mesuré sur le
diff). Et à la tête du train 3, les six portes que les décisions disaient
fermées le sont :

| porte × profil | état |
|---|---|
| `kraftstoff × qm` | fermée |
| `tankbeleg_zuordnung × qm` | fermée |
| `antraege × qm` | fermée |
| `abwesenheit × qm` | fermée |
| `stammdaten × einsatzleiter` | fermée |
| `verwaltung × einsatzleiter` | fermée |

C'est la distinction que le fichier défend lui-même : « un écran se demande
à `DISPO_ALLOW`, un acte se demande à `darfSchreiben`, et les deux questions
ne se répondent jamais l'une par l'autre ». Ici elle a été respectée.

## 5. Pourquoi ces trois-là m'avaient sauté aux yeux

Elles ne sont pas un écart : elles **manquent à `sim5/integration-batch-b`**,
qui est simplement plus ancienne que le train 3. Le gel profil × écran les a
vues du premier coup en comparant les deux bases — c'est exactement ce qu'on
attend d'un gel, et le verdict est : trois droits réguliers, décidés par
le propriétaire, portés en lecture seule.

**lot B : 3 droits rattachés — 0 sans décision.**
