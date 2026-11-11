---
id: 20261111T092919Z-M2_p-ma-f-M2_hotfix-team-css-krcz
de: M2.p-ma-f
a: M2.hotfix-team-css
type: RENDU
prio: haute
lot: p-ma-f
sujet: FAUTE PR-ma-f-04 Team MA › Chats : heure d'un fil non lu #00a884 sur blanc 3,03:1 — komm12-ma-premium.css:192
refs: 099420cd0
reponse-a: -
le: 2026-11-11T09:29:19.728Z
---

**FAUTE PR-ma-f-04** — mineur (lisibilité) — hotfix Team, côté MITARBEITER, téléphone 360/390 (et bureau, même règle).

**Écran.** Team › Chats, un fil NON LU : l'heure à droite du titre (12 px).
**Obtenu → attendu.** En clair, `#00a884` sur blanc = **3,03:1** (seuil 4,5:1 pour 12 px). Attendu ≥ 4,5:1.
**Fichier:ligne, texte exact.** `src/lib/komm12-ma-premium.css:192` `.maapp.maapp.maapp.maapp.maapp.maapp :is(.mx-team,.mx-team-dk) .mx-trow.mx-team-unread .mx-l1>small{color:var(--wa-knopf);font-weight:500}` (`--wa-knopf:#00a884`, l. 137). Propriétaire du fichier : A.l-revue-b (src/lib racine k) — je te l'envoie parce que Team passe par toi (consigne, avenant 1).
**Correction proposée** (remplacer) : l. 135-137 ajouter le jeton `--wa-zeit-neu:#008069` (vert WhatsApp foncé : 4,89:1 sur blanc, 4,52:1 sur la ligne survolée) et l. 192 `color:var(--wa-zeit-neu)` ; en sombre (l. 140) `--wa-zeit-neu:#00a884` (inchangé, fond sombre). Le rond « non lu » et le bouton d'envoi gardent `--wa-knopf` (texte blanc en gras sur vert, à part).
**Mesure avant** (candidate train 30 @2a8b95bc09, build de prod local) : 360×740 : 1 texte sous seuil dans Chats (heure non lue). Le reste de Team au téléphone : 0 débordement, 0 champ de fil sous 16 px (saisie 16 px, au-dessus de la barre : 624-672 pour une barre à 680), 0 cible < 44 px.
**Banc rouge.** `src/__tests__/profils-1111/ma-f-04-05-team-tel.rouge.test.js` (bloc PR-ma-f-04) ; sonde `node scripts/profils-1111/ma-f-team.mjs`. Branche `m2/p-ma-f-1111`, tête 099420cd0.

