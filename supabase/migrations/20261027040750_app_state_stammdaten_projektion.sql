-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — app:stammdaten SANS LES PIN NI LA PART
-- PERSONNELLE DES AUTRES
-- =============================================================================
-- BEFUND (code mesuré ; Prod lu par le Deploy-Agent, nombres seulement :
-- 90 fiches, 46 avec pin, dispoPin posé, 83 avec geburtstag, 23 avec contact
-- d'urgence) : app:stammdaten se lit EN ENTIER par tout compte connecté —
-- la ligne app_state_lesematrix ('app:stammdaten','personal.select') est
-- restée désarmée (BUGS-947 T2 : « pas avant la scission »). Le blob porte :
-- dispoPin et rollen{rôle: PIN} (login PIN legacy, injoignable en Prod :
-- App.jsx ne rend Login que sans compte), mitarbeiter[].pin, et par fiche
-- geburtstag, notfallName, notfallTel, ausweisNr, steuerklasse, vertrag,
-- urlaubTage, start (adresse). tel et email restent : le Mitarbeiter en a
-- besoin (ligne Sakra, chat, canal Sakra), la Dispo aussi (appeler, inviter).
--
-- LE GESTE (désarmé ; l'armement est 20261027040760, APRÈS le client) :
--  · app_state_pfad_ohne apprend « *fremd » : chaque entrée d'une liste SAUF
--    la mienne (id dans app_state_eigene_ids(), ou mon e-mail) — le
--    Mitarbeiter garde SA fiche entière, voit les autres sans part personnelle ;
--  · app_state_eigen_spec 'app:stammdaten' (clé entière, « ohne ») :
--      config.write                           dispoPin, rollen, mitarbeiter[*].pin
--      personal.select|mitarbeiter.write      geburtstag, notfallName, notfallTel, ausweisNr des AUTRES
--      lohn.betraege_lesen|personal.select|mitarbeiter.write
--                                             steuerklasse, vertrag, urlaubTage des AUTRES
--        (lecteurs mesurés : Lohn/LohnMonat App.jsx:14124-14135, 16518-16542 ;
--        Urlaubverwaltung vertrag.js:40 ; Stammdaten 19336 — pas le QM ni
--        l'Einsatzleitung, demande de la coordinatrice du 27.10)
--      stammdaten.adressen_lesen (NEUE, Saat = tous les rôles serveur sauf
--      mitarbeiter)                           start, geo, personalnr des AUTRES
--        (Plan : distances App.jsx:7351, export LNW 12322)
--    Restent pour tous : id, name, tel, email, funktionen, sprache, setupOk,
--    eintritt, austritt, aktiv, gesperrteFunktionen (Plan, chat, canal Sakra).
--    L'écriture entière (Verwaltung, Plan, MA updMe) REPREND du serveur ce
--    qu'elle ne voit pas : rien ne se perd, rien ne se pose sans le droit ;
--  · la ligne de lecture passe à config.write (lu entier : administrator, GF) ;
--  · stammdaten_fichen_lesen (mode tables) ne rend pin qu'à config.write.
--
-- ROLLBACK : update public.app_state_lesematrix set scharf = false
--             where grundschluessel = 'app:stammdaten';
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'stammdaten.adressen_lesen'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'teamleiter', 'einsatzplaner',
                    'einsatzleiter', 'statistiker', 'kraftstoff', 'fuhrpark', 'verwaltung',
                    'lohn', 'materialwirtschaft', 'ln_manager', 'unterkunft',
                    'fahrgemeinschaft', 'projektmanager', 'qualitaetsmanagement']) as r(rolle)
on conflict do nothing;

create or replace function public.app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[], p_ids text[])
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
begin
  if p_neu is null or coalesce(array_length(p_pfad, 1), 0) = 0 then return p_neu; end if;
  h := p_pfad[1];
  rest := p_pfad[2:];
  if array_length(p_pfad, 1) = 1 then
    if jsonb_typeof(p_neu) <> 'object' then return p_neu; end if;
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
        aus := aus || jsonb_build_object(k, case when h = '*fremd' and k = any(coalesce(p_ids, '{}')) then e
                 else public.app_state_pfad_ohne(e, case when jsonb_typeof(p_alt) = 'object' then p_alt -> k end, rest, p_ids) end);
      end loop;
      return aus;
    elsif jsonb_typeof(p_neu) = 'array' then
      aus := '[]';
      for e, i in select x, n from jsonb_array_elements(p_neu) with ordinality as t(x, n) loop
        -- « *fremd » : une entrée à moi (id, ou e-mail) reste entière, lue comme écrite.
        mein := h = '*fremd' and jsonb_typeof(e) = 'object'
                and (coalesce(e ->> 'id', '') = any(coalesce(p_ids, '{}'))
                     or ('email:' || lower(btrim(coalesce(e ->> 'email', '')))) = any(coalesce(p_ids, '{}')));
        if mein then
          aus := aus || jsonb_build_array(e);
          continue;
        end if;
        a := null;
        if jsonb_typeof(p_alt) = 'array' then
          if jsonb_typeof(e) = 'object' and nullif(e ->> 'id', '') is not null then
            select y into a from jsonb_array_elements(p_alt) y
             where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
          else
            a := p_alt -> (i - 1)::int;
          end if;
        end if;
        aus := aus || jsonb_build_array(public.app_state_pfad_ohne(e, a, rest, p_ids));
      end loop;
      return aus;
    end if;
    return p_neu;
  end if;
  if jsonb_typeof(p_neu) = 'object' and p_neu ? h then
    return jsonb_set(p_neu, array[h], public.app_state_pfad_ohne(p_neu -> h,
             case when jsonb_typeof(p_alt) = 'object' then p_alt -> h end, rest, p_ids));
  end if;
  return p_neu;
end;
$$;
revoke all on function public.app_state_pfad_ohne(jsonb, jsonb, text[], text[]) from public, anon;
grant execute on function public.app_state_pfad_ohne(jsonb, jsonb, text[], text[]) to authenticated, service_role;

-- L'ancienne signature (20261027040400) suit la nouvelle, sans identité.
create or replace function public.app_state_pfad_ohne(p_neu jsonb, p_alt jsonb, p_pfad text[])
returns jsonb
language sql
immutable
as $$
  select public.app_state_pfad_ohne(p_neu, p_alt, p_pfad, null::text[]);
$$;

create or replace function public.app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb)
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
  -- 27.10.2026 : « *fremd » épargne MES entrées (id de fiche, ou mon e-mail).
  v_ids text[] := public.app_state_eigene_ids()
    || coalesce((select array['email:' || lower(btrim(p.email))] from public.profiles p
                  where p.id = auth.uid() and coalesce(btrim(p.email), '') <> ''), '{}');
begin
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
    for pf in select x from jsonb_array_elements(coalesce(r -> 'pfade', '[]')) x loop
      v := public.app_state_pfad_ohne(v, p_alt, array(select jsonb_array_elements_text(pf)), v_ids);
    end loop;
  end loop;
  return v;
end;
$$;

insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('app:stammdaten', '{"schreiben": "ganz", "ohne": [
     {"recht": "config.write", "pfade": [["dispoPin"], ["rollen"], ["mitarbeiter", "*", "pin"]]},
     {"recht": "personal.select|mitarbeiter.write", "pfade": [
       ["mitarbeiter", "*fremd", "geburtstag"], ["mitarbeiter", "*fremd", "notfallName"],
       ["mitarbeiter", "*fremd", "notfallTel"], ["mitarbeiter", "*fremd", "ausweisNr"]]},
     {"recht": "lohn.betraege_lesen|personal.select|mitarbeiter.write", "pfade": [
       ["mitarbeiter", "*fremd", "steuerklasse"], ["mitarbeiter", "*fremd", "vertrag"],
       ["mitarbeiter", "*fremd", "urlaubTage"]]},
     {"recht": "stammdaten.adressen_lesen", "pfade": [
       ["mitarbeiter", "*fremd", "start"], ["mitarbeiter", "*fremd", "geo"],
       ["mitarbeiter", "*fremd", "personalnr"]]}]}',
   'W4 27.10.2026 : sans PIN (config.write), sans la part personnelle des autres fiches (droits nommes) ; le Mitarbeiter garde sa fiche entiere.')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;

update public.app_state_lesematrix
   set permission = 'config.write', scharf = false,
       notiz = 'W4 27.10.2026 : la ligne entiere (PIN compris) pour config.write ; les autres lisent par app_state_eigen_lesen (sans PIN, sans la part personnelle des autres). Armee en 20261027040760.'
 where grundschluessel = 'app:stammdaten';
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz)
select 'app:stammdaten', 'config.write', false, 'W4 27.10.2026 : voir 20261027040750.'
 where not exists (select 1 from public.app_state_lesematrix where grundschluessel = 'app:stammdaten');

-- Mode tables : la fiche entiere pour mitarbeiter.write, le PIN pour config.write seul.
create or replace function public.stammdaten_fichen_lesen(p_refs text[] default null)
returns jsonb
language plpgsql
stable
security definer set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('mitarbeiter.write') then
    raise exception 'Keine Berechtigung — Mitarbeiter-Stammdaten' using errcode = '42501';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', m.id, 'source_key', m.source_key, 'fiche_version', m.fiche_version,
      'name', m.name, 'tel', m.tel, 'email', m.email, 'start_adresse', m.start_adresse, 'geo', m.geo,
      'funktionen', m.funktionen, 'eintritt', m.eintritt, 'austritt', m.austritt, 'aktiv', m.aktiv,
      'gesperrte_funktionen', m.gesperrte_funktionen, 'personalnr', m.personalnr,
      'geburtstag', m.geburtstag, 'sprache', m.sprache, 'vertrag', m.vertrag,
      'steuerklasse', m.steuerklasse, 'notfall_name', m.notfall_name, 'notfall_tel', m.notfall_tel,
      'urlaub_tage', m.urlaub_tage, 'pin', case when public.authorize('config.write') then m.pin end, 'setup_ok', m.setup_ok,
      'weitere', m.weitere, 'getragene_felder', m.getragene_felder))
      from public.mitarbeiter m
     where m.source_key is not null
       and (p_refs is null or m.source_key = any (p_refs))
  ), '[]'::jsonb);
end $$;

