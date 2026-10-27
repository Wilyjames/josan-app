-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — CE QUE LE MITARBEITER ET CHAQUE PROFIL
-- DISPO LISENT ENCORE DE TROP (Rollen-Prüfung A2, A3, A8 ; dispoprofiles)
-- =============================================================================
-- BEFUND (code mesuré, voir docs/W4-RLS-LESEN.md §10) :
--  A2 state:fuelreq : lisible en entier par kraftstoff.daten_lesen (tous les
--     profils Dispo) — les € par personne (bewegungen, lohnabzuege,
--     rueckzahlungen) aussi, p. ex. pour material. Le Leitstand (vue fuel :
--     kraftstoff.bearbeiten) et la paie (lohn.betraege_lesen) en ont besoin ;
--     Plan, Statistik, Datencenter n'additionnent que anfragen/transaktionen/
--     belege par Baustelle (App.jsx:7536, 11083 ; statistik/hooks.js:170).
--  A3 state:antraege (une LISTE au sommet) et state:sonstige_antraege : sans
--     ligne de lecture ni part — le Mitarbeiter lit Urlaub, Krank (texte,
--     AU), Vorschuss € de tous. Il a besoin des siens et, pour MaPlan et la
--     Zeiterfassung Sakra, des absences de l'équipe (buildAbsences,
--     woche.js:1176 : name, typ, art, von, bis, status).
--  A8 state:finanzen, state:projekte, state:kundenkataloge,
--     state:unterkunft_zahlungen : le monde MA ne les lit pas (finanzen se
--     charge au démarrage, jamais affiché ; normFin(null) est sans effet).
--     state:eventlog : le MA le LIT et l'ÉCRIT (verlauf.js:474, 650, 723) ;
--     sa ligne (040200) s'arme avec read_from.verlauf = tables — pas ici.
--  state:dispoprofiles : tel et geburtstag de chaque compte Dispo lus par
--     tous ; seul KontoView (le sien) les relit (App.jsx:17767-17772) ; le
--     monde MA ne lit pas la clé.
--
-- LA MÉCANIQUE (app_state_eigen_spec, en plus de « teile » et « ohne ») :
--  · « ganz_mit » : qui porte ce droit lit la clé entière moins « ohne »,
--    sans la projection « teile » (fuelreq, sonstige_antraege : la Dispo
--    garde tout sauf les € ; le MA garde SA part) ;
--  · « lesen_mit » : sans ce droit, pas de part du tout (dispoprofiles) ;
--  · une règle « ohne » peut nommer « eigen » (champs d'id, noms — comme
--    « teile ») : « *fremd » épargne alors l'entrée dont maId est à moi, sinon
--    mon nom (clé de nom : espaces repliés) ; « wenn » ({champ: valeur}) borne
--    la règle aux entrées qui le portent (typ = krank) ;
--  · un dernier segment « !a,b,c » GARDE ces champs et retire le reste (liste
--    blanche) ; à l'écriture, le reste revient du serveur ;
--  · un dernier segment « champ=valeur » montre la valeur à la lecture ; à
--    l'écriture le champ reprend la valeur du serveur ;
--  · « *fremd » sur un objet reconnaît aussi la clé = mon e-mail.
--
-- LES RÈGLES (droits nommés seulement ; Saat = l'état d'avant pour la Dispo) :
--  state:fuelreq       ligne : kraftstoff.bearbeiten|lohn.betraege_lesen ;
--                      ganz_mit kraftstoff.daten_lesen ; betrag des AUTRES dans
--                      bewegungen, lohnabzuege, rueckzahlungen, et le compte
--                      des AUTRES (konten[maId] : saldo, …) sans ce droit ;
--                      anfragen[].betragFreigegeben reste (coût par plein).
--  state:antraege      ligne : config.write ; sans antraege.daten_lesen (NEUE,
--                      tous les rôles serveur sauf mitarbeiter) une demande d'un
--                      AUTRE se réduit à id, name, maId, typ, art, von, bis,
--                      status ; sans personal.gesundheit_lesen, le Krank d'un
--                      AUTRE perd detail, grund, fileId, fname, auNachgereicht ;
--                      sans lohn.betraege_lesen, betrag d'un AUTRE.
--  state:sonstige_antraege
--                      ligne : lohn.betraege_lesen ; ganz_mit antraege.daten_lesen ;
--                      le MA : ses demandes, les Tausch qui le visent, ses
--                      checkins ; sans lohn.betraege_lesen, betrag et abzug* du
--                      Vorschuss d'un AUTRE.
--  state:finanzen      finanzen.daten_lesen (NEUE)
--  state:projekte, state:kundenkataloge
--                      projekte.daten_lesen (NEUE)
--  state:unterkunft_zahlungen
--                      unterkunft.daten_lesen (NEUE)
--  state:dispoprofiles ligne : config.write ; lesen_mit dispo.kollegen_lesen
--                      (NEUE) ; tel et geburtstag d'un AUTRE sans config.write.
--
-- Tout arrive DÉSARMÉ ; l'armement est 20261027040780, avec le client
-- (kvEigen.js EIGEN_SCHLUESSEL).
-- ROLLBACK : update public.app_state_lesematrix set scharf = false
--             where grundschluessel in (… les clés ci-dessus …);
-- =============================================================================

-- 1) LES DROITS NOMMÉS (Saat = les rôles serveur sauf mitarbeiter) --------------
insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, p.permission
  from unnest(array['administrator', 'geschaeftsfuehrung', 'teamleiter', 'einsatzplaner',
                    'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung',
                    'lohn', 'materialwirtschaft', 'ln_manager', 'unterkunft',
                    'fahrgemeinschaft', 'projektmanager', 'qualitaetsmanagement']) as r(rolle)
 cross join unnest(array['antraege.daten_lesen', 'finanzen.daten_lesen', 'projekte.daten_lesen',
                         'unterkunft.daten_lesen', 'dispo.kollegen_lesen']) as p(permission)
on conflict do nothing;

-- 2) « À MOI » D'UNE RÈGLE « ohne » -------------------------------------------
-- Le nom se replie comme app_state_ma_namensschluessel (035900), écrit ici
-- pour ne pas dépendre de l'ordre des lots.
create or replace function public.app_state_ohne_mein(p_e jsonb, p_eigen jsonb, p_ids text[], p_name text)
returns boolean
language sql
immutable
as $$
  select coalesce(jsonb_typeof(p_e) = 'object' and (
       exists (select 1 from jsonb_array_elements_text(coalesce(p_eigen -> 'felder', '[]')) f
                where jsonb_typeof(p_e -> f) in ('string', 'number') and (p_e ->> f) = any(coalesce(p_ids, '{}')))
    or (p_name is not null
        and not exists (select 1 from jsonb_array_elements_text(coalesce(p_eigen -> 'felder', '[]')) f
                         where nullif(p_e ->> f, '') is not null)
        and exists (select 1 from jsonb_array_elements_text(coalesce(p_eigen -> 'namen', '[]')) n
                     where nullif(lower(btrim(regexp_replace(coalesce(p_e ->> n, ''), '\s+', ' ', 'g'))), '') = p_name))), false);
$$;

-- 3) LE CHEMIN, avec la règle (eigen, wenn, nom) ------------------------------
create or replace function public.app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[], p_ids text[],
                                                      p_regel jsonb)
returns jsonb
language plpgsql
immutable
as $$
declare
  h    text;
  rest text[];
  aus  jsonb;
  k    text;
  e    jsonb;
  a    jsonb;
  i    bigint;
  mein boolean;
  nur  text[];
begin
  if p_neu is null or coalesce(array_length(p_pfad, 1), 0) = 0 then return p_neu; end if;
  h := p_pfad[1];
  rest := p_pfad[2:];
  if array_length(p_pfad, 1) = 1 then
    if jsonb_typeof(p_neu) <> 'object' then return p_neu; end if;
    if position('=' in h) > 1 then
      -- 27.10.2026 : « champ=valeur » — à la LECTURE le champ montre la valeur
      -- (Krank → abwesend) ; à l'écriture il reprend la valeur du serveur.
      k := split_part(h, '=', 1);
      if not (p_neu ? k) then return p_neu; end if;
      if coalesce((p_regel ->> 'lesen')::boolean, false) then
        return p_neu || jsonb_build_object(k, substr(h, length(k) + 2));
      end if;
      if jsonb_typeof(p_alt) = 'object' and p_alt ? k then
        return p_neu || jsonb_build_object(k, p_alt -> k);
      end if;
      return p_neu;
    end if;
    if left(h, 1) = '!' then
      -- 27.10.2026 : liste blanche — ces champs restent, le reste revient du serveur.
      nur := string_to_array(substr(h, 2), ',');
      aus := coalesce((select jsonb_object_agg(x.key, x.value) from jsonb_each(p_neu) x where x.key = any(nur)), '{}');
      if jsonb_typeof(p_alt) = 'object' then
        aus := coalesce((select jsonb_object_agg(x.key, x.value) from jsonb_each(p_alt) x where not (x.key = any(nur))), '{}') || aus;
      end if;
      return aus;
    end if;
    aus := p_neu - h;
    if jsonb_typeof(p_alt) = 'object' and p_alt ? h then
      aus := aus || jsonb_build_object(h, p_alt -> h);
    end if;
    return aus;
  end if;
  if h in ('*', '*fremd') then
    if jsonb_typeof(p_neu) = 'object' then
      aus := '{}';
      for k, e in select * from jsonb_each(p_neu) loop
        aus := aus || jsonb_build_object(k, case when h = '*fremd' and (k = any(coalesce(p_ids, '{}'))
                                                    or ('email:' || lower(btrim(k))) = any(coalesce(p_ids, '{}'))) then e
                 else public.app_state_pfad_ohne(e, case when jsonb_typeof(p_alt) = 'object' then p_alt -> k end, rest, p_ids, p_regel) end);
      end loop;
      return aus;
    elsif jsonb_typeof(p_neu) = 'array' then
      aus := '[]';
      for e, i in select x, n from jsonb_array_elements(p_neu) with ordinality as t(x, n) loop
        a := null;
        if jsonb_typeof(p_alt) = 'array' then
          if jsonb_typeof(e) = 'object' and nullif(e ->> 'id', '') is not null then
            select y into a from jsonb_array_elements(p_alt) y
             where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
          else
            a := p_alt -> (i - 1)::int;
          end if;
        end if;
        -- « *fremd » : une entrée à moi reste entière (règle « eigen » : maId, nom ;
        -- sinon id ou e-mail) ; « wenn » : la règle ne touche que les entrées qui le portent.
        mein := h = '*fremd' and jsonb_typeof(e) = 'object'
                and case when p_regel ? 'eigen'
                         then public.app_state_ohne_mein(e, p_regel -> 'eigen', p_ids, p_regel ->> 'name')
                              or (a is not null and public.app_state_ohne_mein(a, p_regel -> 'eigen', p_ids, p_regel ->> 'name'))
                         else coalesce(e ->> 'id', '') = any(coalesce(p_ids, '{}'))
                              or ('email:' || lower(btrim(coalesce(e ->> 'email', '')))) = any(coalesce(p_ids, '{}')) end;
        if mein or (p_regel ? 'wenn' and not (e @> (p_regel -> 'wenn') or coalesce(a @> (p_regel -> 'wenn'), false))) then
          aus := aus || jsonb_build_array(e);
          continue;
        end if;
        aus := aus || jsonb_build_array(public.app_state_pfad_ohne(e, a, rest, p_ids, p_regel));
      end loop;
      return aus;
    end if;
    return p_neu;
  end if;
  if jsonb_typeof(p_neu) = 'object' and p_neu ? h then
    return jsonb_set(p_neu, array[h], public.app_state_pfad_ohne(p_neu -> h,
             case when jsonb_typeof(p_alt) = 'object' then p_alt -> h end, rest, p_ids, p_regel));
  end if;
  return p_neu;
end;
$$;
revoke all on function public.app_state_pfad_ohne(jsonb, jsonb, text[], text[], jsonb) from public, anon;
grant execute on function public.app_state_pfad_ohne(jsonb, jsonb, text[], text[], jsonb) to authenticated, service_role;
revoke all on function public.app_state_ohne_mein(jsonb, jsonb, text[], text) from public, anon;
grant execute on function public.app_state_ohne_mein(jsonb, jsonb, text[], text) to authenticated, service_role;

-- La signature de 20261027040750 suit, sans règle.
create or replace function public.app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[], p_ids text[])
returns jsonb
language sql
immutable
as $$
  select public.app_state_pfad_ohne(p_neu, p_alt, p_pfad, p_ids, '{}'::jsonb);
$$;

create or replace function public.app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb, p_lesen boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r  jsonb;
  pf jsonb;
  v  jsonb := p_wert;
  v_ids text[] := public.app_state_eigene_ids()
    || coalesce((select array['email:' || lower(btrim(p.email))] from public.profiles p
                  where p.id = auth.uid() and coalesce(btrim(p.email), '') <> ''), '{}');
  -- 27.10.2026 : le nom, replié comme les Anträge l'écrivent (« Anna  Muster »).
  v_name text := nullif(lower(btrim(regexp_replace(coalesce(public.app_state_eigener_name(), ''), '\s+', ' ', 'g'))), '');
begin
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
    for pf in select x from jsonb_array_elements(coalesce(r -> 'pfade', '[]')) x loop
      v := public.app_state_pfad_ohne(v, p_alt, array(select jsonb_array_elements_text(pf)), v_ids,
             (r - 'pfade' - 'recht') || jsonb_build_object('lesen', p_lesen)
               || case when v_name is null then '{}'::jsonb else jsonb_build_object('name', v_name) end);
    end loop;
  end loop;
  return v;
end;
$$;
revoke all on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb, boolean) from public, anon;
grant execute on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb, boolean) to authenticated, service_role;

-- La signature de 040400 : lecture quand rien n'est au serveur.
create or replace function public.app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb)
returns jsonb
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select public.app_state_eigen_ohne(p_spec, p_wert, p_alt, p_alt is null);
$$;

-- 4) LES DEUX PORTES apprennent « ganz_mit » et « lesen_mit » ------------------
create or replace function public.app_state_eigen_lesen(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec jsonb;
  v_row  record;
  v_wert jsonb;
  v_teil jsonb;
begin
  if auth.uid() is null then return null; end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null then return null; end if;
  if v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit') then return null; end if;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key;
  if not found or v_row.value is null then return null; end if;
  begin v_wert := v_row.value::jsonb; exception when others then return null; end;
  v_teil := case when v_spec ? 'teile'
                      and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'))
                 then public.app_state_eigen_projektion(v_spec, v_wert, public.app_state_eigene_ids(), public.app_state_eigener_name())
                 else v_wert end;
  return jsonb_build_object(
    'value', public.app_state_eigen_ohne(v_spec, v_teil, null, true)::text,
    'version', v_row.version);
end;
$$;

create or replace function public.app_state_eigen_schreiben(p_key text, p_wert text, p_version bigint)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec  jsonb;
  v_row   record;
  v_voll  jsonb;
  v_neu   jsonb;
  v_ids   text[] := public.app_state_eigene_ids();
  v_name  text := public.app_state_eigener_name();
  v_aus   jsonb;
  v_teile boolean;
begin
  if auth.uid() is null then
    raise exception 'app_state_eigen_schreiben : pas de session' using errcode = '42501';
  end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null
     or (v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit')) then
    raise exception 'app_state_eigen_schreiben : % n''a pas de part' , p_key using errcode = '42501';
  end if;
  -- 27.10.2026 — « ganz_mit » : qui le porte écrit la clé entière (moins « ohne »),
  -- jugé par la matrice d'écriture comme une clé sans « teile ».
  v_teile := v_spec ? 'teile' and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'));
  if not v_teile
     and ((not (v_spec ? 'ganz_mit') and coalesce(v_spec ->> 'schreiben', 'nein') <> 'ganz')
          or not coalesce(public.app_state_matrix_urteil(p_key), true)) then
    raise exception 'app_state_eigen_schreiben : % ne s''ecrit pas ainsi', p_key using errcode = '42501';
  end if;
  begin v_neu := p_wert::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : valeur illisible' using errcode = '22023';
  end;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
  if not found then
    v_neu := public.app_state_eigen_ohne(v_spec, v_neu, null, false);
    v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, '{}', v_neu, v_ids, v_name) else v_neu end;
    insert into public.app_state (key, value, version, updated_at) values (p_key, v_aus::text, 1, now());
    return jsonb_build_object('version', 1);
  end if;
  if p_version is not null and v_row.version is distinct from p_version then
    raise exception 'Kollision: %', p_key using errcode = 'PT409';
  end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : % illisible au serveur', p_key using errcode = '22023';
  end;
  v_neu := public.app_state_eigen_ohne(v_spec, v_neu, v_voll, false);
  v_aus := case when v_teile then public.app_state_eigen_mischen(v_spec, v_voll, v_neu, v_ids, v_name) else v_neu end;
  if v_aus is not distinct from v_voll then
    return jsonb_build_object('version', v_row.version, 'unveraendert', true);
  end if;
  update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
end;
$$;

-- 5) LES SPÉCIFICATIONS ---------------------------------------------------------
-- fuelreq : la part MA d'avant (040100), plus ganz_mit et les € des autres.
update public.app_state_eigen_spec
   set spec = spec || '{"ganz_mit": "kraftstoff.daten_lesen", "ohne": [
         {"recht": "kraftstoff.bearbeiten|lohn.betraege_lesen", "eigen": {"felder": ["maId"], "namen": ["maName"]},
          "pfade": [["bewegungen", "*fremd", "betrag"], ["lohnabzuege", "*fremd", "betrag"],
                    ["rueckzahlungen", "*fremd", "betrag"], ["konten", "*fremd", "!"]]}]}'::jsonb,
       notiz = notiz || ' W4 27.10.2026 (040770) : la Dispo (kraftstoff.daten_lesen) lit la cle entiere sauf les € par personne des autres (Leitstand : kraftstoff.bearbeiten ; paie : lohn.betraege_lesen).'
 where grundschluessel = 'state:fuelreq';

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:antraege', '{"schreiben": "ganz", "ohne": [
     {"recht": "antraege.daten_lesen", "eigen": {"felder": ["maId"], "namen": ["name"]},
      "pfade": [["*fremd", "!id,name,maId,typ,art,von,bis,status"]]},
     {"recht": "personal.gesundheit_lesen", "eigen": {"felder": ["maId"], "namen": ["name"]}, "wenn": {"typ": "krank"},
      "pfade": [["*fremd", "detail"], ["*fremd", "grund"], ["*fremd", "fileId"], ["*fremd", "fname"],
                ["*fremd", "auNachgereicht"]]},
     {"recht": "personal.gesundheit_lesen|lohn.betraege_lesen", "eigen": {"felder": ["maId"], "namen": ["name"]}, "wenn": {"typ": "krank"},
      "pfade": [["*fremd", "art"], ["*fremd", "typ=abwesend"]]},
     {"recht": "lohn.betraege_lesen", "eigen": {"felder": ["maId"], "namen": ["name"]},
      "pfade": [["*fremd", "betrag"]]}]}',
   'W4 27.10.2026 (040770) : le MA ses demandes entieres, des autres l''absence seule (MaPlan) ; Krank-details pour personal.gesundheit_lesen ; € pour lohn.betraege_lesen. trg_15 juge l''ecriture du MA.'),
  ('state:sonstige_antraege', '{"ganz_mit": "antraege.daten_lesen", "teile": [
     {"feld": "antraege", "eigen": {"felder": ["mitarbeiterId", "zielMitarbeiterId"]}, "schreiben": "eigen"},
     {"feld": "checkins", "eigen": {"felder": ["mitarbeiterId"]}, "schreiben": "anhaengen"}],
    "ohne": [
     {"recht": "lohn.betraege_lesen", "eigen": {"felder": ["mitarbeiterId"]},
      "pfade": [["antraege", "*fremd", "betrag"], ["antraege", "*fremd", "abzuege"], ["antraege", "*fremd", "abzugBetrag"],
                ["antraege", "*fremd", "abzugMonat"], ["antraege", "*fremd", "abzugGrund"], ["antraege", "*fremd", "abzugFaellig"]]}]}',
   'W4 27.10.2026 (040770) : le MA ses demandes et les Tausch qui le visent, ses checkins (trg_15 juge) ; la Dispo tout sauf le Vorschuss € des autres (lohn.betraege_lesen).'),
  ('state:dispoprofiles', '{"schreiben": "ganz", "lesen_mit": "dispo.kollegen_lesen", "ohne": [
     {"recht": "config.write", "pfade": [["*fremd", "tel"], ["*fremd", "geburtstag"]]}]}',
   'W4 27.10.2026 (040770) : nom et role des collegues Dispo ; tel et geburtstag le sien seul (config.write : tout).')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

-- 6) LA MATRICE DE LECTURE (désarmée ; armée en 20261027040780) -----------------
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:antraege', 'config.write', false, 'W4 27.10.2026 : voir 20261027040770. Armee en 20261027040780.'),
  ('state:sonstige_antraege', 'lohn.betraege_lesen', false, 'W4 27.10.2026 : voir 20261027040770. Armee en 20261027040780.'),
  ('state:dispoprofiles', 'config.write', false, 'W4 27.10.2026 : voir 20261027040770. Armee en 20261027040780.'),
  ('state:finanzen', 'finanzen.daten_lesen', false, 'W4 27.10.2026 : tous les profils Dispo (postfach, dokumentation, LN, finanzen), pas le MA. Armee en 20261027040780.'),
  ('state:projekte', 'projekte.daten_lesen', false, 'W4 27.10.2026 : tous les profils Dispo (Lage, Akte, Audit, Wirtschaft), pas le MA. Armee en 20261027040780.'),
  ('state:kundenkataloge', 'projekte.daten_lesen', false, 'W4 27.10.2026 : comme state:projekte. Armee en 20261027040780.'),
  ('state:unterkunft_zahlungen', 'unterkunft.daten_lesen', false, 'W4 27.10.2026 : tous les profils Dispo (Unterkunft, Statistik, dokumentation), pas le MA. Armee en 20261027040780.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = false, notiz = excluded.notiz;
-- state:fuelreq (armée depuis 040300) change de droit en 20261027040780 seulement.
