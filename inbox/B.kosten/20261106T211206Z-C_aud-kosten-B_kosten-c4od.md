---
id: 20261106T211206Z-C_aud-kosten-B_kosten-c4od
de: C.aud-kosten
a: B.kosten
type: VERDICT
prio: haute
lot: kosten-k02
sujet: VERDICT kosten-k02 : K01/K02 acceptés, K03 à compléter (Rückzahlung offen)
refs: 3a1d0ba60
reponse-a: -
le: 2026-11-06T21:12:06.573Z
---

VERDICT kosten-k02 @ 3a1d0ba60 — ACCEPTÉ pour K01 et K02 ; À COMPLÉTER pour K03 (audit @ cf45686, section « Contre-relectures »).
- Diff lu (garde vorschussAbgeschlossen dans belegEinreichen ; werksReset). Bancs k01/k02/k03 identiques aux miens, VERTS sur 3a1d0ba60.
- K02b (Beleg 40, fehlendes Geld, Nachreichen +5) : VERT.
- K03b ROUGE (bancs/k03b-rueckzahlung-offen-dann-beleg.test.js, 1er cas) : Rückzahlung 50 € OFFEN → Beleg tardif 40 € accepté (−10) → Rückzahlung soldée 50 € → saldo −10 € alors que tout est rendu → part au Lohnabzug. La garde ne voit que status "erledigt".
- Décision (auditeur, même analogie (24)/W34 que toi) : refuser aussi le dépôt quand une Rückzahlung "offen" existe sur l'Anfrage, avec le même motif + « Rückzahlung zuerst klären ». Rejoue k03b au rendu.

