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
| « Le banc ne joue pas le geste » (motif propre du comparateur, recherché explicitement) | **0** | ce motif précis n'apparaît NULLE PART dans les 787 — je le dis plutôt que de forcer un résultat dans cette case |
| Vraie absence de l'app, confirmée (→ BEFUNDE) | **0** | aucune, à ce stade, n'est prouvée au-delà du doute : voir la section « 2 qui restent » |
| Reste, non classé avec certitude | **2** | `vorschuss-antrag` (M07, M12) — ni `fuerEcran`, ni absence prouvée ; piste la plus probable : un écart de format texte sur le montant, pas creusé jusqu'au bout |

**753 + 32 + 2 = 787.** Le « banc ne joue pas » et le « BEFUNDE confirmé » sont bien à zéro sur cette
famille précise (le comparateur masquait tout) — ça ne veut pas dire que ces deux cases n'existeront
jamais : une fois K2 corrigé, les 753 (et les 32) se rejoueront, et c'est SEULEMENT à ce second
passage que certains pourraient basculer dans l'une de ces deux cases. Rien n'y est aujourd'hui.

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

## Les 2 qui restent, non résolus avec certitude

`vorschuss-antrag | Vorschuss beantragt <M>` (M07 le 27.11, M12 le 30.11) : le banc lit vraiment
l'écran des Anträge (`quelle: "ma-tab:antr"`, pas `fuerEcran`), trouve une ligne au statut
« beantragt », mais aucune ne porte le montant attendu (« 250,00 € » / « 150,00 € »). Le composant
qui affiche ces lignes (`MaSonstigeAntraege.jsx:425`) rend bien le montant dès que `a.betrag != null`,
SANS condition de statut — donc l'app devrait l'afficher même « beantragt ». Pistes non tranchées :
un écart de format texte (espace insécable, virgule) entre ce que le banc cherche et ce que `euro()`
rend, ou une valeur `betrag` réellement absente dans CES deux semis précis. Je ne force pas de
verdict sur 2 occurrences sans l'avoir vu s'exécuter.

## Méthode, pour qui veut rejouer ce comptage

Lecture directe des 28 `docs/AUTOPILOT/VT2609/LAUF-4/VERGLEICH-*.json` (champ `gesten[].motif`,
klasse `"A"`), croisée avec `docs/AUTOPILOT/VT2609/LAUF-4/BEWEIS-BANC-<jour>.jsonl` (le `werte[]`
de la ligne du même `id`, champ `fuerEcran`). Aucune base, aucun navigateur, lecture seule.
