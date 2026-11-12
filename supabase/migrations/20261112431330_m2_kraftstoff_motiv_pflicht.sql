-- =============================================================================
-- gs0-d1 · M2.fautes-serveur (12.11.2026) — UNE DEMANDE KRAFTSTOFF NEUVE SANS MOTIF EST REFUSÉE.
-- Décision du propriétaire (12.11.2026 14:30Z, relayée par M2) : « Une NOUVELLE demande
-- Kraftstoff sans motif est REFUSÉE, avec un message clair en allemand. Seules les demandes
-- neuves sont touchées ; les anciennes ne bougent pas. » Numéro : réserve M2 (à confirmer par A.mig).
-- =============================================================================
-- AUJOURD'HUI : la porte du motif (src/modules/kraftstoff/verbrauchSchaetzung.js#motivFehler)
--  tolère une demande hors planning (besonderheit) sans `motiv` (« le doute ne refuse pas »), et le
--  serveur ne juge pas le motif : en mode kv (la prod, read_from.kraftstoff = kv), la demande entre
--  dans state:fuelreq par app_state_eigen_schreiben (le MA) ou par l'écriture de la clé (la
--  Disposition). (En mode tables, la RPC kraftstoff_anfrage_einreichen exige déjà un
--  besonderheit_grund : 20261024150000 l.75-76 ; elle n'est pas touchée.)
-- CE QUE CETTE MIGRATION POSE :
--  ① public.kraftstoff_motiv_pflicht_an() : true seulement si read_from["kraftstoff:motiv_pflicht"]
--    = "ein". Absent, ou toute autre valeur : AUS.
--  ② public.kraftstoff_motiv_pflicht_garde() : pour une session client (MA ou Disposition ; ni
--    semis ni service_role), sous ①, chaque demande de state:fuelreq dont l'id N'EXISTAIT PAS dans
--    la valeur d'avant (une demande NEUVE), hors planning (besonderheit = true), sans `motiv`
--    (absent, null, vide ou blanc) est refusée : 22023, « Kraftstoff-Anfrage ohne Grund: bitte einen
--    Grund aus der Liste wählen (…) ». Une demande liée à une Schicht (besonderheit faux) n'est pas
--    jugée : son motif est la Schicht. Une demande déjà présente n'est JAMAIS jugée (status, chat,
--    réécriture de la clé : comme avant).
--  ③ trg_15u_kraftstoff_motiv_pflicht : BEFORE INSERT OR UPDATE, seulement state:fuelreq et
--    demo:state:fuelreq (même place et même forme que trg_15t, 20261108250700).
--  ④ la sonde dokumente_wache_probe réalignée (comme 20261108250700).
-- AUCUN droit neuf, aucune lecture neuve, aucune donnée réécrite, aucun DELETE.
-- DROITS : SECURITY DEFINER, search_path '' ; la garde n'est exécutable par PERSONNE.
-- Fiche : docs/schalter/kraftstoff-motiv-pflicht.md. Rien n'est basculé ici.
-- Bancs : src/__tests__/m2-motiv-pflicht-1112/motiv-pflicht-server-pglite.test.js (serveur)
--         src/__tests__/m2-motiv-pflicht-1112/motiv-pflicht-porte.test.js (porte de l'app)
-- ROLLBACK : immédiat : update public.app_config set value = value - 'kraftstoff:motiv_pflicht' where key = 'read_from';
--            complet  : drop trigger if exists trg_15u_kraftstoff_motiv_pflicht on public.app_state;
--                       drop function if exists public.kraftstoff_motiv_pflicht_garde();
--                       drop function if exists public.kraftstoff_motiv_pflicht_an();
--                       select public.dokumente_probe_wachen_angleichen();
-- =============================================================================

create or replace function public.kraftstoff_motiv_pflicht_an()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select coalesce((select c.value ->> 'kraftstoff:motiv_pflicht' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$function$;
revoke all on function public.kraftstoff_motiv_pflicht_an() from public, anon;
grant execute on function public.kraftstoff_motiv_pflicht_an() to authenticated, service_role;
comment on function public.kraftstoff_motiv_pflicht_an() is
  'gs0-d1 (12.11.2026) : true nur bei app_config.read_from["kraftstoff:motiv_pflicht"] = "ein". Standard AUS.';

create or replace function public.kraftstoff_motiv_pflicht_garde()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  v_id     text;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:fuelreq' then return new; end if;
  -- hors session client (semis, service_role) : rien à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if not public.kraftstoff_motiv_pflicht_an() then return new; end if;   -- AUS : comme aujourd'hui
  v_neu := public.app_state_ma_json(new.value);
  if jsonb_typeof(v_neu -> 'anfragen') is distinct from 'array' then return new; end if;   -- la forme de la clé : l'affaire des autres gardes
  v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                         else (select s.value from public.app_state s where s.key = new.key) end);
  if jsonb_typeof(v_alt -> 'anfragen') is distinct from 'array' then v_alt := jsonb_build_object('anfragen', '[]'::jsonb); end if;

  select b.e ->> 'id' into v_id
    from jsonb_array_elements(v_neu -> 'anfragen') b(e)
   where jsonb_typeof(b.e) = 'object'
     -- une demande NEUVE : son id n'existait pas avant (les anciennes ne sont jamais jugées)
     and not exists (select 1 from jsonb_array_elements(v_alt -> 'anfragen') x(e)
                      where jsonb_typeof(x.e) = 'object' and x.e ->> 'id' = b.e ->> 'id')
     -- hors planning : le motif est exigé (une demande liée à une Schicht a la Schicht pour motif)
     and coalesce(b.e ->> 'besonderheit', '') = 'true'
     and btrim(coalesce(b.e ->> 'motiv', '')) = ''
   limit 1;
  if found then
    raise exception 'Kraftstoff-Anfrage ohne Grund: bitte einen Grund aus der Liste wählen (Materialabholung, Werkstatt, Fahrt für das Büro, Sonstiges) (%)', coalesce(v_id, '?')
      using errcode = '22023';
  end if;
  return new;
end $function$;
revoke all on function public.kraftstoff_motiv_pflicht_garde() from public, anon, authenticated, service_role;
comment on function public.kraftstoff_motiv_pflicht_garde() is
  'gs0-d1 (12.11.2026) : sous read_from["kraftstoff:motiv_pflicht"]="ein", une demande NEUVE hors planning de state:fuelreq sans motiv est refusée (22023). Les demandes déjà là ne sont jamais jugées.';

drop trigger if exists trg_15u_kraftstoff_motiv_pflicht on public.app_state;
create trigger trg_15u_kraftstoff_motiv_pflicht
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_motiv_pflicht_garde();

-- La sonde (dokumente_wache_probe) recopie les déclencheurs BEFORE UPDATE de app_state :
-- réalignée ici, comme 20261108250700, pour que l'ordre de pose ne change rien.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
