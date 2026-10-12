# Triage M4 — la famille klasse A « oracle X, banc null » (12-13.10.2026)

Mission : instruire les 736 écarts de classe A relevés par K3 sur les 28 `VERGLEICH-<jour>.json`,
grouper par porte et par clef d'oracle, juger chaque groupe (K2 / K3 / BEFUNDE). Socle : v2-socle
`3b96d032b`.

## Les chiffres, demandés par la coordination (13.10.2026)

Sur les **787** écarts examinés (755 « banc null » + 32 « chemin d'oracle mal cité ») :

| Catégorie | N | À qui, et quand |
|---|---|---|
| Bug du comparateur (`fuerEcran` ignoré) | **753** | K2 — **à re-trier entièrement après son correctif** de `vergleich.mjs` ; ce ne sont pas 753 défauts distincts, c'est UN défaut d'outillage qui en imite 753 |
| Chemin d'oracle mal cité (préfixe `<fichier>#`) | **32** | K2 — même fichier (`pfadLesen`), correctif déjà connu, déjà confirmé par la coordination |
| Lecteur du banc compare un nombre brut à un montant formaté | **2** | K2 — `leser.mjs:263` (`LESER.antr`), troisième défaut distinct de la même famille d'outillage, résolu ci-dessous (13.10) |
| « Le banc ne joue pas le geste » (motif propre du comparateur, recherché explicitement) | **0** | ce motif précis n'apparaît NULLE PART dans les 787 — je le dis plutôt que de forcer un résultat dans cette case |
| Vraie absence de l'app, confirmée (→ BEFUNDE) | **0** | aucune, à ce stade, n'est prouvée au-delà du doute : les 787 sont closes |

**753 + 32 + 2 = 787. Clos : les 787 ont chacun un verdict, aucun reste.** Les deux cases à zéro ne
resteront peut-être pas à zéro pour autant : c'est seulement au second passage, après le correctif
de K2 sur `vergleich.mjs` ET `leser.mjs`, que certains des 753 pourraient basculer dans l'une des
deux — rien n'y est aujourd'hui, l'outillage masquait tout.

## Le chiffre ne colle pas à 736, et voici pourquoi je ne l'ai pas forcé

Comptage rigoureux, par motif exact dans les 28 `VERGLEICH-*.json`, klasse A :
- **755** motifs `« X » : oracle "Y", banc null` (valeur attendue, banc rend `null`) ;
- **32** motifs `l'oracle ne porte pas le chemin « X » cité par « Y »` (citation d'oracle) ;
- 168 autres motifs klasse A, hors de ce qu'on m'a demandé (verdicts de contrôle, désaccords
  d'issue globale — pas « banc null »).

755 + 32 = 787, pas 736. Je n'ai pas de script de K3 à rejouer pour retrouver son chiffre exact ;
le mien est reproductible (`node` sur les 28 fichiers, méthode ci-dessous), je le donne tel quel
plutôt que de forcer un alignement que je ne peux pas prouver.

## LE RÉSULTAT QUI CHANGE LA MISSION : 753 des 755 (99,7 %) ne sont AUCUN des trois verdicts proposés

Pour chacun des 755, j'ai relu la ligne RÉELLE du banc (`BEWEIS-BANC-<jour>.jsonl`, pas seulement le
`VERGLEICH` qui la résume) à l'entrée `werte[]` qui porte le `was` cité. **753 sur 755 portent
`"fuerEcran": true`**, avec le motif : *« valeur à relire à l'écran : le geste ne nomme pas l'écran
qui la montre »*. C'est une annotation VOLONTAIRE du joueur de banc : cette valeur précise est
délibérément laissée à la phase écran, pas un oubli.

Le défaut est dans le COMPARATEUR, pas dans le banc, pas dans l'oracle, pas dans l'app :

- `scripts/v10/lauf4/vergleich.mjs:138-141` (`wertVon`) lit `t.wert` et rend `{gefunden:true,
  wert:null}` SANS jamais regarder `t.fuerEcran`.
- `scripts/v10/lauf4/vergleich.mjs:184-187` compare alors `b.wert` (`null`) à `w.soll` (la valeur
  attendue) et tombe directement en klasse A — AVANT MÊME D'ATTEINDRE L'ÉTAPE ③ (`l'écran`, l.189
  et suivantes), qui aurait rendu `OFFEN` (`fehlt: "ecran"`) si elle avait été atteinte, puisque le
  champ `ecran` de ces 753 gestes est `null` (phase écran pas encore jouée — vérifié sur plusieurs
  échantillons, dont `2026-12-03|mitarbeiter|feierabend|M01#v3`).

**Correctif proposé, nommé mais pas posé (je n'y touche pas, la mission est d'instruire) :**
`wertVon` doit transmettre `fuerEcran`, et la boucle de la ligne 184 doit, quand
`w.fuerEcran === true` et `b.wert === null`, se comporter comme si le banc n'avait rien à en dire —
soit sauter directement à l'étape ③ pour CETTE valeur, soit rendre `OFFEN` si `ecran` est encore
`null`, au lieu de klasse A.

**À qui** : ni K2 (le banc fait exactement ce qu'il a annoncé faire), ni K3 (la clef d'oracle est
juste), ni une ligne BEFUNDE (rien ne prouve une absence de l'app — la valeur n'a simplement pas
encore été relue où elle se lit). **L'outillage LAUF4 lui-même** (`vergleich.mjs`), que je ne sais
pas attribuer à K2 ou à un autre lot sans le lui demander — je le nomme précisément plutôt que de
deviner.

**Portée** : 252 des 253 groupes (porte, clef d'oracle) de la famille « banc null » partagent ce
même défaut de comparateur — la table `M4-TRIAGE-CLASSE-A-BANC-NULL.jsonl` les liste tous, avec
occurrences et jours touchés. Les sept plus gros (`feierabend`, `schicht-planen`,
`schicht-bestaetigen`, `check-in`, `durchfuehrung`, `fg-antworten`, `fg-bestaetigen`) totalisent
381 des 755 occurrences à eux seuls.

## Les 32 « chemin d'oracle mal cité » : confirmés, c'est bien le bug nommé dans la mission

Les 32 citent TOUTES un chemin de la forme `orakel.json#<chemin.reel>` ou
`src/diagnose/gate-sweep.json#<chemin.reel>`. `pfadLesen` (`vergleich.mjs:87-95`) scinde le chemin
sur `.`/`/` SANS jamais retirer le préfixe `<fichier>#` : pour `"orakel.json#lohnJeMonat.2026-11"`,
il cherche la clé littérale `orakel` à la racine de l'objet oracle — qui ne l'a pas — et échoue
immédiatement, quel que soit le reste du chemin. **Correctif connu, K2** (nommé dans la mission) :
retirer tout ce qui précède et inclut un `#` avant de scinder.

**Portée** : 32 occurrences, 32 groupes distincts (chaque porte n'y figure qu'une fois sur la
fenêtre). Dominé par `lohnJeMonat.2026-11` (8 portes différentes le citent).

## Les 2 qui restaient : RÉSOLUS (13.10.2026)

`vorschuss-antrag | Vorschuss beantragt <M>` (M07 le 27.11, M12 le 30.11). **Troisième bug de la même
famille d'outillage (K2), distinct des deux autres : le lecteur du banc trouve la ligne, mais compare
mal sa valeur.**

`scripts/v10/lauf4/banc/leser.mjs:263` (`LESER.antr`) : `wert: a.betrag ?? [...]` rend `a.betrag` TEL
QUEL — un nombre BRUT (`250`), jamais mis en forme. L'app, elle, affiche `euro(a.betrag)` =
« 250,00 € » (`src/modules/antraege/components/MaSonstigeAntraege.jsx:425`, sans condition de statut
— donc bien affiché même « beantragt », l'app n'est pas en cause). `zeileSuchen`
(`leser.mjs:289`) scinde le « soll » attendu sur la virgule : `"250,00 €"` devient les morceaux
`["250", "00", "€"]`, et cherche CHACUN dans le corpus texte de la ligne. Le corpus ne contient que
`"250"` (le nombre brut, sans mise en forme) — qui ne porte PAS la sous-chaîne `"00"` (« 250 » a un
seul zéro). Le morceau `"00"` ne se trouve donc jamais, et `zeileSuchen` rend `gefunden: false` avec
exactement le motif mesuré : « aucune ne porte « 250,00 € » ».

**Vérifié, pas deviné** : le monde porte la donnée (`a.betrag = 250`), l'app l'affiche formatée, le
lecteur du banc la trouve (la ligne existe) mais la compare SANS la mettre en forme. **Correctif
nommé** : `wert: a.betrag != null ? euro(a.betrag) : [a.von, a.bis].filter(Boolean).join(" → ") ??
null,` (ou équivalent) à la ligne 263 — je ne le pose pas, la mission est d'instruire.

**À qui** : K2, même fichier de famille que les deux autres correctifs
(`scripts/v10/lauf4/banc/leser.mjs`, voisin de `vergleich.mjs`) — un TROISIÈME défaut distinct dans
le même outillage, pas une absence de l'app.

## Méthode, pour qui veut rejouer ce comptage

Lecture directe des 28 `docs/AUTOPILOT/VT2609/LAUF-4/VERGLEICH-*.json` (champ `gesten[].motif`,
klasse `"A"`), croisée avec `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-<jour>.jsonl` (le `werte[]`
de la ligne du même `id`, champ `fuerEcran`). Aucune base, aucun navigateur, lecture seule.
