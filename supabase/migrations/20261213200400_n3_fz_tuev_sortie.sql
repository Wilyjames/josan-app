-- =============================================================================
-- 20261213200400 · Z1 LOT N3 (13.12.2026) — LA CLOCHE TÜV SE RETIRE QUAND L'ÉCHÉANCE EST RÉGLÉE (serveur).
-- =============================================================================
-- CONSTAT (banc du circuit f) : fuhrpark_glocken_ticken (20261130020000) pose les cloches TÜV « sans aucun retrait » ;
--  seul un navigateur Fuhrpark ouvert (FuhrparkWaechter.raeumeAuf) range celles d'une échéance réglée (TÜV renouvelé,
--  véhicule retiré ou stillgelegt). Sans navigateur, le bureau garde des « TÜV läuft ab » d'un véhicule déjà passé.
-- CE QUE POSE CETTE MIGRATION (additive ; clé absente = AUS, rien lu, rien écrit) :
--  ① public.n3_fz_tuev_aufraeumen(p_jetzt) — LA SORTIE seulement (aucune émission) :
--    · read_from["business:fz_tuev_sortie_1213"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture ;
--    · waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ; state:fuhrpark absent, illisible ou flotte vide → rien retiré (n°266) ;
--    · une cloche fz_tuev active (id fz-tuev:<fz>:<tuevBis>:<palier>[:<an>], navigateur ou serveur) est RETIRÉE
--      (zurueckgezogen_am, jamais de DELETE) quand son véhicule n'est plus au parc, est stillgelegt, ou porte une
--      AUTRE échéance que celle de l'id (le TÜV a été renouvelé). Une échéance inchangée garde sa cloche (le palier
--      reste l'affaire des ticks qui l'émettent).
--  ② pg_cron « n3-fz-tuev-sortie » '20 4,5 * * *' (après fuhrpark-glocken).
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE ; seul le job l'appelle.
-- INVERSE : supabase/rollback/20261213200400_n3_fz_tuev_sortie_inverse.sql (n'efface rien, ne rouvre rien).
-- Fiche : docs/schalter/business-fz-tuev-sortie-1213.md
-- Banc : src/__tests__/n3-circuits-1213/f-fuhrpark-n3-pglite.test.js
-- =============================================================================

create or replace function public.n3_fz_tuev_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_roh text; v_s jsonb; v_gueltig text[] := '{}'; f jsonb; v_id text; v_bis text; v_weg int := 0;
begin
  if not coalesce((select c.value ->> 'business:fz_tuev_sortie_1213' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  begin v_s := v_roh::jsonb; exception when others then return jsonb_build_object('lauf', 'nicht_gelesen'); end;
  if jsonb_typeof(v_s) <> 'object' or jsonb_typeof(v_s -> 'fahrzeuge') <> 'array' then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;
  if jsonb_array_length(v_s -> 'fahrzeuge') = 0 then return jsonb_build_object('lauf', 'leer'); end if;
  -- les préfixes encore valables : fz-tuev:<id>:<échéance actuelle>: (forme serveur v_roh, forme navigateur « - » si vide)
  for f in select x from jsonb_array_elements(v_s -> 'fahrzeuge') z(x) loop
    continue when jsonb_typeof(f) <> 'object' or coalesce(f ->> 'status', '') = 'stillgelegt';
    v_id := case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end;
    continue when v_id is null;
    v_bis := case when jsonb_typeof(f -> 'tuevBis') = 'string' and f ->> 'tuevBis' <> '' then f ->> 'tuevBis' else '-' end;
    v_gueltig := v_gueltig || ('fz-tuev:' || v_id || ':' || v_bis || ':');
  end loop;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now()
   where n.typ = 'fz_tuev' and n.quelle_id like 'fz-tuev:%' and n.zurueckgezogen_am is null
     and not exists (select 1 from unnest(v_gueltig) g where left(n.quelle_id, length(g)) = g);
  get diagnostics v_weg = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'fahrzeuge', cardinality(v_gueltig), 'zurueckgezogen', v_weg);
end $$;
comment on function public.n3_fz_tuev_aufraeumen(timestamptz) is
  'Z1 N3 (13.12.2026) : retire (jamais efface) les cloches fz_tuev d''une échéance réglée (TÜV renouvelé, véhicule retiré ou stillgelegt) sous business:fz_tuev_sortie_1213. AUS = rien lu. Job pg_cron n3-fz-tuev-sortie.';
revoke execute on function public.n3_fz_tuev_aufraeumen(timestamptz) from public, anon, authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('n3-fz-tuev-sortie', '20 4,5 * * *', $job$ select public.n3_fz_tuev_aufraeumen(now()) $job$);
  else
    raise notice 'pg_cron absent — job "n3-fz-tuev-sortie" à planifier au staging/prod.';
  end if;
end $$;
