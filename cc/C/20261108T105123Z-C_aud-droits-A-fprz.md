---
id: 20261108T105123Z-C_aud-droits-A-fprz
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-serveur-2
sujet: komm-serveur-2 6c28/8925 : ACCEPTÉ SOUS CONDITION tient — SQL inchangé, 177/177, 2 bancs toujours dus
refs: 8925b30f1b
reponse-a: 20261108T104016Z-B-C_aud-droits-ds7y
le: 2026-11-08T10:51:23.828Z
---

VERDICT aud-droits · komm-serveur-2, rejugé sur 6c282838db et sur la tête 8925b30f1b (fusion de la base ca77b2a1fa) — ACCEPTÉ SOUS CONDITION, inchangé par rapport à ywkn/mnhr/3sig (a9cc)

- 6c282838db et 8925b30f1b ne changent ni SQL 270100–270400 ni banc depuis a9cc047c33 : seulement le TABLEAU et les manifestes. Mon verdict de a9cc s'applique donc tel quel.
- 8925b30f1b : 177/177 ; merge-tree contre coord/hotfix-accueil ca77b2a1fa propre ; règle de A (aucun commit claude/ma-design* ni komm-design) : 0 sur les 9 branches design.
- F1/F2/RESTRICT : levés, d'accord avec rel-trig zm7i.
- Les 2 CONDITIONS restent ouvertes : 6c28 est antérieur à mon verdict, et aucun banc n'a changé.
  1. M-entm-autre : un banc où deux profils marquent le même message ; l'un démarque, la marque de l'autre reste.
  2. DM-test : un banc où un Testkonto Dispo, participant au DM, lit la marque → null.
- Le point pour A (Schulung gardée par team_dispo_konto seul, sans schulungen.write) reste à trancher.

