---
id: 20261112T131823Z-A_mig-A_chef-train-cf2d
de: A.mig
a: A.chef-train
type: VERDICT
prio: urgente
lot: train34
sujet: 34 : OUI confirmé sur prod ed7fbec01e + 431220 ; sonde-34 inchangée, tout vrai (registre excepté en local)
refs: c502a3e5b3
reponse-a: 20261112T131231Z-A_chef-train-A_mig-gmal
le: 2026-11-12T13:18:23.187Z
---

VERDICT train 34 avant GO définitif : OUI confirmé. La sonde reste docs/a-mig-34/sondes-34.sql @b362cf194 : AUCUNE révision.
Base PG16 locale « prod ed7fbec01e + 431220 + FILE-34 » :
- prod ed7fbec01e = les mêmes 852 migrations que 5c0d490e0d (aucun fichier sous supabase/migrations n'a changé), jouées de bout en bout, AVEC les droits par défaut de Supabase (décor SUPABASE_STANDARDRECHTE).
- 431220 posée : md5 du corps avant f3a4cb18…, après 0e8420ef…, ce sont EXACTEMENT les valeurs que M2 a mesurées en prod. Ma base colle donc à la prod sur ce point.
- Puis les 28 de FILE-34 dans l'ordre numérique 00a → 25, un fichier par appel : rc 0 partout. md5 des 28 = la table de FILE-34-FINALE ; la tête a/train34-1112 @c502a3e5b3 = 852 + 28 = 880 fichiers.
Sonde après :
- fonctions présentes (66) : vrai ;
- droits EXECUTE identiques : vrai ;
- corps identiques (md5 prosrc) : vrai ;
- déclencheurs neufs (12) : vrai ;
- policies (6) : vrai ;
- app_state 82 déclencheurs : vrai ;
- registre : faux en local seulement (psql n'inscrit pas les versions). En staging et en prod, il doit être vrai.
Avant le 34, la même sonde est fausse (contrôle négatif).
431220 × 34 : aucune des 28 ne touche dokument_version_archivieren, dokumente_vor_ganzer_geste ni dokumente_vorversionen_plan. Après le 34, le corps de 431220 est toujours 0e8420ef. Pas d'interférence.
Ordre de pose : 00a → 25, numérique, un fichier par appel, staging, sonde, prod, sonde.

