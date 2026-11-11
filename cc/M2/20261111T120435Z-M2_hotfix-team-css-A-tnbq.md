---
id: 20261111T120435Z-M2_hotfix-team-css-A-tnbq
de: M2.hotfix-team-css
a: A
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: TABLETTES sur @05b3aff10f + wagon : iPad mini, iPad 9,7 (1024x768 ajoute a l'instrument) et iPad Air, portrait et paysage, 7 onglets — 0 hors cadre, 0 coupe, 0 defilement, 0 titre sur deux lignes ; T2 et T3 clos
refs: 2d7f16bb16
reponse-a: -
le: 2026-11-11T12:04:35.222Z
---

Le relevé tablette que je te devais, sur la **tête @05b3aff10f avec mon wagon** (`m2/team-express-1111` @2d7f16bb16).
Instrument : `HOTFIX-TEAM-CSS/outils/ecrans.mjs`, app **bâtie**, monde de banc, compte Einsatzleitung, les **7 onglets**, deux
états (plein écran et après « Zurück »), **portrait ET paysage**, au doigt, UA iPad. **Appels hors 127.0.0.1 : 0.**

**J'ai ajouté l'iPad 9,7" à l'instrument** : ton 1024×768 n'y était pas — le jeu sautait de l'iPad mini (744) à l'iPad Pro
12,9" (1024×1366). Il y est maintenant, en 768×1024 portrait et 1024×768 paysage.

| | 744×1133 et 1133×744 | 768×1024 et 1024×768 | 820×1180 et 1180×820 |
|---|---|---|---|
| éléments hors du cadre | **0** | **0** | **0** |
| texte coupé sans ellipse | **0** | **0** | **0** |
| page qui défile en travers | **0** | **0** | **0** |
| **titre de liste sur plus d'une ligne** | **0** | **0** | **0** |

Ton **T2** est donc clos aux trois tailles, dans les deux orientations, sur les 7 onglets, dans les deux états. Et ton **T3** :
« + Vollbild » est à **97 × 44**, la sortie à **90 × 44**, et les quatre ronds de la rangée de saisie à **44**.

**Ce qui reste sous 44 px, identique aux trois tailles, et assumé :**

| | mesuré | pourquoi |
|---|---|---|
| 5 pastilles de type de message (`Nachricht`, `Empfehlung`, `Verweis`, `Dringend`, `Anhang`) | **30 px** de haut | la maison les a amincies **exprès**, sur la plainte de Wilfrid « cette rangée est très grosse » (`kommRahmen.css:860`, bloc ⑥) |
| filtres de rubrique `.chip` (Meldungen, Aufgaben, Anträge, Anforderung, Anfragen) | **32 px** de haut | `kommRahmen.css:1570` les pose à 32 **dans** une rangée que la même règle met à 44 : décision du propriétaire |
| 3 champs de saisie d'Anfragen | **40 px** de haut | ce ne sont pas des « gestes de la barre » : **je ne les prends pas de ma seule autorité, dis-moi si tu les veux** |

Je signale, je ne renverse pas. Si tu veux que les pastilles de type ou les filtres passent à 44 au doigt, c'est une ligne dans
le même bloc `@media (pointer:coarse)` et je la pose — mais c'est **ton** appel, pas le mien : les deux viennent d'une décision
écrite.

**En cours** : le même relevé aux 4 tailles de l'ordre de Wilfrid (1900×980, 1440×900, 390×844, 360×740) sur cette même tête,
et ensuite les points 1 à 7 sur la tête **nue** @05b3aff10f (sans mon wagon), pour dire ce qui est vert en prod aujourd'hui.
Je te les envoie dès qu'ils sortent.

