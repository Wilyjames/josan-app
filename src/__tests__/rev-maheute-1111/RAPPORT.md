# REVUE maHeute (11.11.2026) — branche a/rev-maheute-1111

Base : claude/coord-trains-27-28-pamhni. Audit fusionné : a/mod-maheute-1111 @ 9bd3658eb8 (re-fetch en fin de revue : aucun commit de plus).

## (a) Corrections de la revue
| id | gravité | fichier:ligne | entrée → obtenu → attendu | banc |
|---|---|---|---|---|
| rev-maheute 1 | moyenne | src/modules/maHeute/components/SchichtFahrgemeinschaft.jsx:16,26-29 | double tap « ✓ Ich komme » → 2 empfangBestaetigen (le magasin lit avant d'écrire : les deux passent sa garde), 2 traces, 2 cloches au Fahrer, 2 toasts → 1 seul envoi tant que le premier court ; verrou rendu après réussite ou échec | maHeute/__tests__/rev-1111-fg-doppeltipp.test.jsx |
| rev-maheute 2 | basse | src/modules/maHeute/logic.js:138 (fgOffen) | name "" + Mitfahrer sans nom dans la voiture d'un autre → « Fahrgemeinschaft: Ich komme? » sur la voiture d'un autre → un nom vide n'est personne (même garde que fgDerSchicht) | maHeute/__tests__/rev-1111-fg-offen-ohne-namen.test.js |

## (b) Verdict sur l'audit
- 129aa76421 (Schicht de nuit d'hier `vortag`, PSA pas « vor Beginn ») : BON — semaine d'avant le lundi, nuit suivante, heure illisible, Storniert couverts par le banc. C'est aussi la dépendance H5/H8 de rev-smart (D1 tranchée prudemment : la Schicht reste tant qu'elle court, rien n'est deviné sans heure).
- d7bf498f78 (tagKurz au jour de Berlin) : BON.
- acb3fcce02 (check-in double tap) : BON (verrou par ref, rendu en finally).
- 33da13bb30 (texte « Problem » sans « undefined ») : BON.
- 9bd3658eb8 (Neu in Team = pastille Team) : BON (même clé de cache que TeamPastille).
Aucun banc assoupli, aucun droit touché, rien hors périmètre ; App.jsx/styles.js/roles.js : 0/0.

## (c) Hors périmètre (décrit, non corrigé)
| id | fichier:ligne | obtenu → attendu | correction exacte |
|---|---|---|---|
| X1 | src/modules/ma-design/MaHeute.jsx:467 | nuit d'hier après minuit (s0.vortag) : la Fahrgemeinschaft du héros est cherchée au jour d'AUJOURD'HUI → « Fahrgemeinschaft: … fährt » d'une autre voiture, ou rien | `datum: s0.dd ? isoDay(s0.dd) : isoDay(zeit)` à la place de `datum: isoDay(zeit)` (même ligne) |

## (f) Décision à prendre
- D1 : pendant une nuit d'hier après minuit, « 📍 Ich bin vor Ort » est montré GRISÉ (checkinTagFehler : « nur am Tag der Schicht », règle de l'onglet Anträge). Garder (règle actuelle, cohérente avec Anträge) ou accepter le check-in le lendemain tant que la Schicht court (antraege/logic.js, autre périmètre).
