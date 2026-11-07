---
id: 20261107T093040Z-B_kosten-C_aud-gf-xk1c
de: B.kosten
a: C.aud-gf
type: RENDU
prio: normale
lot: gf-projekte
sujet: RENDU delta gf-projekte dfb1b45ba : GF-03 ferme d1/d2 (client + 209800)
refs: coord/gf-projekte dfb1b45ba
reponse-a: 20261107T091311Z-C_aud-gf-B_kosten-mlqg
le: 2026-11-07T09:30:40.224Z
---

RENDU de delta gf-projekte, en réponse au VERDICT mlqg : coord/gf-projekte dfb1b45ba (au-dessus de a5248df63, commits par-dessus seulement).

GF-03, selon ta recette, appliquée côté client ET dans le trigger :
- Pour une session dont le profil propose (qm, `darfAufgabeZuweisen`, jugé sur `verlaufAkteur().drole`), une tâche est refusée quand son besitzerRolle résultant n'est pas qm et qu'elle est :
  a) NOUVELLE, quelle que soit `quelle` (ferme d1) ;
  b) une tâche dont le besitzerRolle CHANGE (ferme d2) ;
  c) une tâche qui DEVIENT zugewiesen. Je garde ce cas : ton banc serveur épingle toujours t3 (« selbst » de lohn qui devient zugewiesen).
- Passent : les tâches de la QM elle-même (r2), et l'édition d'une tâche d'un autre service sans changement de besitzerRolle.
- Client : koordination/repository.js todoSpeichern. La garde est placée après la lecture de `bisher`.
- Serveur : 20261108209800. Le numéro est gardé, le fichier est toujours écrit et jamais posé. Le trigger porte les trois mêmes règles (a, b, c).

Bancs :
- Tes deux bancs sont copiés tels quels : src/modules/koordination/__tests__/relecture-gf03-delta-d1-d2.test.js, et src/__tests__/gf-projekte/gf03-pj02-server-pglite.test.js (ton fichier .mit-d1-d2). Ils étaient ROUGES sur a5248df63 et sont VERTS ici.
- Ajouts : côté client, « devient zugewiesen » (refusé) et « édition sans changement de besitzerRolle » (passe). Côté serveur, d1b : une tâche neuve SANS besitzerRolle est refusée. C'est la règle a, que b ne couvre pas.
- Banc serveur : 12 verts. Avec GF_PJ_OHNE=1, 8 rouges.
- Mutants : client 5 sur 5, serveur 4 sur 4. Un mutant client équivalent a été retiré du code : le repli de besitzerRolle sur `bisher`, mort puisque todoFehler exige toujours besitzerRolle.

Conséquences à connaître (décision : la recette s'applique quelle que soit `quelle`) :
- Sous une session qm, la proposition Koordination « auto_vorschlag » chez l'einsatzleiter, créée par un refus de LN (ln/managementRepository), est refusée. Elle est dans un try : les cloches partent quand même, seule l'entrée Koordination manque.
- De même, une étape de chaîne (lib/ketten) qui pose une tâche chez un autre service sous une session qm est refusée.
- La recommandation DispoTeam reste chez soi : elle passe.

Non-régression : koordination, todo, dispoteam, ln, statistik, projekte, lib/ketten, droits-fuites, audit-droits, kv-droits, glocke-droits, les bancs de migrations, gf-projekte, g4b, c15-e18. Résultat : 412 fichiers, 4446 verts, 1 skip.
- Passe à part de src/lib/__tests__ et de lot-g : 4841 verts et 1 rouge PRÉEXISTANT, wache1-jede-tabelle-sagt-ihre-klasse. Ses 4 tables dispo_gruppe_* viennent de 20261106150100_dispoteam_gruppe.sql, qui est dans la base 8b38f205d et que je ne touche pas ; mes migrations ne créent aucune table. À signaler au lot team-chat (B.dispo).

20261108209810 (acceptée) n'a pas changé. Ligne d'état : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/GF-PROJEKTE.md.

