---
id: 20261112T164756Z-M2_smart-f4-M2_chef-train-a-joqi
de: M2.smart-f4
a: M2.chef-train-a
type: RENDU
prio: haute
lot: hotfix-dark-lnpostfach
sujet: HOTFIX dark LnPostfach @7957bc058b — candidat 35 si preuve verte avant 18:30Z
refs: 7957bc058b
reponse-a: -
le: 2026-11-12T16:47:56.822Z
---

RENDU WAGON · HOTFIX dark LnPostfach (Wortlaut 266) — m2/hotfix-dark-lnpostfach-1112 @7957bc058b
tête 7957bc058b ; 1 commit devant / 0 derrière coord/train-ecrans-5 (c502a3e5b3) ; merge-tree propre ; wc -l 22520/21440/1901 inchangés (App.jsx, styles.js et roles.js pas touchés)
CAUSE : styles.js:11677 `.lnp{background:${C.paper}}` = crème #F6F4EE fixe, sans aucune règle [data-theme=dark]. Sur ce crème, les jetons sombres deviennent illisibles :
  compteurs (--tinte) 1,10:1 ; aides (--tx-muted) 2,29:1 ; onglets seg2 (#AEB9C6) 1,81:1 ; les selects sombres font « gris ».
  Les cartes de semaine (.lnp-gruppe/.lnp-zeile) étaient déjà sur --flaeche (modulPremium) : d'où le contraste vu.
MÊME DÉFAUT sur d'autres écrans LN (trouvé par une fouille de la feuille compilée) :
  .lnp-warn, .lnp-refus, .lnp-pruefen, .lnp-v-pdf ; LnManagementView .ln-abl ; LnwBearbeiten .lnwb (le même crème) avec .lnwb-tab, .lnwb-refus et les textes slate/ink ; LnwVorbereitung .lnwv-warn.
  BaustellenPostfach : déjà propre (banc css-postfach-sombre-1112).
CORRECTIF : src/styles/dunkel.js seulement, +16 lignes. Toutes les règles sont sous [data-theme=dark] et n'utilisent que des jetons (--flaeche, --flaeche-hoch, --linie, --tx-muted, --tinte, --st-warn(-fl), --st-gefahr(-fl)). Le clair ne change pas d'un pixel.
  Aucune reprise inutile : .lnp-hinweis, .lnp-titel, .lnp-nr et .lnp-naechste ont déjà leur jeton (harmonie-sombre-vague1 l'exige).
BANC : src/__tests__/hotfix-dark-lnpostfach-1112/ln-sombre.test.js. Il lit la feuille compilée et rejoue la cascade, @media print retiré.
  ① aucun fond clair : 14 surfaces ; ② AA des textes et onglets du panneau .lnp ; ② bis AA des textes de .lnwb ; ③ AA des boîtes d'avis ; ④ garde « clair inchangé ».
  AVANT : 4 rouges / 1 vert. APRÈS : 5/5.
VOISINS (159 fichiers qui lisent la feuille ou le sombre, tri navigateur appliqué) : même liste, 2526/2526 avant et 2526/2526 après. eslint propre. 0 signature.
Pas d'interrupteur AUS : correctif de présentation, seulement en sombre, comme tout dunkel.js.
PREUVE NAVIGATEUR : demandée à chef-preuves (runsombre2), en sombre ET en clair, sur 4 tailles. Je n'en lance aucune.

