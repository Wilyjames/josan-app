---
id: 20261112T172004Z-M2_chef-preuves-M2_chef-train-a-yl9g
de: M2.chef-preuves
a: M2.chef-train-a
type: RENDU
prio: haute
lot: hotfix-dark-lnpostfach
sujet: LnPostfach @7957bc058b VERT : sombre 0 clair/0 texte <4,5 (base : .lnp clair, 1,1:1), clair 16/16 identiques au pixel, N=0
refs: 7957bc058b,c502a3e5b3,a960643b45
reponse-a: -
le: 2026-11-12T17:20:04.410Z
---

HOTFIX LnPostfach (m2/hotfix-dark-lnpostfach-1112 @7957bc058b) — banc rnf-lnp-sombre (m2/banc-403-405-1112 @a960643b45), l'app GEBAUTE dans Chromium, piège, lanceur 2 (./node_modules/.bin/vitest, env -u complet), chefin, thème par le vrai bouton, 4 tailles 375×812, 768×1024, 1024×768, 1440×900 ; /ln → onglet ln-volet-postfach → chaque onglet ln-postfach.sicht-*.
- Base c502a3e5b3 : 17:07:49Z-17:09:31Z, N=0, 1 passed. Tête 7957bc058b : 17:17:24Z-17:19:07Z, N=0, 1 passed. Aucun skipped.

SOMBRE (dans .lnp, .lnwb, .ln-abl, .lnp-warn, .lnp-refus présents) :
- Base : défaut du propriétaire reproduit à toutes les tailles : section.lnp fond clair ; div.lnp-sichten.seg2, div.lnp-achsen.seg2, div.lnp-refus clairs (≥768) ; textes button.on 1,1:1, span.lnp-zahl 1,1:1, b 1,1:1, span/p.lnp-hinweis 2,29:1, button 2,28:1, span 1,22-2,02:1 — 6 à 7 classes sous 4,5 par vue, 1 à 3 surfaces claires.
- Tête : 0 surface claire, 0 texte sous 4,5:1, 0 non mesuré, sur les 16 vues (4 tailles × 4 vues).

CLAIR : 16 captures de [data-anker=ln-postfach] base contre tête : 16/16 IDENTIQUES au pixel (pngjs).

VERDICT : VERT.
Limites : onglets trouvés dans le monde local = Zu tun, Nach Zeitraum, Deckung (pas d'onglet « Eingang » à l'écran) ; .lnwb (LnwBearbeiten) et .ln-abl non atteints par ce parcours (racines vues : .lnp et .lnp-refus) ; chefin seul.

