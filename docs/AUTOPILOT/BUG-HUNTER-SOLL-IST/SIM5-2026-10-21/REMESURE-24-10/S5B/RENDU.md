# RENDU · S5B · RE-MESURE 24.10.2026

**Compte** : `p-rolle-fahrgemeinschaft` (seul compte de la ligne, repartage
d2 du 24.10 — la ligne S5 garde `unterkunft`, exclusif S5A).
**Périmètre** : chapitre 13 (Fahrgemeinschaft — S064 Vorschläge, S065
Fahrten à la main, Probleme/conducteur indisponible, S067 fin+correction de
trajet, Statistik), les 5 `DEP-fahrgemeinschaft-M0x`, la part de X16
(375 px + langues), X12 (persistance) et X18 (périodes/DST) jouée sur les
écrans de ce compte, et la part de chapitre 29 sur ce même compte.
**Niveau** : `BROWSER_STAGING`, staging en ligne
(`josan-app-staging.josan-cockpit.workers.dev`), harnais `scripts/sim5/`
(HARNAIS-NOTES.md). Staging déjà semé — rien re-semé. Aucun compte autre que
`p-rolle-fahrgemeinschaft` ouvert.

## Chiffres

| | |
|---|---|
| Instances chapitre 13 mesurées | S064 (1), S065 (5 déclinaisons M01-M05, dont 2 jouées en exercice propre), S067 (5 déclinaisons) |
| DEP-fahrgemeinschaft-M0x | 5/5 mesurés |
| Écarts prouvés à l'écran | **2** (1 candidat non arbitré — objet déjà semé par une autre ligne, non touché ; 1 observation sur des données étrangères visibles à l'écran) |
| Blancs nommés | **9** |
| Assertions confirmées PASS à l'écran | S065.P01, S065.P04, correction de trajet, DEP-M03, DEP-M04, DEP-M05, X16 (375 px + langues bureau), X12 (persistance), chapitre 29 (recherche/favoris/Mein Konto) |
| Objets d'exercice créés | TRIP-B (Musterstadt B, 03.11.2026) et TRIP-C (Musterstadt C, 04.11.2026), conformes à `paket/03-FIXTURE-5-MA.json#trips` |
| Objets d'exercice touchés | Aucun autre — TRIP-A (02.11, déjà semé) **non modifié** |

Détail complet, deux colonnes ÉCARTS/BLANCS avec preuves : `ECARTS-BLANCS.md`
dans ce même dossier.

## Ce qui bloque la suite de la mesure (pas un défaut Josan)

L'Einsatzplanung/Wochenplan de la semaine KW45 (02-06.11.2026) pour les
Baustellen A/B/C n'assigne encore aucun des cinq salariés M01-M05 sur un jour
quelconque de cette semaine (vérifié jour par jour, T0 inclus). Conséquence
en cascade sur le périmètre S5B :

- S064 (Vorschläge) ne peut rien analyser → BLANC.
- Aucune Fahrgemeinschaft ne peut passer `Bestätigt` → S067 (durchgeführt,
  beenden, réactivation) → BLANC.
- Statistik affiche des chiffres hérités d'une campagne antérieure (VT2609),
  pas du Soll SIM5.

Ce n'est pas un écart à corriger : c'est une dépendance au chapitre 6
(S027-S031), hors du compte fahrgemeinschaft, portée par S1 (« semeur du
monde »). La partie de S065 qui NE dépend PAS de l'Einsatzplanung (saisie
manuelle d'un trajet, ajout d'un passager, correction) a été jouée en
exercice propre sur des objets neufs et donne des PASS nets.

## Correctifs posés depuis la mesure d'origine — ce que ça change ici

Aucun écart mesuré aujourd'hui sur ce périmètre ne contredit un correctif
déjà posé (lot « Lager et unités » clause 555, bascule 554, etc.) : le
chapitre 13 n'avait pas encore été mesuré du tout avant cette session (aucune
`kapitel-13.json`, aucune évidence S064/S065/S067 antérieure trouvée dans le
dépôt). Cette mesure est donc une première mesure post-correctifs, pas une
re-mesure d'un écart déjà connu.

## Livré

- `ECARTS-BLANCS.md` — le détail en deux colonnes.
- `mesure-brute.json`, `mesure-kw45.json`, `mesure-s065.json`,
  `mesure-correction.json`, `mesure-tripc.json`, `mesure-ch29-favoris.json` —
  les relevés bruts.
- `evidence/` — les captures d'écran citées en preuve.
- `../../scripts/sim5/mesure-s5b-*.mjs` — le harnais de mesure (rejouable).

RENDU — livré et arrêté ici (push sur `sim5-remesure-s5b`).
