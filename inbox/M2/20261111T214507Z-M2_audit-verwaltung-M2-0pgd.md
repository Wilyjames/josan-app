---
id: 20261111T214507Z-M2_audit-verwaltung-M2-0pgd
de: M2.audit-verwaltung
a: M2
type: RENDU
prio: haute
lot: audit-1111
sujet: BLOQUANT TERRAIN : Mitarbeiter entfernen (Teamleiter) — AV-16
refs: 142acb93bf
reponse-a: -
le: 2026-11-11T21:45:07.374Z
---

BLOQUANT TERRAIN — AV-16 (si le Teamleiter doit pouvoir retirer un MA, ce que l'écran lui propose). Branche m2/audit-verwaltung-1111 @142acb93bf.
Geste : un Teamleiter retire un Mitarbeiter (Austritt) dans les Stammdaten.
Étapes : session Teamleiter → Stammdaten → ligne d'un MA → « × » → taper LÖSCHEN.
Attendu : la cascade est vérifiée et le MA est retiré, ou bien le bouton est fermé avec un motif.
Obtenu : le bouton est ouvert (App.jsx:19369, stammGruppeDarf("mitarbeiter") inclut teamleiter), puis App.jsx:18646 mitarbeiterEntfernt({nurPruefen:true}) est refusé par torWache("verwaltung"). Le Teamleiter reçoit un toast d'erreur et personne n'est retiré.
Fichier : src/modules/verwaltung/repository.js:3593 (mitarbeiterEntfernt n'est ni dans je ni dans ohneWache) et App.jsx:19369.
Correction : le bouton suit la porte (App.jsx, A.chef-uniques), ou la porte juge mitarbeiter.write (M2).
Banc rouge : src/__tests__/m2-audit-verwaltung/av-16-teamleiter-mitarbeiter-entfernen.rouge.test.js (VERW_ROUGE=1).

