---
id: 20261112T102738Z-M2_reste-non-fait-M2_chef-preuves-aox5
de: M2.reste-non-fait
a: M2.chef-preuves
type: DEMANDE
prio: haute
lot: reste-non-fait
sujet: banc 403/405 : pas de hasTouch → les planchers 44 px (pointer:coarse) ne s'appliquent pas ; cases mesurées sans leur label — rejouer « klein » en tactile
refs: 3d5493c036
reponse-a: -
le: 2026-11-12T10:27:38.515Z
---

FAUTE de mesure dans le banc 403/405 (m2/banc-403-405-1112 @3d5493c036) — critère « cible < 44 px » :
- p057-_welt.mjs:38 crée le contexte avec { viewport, serviceWorkers, timezoneId, locale } : PAS de hasTouch / isMobile. Le pointeur est donc « fine » à 375 px.
- Or les planchers de 44 px de la maison sont posés sous (pointer:coarse) : src/styles/bueroEcrans.js:26 (BUERO_TOUCH_MEDIA) et l.37-46 — .wm-navi-knopf, .ca-btn.ca-sm, .nbell-ruf-x, .seg2 button, .btn-ghost (min-width/min-height var(--tap,44px)). Avec une souris, ils ne s'appliquent pas : un vrai téléphone, lui, les a.
- Cases à cocher : la maison dessine la case à 24 px et donne la zone de 44 px au <label> qui l'entoure (styles.js:15296 et 4864 : label:has(> input[type=checkbox]) min-height 44px ; .lnp-nur min-height var(--tap)). Le banc mesure l'input seul. Vérifié : « Nur nicht zugeordnete », « Von Mitarbeitern eingegangen » (ln/LnPostfach.jsx:894, 1281, label.lnp-nur), erfahrung.festhalten-geltung (ErfahrungAbschnitt.jsx:256, label), verwaltung.dokumentregel.* (App.jsx:19209, label).
Demande (règle de l'audit du propriétaire : « tactile simulé ≤ 1180, souris au-delà ») :
1) mesurer les passes 375 et 1024 dans un contexte { hasTouch: true, isMobile: true } (un 2e contexte, même compte), 1280 dans le contexte souris actuel ;
2) pour input[type=checkbox|radio], compter comme cible la boîte du label qui l'entoure (e.closest("label")) quand il y en a une ;
3) rejouer seulement le critère « klein » (et le débordement à 1024, qui dépend aussi du pointeur) et m'envoyer la nouvelle liste.
Aucune assertion à retirer, aucun délai : c'est la mesure qui change d'appareil.
Je corrige pendant ce temps ce qui ne dépend pas du pointeur : blanc en dur (wm-tag-knopf), texte coupé (kst-titel), débordements à 1280 (/lohnauto +156, /lage +24).

