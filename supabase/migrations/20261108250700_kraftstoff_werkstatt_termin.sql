-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — TANK : LE MOTIF D'IMMOBILISATION
-- « Inspektion », AVEC LE VÉHICULE ET LE MOMENT (champ werkstattTermin).
-- 08.11.2026, numéro de A (cbsy), ordre de B : la ligne de B3 (maB3/brut/
-- TankBrut.jsx) « Besonderheit · Werkstatt — KA-121 · Fr., 06.11. · Inspektion
-- FZ-07 nach Schichtende » n'avait aucun champ : besonderheitGrund ne porte que
-- le mot du motif (« Werkstatt », verbrauchSchaetzung.js#FAHRT_MOTIVE).
-- =============================================================================
-- LE CHAMP (sur une Kraftstoff-Anfrage de state:fuelreq, motiv = « werkstatt ») :
--   werkstattTermin = {
--     art        : « inspektion »                       (liste fermée, élargie
--                                                        par migration seulement)
--     fahrzeugId : l'id d'un véhicule de state:fuhrpark (fahrzeuge[].id) — et,
--                  si la demande porte déjà un fahrzeugId, CE véhicule-là
--     zeitpunkt  : « vor_schichtbeginn » | « waehrend_schicht » | « nach_schichtende »
--   }
--   Rien d'autre dans l'objet. B3 lit : art → « Inspektion », le nom du véhicule
--   (state:fuhrpark, que le MA lit déjà : name, kennzeichen), zeitpunkt →
--   « vor Schichtbeginn » / « während der Schicht » / « nach Schichtende ».
--
-- CE QUI EXISTE ET RESTE (mesuré, aucune règle touchée) :
--   · le MA dépose sa demande neuve (schreibregel state:fuelreq.anfragen :
--     neu = id:maId + status eingereicht) ; une fois déposée, il n'en change
--     que le status (beleg_erhalten) — le champ ne bouge donc plus après coup ;
--   · le MA lit SA demande entière (app_state_eigen_spec « eigen » par maId :
--     banc b3-tank-material-lesen) — le champ lui arrive sans lecture neuve ;
--   · la Disposition (Leitstand) lit et écrit la clé entière.
-- CE QUE CETTE MIGRATION POSE :
--  ① public.kraftstoff_werkstatt_termin_form() : pour toute session client
--    (MA ou Disposition ; ni semis ni service_role), chaque demande de
--    state:fuelreq dont werkstattTermin est NEUF ou CHANGÉ est jugée : la forme
--    ci-dessus, motiv = « werkstatt », le véhicule connu. Sinon 22023, nommé.
--    Retirer le champ (null / absent) reste permis à qui peut écrire la ligne.
--  ② trg_15t_kraftstoff_werkstatt_termin : BEFORE INSERT OR UPDATE, seulement
--    state:fuelreq et demo:state:fuelreq (le véhicule se cherche sous le même
--    préfixe : demo:state:fuhrpark).
--  ③ la sonde dokumente_wache_probe réalignée (comme 20261108250600).
-- AUCUN droit neuf, aucune lecture neuve, aucune donnée réécrite, aucun DELETE.
-- DROITS : SECURITY DEFINER, search_path '' ; exécutable par PERSONNE.
--
-- Banc : src/__tests__/ma-heute-srv/kraftstoff-werkstatt-termin-pglite.test.js
--   (WT_MUTANT=1 : sans la garde, une forme fausse passe).
--
-- ROLLBACK (rejouable) :
--   drop trigger if exists trg_15t_kraftstoff_werkstatt_termin on public.app_state;
--   drop function if exists public.kraftstoff_werkstatt_termin_form();
--   select public.dokumente_probe_wachen_angleichen();
-- =============================================================================

create or replace function public.kraftstoff_werkstatt_termin_form()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  c_arten     constant text[] := array['inspektion'];
  c_zeitpunkt constant text[] := array['vor_schichtbeginn', 'waehrend_schicht', 'nach_schichtende'];
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_pf     text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_fp     jsonb;
  v_id     text;
  v_a      jsonb;
  v_b      jsonb;
  v_t      jsonb;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:fuelreq' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_neu := public.app_state_ma_json(new.value);
  if jsonb_typeof(v_neu -> 'anfragen') is distinct from 'array' then return new; end if;   -- la forme de la clé : l'affaire des autres gardes
  v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                         else (select s.value from public.app_state s where s.key = new.key) end);
  if jsonb_typeof(v_alt -> 'anfragen') is distinct from 'array' then v_alt := jsonb_build_object('anfragen', '[]'::jsonb); end if;

  for v_id, v_a, v_b in
    select b.e ->> 'id', a.e, b.e
      from jsonb_array_elements(v_neu -> 'anfragen') b(e)
      left join lateral (select x.e from jsonb_array_elements(v_alt -> 'anfragen') x(e)
                          where jsonb_typeof(x.e) = 'object' and x.e ->> 'id' = b.e ->> 'id' limit 1) a on true
     where jsonb_typeof(b.e) = 'object'
       and (b.e -> 'werkstattTermin') is not null and (b.e -> 'werkstattTermin') <> 'null'::jsonb
       and (a.e -> 'werkstattTermin') is distinct from (b.e -> 'werkstattTermin')
  loop
    v_t := v_b -> 'werkstattTermin';
    if jsonb_typeof(v_t) <> 'object'
       or exists (select 1 from jsonb_object_keys(v_t) k where k not in ('art', 'fahrzeugId', 'zeitpunkt')) then
      raise exception 'werkstattTermin: nur art, fahrzeugId und zeitpunkt (%)', coalesce(v_id, '?') using errcode = '22023';
    end if;
    if coalesce(v_b ->> 'motiv', '') <> 'werkstatt' then
      raise exception 'werkstattTermin: nur bei einer Werkstatt-Fahrt (motiv werkstatt) (%)', coalesce(v_id, '?') using errcode = '22023';
    end if;
    if jsonb_typeof(v_t -> 'art') is distinct from 'string' or not ((v_t ->> 'art') = any (c_arten)) then
      raise exception 'werkstattTermin.art: %', array_to_string(c_arten, ' | ') using errcode = '22023';
    end if;
    if jsonb_typeof(v_t -> 'zeitpunkt') is distinct from 'string' or not ((v_t ->> 'zeitpunkt') = any (c_zeitpunkt)) then
      raise exception 'werkstattTermin.zeitpunkt: %', array_to_string(c_zeitpunkt, ' | ') using errcode = '22023';
    end if;
    if jsonb_typeof(v_t -> 'fahrzeugId') is distinct from 'string' or btrim(v_t ->> 'fahrzeugId') = '' then
      raise exception 'werkstattTermin.fahrzeugId fehlt (%)', coalesce(v_id, '?') using errcode = '22023';
    end if;
    if coalesce(btrim(v_b ->> 'fahrzeugId'), '') <> '' and (v_b ->> 'fahrzeugId') <> (v_t ->> 'fahrzeugId') then
      raise exception 'werkstattTermin.fahrzeugId: das Fahrzeug der Anfrage (%)', coalesce(v_id, '?') using errcode = '22023';
    end if;
    if v_fp is null then
      v_fp := coalesce(public.app_state_ma_json((select s.value from public.app_state s where s.key = v_pf || 'state:fuhrpark')), '{}'::jsonb);
    end if;
    if not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(x)
                    where jsonb_typeof(f.x) = 'object' and f.x ->> 'id' = v_t ->> 'fahrzeugId') then
      raise exception 'werkstattTermin.fahrzeugId: unbekanntes Fahrzeug (%)', coalesce(v_id, '?') using errcode = '22023';
    end if;
  end loop;
  return new;
end $function$;
revoke all on function public.kraftstoff_werkstatt_termin_form() from public, anon, authenticated, service_role;
comment on function public.kraftstoff_werkstatt_termin_form() is
  'B.k5 · 250700 : la forme de werkstattTermin {art inspektion, fahrzeugId connu, zeitpunkt vor_schichtbeginn|waehrend_schicht|nach_schichtende} sur une demande motiv werkstatt de state:fuelreq.';

drop trigger if exists trg_15t_kraftstoff_werkstatt_termin on public.app_state;
create trigger trg_15t_kraftstoff_werkstatt_termin
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_werkstatt_termin_form();

-- La sonde (dokumente_wache_probe) recopie les déclencheurs BEFORE UPDATE de app_state :
-- réalignée ici, comme 20261108250600, pour que l'ordre de pose ne change rien.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
