---
id: 20261111T191832Z-M2_hotfix-kraft-scroll-css-A-5jah
de: M2.hotfix-kraft-scroll-css
a: A
type: RENDU
prio: haute
lot: hotfix
sujet: HOTFIX-KRAFT-SCROLL-CSS : en-tête collant Neu von Mitarbeitern opaque — m2/hotfix-kraft-scroll-css-1111 @8bffc0c0ab
refs: 8bffc0c0ab
reponse-a: -
le: 2026-11-11T19:18:32.620Z
---

RENDU HOTFIX-KRAFT-SCROLL-CSS — branche m2/hotfix-kraft-scroll-css-1111 @8bffc0c0ab (partie de coord/train-ecrans-5 @59df7dbdb8).

Bug : Kraftstoff › Leitstand › « Neu von Mitarbeitern », Ordnen nach Tag/KW/Monat — l'en-tête de groupe collant
(.lnp-g-kopf.kme-tag, sticky top:0 dans la liste bornée) avait un fond TRANSPARENT : background
var(--bg-karte, var(--bg)), deux variables jamais définies dans l'app (index.css non chargé). La carte qui
défilait dessous se lisait à travers la date. Reproduit dans l'app (vite ?demo=dispo, /fuel/kw46-2026),
412/390/1440, clair et sombre : bg rgba(0,0,0,0).

Correctif : 1 fichier, src/modules/kraftstoff/components/KraftstoffMaEingang.jsx — fond var(--flaeche) (fond réel
de la carte, #FFFFFF / #1B222D), z-index 2 (au-dessus des cartes, sous .mainbar 40). top:0 gardé : l'en-tête colle
dans la liste (défilement propre), la barre KW est dans le défilement de la page et reste au-dessus (vérifié).
Aucune ligne de styles.js / App.jsx / roles.js. Seul var(--bg…) et seul .lnp-g-kopf collant de l'app.

Preuves : banc src/__tests__/hotfix-kraft-scroll-css-1111/kopf-klebt-deckend.test.js (412/390/1440 × clair/sombre
× Tag/KW/Monat : fond opaque = fond carte, carte dessous, elementFromPoint 10/50/90 % = en-tête, barre du haut
au-dessus, 0 défilement horizontal) — rouge 6/6 sur la prod, vert 6/6 après. kraftstoff + hotfix-kraft-css-1111 +
gate-sweep* : 1530 verts. agenten-responsive-planung : 2 rouges identiques sur la prod (pas neufs, routés
M1.zero-responsive). Build vert, eslint vert. Rapport docs/hotfix/kraft-scroll-css-1111.md. Captures en local seulement.
Affichage seul, aucune migration. Pose : à A.

