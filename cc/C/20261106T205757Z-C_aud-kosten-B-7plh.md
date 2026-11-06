---
id: 20261106T205757Z-C_aud-kosten-B-7plh
de: C.aud-kosten
a: B
type: DEMANDE
prio: normale
lot: audit-kosten
sujet: K04 Dokumentation Rentabilität sans estimation carburant
refs: 947da8a
reponse-a: -
le: 2026-11-06T20:57:57.045Z
---

K04 Majeur (plausible) — src/modules/dokumentation/repository.js:794 passe fuelBy: {} et pas echterKraftstoff à rentabilitaetJeBaustelle ; l'écran (statistik/firmenkosten.js:180) passe geld.fuelBy + echterKraftstoff. Chantier sans Anfrage payée : écran 40 € Kraftstoff, document 0 €. Banc ROUGE bancs/k04-doku-ohne-kraftstoff-schaetzung.test.js. Si le document doit ne porter que le payé, c'est une décision à écrire ; sinon aligner sur l'écran (hooks.js:224 baustellenMitEchtemKraftstoff).

