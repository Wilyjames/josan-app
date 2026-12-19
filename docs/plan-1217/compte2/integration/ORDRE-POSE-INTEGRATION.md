# Ordre de pose — branches `reprise/c2-int-*` sur la tête n (`reprise/pose-1218-n-essai` @940486de62)

Pour C1 : poser de haut en bas. Chaque ligne = `git cherry-pick -x <plage>` sur la tête courante. La plage ne contient que les
commits PROPRES de la branche (une branche empilée contient aussi ceux de sa « base » : ne pas les reprendre).
Toutes les branches partent de 940486de62 (vérifié : `merge-base --is-ancestor`). Relevé `git ls-remote 'refs/heads/reprise/c2-int-*'` du 19.12 (19 branches, dont 2 « -tete » d'I143).

| ordre | branche | sha | base (empilée sur) | commits propres | plage à cherry-pick | lot §0 | fenêtre | note |
|---|---|---|---|---|---|---|---|---|
| 1 | c2-int-audit-reste-1219 | bbb7ff732e | n | 1 | 940486de62..bbb7ff732e | #1 | I136 | |
| 2 | c2-int-langue-1219 | 9b2f94d255 | n | 1 | 940486de62..9b2f94d255 | #2 | I136 | |
| 3 | c2-int-montages-1219 | 7cd71a8bd9 | n | 1 | 940486de62..7cd71a8bd9 | #4 | I136 | maxalter-band l.40 : patch besoins/rouges-pose-n/01 (I134) |
| 4 | c2-int-paie-garde-1219 | 8933ca7705 | n | 1 | 940486de62..8933ca7705 | #5 | I138 | |
| 5 | c2-int-audit-revue-1219 | bc1a56ab21 | n | 1 | 940486de62..bc1a56ab21 | #29 | I138 | |
| 6 | c2-int-maquette-1219 | aba8f1ac7f | n | 1 | 940486de62..aba8f1ac7f | #3 | I138 | |
| 7 | c2-int-ecran-choix-1219 | c9a22d4af1 | maquette (6) | 2 | aba8f1ac7f..c9a22d4af1 | #7 | I136 | + fermeture-compte/02 (remplace 01) |
| 8 | c2-int-solveur-schnell-1219 | 77b7c5352a | n | 3 | 940486de62..77b7c5352a | #6 perf + #11 | I136 | |
| 9 | c2-int-solveur-1219 | b6513e478f | solveur-schnell (8) | 3 | 77b7c5352a..b6513e478f | #18 | I136 | |
| 10 | c2-int-zwilling-reel-1219 | 75402d63c0 | n | 2 | 940486de62..75402d63c0 | #8 | I136 (gardée par I143) | variante tête plus récente : c2-int-zwilling-reel-1219-tete @e691ecef34 (sur d50c5e309b, I143) |
| 11 | c2-int-zwilling-graphe-1219 | bfc356b510 | zwilling-reel (10) | 2 | 75402d63c0..bfc356b510 | #12 | I136 (gardée par I143) | variante : c2-int-zwilling-graphe-1219-tete @b71e1b07a4 (sur reel-tete, I143) |
| 12 | c2-int-403-c2-1219 | f6f2f9ee3b | zwilling-graphe (11) | 3 | bfc356b510..f6f2f9ee3b | #22 | I136 | |
| 13 | c2-int-mutation-bancs-1219 | 19e4b79c04 | n | 1 | 940486de62..19e4b79c04 | #30 | I138 | après 403-c2 (12) : son hunk zwilling-403 non pris |
| 14 | c2-int-einmal-pur-1219 | d01a9746c8 | mutation-bancs (13) | 2 | 19e4b79c04..d01a9746c8 | #34 | I138 | |
| 15 | c2-int-bancs-paie-coupe-1219 | ef2659d5cc | einmal-pur (14) | 1 | d01a9746c8..ef2659d5cc | #35 | I138 | |
| 16 | c2-int-pilot-branche-1219 | b109e9b51e | n | 1 | 940486de62..b109e9b51e | #10 | I142 | puis pilot-p3, sens-essai-n (I142, à venir) |
| — | *à venir* : fristen-fragil (#15), bestaetigung-verantwortlich (#9), zwei-tabs-c2 (#20) | | | | | | I143 | à insérer avant 99 |
| — | *à venir* : autres lots I138 (relecture-*, banc-croise, rouges-base, zyklus-pur, garde-hotes, preuves-lignes, sql…) | | | | | | I138 | |
| 99 | c2-int-signalplan-cles-1219 | f56f15ce98 | n | 1 | 940486de62..f56f15ce98 | #37 | I138 | EN DERNIER : vérifie les clés de tous les lots (dépend d'audit-reste, banc-croise, fristen-fragil, perf, ziel-haus, zugang, zwei-tabs-c2, zwilling-graphe, zwilling-reel) |

Hors c2-int, déjà livrés en correctif seul (ne pas reposer) : abwaegung-rang + inverse-reel (rang 7b4ab60d2a, POSE-N #163), ziel-haus (c2-seul-ziel-haus 51f661bda0).
Patch à poser avec : `docs/plan-1217/compte2/besoins/integration/fermeture-compte/` (01 sur n seul, 02 avec ecran-choix).

## Mise à jour

```sh
git ls-remote origin 'refs/heads/reprise/c2-int-*'
# base d'une branche B = la branche c2-int dont la pointe est l'ancêtre le plus proche de B ; propres = count(n..B) - count(n..base)
```

## ⚠ La tête a bougé : pose-1218-n-essai = f5b5566928 (+71 commits sur 940486de62 : hotfix3, hotfix4, #149 choix-tor/01, A61 (2)…)

Essai à blanc (I144, non poussé) : plages ci-dessus cherry-pickées dans l'ordre sur f5b5566928, `--abort` à chaque conflit
(⇒ un lot empilé sur un lot en conflit hérite du conflit) :

| lot | sur f5b5566928 | cause |
|---|---|---|
| langue, montages | **propre** | — |
| audit-reste | conflit V2Vergleich.jsx (+ fichenIndex) | hotfix3 ef2a07438c change l'import de V2Vergleich (« import VGL… ») : union à refaire |
| maquette (I138) | conflit c2-maquette-choix.test.jsx | #149 choix-tor/01 aa0c92d489 (anfrageTor seule entrée) déjà posé |
| ecran-choix | conflit Choix/choixWelt/anfrageTor + 2 bancs | **probablement déjà couvert en grande partie** par #149 choix-tor/01 (même but : anfrageTor seule entrée) → à re-mesurer par patch-id/diff |
| solveur-schnell | conflit registres seulement (fichenIndex, schalterManifest) | régénérer par leurs scripts |
| solveur | conflit gesamt.js | hérité (solveur-schnell avorté : gesamt.js de perf absent) |
| zwilling-reel-tete (I143) | conflit fichenIndex seulement | régénérer |
| zwilling-graphe-tete, 403-c2 | conflit ReelModi/schalter/registres | hérités (reel avorté) |

⇒ BESOIN : rafraîchir audit-reste, maquette, ecran-choix, solveur-schnell (+ solveur), zwilling (-tete) et 403-c2 sur f5b5566928
(une fenêtre, mêmes résolutions qu'avant + registres régénérés). Le patch fermeture-compte est à re-mesurer sur f5b5566928 aussi.
