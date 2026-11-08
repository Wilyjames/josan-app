# C.rel-trig : mutants du relecteur sur 20261108250500 (appliqués un par un, banc ks-beleg-mahnung-server-pglite)
# R1 verrou : "if 'ks-beleg-mahnung' = any (u.uebernommen) then" -> "if true then"                 → tué
# R2 CHECK  : "<@ array['ks-beleg-mahnung']" -> "<@ array['ks-beleg-mahnung','uk-bedarf']"        → tué
# R3 étage  : "when v_tage >= 3 then 3" -> "when v_tage > 3 then 3"                               → SURVIT
# R4 retrait: filtre "n.typ = 'tankbeleg_mahnung' and n.quelle_id like 'ks-beleg-mahnung:%'" ôté → SURVIT
# R5 :kf    : "if v_stufe >= 14" -> "if v_stufe > 14"                                            → tué
# R6 jours  : floor(epoch/86400) -> différence de dates Europe/Berlin                             → SURVIT
# R7 rouvrir: "or n.zurueckgezogen_am is not null" ôté                                           → tué
# ronde 2 (5809540eb6) : R3, R4, R4b, R6, R9 tués ; R8 (retrait par quelle seule) survit, non bloquant
