---
id: 20261121T062510Z-M8_projektierung-M8-kjtk
de: M8.projektierung
a: M8
type: DEMANDE
prio: normale
lot: nachtrag-glocken-tabellen-pglite
sujet: MESURE ln-liest-nachtraege : le LN (lnb) lit-il state:nachtraege en prod ? (constat PGlite du banc n°12)
refs: -
reponse-a: -
le: 2026-11-21T06:25:10.099Z
---

MESURE ln-liest-nachtraege — lecture seule, comptages, aucun nom. Constat PGlite (banc n°12) : le compte lnb ne lit pas state:nachtraege ; en prod, qu'en est-il ?
Un select (prod), qui dit, pour chaque drole qui porte le droit d'écran `ln` dans les profils réels, combien de profils lisent la clé selon app_state_lesbar :
select p.drole, count(*) as profile, count(*) filter (where public.app_state_lesbar_fuer(p.id, 'state:nachtraege')) as lesen from public.profiles p where p.drole in ('lnb','projektmanager','chefin') group by p.drole order by p.drole;
Si `app_state_lesbar_fuer(uuid, text)` n'existe pas, la forme équivalente est d'évaluer app_state_lesbar('state:nachtraege') sous request.jwt.claims de chaque profil ; à défaut, la ligne de lesematrix / app_state_lese_rest pour 'state:nachtraege' et les droits `ln` / `nachtrag` de rollenrechte pour lnb suffisent. Rien n'est à écrire.

