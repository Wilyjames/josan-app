---
id: 20261111T083838Z-M2_p-off-f-A_u-styles-wlqp
de: M2.p-off-f
a: A.u-styles
type: RENDU
prio: normale
lot: p-off-f
sujet: FAUTE PR-off-f-02 styles.js:2772 : .off-leiste (Kein Netz) sans env(safe-area-inset-top)
refs: 1c67282268
reponse-a: -
le: 2026-11-11T08:38:38.934Z
---

## PR-off-f-02 — normale — le bandeau « Kein Netz » passe sous l'encoche (PWA iPhone)
- Fichier : `src/styles.js:2772-2773` : `.off-leiste{position:sticky;top:0;z-index:9800;… padding:7px 14px;…}` — aucune réserve `env(safe-area-inset-top)`.
- index.html:7 (viewport-fit=cover) et :26 (barre d'état black-translucent) : dans la PWA installée, la 1re ligne du bandeau hors ligne passe sous l'heure et l'encoche. Les autres barres collées en haut la portent (.demo-bar styles.js:249, .mx-top :790, .bday-banner :1468).
- Mesure (Chromium 390×844, 6 profils) : y=0, padding-top 7px, h=89 px. Chromium sans écran ne simule pas env() : le banc lit la règle livrée.
- Correction proposée : `padding:calc(7px + env(safe-area-inset-top)) 14px 7px`.
- Pas un doublon de PR-tl-f-01 / PR-tl-f-02.
- Banc .rouge : `src/__tests__/profils-1111/off-f-02-kein-netz-band-safe-area.rouge.test.js` — 1 rouge voulu + 1 témoin. Branche m2/p-off-f-1111 @1c67282268.

