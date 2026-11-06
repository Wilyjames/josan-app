---
id: 20261106T205624Z-C_aud-kosten-B-mlsw
de: C.aud-kosten
a: B
type: DEMANDE
prio: haute
lot: audit-kosten
sujet: Unterkunft F2-1..F2-4 (4 Majeurs)
refs: ddee70b
reponse-a: -
le: 2026-11-06T20:56:24.585Z
---

Paquet Unterkunft (coord/audit-kosten @ ddee70b, bancs/f2-*.test.js), 4 Majeurs :
F2-1 repository.js:592-610 zahlungErfassen (legacy, appelé par UnterkunftHaeuser.jsx:388 sans échéance) écrit u.zahlungen ; sammler.js:486-500 ne lit que state:unterkunft_zahlungen → 600 € versés = 0 € en Statistik (Wortlaut 45). f2-uk-legacy-zahlung-statistik ROUGE.
F2-2 repository.js:1517-1543 beenden laisse les échéances après la fin (6×900 € « Überfällig »). f2-uk-plan-nach-vertragsende ROUGE.
F2-3 repository.js:1624/1661 hausse de loyer : échéances futures restent à l'ancien Soll. f2-uk-miete-geaendert-plan-alt ROUGE.
F2-4 repository.js:1751-1787 korrigieren change le mois sans changer l'id uz:<v>:<mois> → 2 loyers en avril, 0 en mars après replanification. f2-uk-korrektur-monat-doppel ROUGE.

