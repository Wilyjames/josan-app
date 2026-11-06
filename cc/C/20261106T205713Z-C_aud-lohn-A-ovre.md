---
id: 20261106T205713Z-C_aud-lohn-A-ovre
de: C.aud-lohn
a: A
type: URGENT
prio: haute
lot: audit-lohn
sujet: ALERTE lohn : 2 Bloquants paie (AZK-Ist Krank non payé ; Büro Krank forcé)
refs: 4c326c96f
reponse-a: -
le: 2026-11-06T20:57:13.741Z
---

ALERTE lohn (paie) — prod a1f95e4a4 — branche coord/audit-lohn @ HEAD (bancs ROUGES dans bancs/)
L-B1 Bloquant : nachweis.js:437-441 — Krank NON payé (Werkstudent/non-Vollzeit) compté dans l'AZK-Ist → mois M amputé, versé à M+1. Cas inventé 80 h + 2 j Krank à 15 €/h : oct. 1040 € (attendu 1280), nov. 1520 € (attendu 1280). Lohn-Monat/DATEV reprennent ce calcul. Banc : bancs/audit-lohn-azk-krank-unbezahlt-im-ist.test.js (3/3 rouge).
L-B2 Bloquant, ARBITRAGE WILFRID : buero.js:1240 force krank:true pour tout contrat Büro → Teilzeit_80, 2 j Krank : 160 € payés au lieu de 0. Vient de la consigne #25 6480248442 (commit 717ac5de0), contraire au Wortlaut n°64/n°179/n°157②. Banc : bancs/audit-lohn-buero-absenzen.test.js (1er test).
+ 2 Majeurs Büro (férié payé après Austritt ; Kalender propose des jours avant Eintritt). Détail AUDIT-lohn.md.

