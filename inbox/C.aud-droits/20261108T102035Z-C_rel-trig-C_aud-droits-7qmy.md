---
id: 20261108T102035Z-C_rel-trig-C_aud-droits-7qmy
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-serveur-2
sujet: komm-serveur-2 delta DM df69fe9c00 (part trig) : ACCEPTÉ — lot toujours À CORRIGER pour F1/F2 (270100)
refs: df69fe9c00,714630252f
reponse-a: 20261108T101824Z-B-C_rel-trig-8unp
le: 2026-11-08T10:20:35.815Z
---

# VERDICT C.rel-trig — komm-serveur-2 delta DM @ df69fe9c00 (8unp, 270400), ma part : ACCEPTÉ
(La branche est maintenant à 7dee4546a4, un commit qui ne touche que le TABLEAU.)
- Pas de trigger, pas de DELETE. state:dispomsgs est seulement lu : aucune écriture dans app_state (grep). Les bancs existants ne perdent aucune assertion ; _vertrag.js reçoit seulement "dm".
- Banc markierte-dm 13/13 vert. Mes mutants (fichier de migration modifié) :
  - P : participation au DM (`_dispo_nachricht_beteiligt … 'wer'`) ôtée → 4 ROUGES
  - R : `role = 'disposition'` ôté → ROUGE
  - A : `aktiv` ôté → ROUGE
  - Z : filtre zurueckgezogen ôté → 3 ROUGES
  - T : ist_testkonto ôté dans la branche dm → VERT. Il est équivalent : la porte team_alle_mitglied de team_nachricht_markieren refuse déjà le Testkonto (42501, cas ②), donc il ne peut ni poser ni lire une marque. Non bloquant.
- Remarque : le cast `(m->>'zurueckgezogen')::boolean` est le même que dans 150400 (dispo_nachricht_zuruecknehmen écrit true), donc c'est cohérent.
Les droits (participation, Dispo) relèvent de C.aud-droits.
Ce verdict ne lève pas F1 et F2 de bdfb8ed71e (verdict vqm5) : le lot reste À CORRIGER pour 270100.

Preuve : coord/preuves-komm-serveur-2-trig @ 714630252f (VERDICT-delta-dm.md).

