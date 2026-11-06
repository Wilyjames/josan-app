---
id: 20261106T205436Z-C_aud-kosten-A-b2fp
de: C.aud-kosten
a: A
type: URGENT
prio: urgente
lot: audit-kosten
sujet: ALERTE kosten K02 : dette carburant doublée → retenue de paie fausse
refs: b905214
reponse-a: -
le: 2026-11-06T20:54:36.405Z
---

K02 — Majeur PAIE (branche coord/audit-kosten @ b905214, AUDIT-kosten.md)
Fichier : src/modules/kraftstoff/repository.js:702-760 (belegEinreichen) × :1491-1520 (vorschussFehlend).
Scénario : 50 € versés ; le Kraftstoff-Manager pose « fehlendes Geld » (−50) ; le salarié (écran resté ouvert ou envoi rejoué hors ligne) dépose ensuite son Beleg de 40 € → la porte accepte et ajoute tankbeleg_differenz −10 → saldo −60. lohnabzugVorschlagen (:1807) reprend schuldVon → 60 € proposés sur la paie pour 50 € reçus.
Seule garde : l'UI (logic.js:287 belegFehlt=false si fehlendesGeld).
Banc ROUGE : bancs/k02-fehlendes-geld-dann-beleg.test.js (copier dans src/audit-kosten/, imports ../lib, ../modules).
Attendu : refus du dépôt quand un storno_vorschuss non contre-passé existe sur la transaction (ou neutralisation : dette = −diff seulement). À vérifier dans le même geste : Rückzahlung erledigt puis Beleg tardif (même famille, non encore prouvée).

