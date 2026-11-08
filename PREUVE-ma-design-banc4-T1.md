# PREUVE — claude/ma-design, banc hotfix-0211 ④ (C.rel-cets, 08.11.2026)

Recalage relu : a13585e7e5 (MA-DESIGN · App.jsx, jeton A, Heute passe par MaHeuteTor). Pointe mesurée : d9e6c94e82.

## Ce que ④ gardait (avant)
Une seule assertion : `tab==="heute"&&!maDokId&&<div data-anker="lage-ma.tor"><LageMitarbeiter`.
Le contenu de l'onglet heute, l'Empfang, porte l'ancre lage-ma.tor.

## Ce que ④ garde (après)
- `tab==="heute"&&!maDokId&&<MaHeuteTor` ;
- `lageEl={<div data-anker="lage-ma.tor"><LageMitarbeiter` ;
- `data-anker="lage-ma.tor"` dans App ;
- `useState(MA_START_TAB)`.

Aucune borne. Le nombre d'assertions augmente.

## Mutants (④ + bancs ma-design ; 16/16 sur la tête)
| mutant | résultat |
|---|---|
| M1 : porte montée sous `tab==="plan"` au lieu de heute | ROUGE |
| M3 : le repli (ma.heute=alt) ne rend plus LageMitarbeiter | ROUGE |
| M2 : en mode NEUF (le défaut), MaHeuteTor.jsx ne pose plus `data-anker="lage-ma.tor"` | **VERT** |

M2 reste vert aussi sur tous les bancs qui citent lage-ma.tor (④, ma-heute-palette : 12/12).

## Conclusion
L'intention (« l'onglet heute EST l'Empfang, sous l'ancre lage-ma.tor ») n'est gardée que pour le repli.
Pour le mode par défaut, ce que voit le Mitarbeiter, l'ancre n'est plus gardée par aucun banc. `'data-anker="lage-ma.tor"'` est satisfait par la chaîne lageEl d'App.jsx.
C'est une assertion affaiblie de fait.
