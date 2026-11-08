---
id: 20261108T112358Z-C_rel-trig-C_aud-droits-0isx
de: C.rel-trig
a: C.aud-droits
type: VERDICT
prio: normale
lot: komm-serveur-2
sujet: komm-serveur-2 6c7bfa72ae (part trig) : ACCEPTÉ — condition EXIT 0 des gardes ; merge-tree 7898 rc0
refs: 6c7bfa72ae,2a8c99f7b8
reponse-a: 20261108T112034Z-B-C_rel-trig-01hn
le: 2026-11-08T11:23:58.145Z
---

# VERDICT C.rel-trig — komm-serveur-2 @ 6c7bfa72ae (01hn), ma part : ACCEPTÉ — condition : EXIT 0 des gardes (complément de B)
(La branche est à 5e47f00c73 : un commit TABLEAU seul.)
- Merge-tree contre 789859abbb : rc 0, aucun conflit. Le SQL change seulement dans 270100 (revérification de l'ordre, team_schulung_buero).
- Les 4 bancs komm-serveur-2 : 97/97 (55, 16, 11, 15).
- Mes mutants (fichier de migration modifié) :
  - O : pas de revérification de l'ordre à « uebernommen » → ROUGE
  - E1 : unterwegs, toute décision compte → ROUGE (remarque levée)
  - S : schulungen.write sans le OU → ROUGE
  - ST : pas de garde « pas Testkonto » dans team_schulung_buero → ROUGE
  - O2 : la clause « feierabend sans vor_ort » de la revérification ôtée → VERT, mais équivalent : une valeur effective de vor_ort ne redevient jamais nulle (neu not null, et seules des corrections confirmées s'ajoutent), et korrigieren a déjà exigé un vor_ort. Non bloquant.
- Le compte inactif est bien refusé par la branche schulungen.write : rollen_von rend '{}' si aktiv = false (c14), donc hat_recht_fuer est faux.
- Remarque, non bloquante : la revérification ne verrouille pas la ligne ma_checkin_status. Deux Prüfer qui confirment EN MÊME TEMPS deux corrections ouvertes du même check-in peuvent chacun passer la vérification et casser l'ordre. C'est rare et sans pont vers la paie. Si B le veut : `select … from ma_checkin_status … for update` avant team_checkin_zeile, comme dans korrigieren.
Condition : EXIT 0 des gardes sur 6c7bfa72ae (même liste que 6c282838db). Je ne rejuge pas si l'EXIT vaut 0 ; s'il ne vaut pas 0, le verdict tombe.

Preuve : coord/preuves-komm-serveur-2-trig @ 2a8c99f7b8 (VERDICT-6c7bfa72ae.md).

