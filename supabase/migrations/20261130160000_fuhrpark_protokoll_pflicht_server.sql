-- =============================================================================
-- AUDIT L6 (30.11.2026) · C34 / C37 — LE PROCÈS-VERBAL DU VÉHICULE : LA SIGNATURE ET LE PERMIS
-- ONT UNE PORTE SERVEUR.
-- =============================================================================
-- CONSTAT (code, base origin/m3/audit-a2-fix @4a1ede1dbc ; prod en agrégats, 30.11) :
--  · C34 — la signature du Mitarbeiter n'est exigée que par le navigateur :
--    fuhrpark/logic.js#protokollFehler « Unterschrift auf dem Telefon ist Pflicht ». Le serveur
--    accepte un protocole neuf SANS `unterschriftId` : la matrice du MA (20261027035900,
--    state:fuhrpark.protokolle : nur_neu, eigen id:maId) ne regarde pas la pièce, et la seule
--    porte du PV (trg_17_fuhrpark_protokoll_datum, 20261112418510) ne juge que l'heure.
--    Prod : 15 protocoles, 15 signés (aucun écrivain légitime ne pose de PV sans signature).
--  · C37 — un permis EXPIRÉ ne ferme la remise du véhicule qu'au navigateur
--    (fuhrpark/repository.js : zuordnen l.325, période l.424/515, protokollAnlegen l.1323 —
--    fuehrerscheinSperrText). Rien au serveur.
--
-- CE QUE POSE CETTE MIGRATION :
--  ① public._fz_fs_karte(p_fp, p_v) — la carte { maId → gueltigBis } que lit le Fuhrpark, traduite
--    de lib/befaehigungen.js#fuehrerscheineSicht : la pièce `typ-fuehrerschein` de state:verwaltung
--    (`dok-fs-<maId>` gagne, sinon la PREMIÈRE ; gueltigBis = les 10 premiers signes d'un ablaufAm
--    daté) ; l'ancienne fiche state:fuhrpark.fuehrerscheine pour qui n'y est pas. Pure.
--  ② public.fuhrpark_protokoll_pflicht() — BEFORE INSERT OR UPDATE sur app_state (state:fuhrpark,
--    demo:state:fuhrpark), session d'un compte (pas service_role, pas sans claims), comme T08 :
--    · TOUJOURS : un protocole NEUF (id présent, absent de l'ancienne valeur) sans `unterschriftId`
--      non vide est refusé 42501 « Unterschrift auf dem Telefon ist Pflicht » (le mot du navigateur).
--      Correctif pur : la règle existe, le serveur la tient enfin ; aucun interrupteur.
--    · SOUS read_from["fuhrpark:fs_sperre_server_1130"] = "an" (AUS par défaut) : une Übernahme
--      NEUVE (non révoquée) ou un véhicule dont `mitarbeiterId` passe à un AUTRE homme est refusé
--      42501 si le permis de cet homme est EXPIRÉ (gueltigBis daté, avant le jour de Berlin).
--      Seulement l'expiration : un fait du document. « Kein Führerschein erfasst » reste au
--      navigateur (le doute ne refuse jamais au serveur : une lacune de dossier n'est pas une faute).
--      Les périodes futures de `zuordnungen` restent au navigateur (fuehrerscheinSperreFuerZeitraum).
-- CE QU'ELLE NE FAIT PAS : aucune donnée touchée, aucun DELETE, aucune policy, aucun droit retiré ;
--  les protocoles déjà posés (ids connus) ne sont jamais rejugés ; une révocation passe toujours.
-- DROITS : ① et ② SECURITY DEFINER ; exécutables par personne (le trigger seul appelle ②).
-- VERROU : create trigger = brève SHARE ROW EXCLUSIVE sur app_state.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- ROLLBACK : supabase/rollback/20261130160000_fuhrpark_protokoll_pflicht_server_inverse.sql
-- Banc : src/__tests__/audit-l6/l6-fuhrpark-protokoll-pflicht-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public._fz_fs_karte(p_fp jsonb, p_v jsonb)
returns table (ma_id text, gueltig_bis text)
language sql
immutable
security definer
set search_path = ''
as $$
  with doks as (
    select x ->> 'mitarbeiterId' ma, x ->> 'id' id, x -> 'ablaufAm' ab, z.n
      from jsonb_array_elements(case when jsonb_typeof(p_v -> 'maDokumente') = 'array' then p_v -> 'maDokumente' else '[]'::jsonb end)
           with ordinality z(x, n)
     where jsonb_typeof(x) = 'object'
       and (x -> 'deletedAt' is null or x -> 'deletedAt' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb))
       and x ->> 'typId' = 'typ-fuehrerschein'
       and jsonb_typeof(x -> 'mitarbeiterId') in ('string', 'number')
       and btrim(x ->> 'mitarbeiterId') <> ''
  ), gewaehlt as (
    -- fuehrerscheineSicht : `dok-fs-<maId>` gagne (la dernière de ce nom), sinon la PREMIÈRE pièce
    select distinct on (d.ma) d.ma, d.ab
      from doks d
     order by d.ma, (d.id = 'dok-fs-' || d.ma) desc, case when d.id = 'dok-fs-' || d.ma then -d.n else d.n end
  )
  select g.ma,
         case when jsonb_typeof(g.ab) = 'string' and btrim(g.ab #>> '{}') ~ '^\d{4}-\d{2}-\d{2}'
              then left(btrim(g.ab #>> '{}'), 10) end
    from gewaehlt g
  union all
  select e.k, case when jsonb_typeof(e.v) = 'object' and jsonb_typeof(e.v -> 'gueltigBis') = 'string' then e.v ->> 'gueltigBis' end
    from jsonb_each(case when jsonb_typeof(p_fp -> 'fuehrerscheine') = 'object' then p_fp -> 'fuehrerscheine' else '{}'::jsonb end) e(k, v)
   where not exists (select 1 from gewaehlt g where g.ma = e.k)
$$;
comment on function public._fz_fs_karte(jsonb, jsonb) is
  'Audit L6 (30.11.2026) : la carte maId → gueltigBis du permis, comme lib/befaehigungen.js#fuehrerscheineSicht (state:verwaltung d''abord, state:fuhrpark.fuehrerscheine en repli). Pure.';
revoke all on function public._fz_fs_karte(jsonb, jsonb) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.fuhrpark_protokoll_pflicht()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_neu    jsonb;
  v_alt    jsonb;
  v_vroh   text;
  v_v      jsonb;
  v_heute  date := (now() at time zone 'Europe/Berlin')::date;
  v_bis    date;
  r        record;
  v_wer    text[] := '{}';
  v_ma     text;
  v_gb     text;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuhrpark' then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb else '{}'::jsonb end;
  exception when others then return new;   -- illisible : d'autres gardiens jugent
  end;
  if jsonb_typeof(v_neu) <> 'object' then return new; end if;
  if v_alt is null or jsonb_typeof(v_alt) <> 'object' then v_alt := '{}'::jsonb; end if;

  -- les protocoles NEUFS (id présent, inconnu de l'ancienne valeur)
  for r in
    select x e
      from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'protokolle') = 'array' then v_neu -> 'protokolle' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and nullif(btrim(coalesce(x ->> 'id', '')), '') is not null
       and not exists (select 1
                         from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'protokolle') = 'array' then v_alt -> 'protokolle' else '[]'::jsonb end) y
                        where jsonb_typeof(y) = 'object' and y ->> 'id' = x ->> 'id')
  loop
    if nullif(btrim(coalesce(r.e ->> 'unterschriftId', '')), '') is null then
      raise exception 'Unterschrift auf dem Telefon ist Pflicht' using errcode = '42501';
    end if;
    if r.e ->> 'art' = 'uebernahme'
       and coalesce(r.e -> 'widerrufen', 'null'::jsonb) in ('null'::jsonb, 'false'::jsonb)
       and nullif(btrim(coalesce(r.e ->> 'maId', '')), '') is not null then
      v_wer := v_wer || (r.e ->> 'maId');
    end if;
  end loop;

  if not coalesce((select c.value ->> 'fuhrpark:fs_sperre_server_1130' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return new;
  end if;

  -- un véhicule qui change de main (vers un autre homme, pas vers personne)
  for r in
    select x ->> 'mitarbeiterId' ma
      from jsonb_array_elements(case when jsonb_typeof(v_neu -> 'fahrzeuge') = 'array' then v_neu -> 'fahrzeuge' else '[]'::jsonb end) x
     where jsonb_typeof(x) = 'object'
       and nullif(btrim(coalesce(x ->> 'mitarbeiterId', '')), '') is not null
       and (x ->> 'mitarbeiterId') is distinct from (
             select y ->> 'mitarbeiterId'
               from jsonb_array_elements(case when jsonb_typeof(v_alt -> 'fahrzeuge') = 'array' then v_alt -> 'fahrzeuge' else '[]'::jsonb end) y
              where jsonb_typeof(y) = 'object' and y -> 'id' = x -> 'id'
              limit 1)
  loop
    v_wer := v_wer || r.ma;
  end loop;
  if cardinality(v_wer) = 0 then return new; end if;

  select s.value::text into v_vroh from public.app_state s
   where s.key = replace(new.key, 'state:fuhrpark', 'state:verwaltung');
  begin
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then '{}'::jsonb else v_vroh::jsonb end;
  exception when others then v_v := '{}'::jsonb;
  end;
  if jsonb_typeof(v_v) <> 'object' then v_v := '{}'::jsonb; end if;

  foreach v_ma in array v_wer loop
    select k.gueltig_bis into v_gb from public._fz_fs_karte(v_neu, v_v) k where k.ma_id = v_ma limit 1;
    continue when v_gb is null or v_gb !~ '^\d{4}-\d{2}-\d{2}$';
    begin v_bis := v_gb::date; exception when others then v_bis := null; end;
    if v_bis is not null and v_bis < v_heute then
      raise exception 'Führerschein abgelaufen seit % — Fahren ist nicht erlaubt — erst den neuen Führerschein eintragen.',
        to_char(v_bis, 'DD.MM.YYYY') using errcode = '42501';
    end if;
  end loop;
  return new;
end;
$$;
comment on function public.fuhrpark_protokoll_pflicht() is
  'Audit L6 (30.11.2026) : un PV neuf sans Unterschrift est refusé ; sous read_from["fuhrpark:fs_sperre_server_1130"] = "an", une Übernahme ou une Zuordnung vers un homme au permis expiré aussi.';
revoke all on function public.fuhrpark_protokoll_pflicht() from public, anon, authenticated;

drop trigger if exists trg_17_fuhrpark_protokoll_pflicht on public.app_state;
create trigger trg_17_fuhrpark_protokoll_pflicht
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuhrpark', 'demo:state:fuhrpark'))
  execute function public.fuhrpark_protokoll_pflicht();

-- Sonde : chaque gardien BEFORE INSERT/UPDATE d'app_state a son jumeau sur dokumente_wache_probe
-- (même geste que 20261112418510).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
