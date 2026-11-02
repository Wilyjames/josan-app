# Campagne BUGS-947 — 1007 defauts confirmes, seize lots

Audit hors ligne du 16.10.2026 : 1596 suspicions verifiees, **1003 confirmees**
(53 par un test node, le reste par lecture du code), 593 rejetees. Aucune n'a ete
vue en execution reelle : ni vitest, ni staging, ni navigateur. Le decoupage par
fichier en donne 1007 lignes, les doublons d'id entre parties comprises.

- `TOUS-LES-BUGS.md` — le rapport complet, tel que recu.
- `CONSIGNES.md` — **a lire en premier par chaque lot.**
- `L01` a `L16` — un fichier par lot, sans recouvrement de fichiers.

## Base

Tous les lots partent de **`origin/bugs947/base`** : c'est `76b259d1c`, le commit
exact sur lequel l'audit a ete fait, plus ce dossier. Les numeros de ligne du
rapport y sont donc justes.

`origin/v2-socle` vaut exactement `76b259d1c` : **la base des lots est la vraie
tete du projet**, et pas une tete figee pour les besoins de la campagne.

Rectification du 16.10 a 03 h 30, parce que j'avais d'abord ecrit le contraire
ici. Le checkout de bureau porte une branche `v2-socle` locale a `b4b2c130b`,
que j'avais prise pour un commit en avance. Elle est en fait **3957 commits en
retard** : son parent `4fb68befc` est un vieil ancetre commun. Et les cinq
fichiers que ce commit croit creer existent deja chez `origin/v2-socle`, plus
riches (`App.jsx` y fait 2210 lignes de plus) ; ses dix-neuf fonctions exportees
y sont toutes. C'est un jumeau plus pauvre, pas une nouveaute : il n'y a rien a
fondre depuis le bureau, et la coordination integrera **au dessus de
`origin/v2-socle`**, jamais au dessus de la branche locale.

## Les lots

| Lot | Perimetre | Defauts |
|---|---|---|
| L01 | `src/legacy/App.jsx` | 114 |
| L02 | `src/App.jsx`, `AuthGate.jsx`, `i18n.js`, `components/**`, `modules/schale/**` | 17 |
| L03 | `src/lib/` paie et plan (`lnw*`, `plan*`, `lohn`, `kontrolle`, `checkliste`...) | 64 |
| L04 | `src/lib/` donnees et formats (`format`, `baustelleCascade`, `backup`, `verlauf`...) | 81 |
| L05 | `src/lib/dokument/**`, `lib/assistent/**`, `lib/smart/**`, `modules/smart|assistent/**` | 102 |
| L06 | `src/modules/material/**` | 59 |
| L07 | `src/modules/kraftstoff|fuhrpark|fahrgemeinschaft/**` | 93 |
| L08 | `src/modules/dokumentation|datencenter|dateien/**` | 77 |
| L09 | `src/modules/ln|bestaetigung|zeitbefund/**` | 74 |
| L10 | `src/modules/einsatzsteuerung|durchfuehrung|abwesenheit|abschluss|phasec/**` | 57 |
| L11 | `src/modules/koordination|todo|chat|notifications|anschlaege/**` | 77 |
| L12 | `src/modules/lohn|verwaltung|antraege/**` | 68 |
| L13 | `src/modules/statistik|unterkunft|projekte|notation/**` | 65 |
| L14 | `src/modules/audit|diagnose|demo|tutorial|ketten|pflichten|erfahrung/**`, `src/lib/audit|export|ketten|erfahrung|dispo|pflichten|zwilling|fitElba/**` | 77 |
| L15 | gardes, droits serveur (RLS), registres et instruments | 27 |
| L16 | ancienne branche `main` : verifier ce qui survit dans `v2-socle` — **lecture seule** | 59 |

## Ce que chaque lot rend

Une branche `bugs947/<lot>` poussee, et
`docs/AUTOPILOT/BUGS-947/RAPPORT-<lot>.md` : une ligne par defaut, CORRIGE,
REJETE ou NON FAIT, avec son motif quand ce n'est pas CORRIGE.

Personne ne deploie. Personne ne fond dans `v2-socle`. Personne ne monte un
plafond de banc.
