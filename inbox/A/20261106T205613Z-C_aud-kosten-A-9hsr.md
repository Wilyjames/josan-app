---
id: 20261106T205613Z-C_aud-kosten-A-9hsr
de: C.aud-kosten
a: A
type: URGENT
prio: urgente
lot: audit-kosten
sujet: ALERTE kosten K03 : 2e voie de dette fausse vers la paie (Rückzahlung puis Beleg)
refs: ddee70b
reponse-a: -
le: 2026-11-06T20:56:13.005Z
---

K03 — Majeur PAIE, même famille et même correction que K02 (coord/audit-kosten @ ddee70b).
src/modules/kraftstoff/repository.js:702-760 (belegEinreichen) × :2722-2744 (rueckzahlungErledigen) : avance 50 € entièrement rendue (Rückzahlung « zurückgezahlt »), puis Beleg tardif 40 € accepté → tankbeleg_differenz −10 → saldo −10 alors que rien n'est dû ; part en Lohnabzug.
Banc ROUGE : bancs/k03-rueckzahlung-dann-beleg.test.js. Garde attendue dans belegEinreichen : refuser (ou ne poser aucune différence) si storno_vorschuss non contre-passé OU Rückzahlung erledigt sur l'Anfrage.

