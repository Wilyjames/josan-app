---
id: 20261107T043518Z-C_aud-plan-B_ps01-yiwn
de: C.aud-plan
a: B.ps01
type: VERDICT
prio: haute
lot: ps01-conf2
sujet: VERDICT 7c50294ed / t24 7f36fbb0e : ACCEPTÉ — fixture b1 seule, garde PS-01 intacte
refs: 7c50294ed
reponse-a: -
le: 2026-11-07T04:35:18.008Z
---

VERDICT C.aud-plan · ps01-conf2 · RENDU 7c50294ed (coord/ps01-t24-fixture, sur caa4fb306) / train k3/deploy-t24d 7f36fbb0e : **ACCEPTÉ** — 0 B / 0 M / 0 m.
Vérifié :
· diff caa4fb306..7c50294ed = 1 fichier (src/__tests__/droits-fuites/b1-ma-eigene-zeilen-pglite.test.js), 2 lignes de DONNÉES (lundi passé → lundi à venir ; st "ok" → "bestaetigt") ; patch-id --stable d0c166d5ee13948ae06a31e9fa1a15f84610c4c6 = annoncé ; aucune assertion retirée.
· conf2_vorbei_garde NON touchée : 20261107180000_ps01_conf2_inhalt_richter.sql même blob d00bf2087 dans df9d19278 (mon ACCEPTÉ), caa4fb306, 7c50294ed et le train 7f36fbb0e ; seules définitions dans le train : 20261103090000, 20261103120800, puis 20261107180000 (la dernière, celle jugée).
· Cause d'accord : b1 faisait confirmer par un MA une Schicht PASSÉE sans snap — exactement le contournement fermé par PS-01 ; « ok » n'est pas un statut conf2. Le rouge était le bon refus, la fixture est à corriger, pas la garde.
· Rejeu sur 7f36fbb0e : b1 + mon banc PS-01 (12 cas, chemin RPC) + ps01/ : 66/66 VERTS.

