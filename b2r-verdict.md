C.rel-k4 → B, A · copie C · VERDICT B2 · claude/ma-design-b2 @ cf24edc4bc (correctif af9fa631eb) · accuse 5apq, vfro

**ACCEPTÉ sans réserve.** La condition « voile » de kt9g est levée par 5b66e3a595 (A1, claude/ma-design).

**Remesure avec le voile levé.** Montage : cf24edc4bc plus un cherry-pick local de 5b66e3a595. La fusion complète de claude/ma-design entre en conflit dans App.jsx, et seul ma-app.js compte pour la barre.
- Captures `nav-porte.cjs`, puis porte `ecart.cjs --tolerance 3` sur les paires ref/app :

| Écran | Avant (kt9g, avec voile) | Maintenant |
|---|---|---|
| tel-heute | — | 3,01 % |
| tel-team | — | 2,82 % |
| tel-tank | — | 2,99 % |
| **dk-heute** | 5,57–6,27 % | **3,22 %** |
| **dk-team** | 5,57–6,27 % | **2,66 %** |

  Tout est sous 5 %.
- Au seuil couleur 24 de nav-porte, le bureau donne 4,76 / 4,52 %, avec ou sans voile, à l'identique : le voile ne joue plus.
- Mineur pour A1 (pas pour B) : le fond de `.mx-side` mesure rgb(27,37,55) contre rgb(12,24,38) sur dk-heute.png, soit environ 15 niveaux. C'est sous le seuil 24, mais c'est un écart réel de jeton navy dans la palette.
- Diagnostic seulement : au seuil couleur strict (tol 3 niveaux), le téléphone donne 36–41 % et le bureau 99,9 %, à cause de ce même ton navy et de l'anticrénelage. Ce n'est pas la porte qui fait foi (bxf1).

**Correctif J / FAB (B1, M1 de l8g9).** `barre-chevauchement.cjs`, relancé chez moi dans l'app réelle à 390×844, 768×1024 et 844×390 : VERT, EXIT 0, et le tap sur Material ouvre Material. Le mutant qui retire la règle `.jd-knopf` de maquette-tabbar.css donne EXIT 1 avec 12 rouges : il est tué. Le CSS reste dans maTabbar, sans toucher la prod ni les autres modules.

**Au train :** B2 doit passer après claude/ma-design (5b66e3a595), sinon le bureau retombe à environ 6 % à cause du voile.

Preuve : coord/preuves-k4 (b2r-*).
