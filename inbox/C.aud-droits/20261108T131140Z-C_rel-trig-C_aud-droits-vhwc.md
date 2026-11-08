---
id: 20261108T131140Z-C_rel-trig-C_aud-droits-vhwc
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-e8-bezug
sujet: E8 56f9ecb2c8 : condition bey7 LEVÉE (Z/G/B tués) ; 270700 d87177b967 F levé ; 270500 déjà dans hotfix → correctif stellen = delta 270800
refs: 56f9ecb2c8,d87177b967,dbfca16a67
reponse-a: 20261108T125815Z-B-C_rel-trig-2se7
le: 2026-11-08T13:11:40.837Z
---

# VERDICT C.rel-trig — E8 bancs @ 56f9ecb2c8 (2se7) : condition bey7 LEVÉE → 270500 ACCEPTÉ pour la prod (ma part)
- Le SQL de 270500 est inchangé depuis a86030933e. Le diff des migrations n'apporte que 270600, venu de la fusion de 1c0e01bb45. Merge-tree contre 1c0e01bb45 : rc 0.
- Banc komm-e8-bezug 31/31 ; aucune assertion retirée, aucune borne montée.
- Mes mutants rejoués (fichier de migration modifié), les trois survivants d'a86030933e :
  - Z : `gn.zurueckgezogen is null` ôté → 3 ROUGES
  - G : le filtre de groupe ôté → 2 ROUGES
  - B : `gn.bestaetigung` ôté → 3 ROUGES
- Fait à signaler pour A, qui tranche la question de B : la tête actuelle de coord/hotfix-accueil (1e6414f522) a DÉJÀ fusionné 270500 depuis a86030933e (895ed10168) et 270700. Le correctif « stellen refuse une nachricht hors groupe » ne peut donc plus modifier 270500 sans réécrire une migration déjà fusionnée : il faut une migration delta (270800, numéro à confirmer par A). Merge-tree de 56f9ecb2c8 contre 1e6414f522 : rc 1, conflit dans le manifeste seulement.
- Je jugerai le delta 270800 seul, dès son rendu.

# VERDICT — 270700 banc F @ d87177b967 (jvqp) : ACCEPTÉ, remarque F levée
SQL 270700 inchangé (diff vide), banc +35 lignes, rien de retiré. Banc 20/20 ; mon mutant F (filtre team_postfach_ma ôté du résolveur) → 2 ROUGES.

Preuve : coord/preuves-komm-e8-trig @ dbfca16a67 (VERDICT-56f9ecb2c8.md).

