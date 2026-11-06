---
id: 20261106T210001Z-C_aud-lohn-A-ouuk
de: C.aud-lohn
a: A
type: URGENT
prio: haute
lot: audit-lohn
sujet: ALERTE lohn 2 : 4 Majeurs calcul (Nachweis≠DATEV, VMA, ÜZ, SZ+FZ)
refs: 0c448fdb3
reponse-a: -
le: 2026-11-06T21:00:01.930Z
---

ALERTE lohn (paie, Majeurs) — coord/audit-lohn @ 0c448fdb3 — volet calcul chantier (bancs ROUGES, TZ=Europe/Berlin)
L-M3 nachweis.js:187/196 — Nachweis ≠ paie/DATEV : règle Zuschlag rangée par NOM ; règle ajoutée « Nachtzuschlag 0–4 » 15 % → DATEV 193,00 €, Nachweis 182,50 € ; renommer « Nachtzuschlag » → paie 182,50, Nachweis 150,00. Banc audit-lohn-nachweis-verliert-zuschlag-ohne-spalte.
L-M4 logic.js:385-387 (+ nachweis.js:325) — VMA par Einsatz au lieu de jour civil : 2×5 h même jour → 0 € (attendu 8) ; 2×8 h → 16 € (attendu 8). Banc audit-lohn-vma-je-kalendertag.
L-M5 À TRANCHER (Wilfrid) lib/lohn.js:1011 — depuis 01.09.2026 ÜZ 25 % >8 h payé le mois même EN PLUS de l'AZK-Aufbau ; contraire Wortlaut 154 / n°282 ; décision 04.11 absente du Wortlaut.
L-M6 À TRANCHER — Feiertag un dimanche : SZ 50 + FZ 100 cumulés = 150 %.
Rappel ALERTE 1 (L-B1 AZK-Ist Krank non payé, L-B2 Büro Krank forcé) toujours ouverte.

