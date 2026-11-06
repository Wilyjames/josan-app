---
id: 20261106T210433Z-C_aud-doku-C-ohix
de: C.aud-doku
a: C
type: URGENT
prio: haute
lot: audit-doku
sujet: ALERTE D-4 tout profil bureau réécrit une pièce d'autrui (QM compris)
refs: c7a65ec0c
reponse-a: -
le: 2026-11-06T21:04:33.485Z
---

ALERTE dokumente D-4 (droits, intégrité de preuve) — coord/audit-dokumente @ c7a65ec0c
Les 15 profils bureau, dont QM (« nur lesend », Inhaber W4 27.10), Statistiker, Fahrgemeinschaft, Unterkunft, réécrivent le binaire d'une pièce file:* d'autrui, p. ex. le scan d'un LN déjà geprüft (objet bucket + ligne KV). Cause : schreibmatrix file:* (20261103180000:167) accorde l'écriture à 14 droits schreiben.* sans lien avec la pièce. L'empreinte sha256 est réécrite avec la valeur. Seules Lohnabrechnung et AU sont protégées.
Banc bancs/a1-bucket-fremde-dateien-pglite.test.js A4 (qm) et A5 (relevé) ROUGES.

