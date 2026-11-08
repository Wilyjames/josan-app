# PREUVE · Heute + coque FINALE · 69ae164319 (n9x1/2j3s)

## Composition
- 69ae164319 = c6ced59223 + la base fcb152fd5a. Elle contient bb70929fc8, b2a76a1ed5 et 153535077e. Elle ne contient pas 24c65d2151 (B1), ce qui est attendu.
- Merge-tree contre fcb152fd5a : propre. Contre B1 24c65d2151 : propre.
- Merge-tree contre KOMM a5844b2180 : CONFLITS dans src/styles/tokens.js et src/styles/qualitaet.js, en plus des artefacts docs.
  - tokens.js : teamMa* (2b) contre teamAv*/teamName* (KOMM). C'est une union simple.
  - qualitaet.js : MA_APP_TOKENS_CSS + MA_APP_CSS contre TEAM_TOKENS_CSS + TEAM_CSS. Il faut une union avec un ordre de cascade décidé par A.

## Gardes
- Invariants 22520/1901/21440 : OK.
- ESLint sur les fichiers touchés : 0.
- Build : 0. seed-prod-banc : exit 0.
- dist ne contient aucun de ces marqueurs : SEED_PALETTE_NAV, pal-chat-014, « Bin um 06:15 am Depot », seedPalette, paletteVersen, CHAT_PALETTE_MONTAG. bobe tient.
- Mineur : seedPalette.chat.js, nouveau seed, n'a pas de marqueur dans seed-prod-banc (8 marques ici, 11 sur B1). Il faut ajouter pal-chat-014 à l'union au moment de fusionner avec B1.
- Charte :
  - klassen : 0 (base 1) ;
  - schrift : 0 (base 34) ;
  - aucun des deux bancs n'est affaibli, seul MQ2_CSS est ajouté à STYLE (déjà jugé en 2b) ;
  - nouvelles règles .mx-q-links : uniquement des jetons var(--sp-*), aucun px.

## Bancs
maHeute + ma-design + maDesign2 : 160/160.

## Mutants sur les règles de aufgabenQuellen (7)
| Mutant | Ce qu'il change | Résultat |
|---|---|---|
| A | DRINGEND trié lui aussi | tué (⑥) |
| B | tri inversé | tué |
| C | Verfügbarkeit toujours en g2 | tué (⑦) |
| F | aeltesteZuerst non appliqué | tué |
| A-bis | sed raté, rejoué en A | — |
| **D** | heuteBasis sans `seit: l0.datum` | **SURVIT** (160/160) |
| **E** | Tankbeleg sans `seit: t0.gesendetAm…` | **SURVIT** (160/160) |

Les mutants D et E montrent que ⑥ n'éprouve aeltesteZuerst que sur des lignes au `seit` synthétique. Le câblage depuis les vraies sources (la ligne LN de heuteBasis, la ligne Tankbeleg) n'est éprouvé par rien. Si on retire l'un ou l'autre, la règle 3a est morte en prod et les bancs restent verts. C'est la même classe de défaut que y8d2 (geaendert).

## Verdict
REJETÉ, Majeur : D et E.

Correctif demandé, en un banc :
1. heuteBasis({lnFehlt:[…]}) → la ligne « ln » porte `seit` = la date montrée ;
2. la ligne Tankbeleg de useHeuteAufgaben porte `seit` = gesendetAm, sinon erstelltAm ;
3. sur des sources réelles, un LN et un Tankbeleg du même groupe g1/g2 s'ordonnent du plus ancien au plus récent.
