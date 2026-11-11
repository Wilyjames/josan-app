-- ============================================================
--  M2.s-realtime · S-RT-09 (11.11.2026) — read_from : changer UN interrupteur
--  sans réécrire la carte entière.
--
--  Constat : app_config.read_from est UNE ligne jsonb qui porte tous les
--  interrupteurs. Qui l'écrit aujourd'hui envoie la carte ENTIÈRE qu'il a lue
--  (fonction edge konfig : upsert de la valeur ; porte REST : idem). Deux
--  écritures qui se croisent : la seconde efface l'interrupteur de la première,
--  sans refus (banc src/__tests__/m2-s-realtime/read-from-schalter-pglite.test.js).
--  En SQL, aucune autre fonction n'écrit la carte entière
--  (material_miete_zeilen_schalten retire déjà une seule clé).
--
--  Correction ADDITIVE : une porte qui applique des changements PAR CLÉ, dans
--  une seule instruction (verrou de ligne) : deux appels qui se croisent
--  gardent chacun leur interrupteur. Rien ne l'appelle encore : aucun
--  comportement ne change. Aucun droit neuf : même règle que la RLS
--  app_config_schreiben (config.write), ou service_role.
--    p_aenderungen = {"nom": "valeur", "autre": null}   (null = retirer la clé)
--  Rejouable.
-- ============================================================
create or replace function public.read_from_schalter_setzen(p_aenderungen jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dienst boolean := coalesce((nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'), '') = 'service_role';
  v_weg    text[];
  v_dazu   jsonb;
  v_neu    jsonb;
begin
  if not v_dienst and not coalesce((select public.authorize('config.write')), false) then
    raise exception 'read_from_schalter_setzen : config.write fehlt' using errcode = '42501';
  end if;
  if p_aenderungen is null or jsonb_typeof(p_aenderungen) <> 'object' or p_aenderungen = '{}'::jsonb then
    raise exception 'read_from_schalter_setzen : Objekt {name: wert|null} erwartet' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_each(p_aenderungen) e where jsonb_typeof(e.value) not in ('string', 'null')) then
    raise exception 'read_from_schalter_setzen : Werte sind Text oder null' using errcode = '22023';
  end if;
  select coalesce(array_agg(e.key), '{}') into v_weg from jsonb_each(p_aenderungen) e where jsonb_typeof(e.value) = 'null';
  v_dazu := jsonb_strip_nulls(p_aenderungen);
  insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
  update public.app_config c
     set value = (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end - v_weg) || v_dazu
   where c.key = 'read_from'
  returning c.value into v_neu;
  return v_neu;
end;
$$;

revoke all on function public.read_from_schalter_setzen(jsonb) from public, anon;
grant execute on function public.read_from_schalter_setzen(jsonb) to authenticated, service_role;

comment on function public.read_from_schalter_setzen(jsonb) is
  'S-RT-09 : change des interrupteurs de app_config.read_from clé par clé (null = retirer), sans réécrire la carte entière. config.write ou service_role.';
