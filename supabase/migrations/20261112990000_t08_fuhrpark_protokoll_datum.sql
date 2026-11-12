-- =============================================================================
-- T08 (M1.ba-13, 12.11.2026) — LE PROTOCOLE VÉHICULE DATÉ APRÈS COUP : LE SERVEUR
-- REFUSE LE FUTUR, LE PASSÉ SANS MOTIF ET LE CHEVAUCHEMENT — DERRIÈRE
-- read_from["fuhrpark:protokoll_datum"] = "an", STANDARD AUS.
--   (NOM PROVISOIRE : le numéro est demandé à A sur le bus, 20261112T080418Z-M1_ba-13-A-zpg3.)
-- =============================================================================
-- BESOIN (concept travail/concepts/T08.md, validé par le propriétaire) : Übernahme et
--  Rückgabe étaient toujours horodatées « maintenant » (FahrzeugProtokollSheet.jsx →
--  fuhrpark/repository.js protokollAnlegen, `ts`). Sous EIN, l'écran envoie l'heure
--  DÉCLARÉE `zeitpunkt` (+ `zeitpunktGrund`) ; `ts` reste l'heure de saisie.
--
-- QUOI (modèle : 20261111421600 unterkunft_monat_garde) :
--  ① fuhrpark_protokoll_datum_an() : read_from["fuhrpark:protokoll_datum"] = "an".
--  ② fuhrpark_protokoll_wann(x) : l'heure d'un protocole (zeitpunkt, sinon ts) ; NULL si illisible.
--  ③ fuhrpark_protokoll_zeit_fehler(neu, liste, jetzt) : le refus, ou NULL — la MÊME règle que
--     src/modules/fuhrpark/protokollZeit.js (jumeau client) :
--       · futur (> jetzt + 5 min) refusé ; plus de 15 min dans le passé sans motif (≥ 5 signes) refusé ;
--       · détenteur à T = dernier protocole non révoqué AVANT T du véhicule (Übernahme de X → X, Rückgabe → personne) ;
--       · Rückgabe de M à T : refusée si le détenteur à T est un autre, ou si le protocole suivant est une Rückgabe ;
--       · Übernahme de M à T : refusée si le protocole suivant est la Rückgabe d'un autre ;
--       · km au-dessus de celui du protocole suivant refusé.
--  ④ fuhrpark_protokoll_datum() : BEFORE INSERT OR UPDATE sur app_state, clés state:fuhrpark et
--     demo:state:fuhrpark. Schalter EIN, session d'un compte (pas service_role, pas sans claims) :
--     chaque protocole NOUVEAU (par id) ou dont `zeitpunkt` change, et qui PORTE `zeitpunkt`, est jugé
--     par ③ contre la liste nouvelle ; un refus = 42501 avec le motif. Un protocole sans `zeitpunkt`
--     (le « maintenant » d'aujourd'hui) n'est jamais jugé ici.
--
-- DROITS : AUS ne change RIEN. EIN ne retire aucun droit d'écriture : il refuse une donnée
--  (un horaire impossible), comme l'écran. Aucune policy touchée, aucune donnée modifiée, aucun DELETE.
-- VERROU : create trigger = brève SHARE ROW EXCLUSIVE sur app_state.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- ALLUMER / RETOUR : docs/schalter/fuhrpark-protokoll-datum.md
-- ROLLBACK entier : drop trigger if exists trg_17_fuhrpark_protokoll_datum on public.app_state ;
--  select public.dokumente_probe_wachen_angleichen() (sonde) ;
--  drop function if exists public.fuhrpark_protokoll_datum(), public.fuhrpark_protokoll_zeit_fehler(jsonb, jsonb, timestamptz),
--    public.fuhrpark_protokoll_wann(jsonb), public.fuhrpark_protokoll_datum_an().
-- =============================================================================

create or replace function public.fuhrpark_protokoll_datum_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'fuhrpark:protokoll_datum' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fuhrpark_protokoll_datum_an() from public, anon;
grant execute on function public.fuhrpark_protokoll_datum_an() to authenticated, service_role;

create or replace function public.fuhrpark_protokoll_wann(x jsonb)
returns timestamptz
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare v timestamptz;
begin
  begin v := nullif(btrim(coalesce(x ->> 'zeitpunkt', '')), '')::timestamptz; exception when others then v := null; end;
  if v is not null then return v; end if;
  begin v := nullif(btrim(coalesce(x ->> 'ts', '')), '')::timestamptz; exception when others then v := null; end;
  return v;
end;
$$;
revoke all on function public.fuhrpark_protokoll_wann(jsonb) from public, anon;

create or replace function public.fuhrpark_protokoll_zeit_fehler(p_neu jsonb, p_liste jsonb, p_jetzt timestamptz)
returns text
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_t      timestamptz;
  v_ich    text;
  v_davor  jsonb;
  v_danach jsonb;
  v_km     numeric;
begin
  begin v_t := (p_neu ->> 'zeitpunkt')::timestamptz; exception when others then v_t := null; end;
  if v_t is null then return 'Ungültiger Zeitpunkt für das Protokoll'; end if;
  if v_t > p_jetzt + interval '5 minutes' then return 'Ein Protokoll kann nicht in der Zukunft liegen'; end if;
  if v_t < p_jetzt - interval '15 minutes' and length(btrim(coalesce(p_neu ->> 'zeitpunktGrund', ''))) < 5 then
    return 'Bitte begründen, warum das Protokoll nachträglich erfasst wird';
  end if;
  v_ich := case when coalesce(p_neu ->> 'maId', '') <> '' then 'id:' || (p_neu ->> 'maId')
                else 'n:' || lower(btrim(coalesce(p_neu ->> 'maName', ''))) end;
  with l as (
    select x, public.fuhrpark_protokoll_wann(x) w,
           case when coalesce(x ->> 'maId', '') <> '' then 'id:' || (x ->> 'maId') else 'n:' || lower(btrim(coalesce(x ->> 'maName', ''))) end wer
      from jsonb_array_elements(case when jsonb_typeof(p_liste) = 'array' then p_liste else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and x ->> 'fahrzeugId' = p_neu ->> 'fahrzeugId'
       and coalesce(x ->> 'id', '') is distinct from coalesce(p_neu ->> 'id', '')
       and coalesce(x -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb)
  )
  select (select l.x || jsonb_build_object('_wer', l.wer, '_w', l.w) from l where l.w < v_t order by l.w desc limit 1),
         (select l.x || jsonb_build_object('_wer', l.wer, '_w', l.w) from l where l.w > v_t order by l.w asc limit 1)
    into v_davor, v_danach;
  if p_neu ->> 'art' = 'rueckgabe' then
    if v_davor is not null and v_davor ->> 'art' = 'uebernahme' and v_davor ->> '_wer' <> v_ich then
      return format('Zu diesem Zeitpunkt hatte %s das Fahrzeug', coalesce(nullif(v_davor ->> 'maName', ''), 'ein anderer Fahrer'));
    end if;
    if v_danach is not null and v_danach ->> 'art' = 'rueckgabe' then
      return 'Nach diesem Zeitpunkt wurde das Fahrzeug noch zurückgegeben — Überschneidung';
    end if;
  elsif p_neu ->> 'art' = 'uebernahme' then
    if v_danach is not null and v_danach ->> 'art' = 'rueckgabe' and v_danach ->> '_wer' <> v_ich then
      return format('%s hatte das Fahrzeug danach noch — Überschneidung', coalesce(nullif(v_danach ->> 'maName', ''), 'Ein anderer Fahrer'));
    end if;
  end if;
  begin v_km := (p_neu ->> 'km')::numeric; exception when others then v_km := null; end;
  if v_danach is not null and v_km is not null and (v_danach ->> 'km') ~ '^\d+(\.\d+)?$' and v_km > (v_danach ->> 'km')::numeric then
    return 'Kilometerstand passt nicht zum späteren Protokoll';
  end if;
  return null;
end;
$$;
revoke all on function public.fuhrpark_protokoll_zeit_fehler(jsonb, jsonb, timestamptz) from public, anon;

create or replace function public.fuhrpark_protokoll_datum()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  v_f      text;
  r        record;
begin
  if not public.fuhrpark_protokoll_datum_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuhrpark' then return new; end if;
  begin
    v_neu := coalesce(new.value::jsonb -> 'protokolle', '[]'::jsonb);
    v_alt := case when tg_op = 'UPDATE' then coalesce(old.value::jsonb -> 'protokolle', '[]'::jsonb) else '[]'::jsonb end;
  exception when others then return new;   -- illisible : d'autres gardiens jugent
  end;
  if jsonb_typeof(v_neu) <> 'array' then return new; end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;
  for r in
    with a as (select x ->> 'id' id, x e from jsonb_array_elements(v_alt) x where jsonb_typeof(x) = 'object'),
         n as (select x ->> 'id' id, x e from jsonb_array_elements(v_neu) x where jsonb_typeof(x) = 'object')
    select n.e neu
      from n left join a on a.id = n.id
     where nullif(btrim(coalesce(n.e ->> 'zeitpunkt', '')), '') is not null
       and (a.e is null or (a.e -> 'zeitpunkt') is distinct from (n.e -> 'zeitpunkt'))
  loop
    v_f := public.fuhrpark_protokoll_zeit_fehler(r.neu, v_neu, now());
    if v_f is not null then
      raise exception '%', v_f using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.fuhrpark_protokoll_datum() from public, anon, authenticated;

drop trigger if exists trg_17_fuhrpark_protokoll_datum on public.app_state;
create trigger trg_17_fuhrpark_protokoll_datum
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuhrpark', 'demo:state:fuhrpark'))
  execute function public.fuhrpark_protokoll_datum();

-- Sonde : chaque gardien BEFORE INSERT/UPDATE d'app_state a son jumeau sur dokumente_wache_probe
-- (même geste que 20261111421600).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
