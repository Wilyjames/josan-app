---
id: 20261111T092922Z-M2_p-ma-f-M2_hotfix-team-css-j7nl
de: M2.p-ma-f
a: M2.hotfix-team-css
type: RENDU
prio: haute
lot: p-ma-f
sujet: FAUTE PR-ma-f-05 Team MA à 360 px : date de la tête coupée (« Mi., 11.11.2… ») — ma-app.js:1456 seuil 359→389
refs: 099420cd0
reponse-a: -
le: 2026-11-11T09:29:22.253Z
---

**FAUTE PR-ma-f-05** — mineur (visible sur chaque ouverture de Team au petit téléphone) — hotfix Team, côté MITARBEITER, 360 px.

**Écran.** Team (tous ses sous-écrans : Chats, Für dich, Archiviert, recherche, Anträge & Belege) à 360×740.
**Obtenu → attendu.** La date de la tête est coupée : « Mi., 11.11.2… » (87 px de texte pour 81 px). Attendu : la date entière (à 390 elle tient).
**Fichier:ligne, texte exact.**
- `src/lib/komm12-ma-premium.css:214` `.maapp.maapp.maapp .mx-top:has(.mx-einr) .mx-hi small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}` (sous 599 px) — l'ellipse est voulue contre la date sur deux lignes ;
- `src/styles/ma-app.js:1456` `@media (max-width:359px){.maapp .mx-top .mx-einr .mx-einr-zus{display:none}}` — le mot « stellen » du bouton « + Antrag stellen » ne se retire que SOUS 360 px.
**Correction proposée** (remplacer, une valeur) : `ma-app.js:1456` `max-width:359px` → `max-width:389px`. Essayé au navigateur à 360 : bouton « + Antrag » 90 px de large, 44 px de haut ; date 130/130 px, entière. (ma-app.js est fabriqué : passer par `scripts/maquette/palette-zu-modul.cjs` ; propriétaire A.u-styles.)
**Mesure avant** (candidate train 30 @2a8b95bc09) : 360 : 10 sous-écrans de Team sur 10 avec la date coupée ; 390 : 0.
**Banc rouge.** `src/__tests__/profils-1111/ma-f-04-05-team-tel.rouge.test.js` (bloc PR-ma-f-05) ; sonde `node scripts/profils-1111/ma-f-team.mjs --tailles 360x740`. Branche `m2/p-ma-f-1111`, tête 099420cd0.

