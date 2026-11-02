-- =============================================================================
-- Release 3.1 (27.10.2026) — LE REGISTRE DU DATENCENTER APRÈS LE BELEG DU MA
-- =============================================================================
-- BEFUND (Deploy-Agent, staging 3.1, MA m06, « Tankbeleg fehlt > Foto + Betrag
-- > Beleg senden ») : PATCH state:dokumentregister → 403 42501, 2× par Beleg.
-- Cause, dans le code : modules/datencenter/registerNachfuehrung.js écoute
-- `aufSchreiben` ; l'écriture de state:fuelreq par le MA rejoue le semis du
-- domaine tankbelege DANS SON NAVIGATEUR (registerSaat.js → registerRepository
-- ablegenViele puis zeigerSetzenViele) : il réécrit la liste ENTIÈRE du
-- registre — les fiches existantes renormalisées, plus la fiche neuve de son
-- Beleg (versionen[].dateien[].dateiId = le file:<id> qu'il vient de déposer).
-- trg_15 n'avait pas de règle pour ces deux clés (unbekannt_sperren).
--
-- DÉCISION (Koordinator) : le registre doit recevoir la pièce du MA. Règle,
-- au modèle de tankbelegzuordnung, en PROJECTION (comme 'dokumente') :
--  · state:dokumentregister : la liste stockée reste telle quelle ; une fiche
--    dont la `wurzel` est NEUVE entre si elle porte au moins un fichier et que
--    CHAQUE fichier est un dépôt de ce compte (app_state_ma_dateiautor).
--    Toute autre différence (fiche étrangère changée, retirée, fiche neuve
--    sans fichier à lui) est IGNORÉE, sans 403 : le MA ne lit qu'une part de
--    state:fuelreq, son semis ne doit rien défaire.
--  · state:dokumentregister_zeiger : idem, un lien NEUF (par `id`) entre si sa
--    `wurzel` est une fiche du registre stocké dont tous les fichiers sont à
--    lui. Les liens existants restent intacts.
--
-- ROLLBACK : delete from public.app_state_ma_schreibregel
--             where muster in ('state:dokumentregister', 'state:dokumentregister_zeiger');
--   (la clé retombe sur unbekannt_sperren : 403 comme avant).
-- =============================================================================

-- Une fiche est au MA si elle a des fichiers et qu'il les a tous déposés.
create or replace function public.app_state_ma_fiche_eigen(p_fiche jsonb)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  with d as (
    select btrim(coalesce(x ->> 'dateiId', '')) as id
      from jsonb_array_elements(case when jsonb_typeof(p_fiche -> 'versionen') = 'array' then p_fiche -> 'versionen' else '[]'::jsonb end) v,
           jsonb_array_elements(case when jsonb_typeof(v -> 'dateien') = 'array' then v -> 'dateien' else '[]'::jsonb end) x
  )
  select auth.uid() is not null
     and exists (select 1 from d)
     and not exists (
       select 1 from d
        where d.id = ''
           or not exists (select 1 from public.app_state_ma_dateiautor a
                           where a.profil = auth.uid()
                             and a.key in (d.id, 'file:' || d.id, 'demo:' || d.id, 'demo:file:' || d.id)));
$function$;

create or replace function public.app_state_ma_register(p_alt jsonb, p_neu jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_alt jsonb := case when jsonb_typeof(p_alt) = 'array' then p_alt else '[]'::jsonb end;
  v_dazu jsonb;
begin
  if jsonb_typeof(p_neu) is distinct from 'array' then
    return jsonb_build_object('grund', 'das Register ist nicht in der erwarteten Form');
  end if;
  select coalesce(jsonb_agg(b order by nr), '[]'::jsonb) into v_dazu
    from jsonb_array_elements(p_neu) with ordinality y(b, nr)
   where jsonb_typeof(b) = 'object'
     and btrim(coalesce(b ->> 'wurzel', '')) <> ''
     and not exists (select 1 from jsonb_array_elements(v_alt) a where a ->> 'wurzel' = b ->> 'wurzel')
     and public.app_state_ma_fiche_eigen(b);
  return jsonb_build_object('wert', v_alt || v_dazu);
end $function$;

create or replace function public.app_state_ma_register_zeiger(p_alt jsonb, p_neu jsonb, p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_alt jsonb := case when jsonb_typeof(p_alt) = 'array' then p_alt else '[]'::jsonb end;
  v_reg_text text;
  v_reg jsonb;
  v_dazu jsonb;
begin
  if jsonb_typeof(p_neu) is distinct from 'array' then
    return jsonb_build_object('grund', 'die Zeiger sind nicht in der erwarteten Form');
  end if;
  select s.value into v_reg_text from public.app_state s
   where s.key = (case when p_key like 'demo:%' then 'demo:' else '' end) || 'state:dokumentregister';
  begin v_reg := v_reg_text::jsonb; exception when others then v_reg := null; end;
  if jsonb_typeof(v_reg) is distinct from 'array' then v_reg := '[]'::jsonb; end if;
  select coalesce(jsonb_agg(b order by nr), '[]'::jsonb) into v_dazu
    from jsonb_array_elements(p_neu) with ordinality y(b, nr)
   where jsonb_typeof(b) = 'object'
     and btrim(coalesce(b ->> 'id', '')) <> ''
     and not exists (select 1 from jsonb_array_elements(v_alt) a where a ->> 'id' = b ->> 'id')
     and exists (select 1 from jsonb_array_elements(v_reg) f
                  where f ->> 'wurzel' = b ->> 'wurzel' and public.app_state_ma_fiche_eigen(f));
  return jsonb_build_object('wert', v_alt || v_dazu);
end $function$;

revoke all on function public.app_state_ma_fiche_eigen(jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_register(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_ma_register_zeiger(jsonb, jsonb, text) from public, anon, authenticated;

-- La garde de 20261027035900, à l'identique, sauf l'aiguillage des deux formes.
create or replace function public.app_state_ma_eigene_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_schalter record;
  v_gk       text;
  v_regel    record;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_akte     record;
  v_grund    text;
  v_form     text;
  v_proj     jsonb;
begin
  if not public.app_state_ma_sitzung() then return new; end if;
  select s.scharf, s.unbekannt_sperren into v_schalter from public.app_state_ma_schalter s limit 1;
  if not coalesce(v_schalter.scharf, false) then return new; end if;

  if tg_op = 'UPDATE' and new.key is distinct from old.key then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto benennt keinen Speicher um'
      using errcode = '42501';
  end if;
  -- La version est le verrou du compare-and-swap de tous les postes : seuls
  -- « inchangée » et « +1 » sont une réponse (même règle que trg_20).
  if (tg_op = 'UPDATE' and new.version is distinct from old.version
      and new.version is distinct from old.version + 1)
     or (tg_op = 'INSERT' and coalesce(new.version, 0) > 1) then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto verstellt die Version nicht'
      using errcode = '42501';
  end if;

  v_gk := public.app_state_grundschluessel(new.key);
  select r.muster, r.regel, r.scharf into v_regel
    from public.app_state_ma_schreibregel r
   where r.muster = v_gk
      or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))
   order by (r.muster = v_gk) desc, length(r.muster) desc
   limit 1;
  if v_regel.muster is null then
    if coalesce(v_schalter.unbekannt_sperren, true) then
      raise exception 'Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht (%)', v_gk
        using errcode = '42501';
    end if;
    return new;
  end if;
  if not v_regel.scharf then return new; end if;

  -- UPSERT : en INSERT, `old` est vide alors que la ligne existe peut-être
  -- (piège mesuré au banc de S35) : on relit la ligne.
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

  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_form := v_regel.regel ->> 'form';

  if v_form = 'ganz' then
    if not public.app_state_ma_schluessel_eigen(v_regel.regel ->> 'schluessel', v_gk, v_akte.ma_id, v_akte.ma_name, null) then
      v_grund := 'fremder Speicher';
    end if;
  elsif v_form = 'datei' then
    v_grund := public.app_state_ma_datei(new.key, v_alt_text is null, v_akte.ma_id, v_akte.ma_name);
  elsif v_form in ('stammdaten', 'plan_woche', 'dokumente', 'register', 'register_zeiger') then
    v_proj := case v_form
      when 'stammdaten' then public.app_state_ma_stammdaten(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      when 'plan_woche' then public.app_state_ma_plan_woche(v_gk, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name)
      -- 27.10.2026 (R3.1) : le registre du Datencenter, ses propres pièces seulement.
      when 'register' then public.app_state_ma_register(v_alt, v_neu)
      when 'register_zeiger' then public.app_state_ma_register_zeiger(v_alt, v_neu, new.key)
      else public.app_state_ma_dokumente(v_alt, v_neu, v_akte.ma_id, v_akte.ma_name) end;
    v_grund := v_proj ->> 'grund';
    if v_grund is null then new.value := (v_proj -> 'wert')::text; end if;
  else
    v_grund := public.app_state_ma_pruefen(v_regel.regel, v_alt, v_neu, v_akte.ma_id, v_akte.ma_name,
                 jsonb_build_object('key', v_gk, 'neu', v_neu));
  end if;
  if v_grund is not null then
    raise exception 'Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (%: %)', v_gk, v_grund
      using errcode = '42501';
  end if;
  return new;
end $function$;

insert into public.app_state_ma_schreibregel (muster, regel, notiz) values
('state:dokumentregister', '{"form":"register"}',
 'R3.1 : Nachführung du Datencenter apres un Beleg ; seules les fiches NEUVES dont tous les fichiers sont des depots du compte entrent, le reste est garde tel quel.'),
('state:dokumentregister_zeiger', '{"form":"register_zeiger"}',
 'R3.1 : seuls les liens NEUFS vers une fiche du compte entrent, le reste est garde tel quel.')
on conflict (muster) do update set regel = excluded.regel, notiz = excluded.notiz, scharf = true;
