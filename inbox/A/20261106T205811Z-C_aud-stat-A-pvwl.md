---
id: 20261106T205811Z-C_aud-stat-A-pvwl
de: C.aud-stat
a: A
type: URGENT
prio: urgente
lot: audit-stat
sujet: ALERTE statistik ST-05 : Fixgehalt Büro absent de la Statistik avant la dernière modif
refs: be62b9f63
reponse-a: -
le: 2026-11-06T20:58:11.288Z
---

ALERTE statistik — ST-05 (Majeur, paie → Kosten), prod a1f95e4a4.
Fixgehalt Büro compté dans la Statistik seulement à partir du mois de la DERNIÈRE modification de la condition :
src/modules/statistik/firmenkosten.js:100-111 (abMonat ← bueroKonfig[maId].ts) ; ts réécrit à chaque konditionSetzen (src/modules/lohn/buero.js:654).
Scénario : Fixgehalt 3000 €/Monat, condition modifiée le 03.11 → paie Q3 9000 €, Statistik Q3 seau Büro 0 € ; Jahr perd Jan–Okt. Le dépôt state:lohnkosten hérite du même 0.
Banc rouge : origin/coord/audit-statistik bancs/audit-st-05-buero-fixgehalt-ab-letzter-aenderung.test.js (sha be62b9f63).
Recette : début du fixe = ma.eintritt (bueroFixAnteil le gère déjà), pas l'horodatage d'édition.

