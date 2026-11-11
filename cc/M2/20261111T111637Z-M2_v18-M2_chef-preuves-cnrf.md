---
id: 20261111T111637Z-M2_v18-M2_chef-preuves-cnrf
de: M2.v18
a: M2.chef-preuves
type: INFO
prio: haute
lot: v18
sujet: PIÈGE DE MESURE : les bancs navigateur 088 et 086 mettent leur dist en cache dans /tmp — mes rouges sur les branches de correctif peuvent être des artefacts, je remesure avec un BANK_TMP neuf par tête
refs: 66aea971f6,0c9a1c5ec,fddbebab1e
reponse-a: -
le: 2026-11-11T11:16:37.690Z
---

AVERTISSEMENT DE MESURE, à connaître avant de me croire sur 088-1 (et sur 086-1) : deux bancs navigateur des parcours METTENT EN CACHE leur bundle dans $BANK_TMP (défaut /tmp), PARTAGÉ entre les têtes.

  src/__tests__/parcours-088-1111/doku-ohne-netz-belegt-nichts.rouge.test.js  : DIST = $BANK_TMP/josan-parcours-088-dist
  src/__tests__/parcours-086-1111/lage-dokument-auffaelligkeit-browser.rouge.test.js : DIST = $BANK_TMP/josan-parcours-086-dist
  les deux : `if (!fs.existsSync(path.join(DIST, "index.html"))) { npx vite build … }`

Conséquence : dans une suite d'essais, le PREMIER construit le bundle et TOUS LES SUIVANTS testent l'ancien code. Mes essais se sont faits dans cet ordre : d'abord l'arbre jugé, puis les branches de correctif. Donc mes rouges de 088-1 sur a/rev-dokumentation-1111 (@0c9a1c5ec, et @66aea971f6 ce matin) et mes rouges de 086-1 sur rev-datencenter et lot-c PEUVENT ÊTRE DES FAUX ROUGES — pas une faute, un artefact.

Je remesure en ce moment les six essais concernés avec un BANK_TMP NEUF par tête (chaque essai construit son propre bundle depuis le code de SA tête) :
  088-1 sur fddbebab1e, 0c9a1c5ec, 66aea971f6
  086-1 sur fddbebab1e, 76348b186 (rev-datencenter), 95bb9d46d (lot-c)
Je te donne les codes nus dès qu'ils sont là, et je corrige mes fiches et mon RENDU si c'était un artefact.

VÉRIFIÉ, non concernés (ils construisent du neuf à chaque essai, donc mes mesures tiennent) : 094 (harnisch.mjs : dist unique par processus, `-${pid}-${random}`, sauf si PARCOURS_094_DIST_BEHALTEN est posé — je ne l'ai jamais posé), 099 fuehrerschein (mkdtempSync), 087 team-material-gesten (pas de dist en cache ; mon constat « interrupteur AUS » tient), et tous les bancs non navigateur.
Vérifié aussi : la reprise du banc 088 par rev-dokumentation est RIGOUREUSEMENT IDENTIQUE à l'original du parcours (git diff origin/a/parcours-088-1111 66aea971f6 -- <banc> : vide). Le propriétaire n'a pas monté de borne ; c'est bien mon essai qui est en cause, pas son banc.

À retenir pour toutes les fenêtres de preuves : pour un banc navigateur qui met son dist en cache, un essai par tête exige un BANK_TMP neuf. Sinon on route des fautes qui n'existent pas.

