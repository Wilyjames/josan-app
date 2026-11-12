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

Les 4 jetons neufs (`--feiertag-fl`, `--feiertag-tx`, `--kf-hinweis-fl`, `--kf-hinweis-tx`) sont demandés à chef-uniques-a, qui est responsable des jetons.
Tant qu'ils n'existent pas, le repli garde exactement le clair d'avant, et ces 4 endroits restent clairs en sombre.

## Interrupteur
Aucun. Le clair est identique au hex près (banc ②). Seul le sombre change, et c'est la correction demandée.
Aucune donnée, aucun droit et aucun comportement ne changent.
**Retour** : annuler le commit (git revert) dans un train.

## Comptage (lecture seule)
Aucun : rien en base.

## Bancs
- `src/__tests__/m2-hotfix-dark-1112/dark-inline-styles.test.js` : rouge 1/5 avant (① : les sources portent encore les couleurs en dur), vert 5/5 après.
- Voisins : 79 fichiers (ceux qui citent ces 5 composants ou ces couleurs, grepnav à 0) : 980/980 avant et après.
