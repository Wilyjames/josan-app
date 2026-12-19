# Non-régression de la PROD a4592778f0, avec l'attrape de paie (RECETTE, compte 2, 19.12.2026, 11:26–12:24Z)

Ordre de COORD2 (10:57Z et 11:07Z) : rejouer les NON PROUVÉ en utilisant l'attrape par nom.

## Montage
- Worktree détaché sur a4592778f0. Rien n'est fait sur la prod réelle.
- L'attrape commune est celle de PLANSPIEL-2 (reprise/paie-attrappe-1219 @ 6aa36fe2cf). Elle est copiée dans le worktree, sans commit.
  - Son banc.mjs : VERT, 16 OK, 0 ROT, [wache] 0 paie.
  - Elle couvre 126 modules de paie et 614 noms.
- Les bancs tournent sous la wache de C. Chaque fichier est joué seul, avec --maxWorkers=1, en UTC et en Berlin.
- Liste de 418 fichiers :
  - les 216 NON PROUVÉ d'e975 ;
  - les 22 bancs changés entre e975 et a459 ;
  - les 192 verts d'e975, rejoués pour confirmation.
- Ont été rejoués SEULS, sans parallèle :
  - les bancs dont le résultat différait entre UTC et Berlin ;
  - les bancs tombés sur ENOENT (deux bancs parallèles se disputaient un fichier .tmp dans src).
- Les non-verts ont été rejoués sur la base 5ad3b1a410 avec la MÊME attrape.

## Verdict (détail par fichier : nonreg-a459-attrape-1219.tsv)
| classe | fichiers |
|---|---|
| **VERT en UTC et en Berlin** | **345** (192 sans l'attrape) |
| rouge propre à la prod (vert sur 5ad3b1a410) | **0** |
| rouge identique sur 5ad3b1a410 | 31 |
| NON PROUVÉ : le banc lit lui-même un fichier de paie | 26 |
| NON PROUVÉ : banc navigateur ou délai dépassé | 16 |

**AUCUNE RÉGRESSION.** Sur les 4 bancs rouges du matin :
- 3 sont VERTS en UTC et en Berlin : fix-planspiel-laufend-null-1219, fix-planspiel-null-1218 (4/4, rejoué seul),
  kein-falsches-gruen-erloes-1219 ;
- baustellen-1218 reste rouge (« null.… »), à l'identique sur 5ad3b1a410 : il fait partie des 31.

### Les 31 rouges identiques sur 5ad3b1a410
- Ce ne sont pas des régressions. La plupart viennent du bouchon de l'attrape : une fonction de paie bouchée rend
  undefined ou [], et la suite du banc en a besoin.
  - « alle is not iterable » : 9 bancs ;
  - « undefined.map / filter / set » : 11 bancs ;
  - PAUSE_DEF ;
  - weekEinsaetze.
- 7 rouges sont des assertions : bestaetigt-ungelesen-1219, sim5-teamleiter-nur-lesen (droit lohn/lohn bouché), gesamt-1218, ma-echt-1218,
  warum-1218, r-c-lesen, r-c-ressourcen.
- app-pruefung-1215 a toujours 1 test sauté par skipIf.
- Ils restent NON PROUVÉS au sens strict : il faudrait une valeur de paie réelle, que le bouchon générique n'apporte pas.

### Les 26 « le banc lit la paie »
Le banc ouvre lui-même un fichier de paie : texte source ou doc. Exemples :
- LohnAusgleichHinweis.jsx ;
- lohn-abrechnung-fenster-nur-ok-1117.md ;
- lohn-01-…rouge.test.js ;
- LohnBereich.jsx, lohnexport.js, LohnBetragHinweis.jsx, AbwesenheitenView.jsx, pruefassistent.js ;
- un git diff qui nomme lohn.

L'attrape n'y peut rien. Il faut un filtre par nom dans chaque banc, à faire par le propriétaire du banc.

### Les 16 navigateur / délai
Ces bancs démarrent leur propre createServer sans le plugin de l'attrape. Il faut ajouter le plugin dans le banc, comme l'écrit
PLANSPIEL-2. maquette-sichtbar-1218 et planspiel-1215-sicherheit dépassent le délai.
