-- ============================================================
--  20261112418480 · T02 (M1.ba-05, 12.11.2026, validé par le propriétaire) — Schaden / Unfall
--  sur TOUT véhicule que le Mitarbeiter a utilisé (pool, Fahrgemeinschaft), avec photo et date.
--
--  LA PORTE. public.fuhrpark_schaden_melden(p_ereignis) ajoute UNE panne (typ « panne », la nature
--  dans schadenArt : panne / schaden / unfall) à state:fuhrpark.ereignisse, sous le verrou de la ligne.
--  Rejugé par le serveur :
--   · une session Mitarbeiter (app_state_ma_sitzung) → sinon 42501 ;
--   · l'interrupteur read_from["fuhrpark:schaden_jedes_fahrzeug"] = "an" → sinon 42501 ;
--   · le véhicule existe ET ce Mitarbeiter l'a UTILISÉ : attribué (fahrzeuge.mitarbeiterId), une période
--     de Zuordnung, un PV non révoqué à son id, ou une Fahrgemeinschaft (state:fahrgemeinschaften) où il est
--     conducteur ou passager de ce véhicule → sinon 42501 « nicht genutzt » ;
--   · art connue, description non vide, zeitpunkt pas dans le futur (5 min de jeu), au plus 7 jours sans
--     spaetGrund → sinon 22023 ;
--   · meldungMaId = l'id de la session (jamais celui du client) ; id et createdAt du serveur ; liste blanche.
--  Un même clientRequestId déjà écrit rend l'écriture d'avant (double envoi = une panne).
--
--  CE QUI NE CHANGE PAS. Aucune donnée existante n'est touchée, aucune autre fonction redéfinie. La règle
--  propre « ereignisse : id:meldungMaId » (20261027035900) reste ; le chemin d'aujourd'hui (panne sur SON
--  véhicule) est inchangé. Interrupteur éteint : l'écran ne montre rien et la porte refuse.
--  L'ÉCRITURE DIRECTE par la règle propre : fermée par ② plus bas, derrière un interrupteur SÉPARÉ
--  (fuhrpark:schaden_nur_eigenes_fahrzeug, AUS), décision M1 du 12.11.2026 08:07Z.
--
--  INTERRUPTEUR (AUS par défaut) :
--    bascule :  update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"fuhrpark:schaden_jedes_fahrzeug":"an"}'::jsonb where key = 'read_from';
--    retour  :  update public.app_config set value = value - 'fuhrpark:schaden_jedes_fahrzeug' where key = 'read_from';
--  Runbook : docs/schalter/fuhrpark-schaden-jedes-fahrzeug.md. Banc : src/__tests__/t02-schaden/t02-schaden-pglite.test.js.
--  NUMÉRO : 20261112418480, attribué par M1 (travail/NUMEROS.md) — relecture A.mig.
-- ============================================================

create or replace function public.fuhrpark_schaden_melden(p_ereignis jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_row    record;
  v_voll   jsonb;
  v_fg     jsonb;
  v_ids    text[];
  v_fz     text := nullif(btrim(coalesce(p_ereignis ->> 'fahrzeugId', '')), '');
  v_art    text := coalesce(p_ereignis ->> 'schadenArt', '');
  v_text   text := nullif(btrim(coalesce(p_ereignis ->> 'beschreibung', '')), '');
  v_spaet  text := nullif(btrim(coalesce(p_ereignis ->> 'spaetGrund', '')), '');
  v_ruf    text := nullif(btrim(coalesce(p_ereignis ->> 'clientRequestId', '')), '');
  v_zp     timestamptz;
  v_an     text;
  v_genutzt boolean := false;
  v_alt    jsonb;
  v_neu    jsonb;
  v_ma     text;
begin
  if auth.uid() is null then raise exception 'fuhrpark_schaden_melden : pas de session' using errcode = '42501'; end if;
  if jsonb_typeof(p_ereignis) is distinct from 'object' or length(p_ereignis::text) >= 8192 then
    raise exception 'Meldung fehlt' using errcode = '22023'; end if;
  if not public.app_state_ma_sitzung() then
    raise exception 'Nur ein Mitarbeiterkonto meldet hier einen Schaden' using errcode = '42501'; end if;
  select c.value ->> 'fuhrpark:schaden_jedes_fahrzeug' into v_an from public.app_config c where c.key = 'read_from';
  if v_an is distinct from 'an' then raise exception 'Schaden melden (jedes Fahrzeug) ist ausgeschaltet' using errcode = '42501'; end if;
  v_ids := public.app_state_eigene_ids();
  select k.ma_id into v_ma from public.app_state_ma_akte() k;
  v_ma := coalesce(nullif(btrim(coalesce(v_ma, '')), ''), v_ids[1]);
  if v_ma is null or not (v_ma = any (v_ids)) then raise exception 'Mitarbeiterakte fehlt' using errcode = '42501'; end if;

  if v_art not in ('panne', 'schaden', 'unfall') then raise exception 'Panne, Schaden oder Unfall wählen' using errcode = '22023'; end if;
  if v_text is null then raise exception 'Was ist passiert? (Pflicht)' using errcode = '22023'; end if;
  if length(v_text) > 2000 or length(coalesce(v_spaet, '')) > 500 or length(coalesce(p_ereignis ->> 'ort', '')) > 300 then
    raise exception 'Text zu lang' using errcode = '22023'; end if;
  begin v_zp := coalesce(nullif(p_ereignis ->> 'zeitpunkt', '')::timestamptz, now()); exception when others then
    raise exception 'Zeitpunkt ungültig' using errcode = '22023'; end;
  if v_zp > now() + interval '5 minutes' then raise exception 'Der Zeitpunkt liegt in der Zukunft' using errcode = '22023'; end if;
  if v_zp < now() - interval '7 days' and v_spaet is null then
    raise exception 'Mehr als 7 Tage her — bitte begründen, warum erst jetzt gemeldet wird' using errcode = '22023'; end if;

  select a.value, a.version into v_row from public.app_state a where a.key = 'state:fuhrpark' for update;
  if not found then raise exception 'state:fuhrpark fehlt am Server' using errcode = 'P0002'; end if;
  begin v_voll := v_row.value::jsonb; exception when others then raise exception 'state:fuhrpark illisible' using errcode = '22023'; end;
  if v_fz is null or not exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'fahrzeuge', '[]'::jsonb)) f where f ->> 'id' = v_fz) then
    raise exception 'Fahrzeug wählen' using errcode = '22023'; end if;
  if v_ruf is not null then
    select e into v_alt from jsonb_array_elements(coalesce(v_voll -> 'ereignisse', '[]'::jsonb)) e
     where e ->> 'clientRequestId' = v_ruf and e ->> 'meldungMaId' = v_ma limit 1;
    if v_alt is not null then return jsonb_build_object('ok', true, 'wiederholt', true, 'ereignis', v_alt); end if;
  end if;

  -- « utilisé » : attribué, Zuordnung, PV non révoqué, Fahrgemeinschaft
  v_genutzt := exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'fahrzeuge', '[]'::jsonb)) f
                        where f ->> 'id' = v_fz and f ->> 'mitarbeiterId' = any (v_ids))
    or exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'zuordnungen', '[]'::jsonb)) z
                where z ->> 'fahrzeugId' = v_fz and z ->> 'mitarbeiterId' = any (v_ids))
    or exists (select 1 from jsonb_array_elements(coalesce(v_voll -> 'protokolle', '[]'::jsonb)) p
                where p ->> 'fahrzeugId' = v_fz and p ->> 'maId' = any (v_ids) and not coalesce((p ->> 'widerrufen')::boolean, false));
  if not v_genutzt then
    select (case when jsonb_typeof(a.value::jsonb -> 'fahrgemeinschaften') = 'array' then a.value::jsonb -> 'fahrgemeinschaften' else '[]'::jsonb end)
      into v_fg from public.app_state a where a.key = 'state:fahrgemeinschaften';
    v_genutzt := exists (select 1 from jsonb_array_elements(coalesce(v_fg, '[]'::jsonb)) g
                          where g ->> 'fahrzeugId' = v_fz
                            and (g ->> 'fahrerId' = any (v_ids)
                                 or exists (select 1 from jsonb_array_elements(coalesce(g -> 'mitfahrer', '[]'::jsonb)) m where m ->> 'maId' = any (v_ids))));
  end if;
  if not v_genutzt then
    raise exception 'Dieses Fahrzeug hast du nicht genutzt — melde den Schaden beim Fuhrpark.' using errcode = '42501'; end if;

  select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into v_neu from jsonb_each(p_ereignis) e
   where e.key in ('ort', 'fotoId', 'meldungVon', 'clientRequestId', 'spaetGrund');
  v_neu := v_neu || jsonb_build_object('id', 'fs-' || replace(gen_random_uuid()::text, '-', ''), 'fahrzeugId', v_fz, 'typ', 'panne',
    'schadenArt', v_art, 'beschreibung', v_text, 'kosten', null, 'panneStatus', 'gemeldet', 'meldungMaId', v_ma,
    'zeitpunkt', to_char(v_zp at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'datum', to_char(v_zp at time zone 'Europe/Berlin', 'YYYY-MM-DD'),
    'createdAt', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
  v_voll := v_voll || jsonb_build_object('ereignisse', coalesce(v_voll -> 'ereignisse', '[]'::jsonb) || jsonb_build_array(v_neu));
  update public.app_state set value = v_voll::text, version = coalesce(v_row.version, 0) + 1, updated_at = now() where key = 'state:fuhrpark';
  return jsonb_build_object('ok', true, 'ereignis', v_neu, 'version', coalesce(v_row.version, 0) + 1);
end;
$$;

comment on function public.fuhrpark_schaden_melden(jsonb) is
  'T02 (M1.ba-05, 12.11.2026, migration 20261112418480) : Panne/Schaden/Unfall du Mitarbeiter sur tout véhicule qu''il a utilisé (attribué, Zuordnung, PV, Fahrgemeinschaft) ; rejuge interrupteur, véhicule, moment, motif.';
revoke all on function public.fuhrpark_schaden_melden(jsonb) from public, anon;
grant execute on function public.fuhrpark_schaden_melden(jsonb) to authenticated;

-- ============================================================
--  ② LE TROU DE L'ÉCRITURE DIRECTE (décision M1, 12.11.2026 08:07Z) — interrupteur SÉPARÉ
--  read_from["fuhrpark:schaden_nur_eigenes_fahrzeug"], AUS par défaut (retrait de droit).
--  La règle propre « ereignisse : nur_neu, id:meldungMaId » laisse un Mitarbeiter ajouter une panne
--  sur N'IMPORTE QUEL véhicule en écrivant le blob. EIN : une session Mitarbeiter qui ajoute à
--  state:fuhrpark.ereignisse une ligne sur un véhicule qu'elle n'a pas utilisé (même règle que la porte
--  ci-dessus) est refusée (42501). AUS : rien ne change. Hors session MA (bureau, semis, service_role) :
--  rien à juger. La porte fuhrpark_schaden_melden passe sous la même garde, avec le même jugement.
--    bascule :  update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"fuhrpark:schaden_nur_eigenes_fahrzeug":"an"}'::jsonb where key = 'read_from';
--    retour  :  update public.app_config set value = value - 'fuhrpark:schaden_nur_eigenes_fahrzeug' where key = 'read_from';
--  Runbook : docs/schalter/fuhrpark-schaden-nur-eigenes-fahrzeug.md.
-- ============================================================
create or replace function public.fuhrpark_schaden_genutzt(p_fp jsonb, p_fz text, p_ids text[])
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_fg jsonb;
begin
  if p_fz is null or coalesce(array_length(p_ids, 1), 0) = 0 then return false; end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_fp -> 'fahrzeuge') = 'array' then p_fp -> 'fahrzeuge' else '[]'::jsonb end) f
              where f ->> 'id' = p_fz and f ->> 'mitarbeiterId' = any (p_ids))
     or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_fp -> 'zuordnungen') = 'array' then p_fp -> 'zuordnungen' else '[]'::jsonb end) z
                 where z ->> 'fahrzeugId' = p_fz and z ->> 'mitarbeiterId' = any (p_ids))
     or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_fp -> 'protokolle') = 'array' then p_fp -> 'protokolle' else '[]'::jsonb end) p
                 where p ->> 'fahrzeugId' = p_fz and p ->> 'maId' = any (p_ids) and (p -> 'widerrufen') is distinct from 'true'::jsonb) then
    return true;
  end if;
  begin
    select a.value::jsonb -> 'fahrgemeinschaften' into v_fg from public.app_state a where a.key = 'state:fahrgemeinschaften';
  exception when others then v_fg := null;
  end;
  return exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fg) = 'array' then v_fg else '[]'::jsonb end) g
                  where g ->> 'fahrzeugId' = p_fz
                    and (g ->> 'fahrerId' = any (p_ids)
                         or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(g -> 'mitfahrer') = 'array' then g -> 'mitfahrer' else '[]'::jsonb end) m
                                     where m ->> 'maId' = any (p_ids))));
end $$;
revoke all on function public.fuhrpark_schaden_genutzt(jsonb, text, text[]) from public, anon, authenticated;

create or replace function public.app_state_fuhrpark_schaden_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_an     text;
  v_alt    jsonb;
  v_neu    jsonb;
  v_ids    text[];
  v_fz     text;
begin
  if new.key <> 'state:fuhrpark' then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  select c.value ->> 'fuhrpark:schaden_nur_eigenes_fahrzeug' into v_an from public.app_config c where c.key = 'read_from';
  if v_an is distinct from 'an' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin v_neu := new.value::jsonb; exception when others then return new; end;   -- la forme : jugée ailleurs
  begin
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then v_alt := null;
  end;
  if jsonb_typeof(v_neu -> 'ereignisse') is distinct from 'array' then return new; end if;
  v_ids := public.app_state_eigene_ids();
  for v_fz in
    select b.e ->> 'fahrzeugId'
      from jsonb_array_elements(v_neu -> 'ereignisse') b(e)
     where jsonb_typeof(b.e) = 'object'
       and not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'ereignisse') = 'array' then v_alt -> 'ereignisse' else '[]'::jsonb end) a(e)
                        where a.e = b.e or (coalesce(b.e ->> 'id', '') <> '' and a.e ->> 'id' = b.e ->> 'id'))
  loop
    if not public.fuhrpark_schaden_genutzt(v_alt, v_fz, v_ids) then
      raise exception 'Dieses Fahrzeug hast du nicht genutzt — melde den Schaden beim Fuhrpark. (%)', coalesce(v_fz, '—') using errcode = '42501';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.app_state_fuhrpark_schaden_garde() from public, anon, authenticated, service_role;
comment on function public.app_state_fuhrpark_schaden_garde() is
  'T02 ② (M1.ba-05, 20261112418480) : interrupteur fuhrpark:schaden_nur_eigenes_fahrzeug EIN → une session Mitarbeiter n''ajoute un Ereignis que sur un véhicule utilisé (attribué, Zuordnung, PV, Fahrgemeinschaft). AUS : rien ne change.';

drop trigger if exists trg_15f_app_state_fuhrpark_schaden on public.app_state;
create trigger trg_15f_app_state_fuhrpark_schaden
  before insert or update on public.app_state
  for each row when (new.key = 'state:fuhrpark')
  execute function public.app_state_fuhrpark_schaden_garde();

-- la sonde des déclencheurs BEFORE UPDATE (comme 20261108250600) : réalignée, rejouable
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
