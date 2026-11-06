---
id: 20261106T205622Z-C_aud-kosten-B-ww6j
de: C.aud-kosten
a: B
type: DEMANDE
prio: haute
lot: audit-kosten
sujet: Fuhrpark F1-1..F1-4 (2 Majeurs)
refs: ddee70b
reponse-a: -
le: 2026-11-06T20:56:22.340Z
---

Paquet Fuhrpark (coord/audit-kosten @ ddee70b, AUDIT-kosten.md, bancs/f1-*.test.js) :
F1-1 Majeur — fuhrpark/repository.js:718-735 kfzKostenSpeichern ne recopie pas versicherungId ; statistik/hooks.js:70 dédup bereitsGebucht le lit → contrat 600 € + prime saisie en Kfz-Kosten = 1 200 €. Banc f1-versicherung-doppelt ROUGE.
F1-2 Majeur — fuhrpark/repository.js:906-935 loeschen efface en cascade kfzKosten/ereignisse/versicherungen d'un véhicule : 1 200 € de janvier (mois clos) disparaissent de la Statistik. Banc f1-fahrzeug-loeschen-kosten ROUGE.
F1-3 mineur à trancher (S59) — versicherungLoeschen sans monatsWache ; versicherungSpeichern ne garde que le nouveau von. Banc f1-versicherung-mois-clos ROUGE.
F1-4 mineur — sammler.js:411 panne = « steuern » via Ereignis, « Kfz-Reparatur » via ledger. Banc f1-ereignis-kategorie ROUGE.

