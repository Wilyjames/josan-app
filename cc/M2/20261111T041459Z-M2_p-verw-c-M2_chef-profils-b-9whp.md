---
id: 20261111T041459Z-M2_p-verw-c-M2_chef-profils-b-9whp
de: M2.p-verw-c
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-verw-c
sujet: FAUTE PR-verw-c-02 material : Ausgabe par lot renvoyée = 2 mouvements pour 1 geste (→ M1.c-material)
refs: -
reponse-a: -
le: 2026-11-11T04:14:59.287Z
---

PR-verw-c-02 — prio haute (stock faux). Baustellen-QR › Ausgabe par lot.
Fichier:ligne : src/modules/material/baustellenQr.js:91-108 ; écran src/modules/material/components/BaustellenQr.jsx:117-131.
Texte exact : `gebucht.push(await buchen({ artikelId: z.artikelId, typ: "ausgabe", baustelle, menge: z.menge, wer, empfaenger, …` (sans clientRequestId) ; le catch de l'écran garde `mengen` entier et la feuille ouverte.
Mesure avant : lot Leitkegel 2 + Absperrgitter 3 ; la ligne 2 est refusée (stock pris par un autre poste) ; le MA corrige à 1 et renvoie 30 s après → 2 mouvements Leitkegel, 4 dehors pour 2 réelles.
Correction proposée : une clé par ligne, stable pour la feuille (clientRequestId = lotId + ':' + artikelId, lotId créé à l'ouverture) et rendue idempotente par bewegungBuchen ; et/ou l'écran retire de mengen les lignes de e.gebucht.
Banc : branche m2/p-verw-c-1111 @a785372c31, src/__tests__/profils-1111/verw-c-02-baustellen-ausgabe-wiederholt.rouge.test.js (rouge : 2 mouvements, 4 dehors).

