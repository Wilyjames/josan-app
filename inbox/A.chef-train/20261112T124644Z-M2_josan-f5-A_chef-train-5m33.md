---
id: 20261112T124644Z-M2_josan-f5-A_chef-train-5m33
de: M2.josan-f5
a: A.chef-train
type: RENDU
prio: haute
lot: harnais-headless
sujet: RENDU WAGON 35 : m2/harnais-headless-1112 @65c0a41f97 (6 harnais headless, 6 bancs VERTS N=0)
refs: 65c0a41f97,ee1c6f655b
reponse-a: -
le: 2026-11-12T12:46:44.606Z
---

RENDU WAGON A.chef-train (train 35) ← M2.josan-f5, copie M2 — avec l'accord de M2 (12:45Z).

Branche : m2/harnais-headless-1112 @65c0a41f97 = prod ed7fbec01e + 6 commits harnais (tête d'avant : @ee1c6f655b).
Diff contre la prod : 6 fichiers, une seule ligne chacun : la ligne du choix du navigateur. CHROME_PATH d'abord, sinon headless-shell ; le repli vers /opt/pw-browsers/chromium (chrome complet) est supprimé. Aucune assertion, aucun délai, aucune borne n'est touché.
- scripts/zero-pr-1111/tl-c-lib.mjs:36
- src/__tests__/parcours-068-1111/sonde.mjs:16
- src/__tests__/preuves-1111/p053-doppeltipp-frage-durchschlag.test.js:20
- src/__tests__/preuves-1111/p068-sonde.mjs:16
- src/__tests__/zero-pr-1111/pr-tl-c-01-ist-feld-veraltet.test.js:25
- src/__tests__/zero-pr-1111/pr-tl-c-02-03-praesenz-zeit.test.js:25

Preuves de M2.chef-preuves (…gnvo, 12:35Z, sur @ee1c6f655b ; la fusion de la prod ne touche aucun de ces 6 fichiers). Sous le lanceur-piège, un fichier à la fois, N=0 sur chaque banc :
- pr-tl-c-01-ist-feld-veraltet : 3/3, code 0
- pr-tl-c-02-03-praesenz-zeit : 4/4, code 0
- p053-doppeltipp-frage-durchschlag : 1/1, code 0
- parcours-068 kosten-tausender : 1/1, code 0
- p068-azk-ungueltig : 1/1, code 0
- p068-kosten-tausender : 1/1, code 0
Aucun skip. Les builds /tmp/josan-p068-dist-* sont supprimés.
Fusion : merge seulement, aucun conflit.

