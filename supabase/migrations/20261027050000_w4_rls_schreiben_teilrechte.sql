-- =============================================================================
-- W4 « RLS-Schreiben », phase 2 (27.10.2026) — CHAQUE DOMAINE N'ÉCRIT QUE SA
-- PART D'UNE CLÉ PARTAGÉE
-- =============================================================================
-- BEFUND (phase 1, docs/W4-RLS-SCHREIBEN.md) : la matrice d'écriture
-- (20261016090000) donne, pour une clé, l'UNION des domaines dont les portes
-- l'écrivent. state:fuelreq et state:tankbelegzuordnung sont ouvertes à cinq
-- domaines ; le domaine `dateien` (Postfach) y range teamleiter,
-- einsatzleiter, fuhrpark, verwaltung, lohn : chacun pouvait, par REST,
-- remplacer l'argent de tout le carburant ou la carte entière des Tankbelege.
--
-- MESURÉ DANS LE CODE (chaque porte, son domaine, ce qu'elle change) :
--   kraftstoff           fuelreq entier ; tankbelegzuordnung entière
--   lohn_abzuege         fuelreq.lohnabzuege (statut…) + bewegungen
--                        (lohnabzug, lohnabzug_storno) — kraftstoff/repository.js
--                        lohnabzugBestaetigen/Ablehnen/Stornieren
--   dateien              fuelreq.belege : Beleg direct (Postfach) ajouté ou
--                        mis à la corbeille ; fichier détaché d'un Beleg ;
--                        tankbelegzuordnung : une entrée posée/retirée par geste
--                        (tankbelegMehrfachZuordnen, tankbelegAufheben)
--   tankbeleg_zuordnung  tankbelegzuordnung : une entrée par geste (tankbelegZuordnen)
--   ln                   tankbelegzuordnung : propositions automatiques (validées par
--                        les profils du domaine tankbeleg_zuordnung, qui les couvrent)
--   plan                 (le domaine seul, réglé dans l'app : la permission
--                        baustellen.write irait jusqu'au Teamleiter, que le
--                        domaine plan ne nomme pas) la cascade de suppression d'une Baustelle
--                        (lib/baustelleCascade.js) : retire les entrées qui la
--                        nomment, réindexe baustelleKey/kastenKey/key/schichtKey
--   Trois paires de la matrice ne servent à AUCUNE porte : (fuelreq, ln),
--   (fuelreq, tankbeleg_zuordnung), (tankbelegzuordnung, lohn_abzuege).
--
-- LE GESTE : app_state_teilrecht — pour une clé, une ligne par domaine (et la
-- permission qui lui correspond) avec la règle de SA part, dans la langue des
-- règles de la phase 1 (app_state_ma_pruefen). trg_16_app_state_teilrecht
-- (BEFORE INSERT OR UPDATE) : pour une clé qui a des lignes, une session
-- cliente (hors service_role, hors Mitarbeiter — jugé par trg_15) écrit
-- seulement si UNE ligne qu'elle tient laisse passer le changement. « Tenir »
-- une ligne = son profil Dispo est dans le domaine (app_state_bereich_droles :
-- le réglage Schreibrechte de l'app, surcharge comprise) OU elle porte le
-- droit du domaine `schreiben.<bereich>` (modèle de la Rechte-Einheit,
-- 20261027100000 : chaque domaine de la matrice devient une permission ;
-- authorize = union des rôles). `recht` ne sert qu'aux lignes hors matrice
-- (sicherung : config.write). Aucun nom de rôle ici. Une permission de TABLE
-- (kosten.write…) n'élargit pas la part d'un domaine : la part suit le domaine.
-- Un geste de porte ne touche qu'une part : une ligne suffit à le juger.
--
-- CE QUI NE CHANGE PAS : chaque geste réel d'aujourd'hui, profil par profil
-- (banc d'égalité). Ne change pas non plus : la matrice elle-même (qui juge
-- la CLÉ), et toute clé sans ligne ici.
--
-- LEVIERS :
--   update public.app_state_ma_schalter set teil_scharf = false;      -- phase 2 éteinte
--   update public.app_state_teilrecht set scharf = false where grundschluessel = '<clé>';
--
-- ROLLBACK :
--   drop trigger if exists trg_16_app_state_teilrecht on public.app_state;
--   drop function if exists public.app_state_teilrecht_garde();
--   delete from public.tabellen_klassen where tabelle = 'app_state_teilrecht';
--   drop table if exists public.app_state_teilrecht;
--   alter table public.app_state_ma_schalter drop column if exists teil_scharf;
--   (app_state_ma_pruefen / app_state_ma_eintrag_eigen : rejouer 20261027035900)
-- =============================================================================

alter table public.app_state_ma_schalter add column if not exists teil_scharf boolean not null default true;

create table if not exists public.app_state_teilrecht (
  grundschluessel text not null,
  bereich         text not null,      -- domaine de app_state_schreibmatrix
  recht           text,               -- permission qui vaut le domaine (role_permissions)
  regel           jsonb not null,     -- la part du domaine (langue de app_state_ma_pruefen)
  scharf          boolean not null default true,
  notiz           text,
  primary key (grundschluessel, bereich)
);
alter table public.app_state_teilrecht enable row level security;
revoke all on public.app_state_teilrecht from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_teilrecht', 'referenz',
   'W4 RLS-Schreiben phase 2 (27.10.2026) : la part de chaque domaine dans une cle partagee. Reglage, survit a la sortie d usine.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;

-- La langue des règles gagne quatre mots : 'hat:<champ>' (le champ est posé),
-- 'baustellenbezug' (l'entrée nomme un chantier, comme la cascade le lit),
-- la forme {"form":"oder","regeln":[…]} (l'une suffit) et, pour une carte,
-- {"max":n} (au plus n entrées changées par écriture : un geste de porte
-- change UNE attribution, jamais la carte entière).
create or replace function public.app_state_ma_eintrag_eigen(p_pruef jsonb, p_e jsonb, p_id text, p_name text, p_ctx jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_p     text;
  v_art   text;
  v_feld  text;
  v_wert  text;
  v_f     jsonb;
  v_anf   text;
begin
  if p_pruef is null then return false; end if;
  if jsonb_typeof(p_pruef) = 'array' then
    if jsonb_array_length(p_pruef) = 0 then return false; end if;
    for v_p in select jsonb_array_elements_text(p_pruef) loop
      if not public.app_state_ma_eintrag_eigen(to_jsonb(v_p), p_e, p_id, p_name, p_ctx) then return false; end if;
    end loop;
    return true;
  end if;
  v_p := p_pruef #>> '{}';
  if strpos(v_p, '||') > 0 then
    return exists (select 1 from unnest(string_to_array(v_p, '||')) alt(p)
                    where public.app_state_ma_eintrag_eigen(to_jsonb(btrim(alt.p)), p_e, p_id, p_name, p_ctx));
  end if;
  if v_p = 'immer' then return true; end if;
  if v_p = 'nie' or jsonb_typeof(p_e) is distinct from 'object' then return false; end if;
  v_art  := split_part(v_p, ':', 1);
  v_feld := substr(v_p, length(v_art) + 2);
  if v_art in ('gleich', 'praefixe', 'in', 'wert') then
    v_wert := substr(v_feld, strpos(v_feld, '=') + 1);
    v_feld := split_part(v_feld, '=', 1);
  end if;
  if v_art = 'id' then
    return p_id is not null and btrim(coalesce(p_e ->> v_feld, '')) = p_id;
  elsif v_art = 'name' then
    return p_name is not null and public.app_state_ma_namensschluessel(p_e ->> v_feld) = p_name;
  elsif v_art = 'wert' then
    return coalesce(p_e ->> v_feld, '') = v_wert;
  elsif v_art = 'gleich' then
    if (strpos(v_wert, '{id}') > 0 and p_id is null) or (strpos(v_wert, '{name}') > 0 and p_name is null) then
      return false;
    end if;
    return coalesce(p_e ->> v_feld, '') = replace(replace(v_wert, '{id}', coalesce(p_id, '')), '{name}', coalesce(p_name, ''));
  elsif v_art = 'praefixe' then
    return exists (select 1 from unnest(string_to_array(v_wert, '|')) x(pr)
                    where x.pr <> '' and left(coalesce(p_e ->> v_feld, ''), length(x.pr)) = x.pr);
  elsif v_art = 'in' then
    return coalesce(p_e ->> v_feld, '') = any (string_to_array(v_wert, ','));
  elsif v_art = 'baustellenbezug' then
    -- comme la cascade (baustelleCascade.js remapRefRecord, sammleBaustellenWerte) :
    -- une clé de Kasten/Schicht en tête, ou un nom de chantier à n'importe quelle profondeur
    return coalesce(p_e ->> 'baustelleKey', p_e ->> 'kastenKey', p_e ->> 'key', p_e ->> 'schichtKey', '') <> ''
        or jsonb_path_exists(p_e, '$.**.baustelle') or jsonb_path_exists(p_e, '$.**.bauvorhaben')
        or jsonb_path_exists(p_e, '$.**.baustellen');
  elsif v_art = 'hat' then
    return coalesce(p_e ->> v_feld, '') <> '';
  elsif v_art = 'ohne' then
    return coalesce(p_e ->> v_feld, '') = '';
  elsif v_art = 'ort_team' then
    return (p_e -> 'ort' ->> 'bi') ~ '^\d+$' and (p_e -> 'ort' ->> 'd') ~ '^\d+$'
       and public.app_state_ma_zelle_eigen(p_e -> 'ort' ->> 'weekTag', (p_e -> 'ort' ->> 'bi')::int,
                                           (p_e -> 'ort' ->> 'd')::int, null, p_id, p_name);
  elsif v_art = 'fuelreq_tx' then
    if p_id is null or coalesce(p_e ->> v_feld, '') = '' then return false; end if;
    v_f := p_ctx -> 'neu';
    if jsonb_typeof(v_f -> 'transaktionen') is distinct from 'array' then
      begin
        select s.value::jsonb into v_f from public.app_state s where s.key = 'state:fuelreq';
      exception when others then return false;
      end;
    end if;
    select t ->> 'anfrageId' into v_anf
      from jsonb_array_elements(case when jsonb_typeof(v_f -> 'transaktionen') = 'array' then v_f -> 'transaktionen' else '[]'::jsonb end) t
     where t ->> 'id' = p_e ->> v_feld limit 1;
    if v_anf is null then return false; end if;
    return exists (select 1
      from jsonb_array_elements(case when jsonb_typeof(v_f -> 'anfragen') = 'array' then v_f -> 'anfragen' else '[]'::jsonb end) a
     where a ->> 'id' = v_anf and btrim(coalesce(a ->> 'maId', '')) = p_id);
  end if;
  return false;
end $function$;

create or replace function public.app_state_ma_pruefen(p_regel jsonb, p_alt jsonb, p_neu jsonb, p_id text, p_name text, p_ctx jsonb)
returns text
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_form text := coalesce(p_regel ->> 'form', 'gleich');
  v_alt  jsonb := case when p_alt = 'null'::jsonb then null else p_alt end;
  v_neu  jsonb := case when p_neu = 'null'::jsonb then null else p_neu end;
  v_k    text;
  v_a    jsonb;
  v_b    jsonb;
  v_r    text;
  v_idf  text;
  v_ok   boolean;
  v_wer  text;
  v_wegn int;
  v_r2   jsonb;
  v_zahl int := 0;
begin
  if v_alt is not distinct from v_neu then return null; end if;
  if public.app_state_ma_leer(v_alt) and public.app_state_ma_leer(v_neu) then return null; end if;

  if v_form = 'frei' then
    return null;
  elsif v_form = 'gleich' then
    return 'dieser Teil wird hier nicht verändert';
  elsif v_form = 'weg' then
    if public.app_state_ma_leer(v_neu) then return null; end if;
    return 'dieser Teil wird hier nur entfernt';
  elsif v_form = 'selbst' then
    if p_id is not null and ((v_neu #>> '{}') = p_id or (v_neu is null and (v_alt #>> '{}') = p_id)) then
      return null;
    end if;
    return 'nur die eigene Kennung wird gesetzt oder entfernt';
  elsif v_form = 'wert_in' then
    if exists (select 1 from jsonb_array_elements(coalesce(p_regel -> 'werte', '[]'::jsonb)) w(x)
                where w.x = coalesce(v_neu, 'null'::jsonb)) then
      return null;
    end if;
    return 'dieser Wert ist hier nicht erlaubt';

  elsif v_form = 'oder' then
    for v_r2 in select x from jsonb_array_elements(coalesce(p_regel -> 'regeln', '[]'::jsonb)) x loop
      v_r := public.app_state_ma_pruefen(v_r2, v_alt, v_neu, p_id, p_name, p_ctx);
      if v_r is null then return null; end if;
    end loop;
    return coalesce(v_r, 'keine Regel passt');

  elsif v_form = 'objekt' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'object') or (v_neu is not null and jsonb_typeof(v_neu) <> 'object') then
      return 'unerwartete Form';
    end if;
    for v_k in select k from (select jsonb_object_keys(coalesce(v_alt, '{}'::jsonb)) k
                              union select jsonb_object_keys(coalesce(v_neu, '{}'::jsonb))) x loop
      v_r := public.app_state_ma_pruefen(coalesce(p_regel -> 'teile' -> v_k, p_regel -> 'rest', '{"form":"gleich"}'::jsonb),
               v_alt -> v_k, v_neu -> v_k, p_id, p_name, p_ctx);
      if v_r is not null then return v_k || ': ' || v_r; end if;
    end loop;
    return null;

  elsif v_form = 'liste' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'array') or (v_neu is not null and jsonb_typeof(v_neu) <> 'array') then
      return 'unerwartete Form';
    end if;
    v_idf := coalesce(p_regel ->> 'id', 'id');
    for v_k, v_a, v_b in
      with a as (select distinct on (k) k, e from (
                   select case when jsonb_typeof(e) = 'object' and coalesce(e ->> v_idf, '') <> ''
                               then 'i:' || (e ->> v_idf) else 'h:' || md5(e::text) end k, e
                     from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) e) x),
           b as (select distinct on (k) k, e from (
                   select case when jsonb_typeof(e) = 'object' and coalesce(e ->> v_idf, '') <> ''
                               then 'i:' || (e ->> v_idf) else 'h:' || md5(e::text) end k, e
                     from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) e) x)
      select coalesce(a.k, b.k), a.e, b.e from a full join b on a.k = b.k
       where a.e is distinct from b.e
    loop
      -- une entrée AJOUTÉE
      if v_a is null then
        if coalesce((p_regel ->> 'kein_neu')::boolean, false) then
          return 'neuer Eintrag wird hier nicht angelegt';
        end if;
        if public.app_state_ma_eintrag_eigen(case when p_regel ? 'neu' then p_regel -> 'neu' else p_regel -> 'eigen' end,
                                             v_b, p_id, p_name, p_ctx) then
          continue;
        end if;
        return 'neuer Eintrag gehört nicht zum eigenen Bereich';
      end if;
      -- une entrée RETIRÉE
      if v_b is null then
        if not coalesce((p_regel ->> 'kein_weg')::boolean, false)
           and public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx) then
          continue;
        end if;
        if public.app_state_ma_eintrag_eigen(p_regel -> 'weg', v_a, p_id, p_name, p_ctx) then continue; end if;
        if p_regel ? 'kappen' and jsonb_array_length(coalesce(v_neu, '[]'::jsonb)) >= (p_regel ->> 'kappen')::int then
          continue;
        end if;
        return 'fremder Eintrag wird nicht entfernt';
      end if;
      -- une entrée MODIFIÉE
      v_ok := not coalesce((p_regel ->> 'nur_neu')::boolean, false)
          and public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx)
          and public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx);
      if v_ok then
        if not (p_regel ? 'eigen_regel') then continue; end if;
        v_r := public.app_state_ma_pruefen(p_regel -> 'eigen_regel', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'eigener Eintrag ' || substr(v_k, 3) || ': ' || v_r;
      end if;
      if p_regel ? 'fremd'
         and (not (p_regel ? 'fremd_wenn')
              or (public.app_state_ma_eintrag_eigen(p_regel -> 'fremd_wenn', v_a, p_id, p_name, p_ctx)
                  and public.app_state_ma_eintrag_eigen(p_regel -> 'fremd_wenn', v_b, p_id, p_name, p_ctx))) then
        v_r := public.app_state_ma_pruefen(p_regel -> 'fremd', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'Eintrag ' || substr(v_k, 3) || ': ' || v_r;
      end if;
      return 'fremder Eintrag wird nicht verändert';
    end loop;
    return null;

  elsif v_form = 'karte' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'object') or (v_neu is not null and jsonb_typeof(v_neu) <> 'object') then
      return 'unerwartete Form';
    end if;
    if coalesce((p_regel ->> 'norm')::boolean, false) then
      v_alt := public.app_state_ma_karte_norm(v_alt);
      v_neu := public.app_state_ma_karte_norm(v_neu);
    end if;
    for v_k in select k from (select jsonb_object_keys(coalesce(v_alt, '{}'::jsonb)) k
                              union select jsonb_object_keys(coalesce(v_neu, '{}'::jsonb))) x loop
      v_a := case when v_alt -> v_k = 'null'::jsonb then null else v_alt -> v_k end;
      v_b := case when v_neu -> v_k = 'null'::jsonb then null else v_neu -> v_k end;
      continue when v_a is not distinct from v_b;
      v_zahl := v_zahl + 1;
      if p_regel ? 'max' and v_zahl > (p_regel ->> 'max')::int then
        return 'höchstens ' || (p_regel ->> 'max') || ' Eintrag/Einträge je Schreibvorgang';
      end if;
      if coalesce((p_regel ->> 'beide')::boolean, false) then
        if public.app_state_ma_schluessel_eigen(p_regel ->> 'schluessel', v_k, p_id, p_name, p_ctx)
           and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx)) then
          continue;
        end if;
      else
        if p_regel ? 'schluessel'
           and public.app_state_ma_schluessel_eigen(p_regel ->> 'schluessel', v_k, p_id, p_name, p_ctx) then
          continue;
        end if;
        if p_regel ? 'eigen'
           and (v_a is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_a, p_id, p_name, p_ctx))
           and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', v_b, p_id, p_name, p_ctx)) then
          continue;
        end if;
      end if;
      if p_regel ? 'wert'
         and (not (p_regel ? 'wert_wenn')
              or ((v_a is null or public.app_state_ma_eintrag_eigen(p_regel -> 'wert_wenn', v_a, p_id, p_name, p_ctx))
                  and (v_b is null or public.app_state_ma_eintrag_eigen(p_regel -> 'wert_wenn', v_b, p_id, p_name, p_ctx)))) then
        v_r := public.app_state_ma_pruefen(p_regel -> 'wert', v_a, v_b, p_id, p_name, p_ctx);
        if v_r is null then continue; end if;
        return 'Eintrag ' || v_k || ': ' || v_r;
      end if;
      return 'fremder Eintrag ' || v_k || ' wird nicht verändert';
    end loop;
    return null;

  elsif v_form = 'menge' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'array') or (v_neu is not null and jsonb_typeof(v_neu) <> 'array') then
      return 'unerwartete Form';
    end if;
    v_wer := case when p_regel ->> 'wer' = 'name' then p_name else p_id end;
    if exists (select 1 from (
                 (select e from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) e
                  except select e from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) e)
                 union
                 (select e from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) e
                  except select e from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) e)) d
                where v_wer is null
                   or (case when p_regel ->> 'wer' = 'name' then public.app_state_ma_namensschluessel(d.e #>> '{}')
                            else btrim(coalesce(d.e #>> '{}', '')) end) is distinct from v_wer) then
      return 'nur der eigene Name/die eigene Kennung wird gesetzt oder entfernt';
    end if;
    return null;

  elsif v_form = 'anhaengen' then
    if (v_alt is not null and jsonb_typeof(v_alt) <> 'array') or (v_neu is not null and jsonb_typeof(v_neu) <> 'array') then
      return 'unerwartete Form';
    end if;
    -- ce qui disparaît : seulement les plus anciennes (un préfixe)
    select count(*) into v_wegn
      from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e)
     where not exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e) where b.e = a.e);
    if v_wegn > 0 then
      if not coalesce((p_regel ->> 'prefix_weg')::boolean, false)
         or exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) with ordinality a(e, nr)
                     where a.nr > v_wegn
                       and not exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e) where b.e = a.e)) then
        return 'bestehende Einträge werden nicht entfernt';
      end if;
    end if;
    -- une entrée qui revient sous la même id avec un autre contenu : réécrite
    if exists (select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e)
                where jsonb_typeof(b.e) = 'object' and coalesce(b.e ->> 'id', '') <> ''
                  and not exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e) where a.e = b.e)
                  and exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e)
                               where jsonb_typeof(a.e) = 'object' and a.e ->> 'id' = b.e ->> 'id')) then
      return 'bestehende Einträge werden nicht umgeschrieben';
    end if;
    if p_regel ? 'eigen' and exists (
         select 1 from jsonb_array_elements(coalesce(v_neu, '[]'::jsonb)) b(e)
          where not exists (select 1 from jsonb_array_elements(coalesce(v_alt, '[]'::jsonb)) a(e) where a.e = b.e)
            and not public.app_state_ma_eintrag_eigen(p_regel -> 'eigen', b.e, p_id, p_name, p_ctx)) then
      return 'neuer Eintrag gehört nicht zum eigenen Bereich';
    end if;
    return null;
  end if;
  return 'unbekannte Regel';
end $function$;

-- 'ohne_praefix:<modèle>' : la clé de carte NE commence PAS par le modèle.
create or replace function public.app_state_ma_schluessel_eigen(p_pruef text, p_k text, p_id text, p_name text, p_ctx jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_art    text := split_part(p_pruef, ':', 1);
  v_modell text := substr(p_pruef, length(split_part(p_pruef, ':', 1)) + 2);
  v_teile  text[];
  v_n      int;
begin
  if p_k is null or p_pruef is null then return false; end if;
  if v_art in ('gleich', 'praefix', 'ohne_praefix', 'endet') then
    if (strpos(v_modell, '{id}') > 0 and p_id is null) or (strpos(v_modell, '{name}') > 0 and p_name is null) then
      return false;
    end if;
    v_modell := replace(replace(v_modell, '{id}', coalesce(p_id, '')), '{name}', coalesce(p_name, ''));
    if v_art = 'gleich'  then return p_k = v_modell; end if;
    if v_art = 'praefix' then return left(p_k, length(v_modell)) = v_modell; end if;
    if v_art = 'ohne_praefix' then return left(p_k, length(v_modell)) <> v_modell; end if;
    -- conf/conf2 : « <tag>_<nom> », le nom comparé comme namensSchluessel
    return length(p_k) > length(v_modell)
       and public.app_state_ma_namensschluessel(substr(p_k, strpos(p_k, '_') + 1)) = substr(v_modell, 2)
       and left(v_modell, 1) = '_';
  elsif v_art in ('schicht', 'schicht_team') then
    v_teile := string_to_array(p_k, '_');
    v_n := coalesce(array_length(v_teile, 1), 0);
    if v_n < 4 or v_teile[v_n] !~ '^\d+$' or v_teile[v_n - 1] !~ '^\d+$' or v_teile[v_n - 2] !~ '^\d+$' then
      return false;
    end if;
    return public.app_state_ma_zelle_eigen(array_to_string(v_teile[1:v_n - 3], '_'),
             v_teile[v_n - 2]::int, v_teile[v_n - 1]::int,
             case when v_art = 'schicht' then v_teile[v_n]::int end, p_id, p_name);
  elsif v_art = 'blocktag' then
    v_teile := string_to_array(p_k, '|');
    if coalesce(array_length(v_teile, 1), 0) <> 3 or v_teile[2] !~ '^\d+$' or v_teile[3] !~ '^\d+$' then
      return false;
    end if;
    return public.app_state_ma_zelle_eigen(v_teile[1], v_teile[2]::int, v_teile[3]::int, null, p_id, p_name);
  elsif v_art = 'tankbeleg' then
    return public.app_state_ma_tankbeleg_eigen(p_k, p_id, null);
  end if;
  return false;
end $function$;

-- -----------------------------------------------------------------------------
-- LE DÉCLENCHEUR de la phase 2. Après trg_15 (Mitarbeiter), avant trg_20.
-- -----------------------------------------------------------------------------
create or replace function public.app_state_teilrecht_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims   text := coalesce(current_setting('request.jwt.claims', true), '');
  v_gk       text;
  v_drole    text;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_r        record;
  v_grund    text;
  v_gruende  text := '';
  v_gehalten boolean := false;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_gk := public.app_state_grundschluessel(new.key);
  if not exists (select 1 from public.app_state_teilrecht t where t.grundschluessel = v_gk and t.scharf) then
    return new;
  end if;
  if not coalesce((select s.teil_scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
  -- le Mitarbeiter est jugé par trg_15, entrée par entrée
  if public.app_state_ma_sitzung() then return new; end if;

  v_alt_text := case when tg_op = 'UPDATE' then old.value
                     else (select s.value from public.app_state s where s.key = new.key) end;
  begin
    v_alt := v_alt_text::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Speicher ist nicht lesbar, es wird nichts geschrieben'
      using errcode = '42501';
  end;
  if v_alt = 'null'::jsonb then v_alt := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;
  if v_alt is not distinct from v_neu then return new; end if;

  v_drole := public.app_state_drole();
  if v_drole is not null and not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
    v_drole := null;
  end if;
  for v_r in
    select t.bereich, t.regel from public.app_state_teilrecht t
     where t.grundschluessel = v_gk and t.scharf
       and ((v_drole is not null and v_drole = any (public.app_state_bereich_droles(t.bereich)))
            or public.authorize('schreiben.' || t.bereich)
            or (t.recht is not null and public.authorize(t.recht)))
     order by t.bereich
  loop
    v_gehalten := true;
    v_grund := public.app_state_ma_pruefen(v_r.regel, v_alt, v_neu, null, null,
                 jsonb_build_object('key', v_gk, 'neu', v_neu));
    if v_grund is null then return new; end if;
    v_gruende := v_gruende || case when v_gruende = '' then '' else ' / ' end || v_r.bereich || ': ' || v_grund;
  end loop;
  if not v_gehalten then
    -- hors session Dispo (aucun profil de la Disposition) et sans permission
    -- nommée qui tienne une part : la base se tait, comme la matrice
    -- (app_state_matrix_urteil, torwache.js:71-77).
    if v_drole is null then return new; end if;
    raise exception 'Keine Berechtigung — kein Schreibbereich für %', v_gk using errcode = '42501';
  end if;
  raise exception 'Keine Berechtigung — dieser Teil von % gehört nicht zum eigenen Schreibbereich (%)', v_gk, v_gruende
    using errcode = '42501';
end $function$;

drop trigger if exists trg_16_app_state_teilrecht on public.app_state;
create trigger trg_16_app_state_teilrecht
  before insert or update on public.app_state
  for each row execute function public.app_state_teilrecht_garde();

revoke all on function public.app_state_teilrecht_garde() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- LES PARTS. La cascade (plan) : retirer une entrée qui nomme un chantier, ou
-- en réindexer les clés — jamais un montant, jamais une entrée sans chantier.
-- -----------------------------------------------------------------------------
insert into public.app_state_teilrecht (grundschluessel, bereich, recht, regel, notiz) values
('state:fuelreq', 'kraftstoff', null,
 '{"form":"frei"}',
 'Le Kraftstoff-Management : toute la cle (demandes, transactions, Belege, mouvements, comptes, retenues proposees).'),
('state:fuelreq', 'lohn_abzuege', null,
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "lohnabzuege":{"form":"liste","kein_neu":true,"kein_weg":true,"fremd":{"form":"objekt","rest":{"form":"frei"},"teile":{"id":{"form":"gleich"},"maId":{"form":"gleich"}}}},
   "bewegungen":{"form":"liste","nur_neu":true,"kein_weg":true,"neu":"in:grund=lohnabzug,lohnabzug_storno"}}}',
 'La paie : confirmer/refuser/annuler une retenue proposee, et son mouvement (lohnabzugBestaetigen/Ablehnen/Stornieren).'),
('state:fuelreq', 'dateien', null,
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "belege":{"form":"oder","regeln":[
     {"form":"liste","kein_weg":true,"neu":["wert:direkt=true","ohne:transaktionId"],
      "fremd_wenn":"wert:direkt=true",
      "fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{"geloescht":{"form":"frei"},"deletedAt":{"form":"frei"},"geloeschtVon":{"form":"frei"},"loeschGrund":{"form":"frei"},"zuordnungPapierkorb":{"form":"frei"}}}},
     {"form":"liste","kein_neu":true,"kein_weg":true,
      "fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{"dateiId":{"form":"weg"},"dateiGeloescht":{"form":"frei"},"dateiPapierkorb":{"form":"frei"}}}}]}}}',
 'Le Postfach : Beleg direct (sans transaction) depose ou mis a la corbeille ; fichier detache d un Beleg (tankbelegDirektAnlegen/Loeschen, tankbelegDateiLoeschen).'),
('state:fuelreq', 'plan', null,
 '{"form":"objekt","teile":{
   "anfragen":{"$ref":"kaskade"},"transaktionen":{"$ref":"kaskade"},"belege":{"$ref":"kaskade"},"bewegungen":{"$ref":"kaskade"},
   "chats":{"$ref":"kaskade"},"rueckzahlungen":{"$ref":"kaskade"},"lohnabzuege":{"$ref":"kaskade"},"belegverluste":{"$ref":"kaskade"}},
   "rest":{"form":"gleich"}}',
 'La cascade de suppression d une Baustelle (baustelleSidecarsLoeschen) : retirer ce qui la nomme, reindexer les cles.'),
('state:tankbelegzuordnung', 'kraftstoff', null,
 '{"form":"frei"}',
 'Le Kraftstoff-Management : la carte entiere (attribution du MA, propositions, corbeille).'),
('state:tankbelegzuordnung', 'tankbeleg_zuordnung', null,
 '{"form":"karte","max":1,"wert":{"form":"frei"}}',
 'LN-Management : une attribution par geste (tankbelegZuordnen, Freigeben, Verwerfen).'),
('state:tankbelegzuordnung', 'dateien', null,
 '{"form":"karte","max":1,"wert":{"form":"frei"}}',
 'Le Postfach : une attribution posee ou retiree par geste (tankbelegMehrfachZuordnen, tankbelegAufheben).'),
('state:tankbelegzuordnung', 'plan', null,
 '{"form":"karte","wert":{"form":"oder","regeln":[
   {"form":"objekt","rest":{"form":"gleich"},"teile":{"baustelleKey":{"form":"frei"},"kastenKey":{"form":"frei"},"key":{"form":"frei"},"schichtKey":{"form":"frei"}}},
   {"form":"weg"}]}}',
 'La cascade de suppression d une Baustelle : retirer ou reindexer une attribution.')
on conflict (grundschluessel, bereich) do update
  set recht = excluded.recht, regel = excluded.regel, notiz = excluded.notiz;

-- la règle de cascade d'une liste, posée à la place de chaque {"$ref":"kaskade"}
update public.app_state_teilrecht
   set regel = replace(regel::text, '{"$ref": "kaskade"}',
     '{"form":"liste","kein_neu":true,"weg":"baustellenbezug","fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{"baustelleKey":{"form":"frei"},"kastenKey":{"form":"frei"},"key":{"form":"frei"},"schichtKey":{"form":"frei"}}}}')::jsonb
 where regel::text like '%"$ref": "kaskade"%';

-- -----------------------------------------------------------------------------
-- 2b — LES AUTRES CLÉS PARTAGÉES dont la part de chaque domaine se lit
-- (inventaire : docs/W4-RLS-SCHREIBEN.md). Pour chacune, la restauration de
-- sauvegarde et la sortie d'usine (config.write : Geschäftsführung,
-- Administrator) gardent la clé entière.
-- Pas ici, et dit : app:stammdaten, state:antraege, state:qualis, state:ln,
-- state:rechnungzuordnung — des écrans historiques sans porte y réécrivent la
-- valeur ENTIÈRE pour plusieurs profils ; une part par domaine n'y existe pas.
-- -----------------------------------------------------------------------------
insert into public.app_state_teilrecht (grundschluessel, bereich, recht, regel, notiz) values
('state:dokumentationen', 'dokumentation', null,
 '{"form":"objekt","rest":{"form":"weg"},"teile":{
   "eintraege":{"form":"liste","nur_neu":true,"neu":"immer","kein_weg":true,"weg":"ohne:id"},
   "zaehler":{"form":"karte","schluessel":"ohne_praefix:akte|"}}}',
 'Archiver un document (archivieren) : une entree ajoutee, son compteur ; normArchiv retire le reste.'),
('state:dokumentationen', 'projekte', null,
 '{"form":"objekt","rest":{"form":"weg"},"teile":{
   "eintraege":{"form":"liste","kein_neu":true,"kein_weg":true,"weg":"ohne:id"},
   "zaehler":{"form":"karte","schluessel":"praefix:akte|"}}}',
 'Les Akten (akteZaehlerSchreiben) : seulement les compteurs akte|*.'),
('state:dokumentationen', 'sicherung', 'config.write', '{"form":"frei"}',
 'Restauration / sortie d usine.'),

('state:lnklaerung', 'ln', null, '{"form":"frei"}',
 'LN-Management : poser une question, trancher (fragen, abschliessen).'),
('state:lnklaerung', 'durchfuehrung', null,
 '{"form":"liste","kein_neu":true,"kein_weg":true,"fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "antwort":{"form":"frei"},"antwortVon":{"form":"frei"},"antwortTs":{"form":"frei"},
   "status":{"form":"wert_in","werte":["beantwortet"]}}}}',
 'L Einsatzleitung repond a une question (antworten), et rien d autre.'),
('state:lnklaerung', 'plan', null,
 '{"form":"liste","kein_neu":true,"weg":"immer","fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "ref":{"form":"objekt","rest":{"form":"gleich"},"teile":{"bi":{"form":"frei"}}}}}}',
 'Cascade de Baustelle : retirer une question, reindexer ref.bi.'),
('state:lnklaerung', 'sicherung', 'config.write', '{"form":"frei"}',
 'Restauration / sortie d usine.'),

('state:nichtkonformitaeten', 'nichtkonformitaet', null,
 '{"form":"liste","kein_neu":true,"kein_weg":true,"weg":"ohne:id","fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "bewertung":{"form":"frei"},"ursache":{"form":"frei"},"wirksamkeit":{"form":"frei"},"erklaerungen":{"form":"frei"}}}}',
 'QM : bewerten, ursacheFesthalten, wirksamkeitPruefen, erklaerungAnfordern/Zurueckziehen.'),
('state:nichtkonformitaeten', 'nichtkonformitaet_melden', null,
 '{"form":"liste","neu":"immer","kein_weg":true,"weg":"ohne:id","fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "erklaerungen":{"form":"liste","kein_neu":true,"kein_weg":true,"fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
     "antwort":{"form":"frei"},"antwortAm":{"form":"frei"}}}}}}}',
 'Signaler (erfassen) ; repondre a une explication demandee (erklaerungAbgeben).'),
('state:nichtkonformitaeten', 'nichtkonformitaet_massnahme', null,
 '{"form":"liste","kein_neu":true,"kein_weg":true,"weg":"ohne:id","fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "sofortmassnahme":{"form":"frei"},"massnahmen":{"form":"frei"}}}}',
 'Mesures : sofortmassnahme, massnahmeHinzufuegen/Zurueckziehen, korrekturMelden.'),
('state:nichtkonformitaeten', 'nichtkonformitaet_abschluss', null,
 '{"form":"liste","kein_neu":true,"kein_weg":true,"weg":"ohne:id","fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "abschluss":{"form":"frei"},"wirksamkeit":{"form":"frei"}}}}',
 'Cloture : schliessen, wiedereroeffnen.'),
('state:nichtkonformitaeten', 'sicherung', 'config.write', '{"form":"frei"}',
 'Restauration / sortie d usine.'),

('state:statistik', 'kosten', null, '{"form":"frei"}',
 'Statistik : modele de couts, attributions, couts propres, corbeille.'),
('state:statistik', 'verwaltung', null,
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{"zuordnungen":{"form":"karte","max":1,"wert":{"form":"frei"}}}}',
 'Verwaltung : retirer/remettre l attribution d un cout qu elle supprime (kostenLoeschen, kostenWiederherstellen).'),
('state:statistik', 'plan', null,
 '{"form":"objekt","rest":{"form":"gleich"},"teile":{
   "eigeneKosten":{"form":"liste","kein_neu":true,"weg":"immer"},
   "zuordnungen":{"form":"karte","wert":{"form":"weg"}}}}',
 'Cascade de Baustelle : retirer les couts et attributions du chantier.'),
('state:statistik', 'sicherung', 'config.write', '{"form":"frei"}',
 'Restauration / sortie d usine.'),

('state:warueck', 'bestaetigung', null, '{"form":"frei"}',
 'Retours WhatsApp : erfassen, zuruecknehmen, validieren, verwerfen.'),
('state:warueck', 'plan', null,
 '{"form":"liste","kein_neu":true,"weg":"immer"}',
 'Cascade de Baustelle : retirer les retours de la semaine/du chantier.'),
('state:warueck', 'sicherung', 'config.write', '{"form":"frei"}',
 'Restauration / sortie d usine.')
on conflict (grundschluessel, bereich) do update
  set recht = excluded.recht, regel = excluded.regel, notiz = excluded.notiz;

-- CORRECTION de la règle du Mitarbeiter (20261027035900) : `erklaerungen`
-- d'une Nichtkonformität est une LISTE (src/lib/audit/nichtkonformitaeten.js
-- :859, `erklaerungen: [...liste(n.erklaerungen), e]`), pas une carte. La
-- règle de la phase 1 la lisait comme une carte : la réponse du MA à SA
-- question (erklaerungAbgeben) tombait en « unerwartete Form ».
update public.app_state_ma_schreibregel
   set regel = '{"form":"liste","kein_weg":true,"neu":["name:erfasstVon","in:erfasstRolle=mitarbeiter"],"weg":"ohne:id","fremd_wenn":"immer",
     "fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{"erklaerungen":{"form":"liste","kein_neu":true,"kein_weg":true,
       "fremd_wenn":"id:maId||name:name","fremd":{"form":"objekt","rest":{"form":"gleich"},"teile":{"antwort":{"form":"frei"},"antwortAm":{"form":"frei"}}}}}}}'
 where muster = 'state:nichtkonformitaeten';
