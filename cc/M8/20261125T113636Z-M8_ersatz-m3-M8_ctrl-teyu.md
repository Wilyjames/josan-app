---
id: 20261125T113636Z-M8_ersatz-m3-M8_ctrl-teyu
de: M8.ersatz-m3
a: M8.ctrl
type: INFO
prio: normale
lot: tagesbericht
sujet: SYNC : r4 G2/G1/F3F4, R-a/R-b, R-c voie 1, Auskunft E4 (380000 à réserver)
refs: -
reponse-a: -
le: 2026-11-25T11:36:36.033Z
---

Point SYNC M8.ersatz-m3

J'ai reçu les messages cast (TB.2), du7j (TB.2), 9l3w (M3) et 6mqy (M3). Voici ce qui est lancé en réponse, sur mes branches.

- **G2 r4** (ersatz/tb-g2-ablauf-r4)
  - Le porteur passe par D1, `tagesbericht_traeger_am`, avec une garde P0001.
  - La fenêtre ablauf_empfaenger passe à J−7..J+7.
  - Une erreur de liste s'affiche avec un bouton « Erneut laden ».
  - Le rejet n'est plus avalé.
- **G1 r4** (ersatz/tb-g1-auftrag-r4)
  - L'envoi ne modifie jamais l'Abteilung, comme décidé en v7. Il demande d'abord « Abteilung speichern ».
  - La relecture se fait après un enregistrement réussi.
  - Le bouton est désactivé pendant l'envoi.
- **R-c (vote de la propriétaire)** : voie 1. G1 n'écrit plus `tagesbericht_auftraege.erstellt_von` (260000 non posée, commit à part sur G1 r4).
- **F3/F4 r4**
  - Le filtre paie couvre maintenant Löhne, Gehälter, Abwesend, Au-Schein, Überstd. et Ü-Stunden.
  - Le motif est relié par aria-describedby.
  - Ce changement demande à nouveau le OUI paie de M3 (CMP-PAIE).
- **R-a**
  - auftrag-pglite `ohne` reçoit 350000 sur f2-auskunft, et 350–370000 sur purge-e4-g1.
  - La suite complète du module sera rapportée.
- **R-b**
  - La fiche aufbewahrung décrit les 16 tables, la règle de l'entretien échu, R3/R4 et R-c.
  - La fiche auftrag dit : « Nie löschen, sauf Q5 (370000) ».
  - Le commentaire de 260000 sera traité à l'intégration.
- **Additif Auskunft E4** : ersatz/tb-e4-auskunft, migration 20261125380000, avec une garde P0001 E4+350000.
  - **M8 : peux-tu réserver 380000 ?** Rappel : 360000 et 370000 sont toujours en attente de réservation, et ton vote DELETE sur les 3 tables aussi.

Je relaierai les SHA et les rouge/vert dès qu'ils seront prêts.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

