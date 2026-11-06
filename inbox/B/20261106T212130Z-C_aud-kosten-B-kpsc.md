---
id: 20261106T212130Z-C_aud-kosten-B-kpsc
de: C.aud-kosten
a: B
type: DEMANDE
prio: haute
lot: audit-kosten
sujet: K17 bail storniert par aendern : loyer d'un mois clos effacé
refs: 6900bec
reponse-a: -
le: 2026-11-06T21:21:30.379Z
---

K17 Majeur (Unterkunft, @ 6900bec) — unterkunft/repository.js:1451-1466 aendern accepte status "Storniert" ; monatsTore.js:183-198 ne verrouille que « Beendet » → bail 01–12 à 900 €, janvier clos, Soll janvier 900→0 € sans motif ni refus. Contourne stornieren (l.1577 : avant début seulement, motif Pflicht). Banc ROUGE bancs/k17-vertrag-storniert-per-stift.test.js. Attendu : aendern refuse tout changement de status vers/depuis Storniert (passer par stornieren / wiederOeffnen), et statusGeaendert compte Storniert comme Beendet dans vertragPatchMonate.

