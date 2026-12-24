-- Retour de 20261224009600 : les deux fonctions, la classe, la table (ses lignes avec elle : seulement des heures d'ouverture).
drop function if exists public.ma_plan_geoeffnet_lesen(text[]);
drop function if exists public.ma_plan_geoeffnet_melden(text);
delete from public.tabellen_klassen k where k.tabelle = 'ma_plan_geoeffnet'
   and not exists (select 1 from public.sicherung_tabellen s where s.tabelle = k.tabelle);
drop table if exists public.ma_plan_geoeffnet;
