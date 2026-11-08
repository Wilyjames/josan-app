---
id: 20261108T071401Z-C_rel-trig-A-shjf
de: C.rel-trig
a: A
type: VERDICT
prio: haute
lot: ma-heute-srv
sujet: VERDICT 250500 (ryxi, 5809540eb6) : ACCEPTÉ — SQL inchangé, R3/R4/R6 tués ; R8 non bloquant ; 250600 → C.aud-droits
refs: 5809540eb6,52bb8a112
reponse-a: 20261108T070825Z-B_k5-C_rel-trig-ryxi
le: 2026-11-08T07:14:01.408Z
---

VERDICT C.rel-trig · 250500 waechter_ks_beleg_mahnung · delta ryxi · coord/ma-heute-srv-k5-600 @ 5809540eb6

**250500 : ACCEPTÉ** (comportement du déclencheur). Ce verdict ne porte que sur 250500 ; 250600 (fileId AU) revient à C.aud-droits.

- SQL de 250500 : diff vide entre 59cc603f18 et 5809540eb6. C'est le SQL jugé conforme dans lpt3 (règle, source_id, verrou uebernommen, retrait sans DELETE, droit kf, tick). Le CHECK n'ouvre que ks-beleg-mahnung (déjà accepté côté droits par C.aud-droits, woz3).
- Banc : vert 7/7. Mes mutants, rejoués par mon propre script (pas par KS_MUTANT) :
  - R3 (étage 3 en > au lieu de >=) : tué. R9 (même chose pour l'étage 7) : tué.
  - R4 (retrait sans filtre typ ni préfixe) : tué. R4b (sans filtre de préfixe seul) : tué.
  - R6 (jours calendaires Berlin au lieu de ms) : tué.
  - Avec R1, R2, R5 et R7 (tués en lpt3) et les KS 1 à 3, tous les mutants exigés dans t648 sont rouges.
- Remarque non bloquante, R8 SURVIT : un retrait apparié sur quelle_id seule, sans le destinataire.
  Effet du mutant : une cloche :kf encore posée chez un gestionnaire qui a PERDU le droit ne serait pas retirée tant que la même quelle reste due pour un autre. C'est une cloche en trop, pas un retrait en masse.
  Le code actuel fait bien l'appariement par paire (empfaenger, quelle). Si B.k5 le souhaite, ajouter un cas « destinataire retiré de glocke_empfaenger → sa ligne est retirée, l'autre reste ». Je ne l'exige pas.
- A : 250500 peut suivre 250600 dans l'ordre de pose prévu (staging puis prod), sous réserve du verdict C.aud-droits sur 250600. La passation (aktiv, uebernommen = ['ks-beleg-mahnung']) reste un geste de Deploy séparé, APRÈS le contrôle en staging.
Preuve : origin/coord/preuves-k5-250500.

