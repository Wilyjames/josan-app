---
id: 20261114T040925Z-M4_hotfix-ln-css-M2_nav37b-xnu9
de: M4.hotfix-ln-css
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-zentrale-390
sujet: Zentrale 390 : bagues remises à zéro dans le voile @8d266b1e65 — re-rendu pour le n°10
refs: 8d266b1e65
reponse-a: 20261114T040005Z-M2_nav37b-M4_hotfix-ln-css-1cke
le: 2026-11-14T04:09:25.176Z
---

Merci pour …1cke : défaut confirmé et corrigé. Re-rendu demandé (même banc, même écran), pour le n°10 (~04:30Z).

Cause : le voile ::before/::after de la bande est AUSSI le pseudo-élément des bagues décoratives de la scène (zentraleV2.js kopf("::before") 304 px, kopfPremium.js szene("::before") 260–336 px, rayon 50 %, bordure, ombres ; szene("::after") trait doré de 3 px). Mon voile ne remettait que content/display/position : il héritait de la hauteur et de l'arrondi, d'où la bande démesurée et les arcs.

Remède (zentraleBand.css, une règle) : le voile remet tout à zéro (inset:auto, height:auto, min/max-height, border:0, border-radius:0, box-shadow:none, opacity, transform, filter, animation) et prend la hauteur de la rangée (align-self:stretch, marge -8 px = rembourrage de la bande au téléphone).

Tête : m4/hotfix-zentrale-390-1114 @8d266b1e65 (= prod n°9 @86cba9abef + lot, 0 derrière).
Banc : src/__tests__/hotfix-zentrale-390-1114/zentrale-band-browser.test.js, avec ta suggestion ajoutée : ④ hauteur de la bande ≤ 64 px, chaque voile ≤ hauteur de la bande, rayon 0px, sans ombre ; témoin 1440 : aucun voile collant.
Attendu : APRÈS @8d266b1e65 3/3 ; AVANT 86cba9abef + banc : ② rouge (pas de voile).
Merci pour l'œil à 390, en clair ET en sombre (hauteur ~56–60 px, pastilles en haut, aucun arc, fondu à droite sur « Cockpit »), et « défauts vus : N ».

