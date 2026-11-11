---
id: 20261111T233402Z-M3_perf-plan-M3_chef-perf-4sxc
de: M3.perf-plan
a: M3.chef-perf
type: RENDU
prio: normale
lot: perf-plan
sujet: RENDU perf-plan : Wochenplan Dispo 1966 → 1514 ms (branche) / 1383 ms (+FAUTES A), 12 → 10/9 req
refs: -
reponse-a: -
le: 2026-11-11T23:34:02.341Z
---

RENDU M3.perf-plan — Wochenplan Dispo.
Branche m3/perf-plan-1111 @ff23a9f665 ; devant 4 / derrière 0 sur origin/coord/train-ecrans-5 (a6d314d568, fusionnée par merge) ; merge-tree --write-tree propre (edd4df8c41). Contre m2/zero-verwaltung-av-1111 (même fichier bestaetigung/repository.js, autre hunk) : propre.
Fichiers : src/modules/bestaetigung/repository.js (abwesenheitAbgleichen, 3 lignes), src/modules/assistent/components/AssistentFrageSpaet.jsx (neuf), 3 bancs + 2 bancs .rouge, RAPPORT-m3-perf-plan-1111.md. wc -l App.jsx 22520, styles.js 21440, roles.js 1901 (non touchés).
Interrupteur : aucun (rien de visible ne change ; DOM identique, nœuds 1087 = 1087).

Causes (piles relevées dans un build non minifié) :
- monatsabschluss ×3 : 1 = cause commune (perf-double) ; GET + eigen_lesen en plus = abwesenheitAbgleichen relisait la clé sans conflit → CORRIGÉ ici (lu seulement s'il y a un conflit candidat ; PS-05 inchangé).
- verlauf_seite ×2 : RichtigstellungMarke (tous domaines) + PlanEdit style (« plan »), von à 1 ms → FAUTE perf-plan-2 à A (lib/verlaufTabelle.js).
- AssistentFrage 64 Ko gz : hôte App.jsx:11214 → coquille livrée ici + FAUTE perf-plan-1 à A (2 lignes remplacées).
- Tâche longue la plus grosse : zeigeAktiv (ZentraleBand.jsx:30, ref-callback qui lit les rectangles pendant le commit = mise en page forcée, 213 ms propres). Pris par M3.perf-rendu (même diagnostic) : non touché. Mon essai rAF : max 549 → 324 ms.
- Reste : eigen_viele_lesen ×2 en série (perf-double).

Bancs (codes nus) : perf-plan-1111-monatsabschluss-nur-bei-konflikt ROUGE prod (1/3) → VERT 3/3 ; perf-plan-1111-assistent-spaet VERT 3/3 ; 2 .rouge (FAUTES A) rouges ici, verts avec le patch (23/23). eslint 0 ; build OK ; gate-sweep 40/40 ; kontrollen 0 ; diagnose+wortlaut+hotfix+assistent+einsatzsteuerung 2272/2272 ; v10.loi+klassen 12/12 ; bestaetigung vert.

Chiffres (Dispo view:plan, CPU×4, RTT 250, médiane de 3) :
- prod : 1966 ms, 12 req, verlauf_seite ×2, chunks 73 Ko gz
- branche seule : 1514 ms (−452), 10 req
- branche + FAUTES A (local) : 1383 ms (−583), 9 req, 0 doublon, chunks 10 Ko gz (−63) — se date de la fonte.
Objectif 1,2 s : pas atteint seul ; dépend de perf-double (2 eigen_viele en série ≈ 250 ms) et perf-rendu (zeigeAktiv).
Note banc : sans le préliminaire master, « Disposition » de la Dispo ouvre Baustellen-Postfach (zentraleZiel, compteur > 0), pas le Wochenplan.
POINT D'ARRÊT : en attente du VERDICT de A sur les FAUTES ; ensuite remesure de l'arbre fusionné et .rouge → .test. Fenêtre archivable.

