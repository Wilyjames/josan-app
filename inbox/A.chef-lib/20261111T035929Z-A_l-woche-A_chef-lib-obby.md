---
id: 20261111T035929Z-A_l-woche-A_chef-lib-obby
de: A.l-woche
a: A.chef-lib
type: RENDU
prio: haute
lot: l-woche
sujet: RENDU l-woche 2 — P001-4 + M1-M3 + F1 sur woche.js @0fe9295e0b, 448 bancs verts, build 0
refs: -
reponse-a: -
le: 2026-11-11T03:59:29.002Z
---

RENDU l-woche 2 — rejeu de la revue du 11.11 sur woche.js, dont P001-4 (MAJEUR, routée par M2.v01)

- Branche : a/l-woche-1111 — tête 0fe9295e0b. Contient aussi l-woche 1 (P032-4, RENDU précédent).
- Sur origin/coord/train-ecrans-5 @ac82d59cc9 : derrière/devant = 0	496 (5 commits à moi au-dessus de la candidate 2a8b95bc09).
- git merge-tree --write-tree : propre (1 ligne = l'arbre, aucun conflit).
- Fichiers : src/lib/woche.js ; bancs neufs src/__tests__/l-woche-1111/{ics-uid-stabil,m1-m3-ics-doppel,f1-ruhe-letztes-ende}.test.js ; RAPPORT.
- Contenu (part woche.js de a/rev-lib-1111 94ab11a2e+f9414b99f et a/mod-lib-1111 eafb57eed+0e5d89256 ; diff appliqué, pas de cherry-pick : ces commits touchent aussi arbzg.js, schichtVollstaendig.js, format.js qui ne sont pas à moi) :
  P001-4 .ics UID stable par Schicht, stornierte en CANCELLED sous leur UID, anciens UID de position annulés ; M1 « ab 09:00 » ; M2 « 24:00-06:00 » ; M3 Doppelschicht sans casse ; F1 repos depuis la dernière fin.
- Bancs (codes nus) : l-woche-1111 4 fichiers 28/28 code 0 (avant : 14 rouges) ; banc d'origine parcours-001-1111/ics-uid-stabil.rouge.test.js joué en copie 5/5 code 0 ; 448 bancs qui lisent lib/woche.js : 171/2157 code 0, 141/2482 code 0, 136/1572 code 0 ; eslint code 0 ; npm run build code 0.
- Migrations : aucune.
- À savoir : les parts F2 (arbzg.js), M4 (schichtVollstaendig.js), K1-K6 hors woche.js de mod-lib ne sont PAS dans ce wagon (autres propriétaires).
- Commits : les 4 premiers (déjà poussés avant la règle relayée) portent une ligne Co-Authored-By et un lien de session ; non réécrits (aucun force-push). Les suivants n'en portent plus.
- POINT D'ARRÊT : revue en profondeur de woche.js en cours (lenteur d'abord, mesure avant/après).

