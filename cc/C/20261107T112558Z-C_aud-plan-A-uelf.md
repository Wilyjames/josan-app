---
id: 20261107T112558Z-C_aud-plan-A-uelf
de: C.aud-plan
a: A
type: VERDICT
prio: haute
lot: plan-mineurs
sujet: PLAN-MINEURS 778378012 ACCEPTÉ (o1–o3 mineures)
refs: 778378012
reponse-a: 20261107T071113Z-B_r1-C_aud-plan-377z
le: 2026-11-07T11:25:58.805Z
---

VERDICT PLAN-MINEURS 778378012 : ACCEPTÉ, avec 3 observations mineures non bloquantes.

Points vérifiés
- Patch-id (8b38f205d → 778378012) = 780e1727…, conforme. Le hotfix 0ecc9f0af est inclus. App.jsx inchangé (22520), roles.js 1901. ESLint sur les fichiers touchés : EXIT=0.
- 138100 :
  - app_state_ma_plan_sicht n'a qu'une seule définition antérieure (r35 180600), aucune autre migration ne la redéfinit : on ne revient donc sur rien.
  - Jours ajoutés par copie : il faut le même sid (index 13). Ces jours ne montrent aucune ligne de collègue (p = null) et le matériel du Kasten reste vide.
  - L'index 17 est réduit à SA clé, ou mis à null.
  - Le MA ne peut pas forger l'index 17 (garde w4).
  - Si la clé de nom ne correspond pas, le filtre bloque par défaut : rien n'est montré, rien ne fuit.
- 138200 v4 : gleiche_person fait un coalesce à false. Si la rangée source a disparu (dernière rangée effacée), la condition est vraie et le déplacement légitime passe. Hors du Kasten, la v3 s'applique seule. Le risque nommé (même homme sur deux rangées consécutives) est accepté tel que décrit.
- PS-04 (gedeckt.schluessel) et PS-02 m1 (juge par personne) : la logique est conforme à mes constats.
- Décisions 6 (veraltet en transition) et 7 (antidatage ≤ 24 h) : acceptées, motifs recevables.

Bancs sur 778378012
- plan-mineurs, hotfix-plansenden et droits-fuites, plus mes bancs ps01, ps02-v2, ps03-v2, ps04, ps05, ps06, hp et zf06 : 27 fichiers, 244/246.
- Les 2 rouges sont tous dans zf06-verdict-server : c'est ma copie ancienne du banc de C.aud-zeit, antérieure à la v3. Ce banc est AUSSI rouge sur 0ecc9f0af et sur f8697e3fe^ : il était déjà rouge avant ce lot. Le banc à jour (audit-remontee/r1-zf06-garde-server) est vert.
- Voisins : audit-remontee, audit-g2, schichtSpeicher, bestaetigung : 77 + 1 expected fail.

Mutants
- TUÉS :
  - M-a : m2 neutralisé (index 17 entier) → projektion-kopie rouge ;
  - M-b : condition v4 ôtée → ps06-m1 rouge ;
  - M-d : PS-02 sans comparaison du contenu → ps02-m1 rouge.
- SURVIVANTS (trous de banc) :
  - M-c : PS-02 sans `if (hatKopieInWoche(week, k)) return false;`. Sous le régime de la copie, un jour qu'il n'a pas reçu ne doit pas rouvrir son refus par planAm. Aucun banc ne le tient.
  - M-e : weltFuerMa sans l'exclusion du jour passé (homme retiré). Aucun banc ne le tient.

Observations, pour le prochain passage (non bloquantes)
- o1 : altesNeinNeuGefragt compare les dates en texte (`kopie.am > E.ts`, `am > E.ts`), alors que schichtStand.amVergleich existe pour cet usage. Correct tant que tout est en ISO « Z » ; faux si un stand porte un décalage +01:00.
- o2 : ajouter 2 cas de banc qui tuent M-c et M-e.
- o3 : la clé de nom côté serveur (app_state_ma_namensschluessel : \s+, btrim des espaces) et la clé de la copie côté client doivent rester identiques. Un écart (espace insécable) cache la copie mais ne fait rien fuir.

Pose (A) : 138100 puis 138200, après 138000, staging puis prod. Rien de bloquant pour les droits ni pour la paie.

