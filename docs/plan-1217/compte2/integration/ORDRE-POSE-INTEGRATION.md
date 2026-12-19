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

## I145 — rafraîchissement sur les têtes b5537e74a9 → 99059646f0 → 492ef8c0d9 (relevé final sur 5943522338)

La tête a bougé quatre fois pendant le lot : les suffixes de branche suivent la tête de départ (`-b5`, `-99`, `-49`), pas `-f5`.
Toutes les branches I145 : commits `cherry-pick -x` des commits PROPRES ; conflits notés dans le message du commit ; registres
(fichenIndex, schalterManifest) refaits par leurs scripts (`--pruefen` = 0 partout).

### État de chaque lot au 19.12 (tête 5943522338)

| lot | ancienne branche | état | branche à poser |
|---|---|---|---|
| audit-reste | c2-int-audit-reste-1219 bbb7ff732e — **REMPLACÉE PAR** -b5 a5ebd876d5 | **déjà dedans** (fusion 225) | — (-99 c4de02cbb0, -49 5ac60c6b1b : périmées) |
| langue | c2-int-langue-1219 9b2f94d255 | propre sur 5943 | c2-int-langue-1219 (inchangée) |
| montages | c2-int-montages-1219 | **déjà dedans** | — |
| paie-garde | c2-int-paie-garde-1219 8933ca7705 | propre sur 5943 | inchangée |
| audit-revue | c2-int-audit-revue-1219 bc1a56ab21 | propre sur 5943 | inchangée |
| maquette | c2-int-maquette-1219 aba8f1ac7f | **déjà dedans** par #149 choix-tor/01 (aa0c92d489, même scène, clé faisable « an ») | — |
| ecran-choix | c2-int-ecran-choix-1219 c9a22d4af1 — **REMPLACÉE PAR** -b5 08656f3e77 | **déjà dedans** (fusion 224) : code + bancs par #149, fiches par -b5 | — |
| choixWelt (demande C1) | patchs fermeture-compte/01-03 — **REMPLACÉS PAR** c2-seul-choixwelt-repli-1219 518f694e9f | **déjà dedans** (fusion 227) | — |
| solveur-schnell, solveur | -1219 | **déjà dedans** (fusion 193…) | — |
| zwilling-reel(-tete), zwilling-graphe(-tete), 403-c2 | -1219 / -tete | **déjà dedans** (fusions 191, 192) | — |
| mutation-bancs → einmal-pur → bancs-paie-coupe | -1219 (empilées) | propres sur 5943 | inchangées (poser bancs-paie-coupe = les 4 commits) |
| pilot-branche → pilot-p3 → sens-essai-n → pilot-plan | -1219 — **REMPLACÉES PAR** -99 (ddd7bb0fca, ba9fa3e098, 7498401325, 9d1bb88e56) | **déjà dedans** (dossier-a61 : da739dcf72…0829e17f02) | — |
| fristen-fragil | -1219 — **REMPLACÉE PAR** -b5 36ef889534 | **déjà dedans** (fusions 206, 222) | — |
| zwei-tabs-c2 | -1219 — **REMPLACÉE PAR** -b5 3a768c2466 (-99 de15df8d26 périmée) | **déjà dedans** (fusions 211, 223) | — |
| garde-hotes, relecture-c2-moteurs, relecture-sql-c2, sicht-ma-c2, zyklus-pur | -1219 | **déjà dedans** (fusions 212–216) | — |
| signalplan-cles | -1219 f56f15ce98 | propre sur 5943, EN DERNIER | inchangée |

**Reste à poser sur 5943522338, dans cet ordre (essai à blanc : 8 commits, aucun conflit)** : langue, paie-garde, audit-revue,
bancs-paie-coupe (mutation-bancs + einmal-pur compris : `5943522338..ef2659d5cc`), signalplan-cles.

### Preuves (`--maxWorkers=1`, fichier seul, TZ=UTC et Europe/Berlin ; grep `failed|skipped|:: *$` vide sauf mention)

- choixwelt-repli (sur b5 puis 492, avec ecran-choix-b5) : fermeture-1219 12/12, abwaegung-rang 15/15, faisable 19/19, ecran-choix 15/15,
  rang-aus-empreinte 6/6, rang-schalter 11/11, c2-maquette-choix 5/5 ; choixWelt.js `split("\n")` = 85 = BASIS ; banc ⑥ sans exception.
  rang-aus-empreinte était rouge 5/6 sur la tête b5 avant le commit (fixture de 1127c6eda2) : fixture réécrite par le banc
  (RANG_AUS_SCHREIBEN=1) sur la tête SANS le lot (câblage StrategieGF/Choix/choixWelt défait par `git apply -R`).
- audit-reste (b5, 99, 49) 21/21 ; fristen-fragil-b5 24 + 11 + 7 ; zwei-tabs-c2 13/13 ; pilot-branche 13 + 16 + 46 + 10 ;
  pilot-p3 17/17 (avec le banc qui remplit la porte A61, ba9fa3e098 ; la version de la tête passe aussi 17/17).
- keine-paie : vert sur chaque branche (451 à 463 tests selon la tête), aucune exception ajoutée.
- build factice (11 VITE_SUPABASE_* → https://faux.supabase.co) : EXIT 0, 167–168 assets, 0 hôte réel
  (`bank.supabase.co` = littéral d'une liste d'hôtes factices d'une garde, pas un hôte).

### BESOIN COMPTE 1 (hors I145, préexistant sur la tête)

- `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` « liste exacte : chaque fiche concept-v2-* est une clé du plan » : ROUGE
  sur 99059646f0 et 492ef8c0d9 (les fiches concept-v2-* posées après 940486de62 n'ont pas de clé dans pilot/plan.js). Ajouter
  ces clés au plan pilote, c'est décider de leur phase et de leur profil : la décision revient au propriétaire du plan.

### I145 (2) — rejeu des 5 lots restants sur 5943522338 (cherry-pick, bancs du lot, keine-paie, build factice)

| lot | application | bancs du lot UTC + Berlin | keine-paie | build | à poser |
|---|---|---|---|---|---|
| langue 9b2f94d255 | propre | pruefen 12/12 | 463 | 0 hôte | **c2-int-langue-1219** |
| paie-garde 8933ca7705 | propre | paie-garde-graphe **4/5** : 4 tests de la tête importent `src/lib/woche.js` en direct (daten-offenbach/kunde-infrago-fusion-pglite, quellen-a15/bestaetigung-version-kette-1219, vitesse-1218/week-einsaetze-gemerkt, ansicht/terrain/am-datum-1219) | 463 | 0 hôte | BESOIN C1 (ces 4 tests sont du compte 1 : passer par la porte, ou les inscrire comme cas connus) ; la garde n'est PAS assouplie |
| audit-revue bc1a56ab21 — **REMPLACÉE PAR** c2-int-audit-revue-1219-59 @a28a7b3fdb | propre | 11/11 (6 `it.fails` refermés par la tête → `it`, comme le demande l'en-tête du banc) | 463 | 0 hôte | **-59** |
| bancs-paie-coupe ef2659d5cc (+ mutation, einmal) | propre | 13 fichiers verts ; audit06-1219 **15/16, déjà rouge sur 5943 sans le lot** (« seul V2Tafel importe wahrheit06 ») | 463 | 0 hôte | **c2-int-bancs-paie-coupe-1219** ; audit06 : BESOIN, préexistant |
| signalplan-cles f56f15ce98 | propre | c2-cles-2bis **107/116** : liste de 51 clés contre 79 fiches *-1219 sur la tête ; `ansicht/zugang.js` et `ansicht/haus/hausSchalter.js` absents (les c2-seul zugang/ziel-haus ont un autre chemin, ziel-haus 51f661bda0 pas encore posé) | 463 | 0 hôte | NE PAS POSER en l'état : liste §2bis à re-mesurer sur la tête (prochaine fenêtre) |

maxalter-band-1219 (PRIORITÉ 1) : rouge 3/4 sur 5943 → patch `besoins/integration/maxalter-band/01-tete-5943522338.patch` (zone v2/anschluss).
d0d755fc59 (c2-rouges-tete-2) : INUTILE — #149 couvre le même but ; 5 fichiers en conflit sur la tête ; il remettrait +2 lignes dans choixWelt.
