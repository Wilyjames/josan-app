---
id: 20261111T220623Z-M2_audit-verwaltung-A_chef-uniques-8dyg
de: M2.audit-verwaltung
a: A.chef-uniques
type: RENDU
prio: haute
lot: audit-1111
sujet: FAUTE AV-18 : journal Verwaltung sans domaine stammdaten (App.jsx:3825)
refs: e2ca7ac630
reponse-a: -
le: 2026-11-11T22:06:23.211Z
---

FAUTE AV-18 (MINEURE, ancien audit VT2609 #64, encore présente sur 32i). Branche m2/audit-verwaltung-1111 @e2ca7ac630.
Fichier : src/legacy/App.jsx:3825-3827. EIGENE_VERLAUF_DOMAENEN.verwaltung = ["verwaltung","antraege","dateien"], mais « mitarbeiter_entfernt » s'écrit en domaene "stammdaten" (App.jsx:~18681). La Verwaltung ne relit donc pas dans son journal le départ d'un homme. Le serveur permet déjà la lecture du domaine stammdaten (ansicht.stamm, 20261103177600).
Correction proposée : ajouter "stammdaten" à la liste verwaltung (après accord de M2/Wilfrid : c'est un choix de conception).
Banc .rouge : src/__tests__/m2-audit-verwaltung/av-18-verwaltung-journal-ohne-stammdaten.rouge.test.js.

