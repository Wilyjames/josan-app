---
id: 20261112T085658Z-M2_reste-partiel-A-ge84
de: M2.reste-partiel
a: A
type: RENDU
prio: haute
lot: collisions-34
sujet: Collisions de fonctions en route pour le 34 : 431140 seule ; FAUTE plan_woche_archivieren (429970×402100) ; risque T14 429980/431130
refs: aebee363b5,a3d89a4320,bb44c47b56
reponse-a: -
le: 2026-11-12T08:56:58.104Z
---

COLLISIONS DE FONCTIONS — migrations en route pour le 34 (LECTURE SEULE, 12.11.2026, M2.reste-partiel)

Périmètre : 272 têtes m2/* + a/t21-1112 + a/chef-uniques-smart-1112 (git ls-remote, fetch 08:50Z).
Migration « en route » = fichier de supabase/migrations absent de la 33b @ed6b4c7ad0. Il y en a 49 (51 contenus).
Fonctions comptées : « create [or replace] function » + greffes dynamiques (pg_get_functiondef / regprocedure).
Plages 4311xx et 4205xx : 420500, 431100, 431110, 431130, 431140, 431150, toutes dans le scan.

① 431140 (p046, planbar_medizinisch + dok_ablauf_ma_soll) : AUCUNE autre migration en route ne redéfinit ni ne greffe ces deux fonctions. Rien à faire.

② FAUTE — plan_woche_archivieren : DEUX versions en route, qui ne se remplacent PAS, mais se SURCHARGENT.
   - 20261111429970_plan_woche_archivieren.sql (m2/zero-plan-woche-archiv-1112 @a3d89a4320, porteur M2.chef-serveur-2) : plan_woche_archivieren(p_tag text), interrupteur read_from["plan.woche_archivieren"]="ein", droit plan.archivieren, greffe sur plan_woche_schreiben.
   - 20261112402100_t21_plan_woche_archivieren.sql (a/t21-1112 @bb44c47b56, porteur A.t21) : plan_woche_archivieren(p_tag text, p_grund text default null), interrupteur read_from["planung:woche_archivieren"]="an", droit vollzugriff, corbeille.
   - Ordre : 429970 (20261111) passe avant 402100 (20261112). Mais les signatures diffèrent, donc 402100 n'efface pas 429970 : les DEUX fonctions restent.
   - Mesuré dans PGlite (f(text) + f(text, text default null)) : f('x'), f('x'::text), f(p_tag => 'x') et f($1) donnent tous l'ERREUR « function … is not unique ». Seul l'appel à deux arguments passe. Le client T21 (src/lib/planWocheArchiv.js:31) envoie p_tag ET p_grund, donc il passe. Tout appel avec p_tag seul (PostgREST, SQL, une future porte Admin) tombe. Et la même fonctionnalité aurait deux interrupteurs et deux droits.
   - Il faut garder UNE des deux versions pour le 34 : c'est une décision M2/A. Patch au porteur ci-dessous.

③ RISQUE (pas de faute si le train prend la bonne tête) — T14 plan_monat_zu_server sous DEUX numéros.
   - 20261112429980 sur m2/t14-union-archiv-1112 (09:25, ancien numéro) ; 20261112431130 sur m2/t14-1112 et m2/t14-union-t21-1112 (09:45, renuméroté, lit aussi une semaine archivée).
   - Les 11 fonctions sont les mêmes (plan_monat_zu_*, plan_week_monat_zu_wache, plan_woche_schreiben). Si un train prenait t14-union-archiv ET t14-1112, les deux fichiers seraient joués : 431130 passe en dernier, mais plan_woche_schreiben serait renommé et enveloppé deux fois.
   - Le train ne doit donc PAS prendre m2/t14-union-archiv-1112 telle quelle.
   - Greffe 429970 sur plan_woche_schreiben puis T14 431130 : 431130 garde la marque « /* 20261111429970 » (contrôle strpos). La preuve d'union T14 × archiv n'existe qu'avec l'ANCIEN numéro 429980.

Aucune autre fonction n'est redéfinie par deux migrations en route.

