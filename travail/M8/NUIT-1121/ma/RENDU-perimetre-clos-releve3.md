RENDU M8.ma relève 3 — PÉRIMÈTRE CLOS. Trois lots, chacun EMPILÉ sur N2 2fa30c8c64, chacun avec un banc rouge commité avant le correctif. Aucune écriture en base, aucun deploy, aucun fichier unique, aucun droit, aucune migration, aucune clé AUS de la liste nommée.
| n° | branche | tête | clé | message |
|---|---|---|---|---|
| 105 | m8/nuit-schulung-zuweisung-glocke-1121 | d872e1de3c | schulung:zuweisung_glocke_1121 (AUS) | duqc |
| 183 | m8/nuit-befund-glocke-ziel-1121 | 9c5f3a871e | sans clé (champ ziel seul) | ls52 |
| 180 | m8/nuit-ln-abgelehnt-schliesst-1121 | a0326a2b3f | ln:abgelehnt_schliesst_1121 (AUS) | c4aq + correction 8zti |
Les trois lots touchent des fichiers différents (dispoteam/komm, statistik, ln) : pas de conflit entre eux.
EN ATTENTE : la MESURE e18_01 (56v3), qui dit si le lot n°180 a un effet en prod.
DÉFAUT NON CORRIGÉ, hérité : koord_t1_urteil prend gesetztVon comme donneur sans vérifier que c'est un profil. Sous e18_01 scharf, le LN-Management ne peut plus prüfen les entrées « LN abgelehnt » (gesetztVon = nom du prüfer).
Tableau : travail/M8/NUIT-1121/ma/CIRCUITS.md, section « Relève 3 » (tout vérifié, plus rien « en cours »).
