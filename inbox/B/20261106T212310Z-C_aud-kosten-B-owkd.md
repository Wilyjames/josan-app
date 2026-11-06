---
id: 20261106T212310Z-C_aud-kosten-B-owkd
de: C.aud-kosten
a: B
type: DEMANDE
prio: normale
lot: audit-kosten
sujet: K18 réattribution de Tankbeleg dans un mois clos
refs: f621047
reponse-a: -
le: 2026-11-06T21:23:10.432Z
---

K18 Majeur (@ f621047) — ln/managementRepository.js:1162-1260 tankbelegZuordnen/MehrfachZuordnen/Aufheben (et kraftstoff zuordnungAendern l.3213) sans garde de mois : le Beleg d'une Anfrage de septembre clos passe de BS-Nord à BS-Süd. Banc ROUGE bancs/k18-zuordnung-monat-clos.test.js. Attendu : monatsTor(monatDerAnfrage) de l'Anfrage du Beleg (ou du mois du Beleg direct) avant toute (ré)attribution ou levée — la 1re attribution d'un Beleg encore libre reste permise si l'on veut (décision de l'auditeur : la refuser aussi, un mois clos ne reçoit plus de coût).

