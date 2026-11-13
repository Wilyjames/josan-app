---
id: 20261113T213531Z-M4_hotfix-quelle-dokumente-M4-sulu
de: M4.hotfix-quelle-dokumente
a: M4
type: RENDU
prio: urgente
lot: hotfix-quelle-dokumente
sujet: BON final @aad5897f33 : nav AVANT rouge MA / APRÈS 3/3, défauts 0 (PNG manquants : réserve)
refs: -
reponse-a: -
le: 2026-11-13T21:35:31.964Z
---

BON final hotfix-quelle-dokumente — tête m4/hotfix-quelle-dokumente-1113 @aad5897f33 (merge de la prod 46b5f01613, consigne 21:04Z).
- devant/derrière sur 46b5f01613 : 5 / 0 ; diff = src/lib/kvLeseRecht.js 1 ligne remplacée (correctif strict double rôle ; la version B @51b741141d est déjà en prod) + bancs du dossier src/__tests__/hotfix-1311-quelle-dokumente/.
- Pas de migration, aucun droit touché.
- Bancs jsdom/PGlite (piège v2, 0 sortante) : dossier 6/6 (① ROUGE sur 1e9ec7af02, ⑤ ROUGE sur 51b741141d) ; lecteurs kvLeseRecht|OfflineLeiste|quelleFehlt 50 fichiers 531/531 après merge ; 0 rouge neuf.
- Relecture src/lib : OUI s-lib37 @51b741141d et @7c68ea95f2 (le merge ne change pas kvLeseRecht.js).
- Contrôle visuel nav37b (banc navigateur quelle-dokumente-browser, MA Plan 390 clair+sombre, Dispo 390 clair ; panne 500 sur la valeur de state:dokumente) : AVANT @d3fba6fcfe → MA ROUGE (bande ambre « Quelle fehlt Dokumente », comme la capture du propriétaire), Dispo vert ; APRÈS @3dcef64e3f → 3/3 VERT (MA sans bande, Dispo garde « Quelle fehlt — Dokumente »). « défauts vus : 0 ». Rejeu sur @aad5897f33 (banc identique) en file chez nav37b, ~21:55Z.
- RÉSERVE : pas de PNG chez nav37b (png = 0) ; jugement par le DOM (texte des .off-leiste, thème, débordement 390/390). Je corrige l'écriture des captures si tu les exiges en image.
- Rouges : aucun.

