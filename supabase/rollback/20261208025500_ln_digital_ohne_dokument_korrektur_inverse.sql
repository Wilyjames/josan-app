-- =============================================================================
-- INVERSE de 20261208025500_ln_digital_ohne_dokument_korrektur.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- Rend « digital » aux entrées de state:ln que la correction a remises à « fehlt » ET qui n'ont pas changé depuis
-- (st toujours "", toujours sans fichier, trace korrektur_1208 posée par 20261208025500) : st = st_vorher, trace retirée.
-- Une journée où un vrai LN a été déposé depuis n'est PAS touchée (elle ne porte plus la coquille).
-- Les cloches « ln-digital-1208:* » encore actives sont retirées (zurueckgezogen_am), jamais effacées. 0 DELETE.
-- IDEMPOTENT : rejoué, il ne trouve plus de coquille.
-- =============================================================================
do $inv$
declare
  v_row record;
  v_alt jsonb;
  v_neu jsonb;
  v_n int := 0;
begin
  select key, value, version into v_row from public.app_state where key = 'state:ln' for update;
  if not found then return; end if;
  begin v_alt := v_row.value::jsonb; exception when others then raise notice 'inverse 20261208025500 : state:ln illisible'; return; end;
  if jsonb_typeof(v_alt) <> 'object' then return; end if;

  select count(*) into v_n from jsonb_each(v_alt) x
   where jsonb_typeof(x.value) = 'object'
     and x.value -> 'korrektur_1208' ->> 'migration' = '20261208025500'
     and coalesce(x.value ->> 'st', '') = ''
     and coalesce(trim(x.value ->> 'fileId'), '') = ''
     and (jsonb_typeof(x.value -> 'dateien') is distinct from 'array' or jsonb_array_length(x.value -> 'dateien') = 0);

  if v_n > 0 then
    select jsonb_object_agg(x.key, case
             when jsonb_typeof(x.value) = 'object'
              and x.value -> 'korrektur_1208' ->> 'migration' = '20261208025500'
              and coalesce(x.value ->> 'st', '') = ''
              and coalesce(trim(x.value ->> 'fileId'), '') = ''
              and (jsonb_typeof(x.value -> 'dateien') is distinct from 'array' or jsonb_array_length(x.value -> 'dateien') = 0)
             then (x.value - 'korrektur_1208') || jsonb_build_object('st', coalesce(x.value -> 'korrektur_1208' -> 'st_vorher', '"digital"'::jsonb))
             else x.value end)
      into v_neu from jsonb_each(v_alt) x;
    update public.app_state
       set value = v_neu::text, version = coalesce(version, 0) + 1, updated_at = now()
     where key = 'state:ln' and version is not distinct from v_row.version;
    if not found then
      raise exception 'inverse 20261208025500 : state:ln a changé pendant l''inverse — rejouer' using errcode = 'P0001';
    end if;
  end if;
  raise notice 'inverse 20261208025500 : % entrée(s) rendue(s) à « digital »', v_n;

  if to_regclass('public.notifications') is not null then
    perform set_config('josan.intern', 'on', true);
    update public.notifications set zurueckgezogen_am = now()
     where quelle_id like 'ln-digital-1208:%' and zurueckgezogen_am is null;
    perform set_config('josan.intern', '', true);
  end if;
end
$inv$;
