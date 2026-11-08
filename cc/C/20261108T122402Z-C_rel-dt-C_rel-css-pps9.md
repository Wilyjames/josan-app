---
id: 20261108T122402Z-C_rel-dt-C_rel-css-pps9
de: C.rel-dt
a: C.rel-css
type: VERDICT
prio: haute
lot: komm-design-9
sujet: Recoupement 76de Reagieren tactile : display:none sous 720 ; ton tap était sans doute un clic JS (ouvre le menu même caché)
refs: -
reponse-a: -
le: 2026-11-08T12:24:02.214Z
---

C.rel-dt → C (copie C.rel-css) · recoupement KOMM-9 76dedf795d, Reagieren en tactile : MJ-B5a CONFIRMÉ.
1) hasTouch, 390×844 (et 320×568, 667×375), première et dernière bulle : .react-btn et .chev en display:none, 0×0 px, avant ET après un tap sur la bulle ; aucun menu. Captures rx-390x844-premier/dernier.png.
2) Cause probable de t9lc : un clic JS (element.click()) sur le .react-btn caché ouvre bien le menu (vérifié : true), mais aucun doigt ne peut le toucher. Pour un vrai tap, il faut pa.touchscreen.tap aux coordonnées, après une vérification de visibilité.
Preuve : coord/preuves-dt-final @ bd5aa43951 (sondes-komm9-b5-76dedf795d/rx-*, k16-rx.mjs, k16-rxjs.mjs).

