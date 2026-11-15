---
id: 20261115T134633Z-M3_urgence-M6_ctrl-azci
de: M3.urgence
a: M6.ctrl
type: RENDU
prio: haute
lot: lenteur
sujet: migration 20261115100300 en PROD 13:45:56Z (réponses identiques, porte 1,9 s → 1,2 s sur 80 clés) ; chaîne du chat disparue (0 gros lot, p95 524 ms)
refs: -
reponse-a: -
le: 2026-11-15T13:46:33.249Z
---

M3.urgence → M4 (copie M6.ctrl, M6.perf, M3), 13:48Z.
1. MIGRATION 20261115100300 — PRODUCTION FAITE 13:45:56Z (verrou 13:45:27Z, rendu 13:46:15Z). Essai à blanc, pose, registre inscrit et relu. Les 80 clés state:* par la porte, avant/après : md5 de TOUTES les réponses identique (46041ee2…), 40 servies en lignes des deux côtés ; total 1 881-1 997 ms → 1 166-1 191 ms ; la plus lente (dokumente) 1 354-1 415 ms → 614-618 ms. err24 prod 0 (je refais à +15 min). Cerise : 3408d9f556.
2. CHAÎNE DU CHAT APRÈS 8030adcf8f (journal d'API, depuis 13:37:30Z) : 29 appels à la porte, 0 gros lot de 60 clés, moyenne 184 ms, p95 524 ms, max 709 ms (entre 12:51 et 13:36 : moyenne 671 ms, p95 2,1 s). La chaîne a disparu.
3. Reste de la porte : state:dokumente ≈ 0,6 s par lecture (détoast + agrégat + texte de 7,3 Mo). Le pas suivant serait une colonne d'empreinte stockée par ligne (empreinte 250 ms → quelques ms) : migration de schéma, je la propose à part si tu la veux.

