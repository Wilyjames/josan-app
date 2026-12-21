-- =============================================================================
-- 20261113432670 (numéro donné par A.mig, …g75n) · M4.hotfix-tank · 13.11.2026 — HOTFIX TANKANFRAGE.
-- Ordre du propriétaire (13.11) : après le REFUS d'une Tankanfrage, une nouvelle demande pour la MÊME Schicht ;
-- une nouvelle demande pour une Schicht qui en a déjà une n'est permise QUE si l'ancienne est refusée ; le
-- demandeur CORRIGE sa demande tant qu'elle n'est pas acceptée.
-- =============================================================================
-- MESURÉ (prod 1e9ec7af02, mode kv : state:fuelreq dans app_state) :
--   · rien ne refuse une 2e demande pour une Schicht offen ou genehmigt (l'écran montre une pastille, c'est tout) ;
--   · la règle MA de state:fuelreq (20261027035900, + T04 20261113432230 sous kraftstoff:ma_nachtraeglich) ne
--     laisse corriger, au mieux, que betragVorschlag, grund et nachtraeglich.
--
-- CE QUE CE FICHIER POSE (rejouable, interrupteur read_from["kraftstoff:anfrage_korrektur"] = "ein", STANDARD AUS) :
--  ① app_state_ma_schreibregel state:fuelreq, teile.anfragen sous la forme « schalter » (20261111429305) :
--     aus = la partie anfragen d'AUJOURD'HUI, MOT POUR MOT (lue dans la base au moment de la pose, jamais recopiée) ;
--     ein = { form: oder, regeln: [ la partie d'aujourd'hui,
--       CORRIGER : l'ancienne ET la nouvelle entrée sont à lui (id:maId), « eingereicht », sans bearbeiter, sans
--       ablehnungsgrund, sans zurueckgezogen ; seuls les champs de saisie changent (liste ci-dessous) + le
--       marqueur « korrektur ». Aucune entrée neuve, aucune entrée retirée. ] }
--     Une demande acceptée, payée, refusée par le bureau, retirée ou rouverte (bearbeiter) ne se corrige pas.
--  ② public.kraftstoff_schicht_neu_garde() + trg_15u_kraftstoff_schicht_neu : BEFORE INSERT OR UPDATE OF value,
--     state:fuelreq et demo:state:fuelreq seulement. Session client (ni semis ni service_role), sous EIN : une
--     demande NEUVE (id absent de la valeur d'avant), liée à des Schichten (besonderheit ≠ true ; clés
--     schichtId, baustellen[].schichtId, fahrten[].schichtId), dont une Schicht est déjà couverte, dans la valeur
--     NOUVELLE, par une AUTRE demande (id différent) du MÊME Mitarbeiter (maId égal ; sans maId des deux côtés :
--     name/maName égal, casse ignorée) qui n'est PAS refusée (status hors abgelehnt, storniert, verworfen,
--     zurueckgezogen ; un retrait T04 pose status abgelehnt) → 22023, en allemand. Les demandes déjà là ne sont
--     JAMAIS jugées (correction, statut, chat, réécriture de la clé : comme avant).
--  ③ la sonde dokumente_wache_probe réalignée (comme 20261112431330).
-- AUS = aujourd'hui : branche « aus » = l'ancienne règle ; la garde rend new AVANT toute lecture.
-- AUCUN droit retiré, aucun grant, aucune donnée réécrite, aucune table, aucun DELETE.
-- DROITS : la garde est SECURITY DEFINER, search_path public, pg_temp ; exécutable par PERSONNE (REVOKE).
-- Fiche : docs/schalter/kraftstoff-anfrage-korrektur.md. Rien n'est basculé ici.
-- BANC : src/__tests__/hotfix-tank-1113/hotfix-tank-server-pglite.test.js.
-- ROLLBACK : immédiat : update public.app_config set value = value - 'kraftstoff:anfrage_korrektur' where key = 'read_from';
--            complet  : drop trigger if exists trg_15u_kraftstoff_schicht_neu on public.app_state;
--                       drop function if exists public.kraftstoff_schicht_neu_garde();
--                       update public.app_state_ma_schreibregel set regel = jsonb_set(regel, '{teile,anfragen}', regel #> '{teile,anfragen,aus}')
--                        where muster = 'state:fuelreq' and regel #>> '{teile,anfragen,schalter}' = 'kraftstoff:anfrage_korrektur';
--                       select public.dokumente_probe_wachen_angleichen();
-- =============================================================================

-- ① la règle MA : forme « schalter », AUS = la règle d'aujourd'hui lue dans la base
do $do$
declare
  v_regel jsonb;
  v_alt   jsonb;
  v_pruef text;
  v_korr  jsonb := '{"form":"liste","kein_neu":true,"kein_weg":true,
      "eigen":["id:maId","in:status=eingereicht","ohne:bearbeiter","ohne:ablehnungsgrund","ohne:zurueckgezogen"],
      "eigen_regel":{"form":"objekt","teile":{
        "fahrzeugId":{"form":"frei"},"fahrzeugTyp":{"form":"frei"},"privatFahrzeug":{"form":"frei"},
        "startAdresse":{"form":"frei"},"zielAdresse":{"form":"frei"},"hinRueck":{"form":"frei"},
        "umwege":{"form":"frei"},"baustellen":{"form":"frei"},
        "kmEinfach":{"form":"frei"},"kmBerechnet":{"form":"frei"},"fahrten":{"form":"frei"},
        "kmJeFahrt":{"form":"frei"},"betragJeFahrt":{"form":"frei"},"betragVorschlag":{"form":"frei"},
        "grund":{"form":"frei"},"besonderheitGrund":{"form":"frei"},"motiv":{"form":"frei"},
        "dateiId":{"form":"frei"},"dateiIds":{"form":"frei"},"dateiName":{"form":"frei"},"dateiNamen":{"form":"frei"},
        "korrektur":{"form":"frei"}}}}'::jsonb;
begin
  if to_regclass('public.app_state_ma_schreibregel') is null then
    raise notice '432670 : app_state_ma_schreibregel absente dans cette base — rien';
    return;
  end if;
  select pg_get_functiondef(to_regprocedure('public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)')) into v_pruef;
  if v_pruef is null or position('20261111429300 C1' in v_pruef) = 0 then
    raise exception '432670 : la forme « schalter » (20261111429305) manque dans app_state_ma_pruefen' using errcode = 'P0001';
  end if;
  select s.regel into v_regel from public.app_state_ma_schreibregel s where s.muster = 'state:fuelreq';
  if v_regel is null then
    raise notice '432670 : state:fuelreq sans règle MA dans cette base — rien';
    return;
  end if;
  v_alt := v_regel #> '{teile,anfragen}';
  if v_alt ->> 'form' = 'schalter' and v_alt ->> 'schalter' = 'kraftstoff:anfrage_korrektur' then
    return;   -- déjà posé
  end if;
  if v_alt is null then
    raise notice '432670 : state:fuelreq sans partie anfragen — rien';
    return;
  end if;
  update public.app_state_ma_schreibregel
     set regel = jsonb_set(regel, '{teile,anfragen}',
                   jsonb_build_object('form', 'schalter', 'schalter', 'kraftstoff:anfrage_korrektur',
                     'ein', jsonb_build_object('form', 'oder', 'regeln', jsonb_build_array(v_alt, v_korr)),
                     'aus', v_alt)),
         notiz = coalesce(notiz, '') || ' — HOTFIX TANK 13.11.2026 (anfragen : schalter kraftstoff:anfrage_korrektur — corriger sa demande offen)'
   where muster = 'state:fuelreq';
end
$do$;

-- ② la garde des demandes NEUVES : une Schicht, une demande vivante par Mitarbeiter
create or replace function public.kraftstoff_schicht_neu_garde()
returns trigger
language plpgsql
security definer
set search_path to public, pg_temp
as $function$
declare
  v_claims text;
  v_alt    jsonb;
  v_neu    jsonb;
  v_id     text;
begin
  -- AUS : comme aujourd'hui, AVANT toute lecture de la valeur
  if coalesce((select c.value ->> 'kraftstoff:anfrage_korrektur' from public.app_config c where c.key = 'read_from'), '') <> 'ein' then
    return new;
  end if;
  if public.app_state_grundschluessel(new.key) <> 'state:fuelreq' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_neu := public.app_state_ma_json(new.value);
  if jsonb_typeof(v_neu -> 'anfragen') is distinct from 'array' then return new; end if;   -- la forme : l'affaire des autres gardes
  v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                         else (select s.value from public.app_state s where s.key = new.key) end);
  if jsonb_typeof(v_alt -> 'anfragen') is distinct from 'array' then v_alt := jsonb_build_object('anfragen', '[]'::jsonb); end if;

  with e as (
    select b.e, b.e ->> 'id' as id
      from jsonb_array_elements(v_neu -> 'anfragen') b(e)
     where jsonb_typeof(b.e) = 'object'
  ),
  sch as (   -- les Schichten de chaque demande liée au plan
    select e.id, e.e, x.sid
      from e
      cross join lateral (
        select nullif(btrim(e.e ->> 'schichtId'), '') as sid
        union select nullif(btrim(b ->> 'schichtId'), '') from jsonb_array_elements(case when jsonb_typeof(e.e -> 'baustellen') = 'array' then e.e -> 'baustellen' else '[]'::jsonb end) b where jsonb_typeof(b) = 'object'
        union select nullif(btrim(f ->> 'schichtId'), '') from jsonb_array_elements(case when jsonb_typeof(e.e -> 'fahrten') = 'array' then e.e -> 'fahrten' else '[]'::jsonb end) f where jsonb_typeof(f) = 'object'
      ) x
     where x.sid is not null and coalesce(e.e ->> 'besonderheit', '') <> 'true'
  )
  select n.id into v_id
    from sch n
    join sch o on o.sid = n.sid and o.id is distinct from n.id
   where n.id is not null
     -- une demande NEUVE : son id n'existait pas avant
     and not exists (select 1 from jsonb_array_elements(v_alt -> 'anfragen') x(e)
                      where jsonb_typeof(x.e) = 'object' and x.e ->> 'id' = n.id)
     -- l'autre demande n'est pas refusée ni retirée
     and lower(coalesce(o.e ->> 'status', '')) not in ('abgelehnt', 'storniert', 'verworfen', 'zurueckgezogen')
     -- le MÊME Mitarbeiter
     and case when coalesce(btrim(n.e ->> 'maId'), '') <> '' and coalesce(btrim(o.e ->> 'maId'), '') <> ''
              then btrim(n.e ->> 'maId') = btrim(o.e ->> 'maId')
              else coalesce(lower(btrim(coalesce(n.e ->> 'maName', n.e ->> 'name'))), '') <> ''
                   and lower(btrim(coalesce(n.e ->> 'maName', n.e ->> 'name'))) = lower(btrim(coalesce(o.e ->> 'maName', o.e ->> 'name')))
         end
   limit 1;
  if v_id is not null then
    raise exception 'Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. (%)', v_id
      using errcode = '22023';
  end if;
  return new;
end $function$;
revoke all on function public.kraftstoff_schicht_neu_garde() from public, anon, authenticated, service_role;
comment on function public.kraftstoff_schicht_neu_garde() is
  'HOTFIX TANK 13.11.2026 : sous read_from["kraftstoff:anfrage_korrektur"]="ein", une demande NEUVE de state:fuelreq pour une Schicht déjà couverte par une demande non refusée du même Mitarbeiter est refusée (22023). Les demandes déjà là ne sont jamais jugées.';

drop trigger if exists trg_15u_kraftstoff_schicht_neu on public.app_state;
create trigger trg_15u_kraftstoff_schicht_neu
  before insert or update of value on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_schicht_neu_garde();

-- ③ la sonde (dokumente_wache_probe) recopie les déclencheurs BEFORE UPDATE de app_state : réalignée ici.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
