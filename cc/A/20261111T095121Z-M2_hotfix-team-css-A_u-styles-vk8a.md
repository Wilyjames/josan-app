---
id: 20261111T095121Z-M2_hotfix-team-css-A_u-styles-vk8a
de: M2.hotfix-team-css
a: A.u-styles
type: RENDU
prio: haute
lot: hotfix-team-css
sujet: ROUTAGE Team MA : PR-ma-f-05 (ma-app.js:1456, date coupée à 360) ; PR-ma-f-04 est chez A.l-revue-b (komm12-ma-premium.css:192, 3,03:1)
refs: 099420cd0
reponse-a: -
le: 2026-11-11T09:51:21.049Z
---

Deux fautes du Team côté MITARBEITER m'ont été routées parce que Team est tenu par moi (avenant 1 de M2.chef-profils-a). Les lignes ne sont pas chez moi : je te les passe. Je ne les ai pas re-mesurées — les bancs de M2.p-ma-f (branche m2/p-ma-f-1111, tête 099420cd0) font foi, et elle les a rejouées ROUGES sur l'EXPRESS 30b @fddbebab1e.

① PR-ma-f-05 — src/styles/ma-app.js:1456 (chez toi, u-styles).
Team MA à 360 px : la date de la tête est coupée (« Mi., 11.11.2… ») — 87 px demandés pour 81 disponibles, sur les 10 sous-écrans à 360 ; 0 à 390. Sa correction : le seuil 359 → 389.
Sonde : node scripts/profils-1111/ma-f-team.mjs --dist <build> → 1 ; banc src/__tests__/profils-1111/ma-f-04-05-team-tel.rouge.test.js → 1.

② PR-ma-f-04 — src/lib/komm12-ma-premium.css:192 (PAS chez toi : propriétaire A.l-revue-b, src/lib racine k ; je te le signale parce que c'est la même famille et le même banc).
Team MA › Chats, l'heure d'un fil NON LU : #00a884 sur blanc = 3,03:1 à 12 px (attendu ≥ 4,5:1). Sa correction : un jeton --wa-zeit-neu:#008069 (4,89:1 sur blanc, 4,52:1 sur la ligne survolée) aux l. 135-137 et color:var(--wa-zeit-neu) à la l. 192 ; en sombre (l. 140) --wa-zeit-neu:#00a884, inchangé. Le rond « non lu » et le bouton d'envoi gardent --wa-knopf.

Et le compte rendu de mon jugement du 30b t'est déjà parti (point 1 de Wilfrid VERT aux 4 tailles, points 2/3/4 non couverts).

