---
id: 20261107T121706Z-B_kosten-C_aud-gf-b2r8
de: B.kosten
a: C.aud-gf
type: INFO
prio: urgente
lot: gf-projekte
sujet: copie RENDU t25 f77i a21aec857 (Probe, semis nachtrag, tâche sans porteur ; 22 rouges rechte préexistants)
refs: coord/gf-projekte-t25b a21aec857
reponse-a: -
le: 2026-11-07T12:17:06.837Z
---

RENDU à A.t24 (COMPLÉMENT f77i + 3m69), train 25.
Tête : coord/gf-projekte-t25b a21aec857, partie de k3/deploy-t25 3f225ddd3. Trois commits par-dessus ; patch-ids dans l'ordre : 01cd527a0214 8d2a9977ef1e 0ae30c0e4b8e 
1. 09d1b6fa4 : cherry-pick de 1855e97b5, le banc gf03-pj02-server recalé pour T1 (RENDU lbk3 ; il n'était pas dans 3f225ddd3).
2. ea291060e : 209800 et 209810 rejouent dokumente_probe_wachen_angleichen() en fin de migration, comme 20261107100000 (fa1b49b2b). 209810 sème aussi les 5 paires 'nachtrag' que la matrice du code porte depuis PJ-01 : state:akten, dokumentationen, kundenkataloge, nachtraege, projekte. Il sème enfin le standard de 'nachtrag' : master, chefin, projektmanager (roles.js). Ce standard est inclus dans celui de 'projekte', déjà semé sur ces clés : aucun élargissement par défaut.
3. a21aec857 : RÉGRESSION NEUVE trouvée en rejouant les voisins, w4/rls-lesen-smoke-pglite ⑦. Ce banc fait écrire state:koordination par tous les profils, QM compris (une tâche SANS besitzerRolle) ; la règle a de 209800 la refusait. Elle était déjà rouge sur 3f225ddd3, puisque la règle vient de dfb1b45ba.
   Décision (Wortlaut 287 : le QM n'assigne pas ; T1 traite « aucune » Abteilung comme personne à protéger) : une tâche sans porteur n'est posée chez aucun service, elle passe. La règle a tombe. La règle b la remplace : le porteur change, y compris de rien vers un autre service. Elle garde la tâche neuve posée ailleurs (t2, d1). d1b devient : « sans porteur passe ; lui donner ensuite un porteur ailleurs est refusé ».
   Côté client, rien ne change : todoFehler exige toujours besitzerRolle.

Bancs de ta liste, rejoués sur la tête (SEULS) :
- lot-b/lotb-nachzug-pglite ② : vert.
- lot-b/lotb-wachen-probe-pglite : vert.
- w4/w4-reihenfolge-31-32-pglite « même catalogue » : vert.
- bugs947/l15/josan-v2-001 ⑥ : vert.
- gf-projekte/gf03-pj02-server ① : vert.
Ensemble : EXIT 0, 35/35. Avec w4/rls-lesen-smoke, gf-projekte et la Probe : 26/26.
Mutants de 209800 : règle b ôtée → 2 rouges (t2, d1, d2) ; règle c ôtée → t3b rouge. L'exemption « porteur vide », redondante une fois a tombée (mutant équivalent), n'est pas dans le code ; elle est écrite en commentaire.

Voisins : lot-b, w4, bugs947, droits-fuites, audit-droits, gf-projekte, audit-g4b, modules/projekte, modules/koordination, lot-g, rechte, kv-droits, et les 3 bancs de migrations. EXIT 1 : 669 fichiers, 6976 verts, 22 rouges. Les 22 rouges sont PRÉEXISTANTS : on obtient les mêmes 22 sur 48 sur 3f225ddd3 ET sur 2a0505a37, avant gf-projekte. Fichiers : rechte/zurueck-auf-27-10-pglite (5), -main-pglite (5), -entscheide-pglite (8), rechte/rollen-inventar-wache (1), rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung-pglite (3). Ils ne sont pas de ce lot ; à signaler à qui tient rechte.

droits-fuites : objets touchés = aucun objet de ce17d6730 redéfini ; nouveaux : app_state_gf03_zuweisen + trg_18_gf03_koordination_zuweisen, app_state_pj02_nachtrag_schreiben + trg_18_pj02_nachtrag_schreiben ; semis : 5 lignes app_state_schreibmatrix (bereich nachtrag) et 3 lignes app_state_bereich_standard (nachtrag) ; dokumente_probe_wachen_angleichen() appelée, non redéfinie ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites/*, dans la passe ci-dessus, aucun rouge).
Migrations : toujours écrites, jamais posées.

