-- ============================================================
--  L5 · lohn:abrechnung_nur_lohn — AUS CONTRE EIN, EN LECTURE SEULE (M3.t40e5, 14.11.2026).
--  La clé est une GARDE SERVEUR (migration 20261112431400, déclencheur trg_19z_zb_abrechnung_nur_lohn) :
--  EIN, un compte SANS le droit sonder.zeit_abrechnen ne peut plus ajouter, modifier ni retirer une
--  entrée « abrechnung » d'un Zeitbefund (state:zeitbefunde). AUS : il le peut s'il écrit la clé.
--  Personnes touchées = comptes actifs qui ÉCRIVENT state:zeitbefunde (schreiben.<domaine> de
--  app_state_schreibmatrix) mais N'ONT PAS sonder.zeit_abrechnen. Borne haute : un compte qui n'ouvre
--  jamais l'écran compte quand même.
--  SORTIE POUR LE BUS : des nombres seulement (aucun nom, aucun identifiant). Transaction READ ONLY.
-- ============================================================
begin transaction isolation level repeatable read read only;
with carte as (select coalesce((select c.value ->> 'lohn:abrechnung_nur_lohn' from public.app_config c where c.key = 'read_from'), '(absente = AUS)') as wert),
     bereiche as (select m.bereich from public.app_state_schreibmatrix m where m.grundschluessel = 'state:zeitbefunde'),
     comptes as (
       select p.id,
              exists (select 1 from bereiche b where public.hat_recht_fuer(p.id, 'schreiben.' || b.bereich)) as schreibt,
              public.hat_recht_fuer(p.id, 'sonder.zeit_abrechnen') as darf
         from public.profiles p where p.aktiv),
     zb as (select case when jsonb_typeof(s.value::jsonb) = 'object' then s.value::jsonb else '{}'::jsonb end as v
              from public.app_state s where s.key = 'state:zeitbefunde'),
     eintraege as (select e.v from zb, jsonb_each(zb.v) z(k, w), public.zeitbefund_abrechnung_eintraege(z.w) e(v))
select 'lohn:abrechnung_nur_lohn'                                        as cle,
       (select wert from carte)                                          as carte_prod,
       (select count(*) from bereiche)                                   as domaines_ecriture_de_la_cle,
       (select count(*) from comptes)                                    as comptes_actifs,
       (select count(*) from comptes where schreibt and darf)            as ecrivent_et_ont_le_droit,
       (select count(*) from comptes where schreibt and not darf)        as personnes_touchees_ein_refuse,
       (select count(*) from comptes where not schreibt)                 as n_ecrivent_pas,
       (select count(*) from eintraege)                                  as entrees_abrechnung_existantes,
       (select count(distinct coalesce(v ->> 'von', '')) from eintraege) as auteurs_distincts_libelles;
rollback;
