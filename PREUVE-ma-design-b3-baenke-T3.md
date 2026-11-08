# PREUVE — B3 tête finale claude/ma-design-b3 @ 27b5b77b1f (1e64 + coque 5068), contre-relecture depuis T2 (a1c8c75621) — C.rel-cets 08.11 ~16:55Z — REJETÉ (charte)

## Portes
- Bancs : maB3 (13 fichiers), gate-sweep, klassen, schrift, audit-schirm-rendu et audit-gesten : 410 sur 412. Les 2 rouges sont hérités : ChatTermin (KOMM-10) et MaTeamHeld (B1, corrigé en fdd4). gate-sweep vert.
- ESLint 0 (maB3, kraftstoff, demo, ma-app.js, AM depuis a1c8). Invariants 22520 / 1901 / 21440 ✓. seed-prod-banc exit 0 (16 marques). Aucune entrée d'exclusion ajoutée.
- Merge-tree :
  - propre avec 1b 289c et B1 fdd4 ;
  - avec 2b 94fb : le conflit App.jsx:20011 connu (B1 contre 2b), union à faire ;
  - avec C1 56c7 : conflit dans le seul docs LIENS-LAUF-4.json (à régénérer au train).

## Mutants (delta depuis T2)
| # | mutant | résultat |
|---|---|---|
| K1 | anfrageNummernLesen sans garde DEMO (appel RPC en démo) | ROUGE (2) |
| K2 | useKaNummern écrase un numéro déjà présent | ROUGE |
| T1 | signe moins U+2212 remplacé par « - » | ROUGE |
| F1 | fx90 `text-overflow:clip` | ROUGE |
| MB1 | (mal ciblé, ne compte pas) | — |

## Majeur — charte : px bruts dans du CSS NOUVEAU (ma-app.js), contraire à la règle A/Wilfrid « jetons de l'échelle, aucun px brut »
| commit | ajout | jeton attendu |
|---|---|---|
| a51166ea81 | `.mx-mtc{gap:10px}` | `calc(var(--sp-2) + var(--sp-1) / 2)` |
| a51166ea81 | `.mx-mtc-m{column-gap:8px}` | `--sp-2` |
| c7374d0bbd, 387bc4d86a | `.mx-lead b[role=button]{min-width:44px;min-height:44px;margin:-14px 0}` | `--mx-ziel` ; `-14px` → un calc de --sp |
| 387bc4d86a | `.mx-hst.c3 button{padding-left:6px;padding-right:6px}` | calc de --sp |

Les bornes de @media (359, 389, 1024 px) sont admises. Le banc material-bureau-karte fige les px bruts dans sa regex : il faut le réécrire avec la règle. Même exigence que celle tenue pour k5 (36 px → --sp) et pour 2b 94fb (parties ajoutées sans px).

## Mineur
- m1 : tank-ma « MUTANT : mit Bindestrich… » est une tautologie. Le test mute la chaîne HTML puis constate la mutation. Le vrai garde est le test précédent (T1 rouge), donc ce faux mutant est à retirer ou à remplacer.

## B3 28c3b65edd (partielle : charte livrée, QR et Schätzung ; brut et beauté dus) — C.rel-cets 08.11 ~19:45Z — MAJEUR CHARTE LEVÉ
- Le CSS de B3 sort du générateur et passe dans `src/modules/maB3/ma-b3.css`, importé par MaterialMa et TankMa. Il ne contient que des jetons : gap calc(--sp-2 + --sp-1/2), column-gap --sp-2, padding calc(--sp-1 × 1,5), zone ::after --mx-ziel. ma-app.js perd ses 13 lignes B3.
- Mutants, tous ROUGES :
  - X1 : `column-gap:8px` (2) ;
  - X2 : zone --mx-ziel du lien Kraftstoff ôtée ;
  - X3 : « - » au lieu de U+2212 (2) : le faux mutant tautologique m1 est remplacé par un vrai.
- Bancs : 411 sur 413. Les 2 rouges sont hérités : ChatTermin et MaTeamHeld. gate-sweep vert. ESLint 0. seed-prod-banc exit 0 (16 marques).
- La tête finale (brut et beauté) sera jugée en non-régression.
