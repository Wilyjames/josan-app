# Hotfix mode sombre · 12 styles en ligne à fond clair (12.11.2026)

M2.reste-partiel, demande du propriétaire, transmise par M2. Liste : audit sombre de reste-non-fait (bus …hlya, rubrique « STYLES EN LIGNE »). Branche `m2/hotfix-dark-inline-1112`, base c502a3e5b3.

## Ce qui change
Un style en ligne (`style={{…}}`) passe avant toute règle `[data-theme=dark]` de la feuille. Ces 12 styles gardaient donc, en sombre, un fond clair et un texte en dur.
Chaque couleur en dur devient un jeton de thème. C'est un remplacement seul : `App.jsx` garde 22520 lignes.

| Endroit | Avant | Après (clair = avant, au hex près) |
|---|---|---|
| App.jsx, chips Σ h/W, ⏱, ★ (et `AUSL_C`, `NOTE_C`) | `C.lineSoft`, `C.green`/`C.amber`/`C.red` | `var(--flaeche-tief)`, `var(--st-ok)`/`var(--st-warn)`/`var(--st-gefahr)` |
| App.jsx, jours fériés (wchip) | `#F6EFDD` / `#8F7434` | `var(--feiertag-fl, #F6EFDD)` / `var(--feiertag-tx, #8F7434)` |
| MonatsAbschluss, 3 wchips | `C.lineSoft`, `C.green`/`C.amber` | `var(--flaeche-tief)`, `var(--st-ok)`/`var(--st-warn)` |
| LeitstandAnfragen, 3 notes | `#FFF6E9` / `#8A4B00` | `var(--kf-hinweis-fl, #FFF6E9)` / `var(--kf-hinweis-tx, #8A4B00)` |
| OfflineLeiste, sicht-hinweis | `C.lineSoft` | `var(--flaeche-tief)` |
| DispoGruppeProfil, fond de l'avatar | `#fff` | `var(--flaeche)` |

En sombre, les jetons existants donnent un fond sombre et un texte d'au moins 4,5:1 :
- `--flaeche-tief` vaut `#161C26` ;
- `--st-ok`, `--st-warn` et `--st-gefahr` valent `#8FD19E`, `#D9A05B` et `#E39A96`.

Les 4 jetons neufs (`--feiertag-fl`, `--feiertag-tx`, `--kf-hinweis-fl`, `--kf-hinweis-tx`) ne sont définis QU'EN SOMBRE (accord de M2) :
`src/styles/dunkel.js`, `@media screen{[data-theme=dark]{…}}` (pas « not print » : charte4b prend tout @media « …print… » pour le retour d impression), en tête de `DUNKEL_CSS`.
- **En clair**, ils n'existent pas : le style en ligne retombe sur son repli, qui est l'ancienne couleur exacte.
- **En impression**, ils ne s'appliquent pas non plus : le bloc print de styles.js remet le clair.
- **En sombre**, ils reprennent des valeurs existantes :
  - `--kf-hinweis-fl` `#2E2213` et `--kf-hinweis-tx` `#D9A05B` (comme `--st-warn-fl` et `--st-warn`), 6,74:1 ;
  - `--feiertag-fl` `#26221A` et `--feiertag-tx` `#D4BC85` (comme `--akzent-weich` et `--akzent-tx`), 8,54:1.

**Pour le train 36 (non changé ici)** : en clair, le texte des jours fériés (`#8F7434` sur `#F6EFDD`) ne lit que 3,88:1, sous 4,5:1. C'était déjà le cas avant ; le clair devait rester identique.

## Interrupteur
Aucun. Le clair est identique au hex près (banc ②). Seul le sombre change, et c'est la correction demandée.
Aucune donnée, aucun droit et aucun comportement ne changent.
**Retour** : annuler le commit (git revert) dans un train.

## Comptage (lecture seule)
Aucun : rien en base.

## Bancs
- `src/__tests__/m2-hotfix-dark-1112/dark-inline-styles.test.js` : rouge 1/5 avant (① : les sources portent encore les couleurs en dur), et rouge 2/5 sans les jetons de dunkel.js (③ et ④). Vert 5/5 après : clair identique, et les 12 lisibles en sombre.
- Voisins :
  - 79 fichiers (ceux qui citent ces 5 composants ou ces couleurs, grepnav à 0) : 980/980 avant et après ;
  - 10 fichiers qui lisent dunkel.js : 119/119 avant et après.
