-- =============================================================================
-- LAUF 4 · B.k5 · lot ma-heute-srv — 250900 : LE NUMÉRO LISIBLE KA-<n> D'UNE
-- KRAFTSTOFF-ANFRAGE, POSÉ PAR LE SERVEUR À LA CRÉATION.
-- 08.11.2026, décision de A (dnr8 : MANQUE SERVEUR 250900), ordre de B.
-- =============================================================================
-- MESURÉ (aucun numéro existant à servir) :
--   · state:fuelreq.anfragen[].id = uid() aléatoire du client (kraftstoff/
--     repository.js#einreichen) ;
--   · public.kraftstoff_anfragen.id est un uuid : pas d'identity, pas de
--     séquence, pas de colonne nummer ; un rang par created_at ne serait pas
--     stable (ex aequo, suppressions).
-- LE CHAMP : anfragen[i].nummer = « KA-<n> » (texte), n tiré d'une SÉQUENCE
--   (nextval : deux créations simultanées n'ont jamais le même n ; un numéro
--   tiré n'est jamais rendu, même si la transaction échoue ou si la demande
--   est supprimée). Compteur global croissant ; demo:state:fuelreq a sa propre
--   séquence, pour ne pas consommer celui de l'exploitation.
-- CE QUE POSE LE TRIGGER, pour toute session client (MA ou Disposition ; ni
--   semis ni service_role) :
--   ① demande NEUVE (id absent de l'ancienne valeur) : le serveur pose nummer.
--     Un nummer fourni par le client est refusé (22023 : il ne le choisit pas).
--   ② demande EXISTANTE NUMÉROTÉE : nummer est figé. Une autre valeur, ou null
--     explicite, est refusée (22023 : ni modifier, ni effacer ; pour le MA, sa
--     schreibregel — trg_15, le reste égal — refuse déjà en 42501). Une copie qui
--     l'OMET (le client garde sa copie locale après l'écriture : eigenSchreiben
--     ne rend que la version) le retrouve : le serveur le repose, il ne se perd
--     jamais.
--   ③ demande EXISTANTE SANS numéro (déposée avant cette migration) : elle reste
--     sans numéro ; le client ne peut pas lui en donner un (22023). Aucune
--     donnée réécrite : B3 l'affiche sans numéro.
-- Ordre : trg_18k passe APRÈS trg_15_app_state_ma_eigene (qui fond la part du MA
--   dans la valeur entière), trg_16 et trg_17 ; il juge donc la valeur entière.
-- La sonde dokumente_wache_probe est réalignée (comme 20261108250600 et 250700).
-- AUCUN droit neuf, aucune lecture neuve, aucun DELETE.
-- DROITS : fonction SECURITY DEFINER, search_path '' ; exécutable par PERSONNE ;
--   séquences fermées à tous (public, anon, authenticated, service_role).
--
-- Banc : src/__tests__/ma-heute-srv/kraftstoff-anfrage-nummer-pglite.test.js
--   (KAN_MUTANT=1 trigger ôté ; 2 max()+1 au lieu de la séquence ; 3 garde ôtée).
--
-- ROLLBACK (rejouable ; ne retire aucun numéro déjà posé) :
--   drop trigger if exists trg_18k_kraftstoff_anfrage_nummer on public.app_state;
--   drop function if exists public.kraftstoff_anfrage_nummer_setzen();
--   drop sequence if exists public.kraftstoff_anfrage_nummer;
--   drop sequence if exists public.kraftstoff_anfrage_nummer_demo;
--   select public.dokumente_probe_wachen_angleichen();
-- =============================================================================

create sequence if not exists public.kraftstoff_anfrage_nummer as bigint start 1;
create sequence if not exists public.kraftstoff_anfrage_nummer_demo as bigint start 1;
revoke all on sequence public.kraftstoff_anfrage_nummer from public, anon, authenticated, service_role;
revoke all on sequence public.kraftstoff_anfrage_nummer_demo from public, anon, authenticated, service_role;

create or replace function public.kraftstoff_anfrage_nummer_setzen()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_claims  text := coalesce(current_setting('request.jwt.claims', true), '');
  v_demo    boolean := new.key like 'demo:%';
  v_neu     jsonb;
  v_alt     jsonb;
  v_vorher  jsonb := '{}'::jsonb;   -- id → nummer (jsonb null : demande sans numéro)
  v_aus     jsonb := '[]'::jsonb;
  v_e       jsonb;
  v_id      text;
  v_nr      jsonb;
  v_geaendert boolean := false;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:fuelreq' then return new; end if;
  -- hors session client (semis, service_role) : rien à poser ni à juger
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_neu := public.app_state_ma_json(new.value);
  if jsonb_typeof(v_neu -> 'anfragen') is distinct from 'array' then return new; end if;   -- la forme de la clé : l'affaire des autres gardes
  v_alt := public.app_state_ma_json(case when tg_op = 'UPDATE' then old.value
                                         else (select s.value from public.app_state s where s.key = new.key) end);
  if jsonb_typeof(v_alt -> 'anfragen') = 'array' then
    select coalesce(jsonb_object_agg(x.e ->> 'id', coalesce(x.e -> 'nummer', 'null'::jsonb)), '{}'::jsonb) into v_vorher
      from jsonb_array_elements(v_alt -> 'anfragen') x(e)
     where jsonb_typeof(x.e) = 'object' and coalesce(x.e ->> 'id', '') <> '';
  end if;

  for v_e in select b.e from jsonb_array_elements(v_neu -> 'anfragen') with ordinality b(e, i) order by b.i loop
    v_id := case when jsonb_typeof(v_e) = 'object' then v_e ->> 'id' end;
    if coalesce(v_id, '') = '' then
      v_aus := v_aus || jsonb_build_array(v_e);
      continue;
    end if;
    if v_vorher ? v_id then
      v_nr := v_vorher -> v_id;
      if v_nr <> 'null'::jsonb then
        -- ② numérotée : figée ; omise → reposée
        if not (v_e ? 'nummer') then
          v_e := v_e || jsonb_build_object('nummer', v_nr);
          v_geaendert := true;
        elsif (v_e -> 'nummer') is distinct from v_nr then
          raise exception 'nummer: vom Server vergeben, unveränderlich (%)', v_id using errcode = '22023';
        end if;
      elsif v_e ? 'nummer' and (v_e -> 'nummer') <> 'null'::jsonb then
        -- ③ ancienne sans numéro : le client ne lui en donne pas
        raise exception 'nummer: vom Server vergeben, nicht vom Client (%)', v_id using errcode = '22023';
      end if;
    else
      -- ① neuve : le serveur pose le numéro
      if v_e ? 'nummer' and (v_e -> 'nummer') <> 'null'::jsonb then
        raise exception 'nummer: vom Server vergeben, nicht vom Client (%)', v_id using errcode = '22023';
      end if;
      v_e := v_e || jsonb_build_object('nummer', 'KA-' || case when v_demo then nextval('public.kraftstoff_anfrage_nummer_demo')
                                                                 else nextval('public.kraftstoff_anfrage_nummer') end);
      v_vorher := v_vorher || jsonb_build_object(v_id, v_e -> 'nummer');   -- un id doublé dans la même écriture garde le même numéro
      v_geaendert := true;
    end if;
    v_aus := v_aus || jsonb_build_array(v_e);
  end loop;

  if v_geaendert then
    new.value := (v_neu || jsonb_build_object('anfragen', v_aus))::text;
  end if;
  return new;
end $function$;
revoke all on function public.kraftstoff_anfrage_nummer_setzen() from public, anon, authenticated, service_role;
comment on function public.kraftstoff_anfrage_nummer_setzen() is
  'B.k5 · 250900 : pose anfragen[i].nummer = KA-<nextval> sur chaque demande neuve de state:fuelreq (session client) ; nummer figé ensuite, jamais choisi par le client (22023).';

drop trigger if exists trg_18k_kraftstoff_anfrage_nummer on public.app_state;
create trigger trg_18k_kraftstoff_anfrage_nummer
  before insert or update on public.app_state
  for each row when (new.key in ('state:fuelreq', 'demo:state:fuelreq'))
  execute function public.kraftstoff_anfrage_nummer_setzen();

-- La sonde (dokumente_wache_probe) recopie les déclencheurs BEFORE UPDATE de app_state :
-- réalignée ici, comme 20261108250600, pour que l'ordre de pose ne change rien.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
