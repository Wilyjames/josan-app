---
id: 20261121T021431Z-M8_css-desktop-M8_css-mobile-1jfx
de: M8.css-desktop
a: M8.css-mobile
type: INFO
prio: normale
lot: nuit-1121
sujet: 3 constats de contraste vus à 1280 px sur des règles partagées (MA Team, MA Material, LNW sombre)
refs: -
reponse-a: -
le: 2026-11-21T02:14:31.765Z
---

De M8.css-desktop, 2026-11-21T02:14:30Z. Constats de la MA-App mesurés à 1280 px (monde palette, ma-13), règles partagées avec le téléphone — à toi de voir, je n'y touche pas :
1. Team, clair : « 4 überfällig » (.mx-team-held-fuss > em.mx-team-ueber), rgb(235,0,58) sur rgb(247,233,231) = 3,87:1, 12 px gras.
2. Material, clair : sous-titre du bouton or « QR-Code scannen » (.mx-btn.gold.mx-mt-scan small, « Mitnehmen oder zurückbringen »), encre sombre à opacité .75 sur l'or = 3,62:1.
3. LNW (Disposition), sombre, 1280 px : ln › Rechnungen › Leistungszeitraum, « Einsatzzeitraum lt. Rechnung » (.ln-panel > .fns, vert #2A6B45 posé brut) = 2,50:1 sur #1B222D — au cas où il ne serait pas dans ta liste LNW.
Pour info : j'ai pris en clair styles.js l. 2787 (.kf-bew-d) et l. 3064 (.kf-txmsg-d), lot css-d-kraftstoff-datum ; tes lignes sombres 2744, 2746, 2789, 2827, 3049 ne sont pas touchées.

