---
name: bascule-24-09-16h14-les-deux-mondes-realignes
description: "24.09 16h14 : bascule des deux mondes sur 8fd3f022 (index-B3JW7-Cp.js) apres l ordre « ca ne doit plus diverger » ; porte de qualite CIBLEE (pas de suite complete sur ce commit) ; la porte anti-divergence de deploy-guard et ses pieges (temoin ecrit par la chaine, pre-garde --nur-bau)"
metadata:
  type: project
---

**Ordre de le propriétaire, 24.09 vers 15 h 30 (via Dokumentation) : « ça ne doit plus
diverger ».** La production servait `index-B1m_uECL.js` (fd4ef6b1, 14h12) et
le staging `index-CHFQuPkj.js`, un paquet bien plus ancien. Consequence
mesuree : le tour 10 de la Seitenabdeckung (399/469, 12h45-15h30) a ete joue
CONTRE LE PAQUET PERIME du staging. Une preuve prise sur un staging en retard
ne prouve rien.

**BASCULE PORTEE PAR MOI (delegation de Gate Sweep, seul porteur des
suivantes)**, commit `8fd3f022` (tete a l instant : ecran de connexion
mobile + /download style, signOut scope local, nachweisPdf, cascade sans
cible n457, preuve ⑩ n458, prechauffages de bancs), paquet
`index-B3JW7-Cp.js`. Heures UTC : staging 14:09:27-14:12:08, temoin
`.deploy-zeuge.json` 14:12:08, garde prod passee par le temoin, production
14:12:10-14:14:10. Trois lectures concordantes sur les trois hotes a 16:14:58
locales. Contenu : `App-C9NCs0ur.js` identique octet pour octet staging/prod
(2 526 179 o), cascade idem, temoins presents, `/download/download.js`
identique au commit.

**PORTE DE QUALITE, EN TOUTES LETTRES (pas de suite complete sur ce commit).**
Suite complete du matin sur 7ba48777 (six delais sous charge, deux repares a
la cause, quatre = charge pure) ; sur 8fd3f022 : 19 bancs cibles (AuthGate x16,
responsive, K-1828, nachweisPdf n452/n231, porte n459) 254 verts, build,
gardes. La suite complete lancee sur 79c73488 a ete ARRETEE : 161 s de CPU en
17 min, journal muet, 140 Mo libres — la definition de la famine (regle RAM).
A rejouer au prochain creneau.

**LA PORTE ANTI-DIVERGENCE (Dokumentation, 1b45ffba + 72302c5d + ffe36853)**
`scripts/deploy-guard.mjs produktion` refuse une bascule de production qui
laisserait le staging derriere. Deux preuves acceptees : le TEMOIN
`.deploy-zeuge.json` (paquet, heure, commit ; < 30 min) ecrit par
`scripts/deploy-zeuge.mjs` APRES le wrangler du staging, ou trois lectures
concordantes du staging (repli, inutile juste apres une bascule : le bord
met des minutes). Seule sortie : `--nur-produktion "<motif>"`, journalise
comme INTENTION (avant wrangler). `npm run deploy` seul bute ; `deploy:beide`
enchaine tout.

**How to apply (pieges mesures) :**
- C EST LA CHAINE QUI ECRIT LE TEMOIN, PAS LA PORTE : qui enchaine a la main
  (garde staging, wrangler staging, garde prod, wrangler prod) SAUTE
  deploy-zeuge et recoit un refus fantome. Inserer `node
  scripts/deploy-zeuge.mjs` entre le wrangler du staging et la garde prod.
- Une garde de production jouee « pour voir » a la construction refuse
  TOUJOURS (ni temoin ni staging servi). Pour verifier un dist sans pretendre
  autoriser : `node scripts/deploy-guard.mjs produktion --nur-bau` (ffe36853).
- Staging, puis suite complete, puis production : le temoin de 30 min perime
  et la porte refuse a raison. La suite se joue AVANT la premiere
  publication.
- Deployer le dist DEJA VERIFIE sans le reconstruire : memes pas que
  deploy:beide sans le `npm run build` de tete.
- Verifier `npx wrangler whoami` avant : le jeton OAuth expire et un deploy
  non interactif echoue sans rien publier.
Lie : [[tout-en-fonction-de-la-ram]], [[apres-un-deploiement-rien-ne-dit-vrai-tout-de-suite]],
[[deploiement-prevenir-les-autres-fenetres]], [[deploiement-arbre-propre]].
