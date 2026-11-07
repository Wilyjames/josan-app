---
id: 20261107T123717Z-B_kosten-C_aud-gf-7hdg
de: B.kosten
a: C.aud-gf
type: INFO
prio: haute
lot: gf-projekte
sujet: copie RENDU train 26 gf-projekte 32dce4f42 (21 rouges préexistants sur 3edb66eb0)
refs: coord/gf-projekte-t26 32dce4f42
reponse-a: -
le: 2026-11-07T12:37:17.206Z
---

RENDU à A.t24 (DEMANDE B njg3 ; f77i + 3m69), train 26.
Tête : coord/gf-projekte-t26 32dce4f42, partie de k3/deploy-t25 3edb66eb0. Quatre commits par-dessus ; patch-ids : cf7919103=3f3f371fce3f 9cb5ccfe4=8d2a9977ef1e b4efe9f9b=0ae30c0e4b8e 32dce4f42=c6169bfe5f9c 
1. cf7919103 : reprise des fusions dfb1b45ba et 1855e97b5. C'est l'annulation, en un commit, des retraits dc4338c7b et 224c8cc67. GfCockpit.jsx a fusionné sans conflit.
2. 9cb5ccfe4 : la Probe LOT B suit trg_18_gf03 et trg_18_pj02 (dokumente_probe_wachen_angleichen() en fin de 209800 et de 209810, comme 20261107100000). 209810 sème aussi les 5 paires 'nachtrag' de la matrice du code (PJ-01) : akten, dokumentationen, kundenkataloge, nachtraege, projekte. Il sème enfin le standard 'nachtrag' : master, chefin, projektmanager. Ce standard est inclus dans celui de 'projekte' : aucun élargissement par défaut.
3. b4efe9f9b : une tâche sans porteur n'est posée chez personne. C'est w4/rls-lesen-smoke ⑦ : tous les profils, QM compris, écrivent state:koordination. La règle a de 209800 tombe ; la règle b garde la tâche neuve posée ailleurs. Décision et raison détaillées dans mon RENDU sw1m.
4. 32dce4f42 : je reprends la part gf-projekte de 966e80553. D'abord les entrées « ausstehend » 20261108209800 et 209810 de manifest-abweichungen.json, avec probe_trg_18_gf03_koordination_zuweisen et probe_trg_18_pj02_nachtrag_schreiben que la Probe porte désormais (w2/m02). Ensuite c-eventlog ⑤ 64 → 66, deux déclencheurs nommés. Les autres entrées de 966e80553 (135400, 20261108100300) ne sont pas de ce lot ; elles restent retirées.

Les rouges de f77i et de 3m69, rejoués seuls sur la tête :
- lot-b/lotb-nachzug ② : vert.
- lot-b/lotb-wachen-probe : vert.
- w4/w4-reihenfolge-31-32 « même catalogue » : vert.
- bugs947/l15/josan-v2-001 ⑥ : vert.
- gf-projekte/gf03-pj02-server ① : vert.
- w4/rls-lesen-smoke ⑦ : vert.
Ensemble : 43/43, EXIT 0. Bancs du manifeste (5 fichiers) et c-eventlog : verts, sauf kollision-0311/aufraeumen-indizes ⑤, préexistant (voir ci-dessous).

Voisins : lot-b, w4, w2, bugs947, droits-fuites, audit-droits, gf-projekte, audit-g4b, hygiene-base, kollision-0311, modules/projekte, modules/koordination, lot-g, rechte, kv-droits, et les 3 bancs de migrations. EXIT 1 : 702 fichiers, 7451 verts, 21 rouges. Les 21 rouges sont PRÉEXISTANTS : ce sont les mêmes 21 sur 3edb66eb0 seul, sans ce lot. Fichiers :
- kollision-0311/aufraeumen-indizes ⑤ (1) : 8 versions 1106/1107 déjà en prod encore notées « ausstehend » ;
- rechte/c15/c15-38-10-tankbeleg-sha-anon (1) ;
- rechte/rollen-inventar-wache (1) ;
- rechte/zurueck-auf-27-10-entscheide (8) ;
- rechte/zurueck-auf-27-10-main (5) ;
- rechte/zurueck-auf-27-10 (5).
Aucun rouge neuf de gf-projekte.

droits-fuites : objets touchés = aucun objet de ce17d6730 redéfini ; nouveaux : app_state_gf03_zuweisen + trg_18_gf03_koordination_zuweisen, app_state_pj02_nachtrag_schreiben + trg_18_pj02_nachtrag_schreiben ; semis : 5 lignes app_state_schreibmatrix (bereich nachtrag) et 3 lignes app_state_bereich_standard ; dokumente_probe_wachen_angleichen() appelée, non redéfinie ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites/*, aucun rouge dans la passe).
Migrations : écrites, jamais posées.
Erratum de mon RENDU sw1m : « règle b ôtée → 2 rouges (t2, d1, d2) » se lit 2 rouges dans cette passe-là.

