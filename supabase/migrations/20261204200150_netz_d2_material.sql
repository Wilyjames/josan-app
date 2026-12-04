-- =============================================================================
-- 20261204200150 · M10 LOTS T4b + T5b (04.12.2026) — LE GROUPE D2 « material » DU NETZ : deux faits, deux clés.
-- =============================================================================
-- CONSTAT : le passage du Netz (fonction edge netz-vorschlaege) lit les faits des groupes D2
--  (tagesbericht_netz_ereignisse_<groupe>, netzLauf.js#NETZ_EREIGNIS_GRUPPEN) ; il n'existe AUCUN groupe material :
--  ni la fin d'une location (T5b) ni le Mindestbestand (T4b) n'atteignent le Netz.
--
-- CE QUE POSE CETTE MIGRATION : UNE fonction de lecture, public.tagesbericht_netz_ereignisse_material(), service_role
--  seul, sur le modèle de tagesbericht_netz_ereignisse_fuhrpark (20261128900400) :
--   · tagesbericht:netz AUS → {aus: true} ; aucune des deux clés → [] (rien lu) ;
--   · state:material illisible ou d'une autre forme → [] (le passage ne propose rien ; il ne déduit rien d'un vide) ;
--   · `material:miete_ende`, objet « <id de la location>.<AAAAMMJJ> », sous material:miete_ende_server_1204 : une
--     location qui sonne au tick (la règle MÊME de _mat_miete_soll, 20261204200130, au jour du Tagesbericht) et
--     dont le retour prévu est dépassé depuis 30 jours au plus ; lien S101 → Ablauf « mietmaterial », schutz geld ;
--   · `material:bestand_niedrig`, objet = id de l'article, sous material:bestand_niedrig_server_1204 : la règle de
--     _mat_bestand_soll (20261204200140) ; lien S102 → Ablauf « materialbestellung », schutz geld.
--  Type et id d'objet SEULEMENT (jamais un nom, une quantité, un prix). Un id hors ^[A-Za-z0-9_.-] n'est pas rendu
--  (le passage le refuserait : objet hors motif).
-- LA FONCTION EDGE n'appelle ce groupe QUE si l'une des deux clés est AN (netzLauf.js#netzEreignisGruppen) : clés
--  AUS, son ordre d'appels et sa réponse sont ceux d'hier.
-- DROITS : SECURITY DEFINER, search_path '' ; service_role seul (comme les autres groupes D2). Aucun DELETE, aucune
--  écriture, aucune donnée de paie.
-- INVERSE : supabase/rollback/20261204200150_netz_d2_material_inverse.sql (jamais joué d'office).
-- Fiches : docs/schalter/material-miete-ende-server-1204.md, docs/schalter/material-bestand-niedrig-server-1204.md
-- Bancs : src/__tests__/m10-t45/t45-miete-ende-server-pglite.test.js, t45-bestand-niedrig-server-pglite.test.js
-- =============================================================================

do $t45m$
begin
  if to_regprocedure('public._mat_bestand_soll(jsonb)') is null or to_regprocedure('public._mat_miete_soll(jsonb, timestamptz)') is null or to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261204200150 : public._mat_bestand_soll / _mat_miete_soll / tagesbericht_netz_an does not exist (20261204200130, 20261204200140 et 20261128900300 doivent être posées avant)' using errcode = '42883';
  end if;
end
$t45m$;

create or replace function public.tagesbericht_netz_ereignisse_material()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_m jsonb;
  v_miete boolean;
  v_bestand boolean;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  v_miete := coalesce(v_rf ->> 'material:miete_ende_server_1204', '') = 'an';
  v_bestand := coalesce(v_rf ->> 'material:bestand_niedrig_server_1204', '') = 'an';
  if not v_miete and not v_bestand then
    return '[]'::jsonb;
  end if;
  begin
    v_m := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:material'), ''), '{}')::jsonb;
  exception when others then
    v_m := '{}'::jsonb;
  end;
  if jsonb_typeof(v_m) is distinct from 'object' then return '[]'::jsonb; end if;

  with mi as (   -- les locations qui sonnent au tick (la MÊME règle : _mat_miete_soll, au jour du Tagesbericht, midi Berlin)
    select r.g[1] id, r.g[2] plan
      from public._mat_miete_soll(case when v_miete then v_m else '{}'::jsonb end,
                                  (v_heute + time '12:00') at time zone 'Europe/Berlin') s
      cross join lateral (select regexp_match(s.o_fakt, '^mat-miete:([A-Za-z0-9_.-]{1,71}):([0-9]{4}-[0-9]{2}-[0-9]{2}):(3|0|ueberfaellig)$') g) r
     where r.g is not null
  ), fakten as (
    select 'material:miete_ende' typ, mi.id || '.' || replace(mi.plan, '-', '') objekt
      from mi
     where mi.plan >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    select 'material:bestand_niedrig', substr(b.o_quelle, length('material-bestand:') + 1)
      from public._mat_bestand_soll(case when v_bestand then v_m else '{}'::jsonb end) b
     where substr(b.o_quelle, length('material-bestand:') + 1) ~ '^[A-Za-z0-9_.-]{1,80}$'
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_material() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_material() to service_role;
comment on function public.tagesbericht_netz_ereignisse_material() is
  'Netz D2 (Material, M10 lots T4b/T5b 04.12.2026): Fakten Miete-Ende / Mindestbestand als { typ, objekt } (nur Typ und Objekt-Id). Schalter read_from material:miete_ende_server_1204 und material:bestand_niedrig_server_1204 fehlen = AUS.';
