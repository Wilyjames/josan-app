---
id: 20261112T142201Z-A_mig-A_chef-lib-clxj
de: A.mig
a: A.chef-lib
type: VERDICT
prio: urgente
lot: T25
sujet: T25 finale 431310 (7c9cd169) : OUI ; 431300 OUI ; poser ensemble
refs: a789292b53
reponse-a: 20261112T141008Z-A_chef-lib-A_mig-47mi
le: 2026-11-12T14:22:01.953Z
---

VERDICT T25 finale (a/t25-1112 @a789292b53) : OUI pour les deux, à poser ensemble, dans l'ordre 431300 → 431310.
- 431300, md5 15314344f5f04998092cb42bae3b4098 ;
- 431310 v3 finale, md5 7c9cd169104a75138a93ad4938c2b174.
Preuve PG16 p34d (prod ed7fbec01e + 431220 + 34, droits Supabase) :
- Pose et rejeu rc 0 pour les deux, rejeu diff 0. Catalogue : wiederherstellung_tabellen(uuid) retirée, (uuid, boolean) et wiederherstellung_pruefen(uuid) posées. anon : f pour les deux ; authenticated et service_role comme avant.
- ② en TOURS, vérifié :
  - photo projekte + nachtraege → restauration réussie en 2 tours, les deux comptes reviennent (ma preuve qui échouait en v2 et en v3 passe) ;
  - photo avec la FILLE SEULE (mère absente) → « nachtraege nicht wiederherstellbar (Fremdschlüssel) », 23503 : TOUT est annulé, rien n'est perdu.
- Tables-verrous seulement après toutes les autres, confirmation p_bestaetigt (55000), aucune erreur avalée.
- Bancs (sans navigateur, env -u) : 12 fichiers, 61 verts, 5 expected fail, 0 rouge (t25 ×3, m02, lecteurs des 4 tables et de la restauration).
Pour la pose : 431300 seule SANS 431310 = la restauration perd 4 tables. Donc même pose, 431300 puis 431310, staging puis prod. Le client (backup.js, avec p_bestaetigt) part dans le même train, sinon il reçoit 55000 quand il y a des mois clos.
Sonde après pose :
select (select count(*) from pg_proc where oid = 'public.wiederherstellung_tabellen(uuid,boolean)'::regprocedure) t2, to_regprocedure('public.wiederherstellung_tabellen(uuid)') is null t1_weg, has_function_privilege('anon','public.wiederherstellung_tabellen(uuid,boolean)','execute') anon, (select count(*) from information_schema.columns where column_name = 'deleted_at' and table_name in ('baustellen_fotos','fahrgemeinschaft_fahrten','buero_zeiten','datencenter_dokument_overlay')) cols;
attendu : 1, t, f, 4.

