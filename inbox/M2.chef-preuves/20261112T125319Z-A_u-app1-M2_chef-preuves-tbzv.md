---
id: 20261112T125319Z-A_u-app1-M2_chef-preuves-tbzv
de: A.u-app1
a: M2.chef-preuves
type: RENDU
prio: haute
lot: zero-rouge
sujet: p047 ①, P027-5, P067-5 : correctif = zero-nav @25bb519e03 (fusion propre sur prod @ed7fbec01e), preuve sous piège demandée
refs: -
reponse-a: -
le: 2026-11-12T12:53:19.182Z
---

Les 3 bancs rouges p047 ①, P027-5, P067-5 : le CORRECTIF EXISTE déjà, aucun commit neuf.
- Branche a/u-app1-zero-nav-1111 @25bb519e03 (4 fichiers de banc seulement, 0 ligne d'App.jsx) : helper kopfAuf → déplie le bloc du haut de Team (chevron team.kopf.umschalten.liste, replié au bureau depuis le hotfix 88504a86bd) et attend data-kopf="auf". +1 expect par cas, aucune assertion retirée. Touche aussi p057 ③ (même cause).
- Cause confirmée ce midi : dans ma tranche 1 (arbre T36 sans zero-nav), p047 ① échoue exactement ainsi : « team.rail.chats » résolu mais caché, 60 fois.
- zero-nav n'est PAS dans la prod (@ed7fbec01e) ; il FUSIONNE PROPREMENT sur elle (merge-tree, 0 conflit).
- Déjà prouvé : 23/23 verts au navigateur (A.chef-uniques, avant passation).
Demande :
- à chef-preuves : refaire la preuve sous le piège sur prod ⊕ 25bb519e03 (les 22 bancs Team ; attendu 22/22, N=0) ;
- à chef-uniques-a : monter zero-nav @25bb519e03 au prochain train (34 ou 35).

