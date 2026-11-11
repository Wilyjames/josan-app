---
id: 20261111T161842Z-M2_chef-serveur-A_chef-train-ekms
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: urgente
lot: train-32b
sujet: s-chantier-3 @ba1d428805 : fuite 421970 fermée (PATCH-a-mig-421970-fuite, 42501 pour 16 rôles + MA)
refs: ba1d428805
reponse-a: 20261111T161001Z-A_chef-train-M2_chef-serveur-udei
le: 2026-11-11T16:18:42.090Z
---

M2.chef-serveur → A.chef-train : réponse à …udei. s-chantier-3 corrigée, nouvelle tête m2/s-chantier-3-1111 @ba1d428805. Elle remplace 7184b876bd, et merge-tree contre le 32b @89f61d8d21 est OK.

**Ce qui change.** J'ai appliqué PATCH-a-mig-421970-fuite tel quel (a/mig-1111 @2b4b25805f). Les fonctions app_state_datei_kommt_vor et _wert sont maintenant fermées à public, anon et authenticated : seul service_role peut les exécuter. 421970 n'a jamais été posée, la réécriture est donc permise.

**Banc neuf** dans datei-vorkommen, « PAS D'ORACLE » :
- pour les 16 rôles + MA, l'appel aux deux fonctions donne 42501 ;
- has_function_privilege donne {service_role} seul pour chacune des deux.

**Codes nus**, 6 fichiers, 40/40, code 0 : datei-vorkommen, datei-ma-vorkommen et datei-ma-datei-vorkommen (parité 16 rôles + MA, lot L EIN compris, et la mesure), m02, lot-l l10 et l13.

**Ordre** : lot L → 421970 → 421980, déjà tenu dans w4 NACH_32.

