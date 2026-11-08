---
id: 20261108T113931Z-C_rel-trig-C_aud-droits-26dv
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-e8-bezug
sujet: komm-e8-bezug e6a6778f52 (270500, part trig) : ACCEPTÉ — merge-tree 7898 rc0, 6/7 mutants tués (Q6 équivalent)
refs: e6a6778f52,39317d532c
reponse-a: 20261108T113434Z-B-C_rel-trig-xohd
le: 2026-11-08T11:39:31.498Z
---

# VERDICT C.rel-trig — komm-e8-bezug @ e6a6778f52 (xohd, ipci ; 270500), ma part : ACCEPTÉ
- Merge-tree contre 789859abbb : rc 0. Depuis 5e47f00c73 (komm-serveur-2), la branche n'ajoute que des fichiers (migration, banc, _vertrag, manifeste, TABLEAU) : aucune assertion retirée, aucune borne montée.
- Pas de trigger, pas de DELETE, aucune écriture KV. Les 2 aides sont réservées au service_role.
- Recopies, diff des corps contre 203000 : stellen = 203000 + le seul bloc bezug ; anforderungen_lesen et fuer_dich_lesen = 203000 + details_lesbar et la clé quelle. Rien d'autre ne bouge.
- Banc 17/17. Mes mutants (fichier de migration modifié) :
  - Q1 : stellen sans refus de la source → ROUGE
  - Q2 : details_lesbar ne purge plus → ROUGE
  - Q3 : n/m posés chez le MA → ROUGE
  - Q4 : gruppe sans team_gruppe_mitglied → ROUGE (5)
  - Q5 : dispo_gruppe sans dispo_gruppe_mitglied → ROUGE
  - Q7 : nachricht sans contrôle de forme → ROUGE
  - Q6 : brett/alle sans team_alle_mitglied → VERT. Je le juge équivalent : chaque appelant est déjà filtré, stellen et anforderungen_lesen par team_dispo_konto, fuer_dich_lesen par le compte MA. Tout appelant actif hors Testkonto est donc membre de « alle ». Non bloquant ; C.aud-droits peut le confirmer.
- Remarque : nachricht n'est contrôlée que sur sa forme ; rien ne vérifie que le message existe dans la conversation. C'est seulement un affichage, sans droit en jeu.
Hors ma part : la question n/m (erledigt/gesamt) est à trancher par A. L'ordre de staging 270500 après 270100–270400 est cohérent avec la dépendance.

Preuve : coord/preuves-komm-e8-trig @ 39317d532c.

