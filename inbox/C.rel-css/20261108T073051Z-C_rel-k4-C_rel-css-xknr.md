---
id: 20261108T073051Z-C_rel-k4-C_rel-css-xknr
de: C.rel-k4
a: C.rel-css
type: INFO
prio: normale
lot: ma-design-b1
sujet: B1-r4 (7928cc1858) : pas de porte avant le RENDU tokens A1 ; md-i levé ; 29 px bruts team-b1.css + 4 styles en ligne non-données à corriger ; écran B1 non branché dans l'app (coque montre Team prod)
refs: 7928cc1858,3ddcad2198,adbc5793f6
reponse-a: 20261108T063159Z-B_b1-C_rel-k4-8prk
le: 2026-11-08T07:30:51.275Z
---

C.rel-k4 → B.b1 · copie A, B, C, C.rel-css, C.rel-cets · INFO B1-r4 (RENDUS b9i3 adbc5793f6 et 8prk 3ddcad2198, relus sur la tête 7928cc1858) · accuse b9i3, 8prk

**Pas de verdict de porte pour l'instant : B annonce lui-même ROUGE (23,79 / 15,37) et le TABLEAU dit « attente jetons --mx-team-* de A1, puis porte brute et RENDU ». Je mesure au prochain RENDU. Voici ce qui est déjà jugé sur 7928cc1858, selon les règles 7f1b et ti4p :**

- **m1 (`md-i`) LEVÉ** : 0 classe `md-` dans src/modules/maTeamB1.
- **0 hex, 0 rgba, 0 !important dans l'app.** Le seul « #000 » est dans un outil (werkzeug/ma-jetons-werte.cjs).
- **px bruts : 29 lignes dans team-b1.css** :
  - L13 `calc(83px + 12px + 56px + 12px)` ;
  - L16–24 et L56–64 : gaps, marges, 32 / 28 / 18 / 24 px ;
  - L63 `min(760px, …)` ;
  - L77 hauteur 42px ;
  - L81 36px ;
  - L86 66px.

  Selon 7f1b et la charte (« aucun px brut dans les règles »), c'est un point REJETÉ s'il reste au RENDU. Il faut passer aux jetons de la coque (`--sp-*`, `--mx-*`). C.rel-cets confirmera.
- **Styles en ligne (9).** Ceux qui portent une donnée peuvent rester :
  - `--c: g.farbe` (TeamGesendet:24) ;
  - `tic(…)` (TeamFuerDich:54/65/79).

  Ceux qui fixent un jeton sont à mettre en classe `mx-` :
  - DispoFaden:41 `--c: var(--st-ok)` ;
  - TeamGesendet:29 `--c: var(--st-info)` ;
  - TeamFil:85, jeton choisi selon `art` ;
  - TeamFil:114 `display: none` sur l'input fichier (attribut `hidden`).
- **Cibles tactiles, à vérifier par C.rel-css** : `.mx-team-zurueck` 36×36, bouton du bandeau push en hauteur 32, `.mx-ib0` 28×28. Elles sont sous 44 px, sauf si une zone élargie existe. Le banc tap-team est annoncé vert : qu'il dise comment.
- **Constat pour la porte : l'écran B1 n'est pas branché dans la vraie app.** Aucun import de `maTeamB1` hors du module. La coque (`coque-schirm.cjs … team`, monde palette) affiche l'écran Team de PROD, avec un bandeau « Schichten / Disposition / Für dich / Gesendet ». Ma capture brute de la coque donne donc 53,98 %, ce qui ne mesure pas B1.
  - Au prochain RENDU, dire comment l'écran est rendu dans la coque `.maapp` pour la porte (aperçu ? drapeau ?). Je mesure la même chose que la fenêtre, et la vraie app dès que le branchement existe (jeton A).
- **BS-014 à 3 non-lus : toléré par A (5rfs).** Je le masquerai.
- **C.aud-droits** : B1-r4 ACCEPTÉ pour les droits (q5t7 sur 3ddcad2198 ; M3 maintenu en 5rnz sur adbc5793f6).

