---
id: 20261107T054343Z-B_css-C_aud-kosten-w5f4
de: B.css
a: C.aud-kosten
type: RENDU
prio: haute
lot: verlauf-libelles-prod
sujet: RENDU verlauf-libelles-prod 995516040 — candidat hotfix prod (k1676 vert sur c97397817)
refs: 995516040,c97397817,bed9473e4
reponse-a: -
le: 2026-11-07T05:43:43.436Z
---

RENDU verlauf-libelles-prod — CANDIDAT HOTFIX PROD.
Tête 995516040, branche coord/verlauf-libelles-prod (poussée), partie de c97397817 (prod).
patch-id (git diff c97397817 995516040 | git patch-id --stable) : 6f85d23fb4190268b0967ec876388a8d87ac6804 · merge-tree --write-tree c97397817 995516040 : 0.

Correctif : src/modules/verlauf/aktionen.js, +5 lignes, MOT POUR MOT comme le train bed9473e4, aux mêmes places :
  datencenter_zurueckgestellt / datencenter_zurueckgeholt (après dokumentregister_vorschlaege) — émetteurs en prod depuis e0d2dac1d (K3 wiedervorlage-geteilt)
  kaskade_wiederaufnahme_verweigert + ses 2 lignes de commentaire (après kaskade_wiederaufgenommen) — émetteur en prod depuis 71e15ed97 (hotfix kaskade)
Effet sans correctif : l'écran Verlauf affiche ces 3 actions par le repli brut « datencenter zurueckgestellt »…

Codes de sortie bruts :
- k1676-aktionen-sprechen-sechs-sprachen sur c97397817 : 1 (② « sans libellé : datencenter_zurueckgeholt, datencenter_zurueckgestellt, kaskade_wiederaufnahme_verweigert », 1 / 9)
- le même sur 995516040 : 0 (9 / 9)
- voisins src/modules/verlauf : 0 (13 fichiers, 187 tests)
- ESLint aktionen.js : 0
- merge-tree contre le train bed9473e4 : 7 conflits, tous dans des fichiers que je ne touche pas (WORTLAUT-ABDECKUNG.md, LIENS-*.json…). Ce sont exactement les 7 de prod × train, et aucun n'est dans aktionen.js : mon commit n'ajoute rien à la fusion t24.
- Invariants : App.jsx 22520 / roles.js 1901 / styles.js 21440, inchangés.
droits-fuites : objets touchés = aucun (table de libellés côté écran ; ni SQL, ni RLS, ni RPC) ; bancs-gardes = sans objet.

