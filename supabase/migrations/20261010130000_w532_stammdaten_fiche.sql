-- ============================================================================
--  WORTLAUT 532, DOMAINE 3 — LA FICHE D'UN SALARIÉ S'ÉCRIT DANS SA LIGNE.
--
--  Tranché par Wilfrid le 10.10.2026 : les fiches d'abord (les Stundenlöhne,
--  `state:lohnsaetze`, viendront à part) ; le Teamleiter garde le droit que
--  l'écran Stammdaten lui donne déjà.
--
--  Mesuré au staging le même jour (lecture seule) : 120 fiches au bloc
--  `app:stammdaten`, 89 lignes `mitarbeiter`, 104 fiches SANS ligne (les
--  imports du 09.10 n'ont jamais été versés), 15 noms différents sur les 16
--  qui se retrouvent. La reprise du 29.09 n'a tourné qu'une fois.
--
--  Ce que pose ce fichier :
--   ① `mitarbeiter.fiche_version`, montée à CHAQUE mise à jour de la ligne
--     (déclencheur), quel que soit l'écrivain : la reprise, le miroir, une
--     fiche minimale du planning. La comparaison d'une écriture se fait sur
--     elle, pas sur une heure.
--   ② le Teamleiter reçoit `mitarbeiter.write` (décision du 10.10, l'écran
--     le laissait déjà faire).
--   ③ `sd_fiche_ablegen` et `sd_austritt_ablegen` : le geste « poser une
--     fiche, poser un départ » SORTI de `uebernahme_stammdaten()` (29.09),
--     mot pour mot. La reprise et l'écriture d'une fiche passent par lui :
--     deux copies de la même règle finissent par diverger.
--   ④ `uebernahme_stammdaten()` réécrite sur ③, même compte rendu.
--   ⑤ `stammdaten_fiche_schreiben(p_liste)` : les fiches d'UN geste, en une
--     transaction. Chaque élément porte la version LUE de sa ligne ; une
--     ligne qui a bougé depuis refuse tout le geste (`fiche_geaendert`, la
--     clé dans le détail), rien n'est écrit. Deux personnes sur deux
--     salariés différents ne se croisent plus.
-- ============================================================================

-- ① ---------------------------------------------------------------------------
alter table public.mitarbeiter
  add column if not exists fiche_version bigint not null default 0;
comment on column public.mitarbeiter.fiche_version is
  'Wortlaut 532 : monte à chaque mise à jour de la ligne (déclencheur trg_05_fiche_version). stammdaten_fiche_schreiben refuse une écriture faite sur une version périmée.';

create or replace function public.mitarbeiter_fiche_version_hoch()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.fiche_version := coalesce(old.fiche_version, 0) + 1;
  return new;
end $$;
revoke execute on function public.mitarbeiter_fiche_version_hoch() from public;

drop trigger if exists trg_05_fiche_version on public.mitarbeiter;
create trigger trg_05_fiche_version before update on public.mitarbeiter
  for each row execute function public.mitarbeiter_fiche_version_hoch();

-- ② ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('teamleiter', 'mitarbeiter.write')
on conflict do nothing;

-- ③ ---------------------------------------------------------------------------
--  Une fiche vivante du bloc → sa ligne. Rend l'id de la ligne, ou NULL quand
--  la fiche n'a ni id ni nom (ni l'un ni l'autre ne s'invente).
create or replace function public.sd_fiche_ablegen(f jsonb, p_quelle text default 'migration')
returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare ref_id text; genommen text[]; ausserdem jsonb; v_id uuid;
begin
  if jsonb_typeof(f) <> 'object' then return null; end if;
  ref_id := public.sd_text(f, 'id');
  if coalesce(ref_id, '') = '' or coalesce(public.sd_text(f, 'name'), '') = '' then return null; end if;

  genommen := array[]::text[];
  if public.sd_text(f, 'name')                is not null then genommen := array_append(genommen, 'name'); end if;
  if public.sd_text(f, 'tel')                 is not null then genommen := array_append(genommen, 'tel'); end if;
  if public.sd_text(f, 'email')               is not null then genommen := array_append(genommen, 'email'); end if;
  if public.sd_text(f, 'start')               is not null then genommen := array_append(genommen, 'start'); end if;
  if public.sd_objekt(f, 'geo')               is not null then genommen := array_append(genommen, 'geo'); end if;
  if public.sd_liste(f, 'funktionen')         is not null then genommen := array_append(genommen, 'funktionen'); end if;
  if public.sd_datum(f, 'eintritt')           is not null then genommen := array_append(genommen, 'eintritt'); end if;
  if public.sd_datum(f, 'austritt')           is not null then genommen := array_append(genommen, 'austritt'); end if;
  if public.sd_bool(f, 'aktiv')               is not null then genommen := array_append(genommen, 'aktiv'); end if;
  if public.sd_liste(f, 'gesperrteFunktionen') is not null then genommen := array_append(genommen, 'gesperrteFunktionen'); end if;
  if public.sd_text(f, 'personalnr')          is not null then genommen := array_append(genommen, 'personalnr'); end if;
  if public.sd_datum(f, 'geburtstag')         is not null then genommen := array_append(genommen, 'geburtstag'); end if;
  if public.sd_text(f, 'sprache')             is not null then genommen := array_append(genommen, 'sprache'); end if;
  if public.sd_text(f, 'vertrag')             is not null then genommen := array_append(genommen, 'vertrag'); end if;
  if public.sd_text(f, 'steuerklasse')        is not null then genommen := array_append(genommen, 'steuerklasse'); end if;
  if public.sd_text(f, 'notfallName')         is not null then genommen := array_append(genommen, 'notfallName'); end if;
  if public.sd_text(f, 'notfallTel')          is not null then genommen := array_append(genommen, 'notfallTel'); end if;
  if public.sd_zahl(f, 'urlaubTage')          is not null then genommen := array_append(genommen, 'urlaubTage'); end if;
  if public.sd_text(f, 'pin')                 is not null then genommen := array_append(genommen, 'pin'); end if;
  if public.sd_bool(f, 'setupOk')             is not null then genommen := array_append(genommen, 'setupOk'); end if;
  ausserdem := nullif((f - 'id') - genommen, '{}'::jsonb);

  insert into public.mitarbeiter as m
    (name, tel, email, start_adresse, geo, funktionen, eintritt, austritt, aktiv,
     gesperrte_funktionen, personalnr, geburtstag, sprache, vertrag, steuerklasse,
     notfall_name, notfall_tel, urlaub_tage, pin, setup_ok, weitere, getragene_felder,
     quelle, source_key)
  values
    (public.sd_text(f, 'name'), public.sd_text(f, 'tel'), public.sd_text(f, 'email'),
     public.sd_text(f, 'start'), public.sd_objekt(f, 'geo'),
     coalesce(public.sd_liste(f, 'funktionen'), '{}'),
     public.sd_datum(f, 'eintritt'), public.sd_datum(f, 'austritt'),
     coalesce(public.sd_bool(f, 'aktiv'), true),
     coalesce(public.sd_liste(f, 'gesperrteFunktionen'), '{}'),
     public.sd_text(f, 'personalnr'), public.sd_datum(f, 'geburtstag'),
     public.sd_text(f, 'sprache'), public.sd_text(f, 'vertrag'), public.sd_text(f, 'steuerklasse'),
     public.sd_text(f, 'notfallName'), public.sd_text(f, 'notfallTel'),
     public.sd_zahl(f, 'urlaubTage'), public.sd_text(f, 'pin'), public.sd_bool(f, 'setupOk'),
     ausserdem, genommen, coalesce(p_quelle, 'migration'), ref_id)
  on conflict (source_key) do update set
     name          = excluded.name,
     tel           = excluded.tel,
     email         = excluded.email,
     start_adresse = excluded.start_adresse,
     geo           = excluded.geo,
     -- Les colonnes not null à défaut ne prennent la fiche que si elle
     -- portait le champ ; sinon la ligne garde ce qu'elle avait.
     funktionen    = case when 'funktionen' = any(excluded.getragene_felder) then excluded.funktionen else m.funktionen end,
     aktiv         = case when 'aktiv' = any(excluded.getragene_felder) then excluded.aktiv else m.aktiv end,
     gesperrte_funktionen = case when 'gesperrteFunktionen' = any(excluded.getragene_felder) then excluded.gesperrte_funktionen else m.gesperrte_funktionen end,
     eintritt      = excluded.eintritt,
     austritt      = excluded.austritt,
     personalnr    = excluded.personalnr,
     geburtstag    = excluded.geburtstag,
     sprache       = excluded.sprache,
     vertrag       = excluded.vertrag,
     steuerklasse  = excluded.steuerklasse,
     notfall_name  = excluded.notfall_name,
     notfall_tel   = excluded.notfall_tel,
     urlaub_tage   = excluded.urlaub_tage,
     pin           = excluded.pin,
     setup_ok      = excluded.setup_ok,
     weitere       = excluded.weitere,
     getragene_felder = excluded.getragene_felder,
     -- Une fiche vivante dans le bloc est vivante : une ligne éteinte
     -- (corbeille) qui la retrouve se rallume.
     deleted_at    = null,
     updated_at    = now()
  returning m.id into v_id;
  return v_id;
end $$;
revoke execute on function public.sd_fiche_ablegen(jsonb, text) from public, anon, authenticated;
grant execute on function public.sd_fiche_ablegen(jsonb, text) to service_role;

--  Un départ du registre `austritte` → la ligne s'éteint, elle ne disparaît pas.
create or replace function public.sd_austritt_ablegen(p_ref text, f jsonb)
returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare genommen text[]; ausserdem jsonb; v_id uuid;
begin
  if jsonb_typeof(f) <> 'object' or coalesce(public.sd_text(f, 'name'), '') = ''
     or coalesce(p_ref, '') = '' then return null; end if;
  genommen := array['name'];
  if public.sd_datum(f, 'datum')       is not null then genommen := array_append(genommen, 'datum'); end if;
  if public.sd_text(f, 'personalnr')   is not null then genommen := array_append(genommen, 'personalnr'); end if;
  if public.sd_text(f, 'steuerklasse') is not null then genommen := array_append(genommen, 'steuerklasse'); end if;
  if public.sd_text(f, 'vertrag')      is not null then genommen := array_append(genommen, 'vertrag'); end if;
  ausserdem := nullif(f - genommen, '{}'::jsonb);

  insert into public.mitarbeiter as m
    (name, austritt, aktiv, planbar, personalnr, steuerklasse, vertrag, weitere, getragene_felder,
     quelle, migration_status, source_key)
  values
    (public.sd_text(f, 'name'), public.sd_datum(f, 'datum'), false, false,
     public.sd_text(f, 'personalnr'), public.sd_text(f, 'steuerklasse'), public.sd_text(f, 'vertrag'),
     ausserdem, genommen, 'migration',
     'ausgetreten laut Register app:stammdaten.austritte', p_ref)
  on conflict (source_key) do update set
     name         = excluded.name,
     austritt     = coalesce(excluded.austritt, m.austritt),
     aktiv        = false,
     planbar      = false,
     personalnr   = coalesce(excluded.personalnr, m.personalnr),
     steuerklasse = coalesce(excluded.steuerklasse, m.steuerklasse),
     vertrag      = coalesce(excluded.vertrag, m.vertrag),
     weitere      = excluded.weitere,
     getragene_felder = excluded.getragene_felder,
     migration_status = case
       when coalesce(m.migration_status, '') = '' then excluded.migration_status
       when m.migration_status like '%app:stammdaten.austritte%' then m.migration_status
       else m.migration_status || ' ; ' || excluded.migration_status end,
     updated_at   = now()
  returning m.id into v_id;
  return v_id;
end $$;
revoke execute on function public.sd_austritt_ablegen(text, jsonb) from public, anon, authenticated;
grant execute on function public.sd_austritt_ablegen(text, jsonb) to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.uebernahme_stammdaten()
returns table (tabelle text, eingefuegt int, aktualisiert int, ausgetreten int)
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; r record; ref_id text;
  n_neu int := 0; n_alt int := 0; n_aus int := 0; vorher uuid;
begin
  select value::jsonb into v from public.app_state where key = 'app:stammdaten';
  if v is null then
    tabelle := 'mitarbeiter'; eingefuegt := 0; aktualisiert := 0; ausgetreten := 0; return next; return;
  end if;

  -- ① Les fiches vivantes.
  for r in select m.value as fiche from jsonb_array_elements(public.als_array(v->'mitarbeiter')) m
  loop
    ref_id := public.sd_text(r.fiche, 'id');
    continue when coalesce(ref_id, '') = '' or coalesce(public.sd_text(r.fiche, 'name'), '') = '';
    select m.id into vorher from public.mitarbeiter m where m.source_key = ref_id;
    perform public.sd_fiche_ablegen(r.fiche, 'migration');
    if vorher is null then n_neu := n_neu + 1; else n_alt := n_alt + 1; end if;
  end loop;

  -- ② Le registre des départs. Une fiche vivante du même id fait foi.
  for r in select e.key as ref, e.value as eintrag from jsonb_each(public.als_objekt(v->'austritte')) e
  loop
    continue when jsonb_typeof(r.eintrag) <> 'object' or coalesce(public.sd_text(r.eintrag, 'name'), '') = '';
    continue when exists (
      select 1 from jsonb_array_elements(public.als_array(v->'mitarbeiter')) m
       where m.value->>'id' = r.ref);
    perform public.sd_austritt_ablegen(r.ref, r.eintrag);
    n_aus := n_aus + 1;
  end loop;

  tabelle := 'mitarbeiter'; eingefuegt := n_neu; aktualisiert := n_alt; ausgetreten := n_aus;
  return next;
end $$;
revoke execute on function public.uebernahme_stammdaten() from public, anon, authenticated;
grant execute on function public.uebernahme_stammdaten() to service_role;

-- ⑤ ---------------------------------------------------------------------------
--  p_liste : [{ fiche: <fiche du bloc>, version: <fiche_version lue ou null> }
--           | { ref, austritt: <entrée du registre>, version }]
--  Une ligne qui existe et dont la version lue manque ou diffère : REFUS du
--  geste entier (40001, `fiche_geaendert`, la clé dans le détail).
create or replace function public.stammdaten_fiche_schreiben(p_liste jsonb)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  e jsonb; v_ref text; v_ist bigint; v_da boolean; v_erw bigint; v_id uuid;
  v_raus jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('mitarbeiter.write') then
    raise exception 'Keine Berechtigung — Mitarbeiter-Stammdaten' using errcode = '42501';
  end if;
  if p_liste is null or jsonb_typeof(p_liste) <> 'array' then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;

  for e in select value from jsonb_array_elements(p_liste) loop
    v_ref := case when e ? 'fiche' then public.sd_text(e -> 'fiche', 'id') else e ->> 'ref' end;
    if coalesce(v_ref, '') = '' then
      raise exception 'Fiche ohne id' using errcode = '22023';
    end if;
    select m.fiche_version into v_ist from public.mitarbeiter m where m.source_key = v_ref for update;
    v_da := found;
    v_erw := case when jsonb_typeof(e -> 'version') = 'number' then (e ->> 'version')::bigint end;
    if v_da and (v_erw is null or v_erw <> v_ist) then
      raise exception 'fiche_geaendert' using errcode = '40001', detail = v_ref;
    end if;
    if e ? 'fiche' then
      v_id := public.sd_fiche_ablegen(e -> 'fiche', 'app');
    else
      v_id := public.sd_austritt_ablegen(v_ref, e -> 'austritt');
    end if;
    if v_id is null then
      raise exception 'Fiche ohne Namen' using errcode = '22023', detail = v_ref;
    end if;
    select m.fiche_version into v_ist from public.mitarbeiter m where m.id = v_id;
    v_raus := v_raus || jsonb_build_array(jsonb_build_object('ref', v_ref, 'version', v_ist, 'id', v_id));
  end loop;
  return jsonb_build_object('ok', true, 'fichen', v_raus);
end $$;
revoke execute on function public.stammdaten_fiche_schreiben(jsonb) from public, anon;
grant execute on function public.stammdaten_fiche_schreiben(jsonb) to authenticated, service_role;

comment on function public.stammdaten_fiche_schreiben(jsonb) is
  'Wortlaut 532, domaine 3 : écrit les fiches d''un geste (et les départs) dans mitarbeiter, en une transaction, chacune sur la version LUE de sa ligne ; une ligne qui a bougé refuse le geste entier (40001 fiche_geaendert, clé en détail). Droit : mitarbeiter.write.';
