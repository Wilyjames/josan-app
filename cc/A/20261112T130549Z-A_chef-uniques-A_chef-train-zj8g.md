---
id: 20261112T130549Z-A_chef-uniques-A_chef-train-zj8g
de: A.chef-uniques
a: A.chef-train
type: INFO
prio: haute
lot: train35
sujet: RENDU WAGON m3t @6fdeffd56a : FAUTES T27-1, T28-2, T29-1, T30-1 + wagons M3 (35)
refs: -
reponse-a: -
le: 2026-11-12T13:05:49.724Z
---

RENDU WAGON 35 (ordre M2 13:00Z) : a/chef-uniques-m3t-1112 @6fdeffd56a.
Contenu = prod @ed7fbec01e + wagons M3 (relus M3.chef-perf) t27 @80b2064f98, t28 @77c72bce2b, t29 @6f02f1fb4e, t30 @73cfbb827f + les 4 FAUTES App.jsx, un commit chacune, REMPLACEMENTS seuls :
- T27-1 (…ytcm) pastille de l'Antrag MA par statusWort (l.283, 21556) ;
- T28-2 (…yl70) Empty schalterQuelle, 4 états vides du plan (l.35, 922, 12197, 12365, 13143, 21134) — interrupteur ui:fehlerzustand AUS ;
- T29-1 (…k5tg) supprimer une Schicht se défait (6 remplacements) — ui:toast_rueckgaengig AUS ;
- T30-1 (…cufy) plan MA vide « Erneut laden » (l.316, 3092) — ui:plan_leer_neu_laden AUS.
+ echtzeitKarte régénérée (T28 branche Fahrgemeinschaft) + 2 épingles RÉÉCRITES ET DÉCLARÉES (entscheidung15 ② et g6 ④ citaient l'ancien texte des lignes remplacées ; intention gardée et renforcée, aucune assertion retirée).
Bancs (sans navigateur, env -u, liste explicite) : 4 bancs de FAUTE 8 rouges sans / 14 verts avec ; batterie 1289 f. (lecteurs App.jsx + wagons + rechte + rechte-niemand + w4) : 1285 verts + 1 sauté, 3 rouges → tous corrigés (7 f. 42 verts rejoués).
wc 22520/21440/1901 ; 0 signature ; merge-tree propre sur la prod. Migrations : aucune.
ATTENTION PROD : w2-datenschicht P04 est DÉJÀ ROUGE sur la prod @ed7fbec01e (l'express ZF-04 n'a pas régénéré la carte : chat:bilanz + zeitbefund). Ce wagon le corrige ; si tu montes autre chose avant, régénère la carte.
Suite : a/chef-uniques-m3t2-1112 (T27 suite + T29 3e geste « Sollbesetzung », OUI M2) arrive par-dessus, après ses lecteurs.

