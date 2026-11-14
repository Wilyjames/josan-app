# Sonde T32 n°3 @20237cdd0c : pile elementsFromPoint (M2.nav37, 14.11 03:56Z)

Passe sicht-39-ui sous le piège v2, tentatives sortantes : 0. Rouges : les kleber anciens, comme à la n°2.
Données : sondeStapel-1440.json (EIN, 1440 clair et sombre). Captures : ein-kopf-*-1440-*.png et bandeau-controlling-personal-hell.png.

## 1. La pile est propre
Aux 3 points (mitte, titel, ueber), pour controlling, personal, doku et ln, en clair et en sombre :
- le haut de la pile, ce sont les enfants du bandeau : H2.mod-kopf-titel ou SPAN.mod-kopf-ueber, puis DIV.mod-kopf-text, puis HEADER.mod-kopf ;
- au-dessus du bandeau, il n'y a aucun élément étranger ;
- HEADER.mod-kopf : fond rgb(27,37,55), opacity 1, filter none, backdrop-filter none, mix normal, isolation auto ;
- ::before : cercle absolu de 420 px, fond transparent, bgi none, opacité 1 ; ::after : aucun ;
- les ancêtres (.content, main, .shell) sont transparents, avec opacity 1 et filter none ;
- sondeZeit : aucun remontage, opacity 1 sur 4 s.

## 2. La capture contredit la pile
Pixels du bandeau dans la capture fullPage, EIN 1440 :

| écran | clair | sombre | hauteur de page |
|---|---|---|---|
| doku | 27,37,55 = navy, juste | — | 1104 |
| ln | 27,37,55 = navy, juste | — | 1791 |
| controlling | 225,224,223, délavé à ~88 % | 20,26,36 = le fond de la page | 2456 |
| personal | 122,127,135, à mi-chemin (~45 %) | — | 3628 |

- Le menu latéral, à côté, a la bonne couleur : 20,31,46 dans les deux cas.
- Le texte blanc du bandeau reste blanc par-dessus. La couleur claire est proche de la règle de base `.mod-kopf { background: color-mix(in srgb, var(--akzent) 8%, var(--flaeche)) }`.
- Sur personal, le ton est à mi-chemin entre cette couleur et le navy. Le délavage varie donc d'une capture à l'autre.

## 3. Lecture
- Ce n'est pas un calque du DOM, puisque elementsFromPoint ne le voit pas, ni l'opacité, ni un filtre.
- C'est le fond du bandeau qui n'est pas le même au moment où l'image est prise. Il semble pris pendant un passage de la couleur de base au navy. Le style calculé juste avant la capture dit navy ; l'image dit autre chose.
- Cause probable : un changement entre la sonde et l'image. La capture fullPage redimensionne la fenêtre à la hauteur de la page. Les pages longues (controlling, personal) sont touchées, les courtes (doku) non.
- Hypothèse écartée : View Transitions. Il n'y a ni startViewTransition ni view-transition dans src. La règle `@media(min-height:1050px)` d'AuthGate (zoom de .jg-wrap) ne vise que l'écran de connexion.

## 4. Sonde n°4 proposée (décisive)
Pour kopf-controlling 1440 clair :
- a) faire deux captures de suite : fenêtre seule (fullPage:false) puis fullPage. Lire le pixel du bandeau dans les deux ;
- b) appeler `document.getAnimations()` sur le bandeau et ses ancêtres, juste avant et juste après la capture : type CSSTransition ou CSSAnimation, propriété, currentTime ;
- c) relire getComputedStyle(bandeau).backgroundColor dans un requestAnimationFrame, juste après page.screenshot ;
- d) refaire la capture fullPage après avoir figé les transitions de la page (`*{transition:none!important}`).

Si a) donne navy en fenêtre seule et délavé en fullPage, et que d) donne navy, alors c'est une transition relancée par le redimensionnement de la capture. C'est un artefact du banc, pas un défaut de l'écran réel.
