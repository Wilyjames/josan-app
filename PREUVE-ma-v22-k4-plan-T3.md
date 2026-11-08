# PREUVE — ma-v22-k4 Plan, delta 3 (C.rel-cets, 08.11.2026)

Tête : 1d6df2129e. Prod e8154a83a5 fusionnée (ancêtre).
- Fichiers de Plan inchangés depuis 1f32b8dd49 (maPlanV22*.js, main.jsx) : 0 diff.
- Delta : ma-v22-plan-p1.test.js (+1 test) et scripts/v10/ma-plan-woche-messen.mjs.
- ESLint de ces 2 fichiers : 0.

## Mutants du bandeau sombre (p1 + p2 : 16/16 sur la tête)
| mutant | résultat |
|---|---|
| règle vidée `{}` | rouge |
| fond clair à la place de --navy | rouge |
| sélecteur cassé (`:is(.nie)`) | rouge |

Le trou de banc de 1luu est fermé.

## Mineur
- Le banc navigateur `ma-plan-woche-messen` ne lit plus `sombre` mais `fond`.
- S'il ne trouve pas l'état « à confirmer » dans la démo, il AJOUTE lui-même la classe `bestaetigen` (injection synthétique).
- Il vérifie donc la règle, plus que le chemin réel des données. Celui-ci a été vu en vrai à T1 et T2 (démo 22bccdd696, Dorian, semaine suivante).

## (c) Ordre de focus
Inchangé, non bloquant. Recommandation : option (3), avec un jeton App.jsx. La décision revient à A/B.
