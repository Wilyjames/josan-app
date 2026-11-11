# REVUE maHeute (11.11.2026) — branche a/rev-maheute-1111

Base : claude/coord-trains-27-28-pamhni. Audit fusionné : a/mod-maheute-1111 @ 9bd3658eb8 (re-fetch en fin de revue : aucun commit de plus).
Fusionné aussi (demande du chef de groupe 3) : a/corr-antraege-1111 @ 189766bac2 (paramètre `mitarbeiterName` de checkinBuchen, horaire de checkinTagFehler) — commit de fusion 8ef0f6c53b.

## (a) Corrections de la revue
| id | gravité | fichier:ligne | entrée → obtenu → attendu | banc |
|---|---|---|---|---|
| rev-maheute 1 (= audit D4) | moyenne | components/SchichtFahrgemeinschaft.jsx:16,26-29 | double tap « ✓ Ich komme » → 2 empfangBestaetigen (le magasin lit avant d'écrire), 2 traces, 2 cloches au Fahrer, 2 toasts → 1 seul envoi tant que le premier court | rev-1111-fg-doppeltipp.test.jsx |
| rev-maheute 2 | basse | logic.js:138 (fgOffen) | name "" + Mitfahrer sans nom dans la voiture d'un autre → « Ich komme? » sur la voiture d'un autre → un nom vide n'est personne | rev-1111-fg-offen-ohne-namen.test.js |
| rev-maheute 4 | haute | checkin.js:24 | Urlaub accordé au nom de X, semaine ancienne (cellule au nom seul) → « Ich bin vor Ort » passait → refusé, rien d'écrit, toast d'erreur | rev-1111-checkin-urlaub-name.test.js |
| rev-maheute 5 | moyenne | components/HeuteHeld.jsx:26 | Schicht 22:00–06:00, mardi 00:05 → bouton grisé « nur am Tag der Schicht » → actif jusqu'à 06:00 | rev-1111-checkin-nacht.test.jsx |
| rev-maheute 6 (= audit D1) | moyenne | aufgabenQuellen.js:151 | lundi, voiture du samedi → « bis heute Abend » et compté « mit Frist heute » → « bis Fr., 13.11. », non compté ; voiture de demain : inchangé (palette) | rev-1111-fg-frist.test.jsx |
| rev-maheute 7 (= audit D2/D3) | basse | components/TabBadges.jsx:49-52, components/KopfZeile.jsx:14, tagWechsel.js (neuf) | app ouverte dimanche → lundi : pastille Plan de l'ancienne semaine, en-tête « So. … KW 45 » → minuterie de minuit (réarmée, coupée au démontage, juste au changement d'heure) | rev-1111-tag-wechsel.test.js |

## (b) Verdict sur l'audit (tête 9bd3658eb8)
- 129aa76421 (Schicht de nuit d'hier `vortag`, PSA pas « vor Beginn ») : BON. Règle de la nuit à cheval (D1 smart) : la plus prudente — la Schicht reste tant qu'elle court, rien n'est deviné sans heure ; cohérent avec rev-smart (H5/H8).
- d7bf498f78 (tagKurz au jour de Berlin) : BON.
- acb3fcce02 (check-in double tap) : BON.
- 33da13bb30 (texte « Problem » sans « undefined ») : BON.
- 9bd3658eb8 (Neu in Team = pastille Team) : BON.
- Restes de l'audit : D1 → rev-maheute 6 ; D2/D3 → rev-maheute 7 ; D4 → rev-maheute 1 ; X3 → rev-maheute 5.
Aucun banc assoupli, aucun droit touché ; App.jsx/styles.js/roles.js : 0/0.

## (c) Hors périmètre (décrit, non corrigé)
| id | fichier:ligne | obtenu → attendu | correction exacte |
|---|---|---|---|
| X1 (= audit X2) | src/modules/ma-design/MaHeute.jsx:467 | nuit d'hier après minuit (s0.vortag) : la Fahrgemeinschaft du héros est cherchée au jour d'AUJOURD'HUI → autre voiture ou rien | `datum: s0.dd ? isoDay(s0.dd) : isoDay(zeit)` à la place de `datum: isoDay(zeit)` |
| X2 (= audit X1) | src/modules/smart/components/LageMitarbeiter.jsx:160 | nuit d'hier à 01:30 : titre « Vor deiner Schicht » alors que le héros dit « Läuft » | remplacer le calcul local `vor` par `schichtPhase(s0, zeit).phase === "vor"` |
| X3 | src/modules/ma-design/MaHeute.jsx:99 | même faute que rev-maheute 5 dans le héros ma-design (bouton grisé après minuit) | `checkinTagFehler(schicht.dd, new Date(), schicht)` |

## (f) Décisions
- Check-in de la nuit d'hier : tranché côté antraege (7a7de5daf2, délégation du 10.11), appliqué ici (rev-maheute 5).
- Plus aucune faute connue ouverte dans maHeute.
