-- =============================================================================
-- INVERSE de 20261201003100_netz_steuerung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:steuerung_1201"] = "an", OU qu'il reste une version ou une simulation
-- (l'historique « qui, quand, pourquoi » ne se perd pas). Les fonctions tombent ; les DEUX TABLES RESTENT (vides) et se
-- relisent au re-aller. Aucune donnée touchée ; aucune fonction du moteur (lot B) n'a été redéfinie, rien à rendre.
-- M9 (01.12) netz-steuerung-4 (4) : REFUSE aussi tant que la garde des setters (20261201003200 / 003400) est en place
-- (vérifié dans pg_proc : prosrc appelle netz_steuerung_an()) ou que 20261201003400 est posée. Ordre : inverses de
-- 003400, 003200, puis celui-ci.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:steuerung_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261201003100 refusé : netz:steuerung_1201 est an' using errcode = '55000';
  end if;
  -- M9 (01.12) netz-steuerung-4 (4) : les setters du moteur appellent netz_steuerung_an() tant que la garde (20261201003200,
  -- puis 20261201003400) est en place — la faire tomber d'abord, sinon ils casseraient (hier : seulement dit dans la doc)
  if exists (select 1 from pg_proc p
              where p.oid in (to_regprocedure('public.netz_motor_stufe_setzen(text,text,text,integer,text)')::oid,
                              to_regprocedure('public.netz_motor_einstellungen_setzen(jsonb,text,integer)')::oid)
                and p.prosrc like '%netz_steuerung_an()%') then
    raise exception 'Inverse 20261201003100 refusé : die Garde der Steuerung (20261201003200) steht noch — zuerst ihr Inverse spielen' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_steuerung_zurueck(integer,text,uuid)') is not null then
    raise exception 'Inverse 20261201003100 refusé : zuerst das Inverse von 20261201003400 spielen' using errcode = '55000';
  end if;
  if exists (select 1 from public.netz_steuerung_versionen) or exists (select 1 from public.netz_steuerung_simulationen) then
    raise exception 'Inverse 20261201003100 refusé : die Steuerung hat Versionen oder Simulationen' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_steuerung_versionen();
drop function if exists public.netz_steuerung_zurueck(int, text);
drop function if exists public.netz_steuerung_anwenden(jsonb, jsonb, text, int, uuid);
drop function if exists public.netz_steuerung_simulation_melden(jsonb, jsonb, int, jsonb);
drop function if exists public.netz_steuerung_ausgangslage();
drop function if exists public.netz_steuerung_grund(text);
drop function if exists public.netz_steuerung_stufen_pruefen(jsonb);
drop function if exists public.netz_steuerung_hash(jsonb, jsonb);
drop function if exists public.netz_steuerung_stufen_jetzt();
drop function if exists public.netz_steuerung_stufen_norm(jsonb);
drop function if exists public.netz_steuerung_leitung();
drop function if exists public.netz_steuerung_an();
