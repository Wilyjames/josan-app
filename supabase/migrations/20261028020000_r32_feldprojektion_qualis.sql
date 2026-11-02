-- =============================================================================
-- R3.2 « RLS-Felder » (28.10.2026) — LA PROJECTION PAR CHAMP, ET state:qualis
-- =============================================================================
-- DÉCISION DE LA COORDINATION (27.10.2026, E1–E4) : pour les cinq clés que des
-- écrans historiques réécrivent ENTIÈRES (app:stammdaten, state:antraege,
-- state:qualis, state:ln, state:rechnungzuordnung), le serveur PROJETTE :
-- la valeur vient de la base, et seuls les champs que la session a le droit
-- de changer sont repris de l'écriture. Clé par clé, chacune avec son banc
-- d'égalité. Les chemins historiques ne sont pas reconstruits.
--
-- POURQUOI PROJETER ET NON REFUSER (la phase 2, trg_16, refuse) : ces écrans
-- envoient la valeur ENTIÈRE, prise d'un instantané React ou normalisée
-- (normSd remet les défauts, trie les Mitarbeiter). Un refus tomberait sur un
-- champ que l'utilisateur n'a pas touché ; la projection garde la valeur de la
-- base pour ce champ et prend le reste.
--
-- LE GESTE (cette migration : le moteur, et state:qualis) :
--  · app_state_feldgruppe : pour une clé, ses groupes de champs ; un groupe
--    est TENU si le profil Dispo de la session est dans un de ses domaines
--    (app_state_bereich_droles, réglage Schreibrechte compris), ou si la
--    session porte `schreiben.<domaine>` ou une des permissions nommées
--    (authorize : union des rôles). Aucun nom de rôle ici. Le groupe `ganz`
--    (config.write : restauration, sortie d'usine) prend la valeur entière.
--  · app_state_feldprojektion : pour une clé, la forme de sa valeur (langue
--    ci-dessous) et sa valeur vide.
--  · trg_17_app_state_feldprojektion (BEFORE INSERT OR UPDATE, après trg_15
--    et trg_16) : session cliente hors service_role et hors Mitarbeiter
--    (jugé par trg_15). Résultat = écriture : passe. Résultat = base alors que
--    l'écriture change quelque chose : refus 42501 — sauf, pour une clé
--    marquée still_ergaenzt (app:stammdaten, que normSd complète), si
--    l'écriture ne fait qu'AJOUTER des clés d'objet absentes : rien n'est
--    écrit et le geste passe. Sinon la valeur projetée est écrite.
--  · version, CAS, file hors-ligne : inchangés (la version suit l'écriture).
--
-- LA LANGUE DES FORMES (jsonb, « p ») :
--   {"g": "<groupe>" | [..], "wenn": <prédicat>, "nicht_leer"|"nur_leer": true}
--        feuille : la valeur écrite si un groupe est tenu (et le prédicat vrai
--        sur elle ; avec nicht_leer, si elle n'efface pas le champ ; avec
--        nur_leer, si elle l'efface), sinon celle de la base
--   {"p":"objekt","teile":{champ: forme},"rest": forme,"sonst": forme}
--   {"p":"liste","id":"id","neu":[cond],"weg":[cond],"element": forme,
--        "neu_streng":{champ: groupe}}  éléments appariés par id (sinon par
--        contenu) ; ajout / retrait si une condition tenue le permet
--   {"p":"karte","neu":[cond],"weg":[cond],"wert": forme,
--        "verschieben":{"g":..,"felder":[..],"richtung":"auf"}}  par clé ;
--        « verschieben » : une entrée réindexée (même semaine, même suite, autre
--        bi : tag|bi|… ; avec richtung auf, seulement vers un bi plus grand)
--        dont la valeur ne diffère que par ces champs
--   {"p":"wahl","zweige":[forme], ...}  la première branche qui rend
--        l'écriture la prend ; sinon la branche "standard"
--   cond = {"g": groupe(s), "wenn": prédicat, "ausser": prédicat} ; les
--   prédicats sont ceux de app_state_ma_eintrag_eigen (phase 1/2).
--
-- state:qualis (E4, ZertPflege App.jsx:17645/17664, verwaltung/repository.js
-- nachweiseArchivieren, SaatPanel) :
--   nachweise  ajouter / retirer un titre, ses champs : nachweise.write ∪
--              domaines plan, verwaltung (les profils de la Stammdaten-Maske
--              d'aujourd'hui) ; le Teamleiter n'y entre que s'il reçoit
--              nachweise.write (Rechte-Einheit)
--   archiv     deletedAt, archiviertGrund : domaine verwaltung
--   saat       les titres « saat-* » : config.write
--   ganz       config.write
-- AVANT : la clé suit les domaines meldungen/antraege/einsatz_freigabe/
-- verwaltung — TOUT profil Dispo remplaçait la liste entière.
--
-- ROLLBACK :
--   update public.app_state_ma_schalter set feld_scharf = false;   (sans migration)
--   drop trigger if exists trg_17_app_state_feldprojektion on public.app_state;
--   drop function if exists public.app_state_feldprojektion_garde();
--   drop table if exists public.app_state_feldprojektion, public.app_state_feldgruppe;
--   delete from public.tabellen_klassen where tabelle in ('app_state_feldprojektion', 'app_state_feldgruppe');
--   alter table public.app_state_ma_schalter drop column if exists feld_scharf;
-- =============================================================================

alter table public.app_state_ma_schalter add column if not exists feld_scharf boolean not null default true;

create table if not exists public.app_state_feldgruppe (
  grundschluessel text not null,
  gruppe          text not null,
  bereiche        text[] not null default '{}',   -- domaines de la matrice (app_state_bereich_droles)
  rechte          text[] not null default '{}',   -- permissions nommées (role_permissions)
  oeffnet         boolean not null default false, -- les rechte ouvrent aussi la CLÉ (app_state_schreibbar)
  notiz           text,
  primary key (grundschluessel, gruppe)
);
alter table public.app_state_feldgruppe enable row level security;
revoke all on public.app_state_feldgruppe from public, anon, authenticated;

create table if not exists public.app_state_feldprojektion (
  grundschluessel text primary key,
  form            jsonb not null,
  leer            jsonb not null,
  still_ergaenzt  boolean not null default false, -- une écriture qui n'AJOUTE que des clés (normalisation) passe sans rien écrire
  scharf          boolean not null default true,
  notiz           text
);
alter table public.app_state_feldprojektion enable row level security;
revoke all on public.app_state_feldprojektion from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_feldgruppe', 'referenz',
   'R3.2 RLS-Felder (28.10.2026) : les groupes de champs d une cle partagee et leurs droits. Reglage, survit a la sortie d usine.', null),
  ('app_state_feldprojektion', 'referenz',
   'R3.2 RLS-Felder (28.10.2026) : la forme projetee d une cle partagee. Reglage, survit a la sortie d usine.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, quelle_key = excluded.quelle_key;

-- -----------------------------------------------------------------------------
-- LES PIÈCES DU MOTEUR
-- -----------------------------------------------------------------------------
create or replace function public.app_state_feld_gehalten(p_g jsonb, p_halt text[])
returns boolean
language sql
immutable
set search_path to 'public', 'pg_temp'
as $function$
  select case
    when p_g is null or p_halt is null then false
    when jsonb_typeof(p_g) = 'array' then exists (select 1 from jsonb_array_elements_text(p_g) x(g) where x.g = any (p_halt))
    else (p_g #>> '{}') = any (p_halt)
  end;
$function$;

create or replace function public.app_state_feld_wenn(p_pred jsonb, p_e jsonb)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select p_pred is null or public.app_state_ma_eintrag_eigen(p_pred, p_e, null, null, '{}'::jsonb);
$function$;

create or replace function public.app_state_feld_bedingung(p_conds jsonb, p_halt text[], p_e jsonb)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  select exists (
    select 1 from jsonb_array_elements(case when jsonb_typeof(p_conds) = 'array' then p_conds else '[]'::jsonb end) c
     where public.app_state_feld_gehalten(c -> 'g', p_halt)
       and public.app_state_feld_wenn(c -> 'wenn', p_e)
       and (c -> 'ausser' is null or not public.app_state_feld_wenn(c -> 'ausser', p_e)));
$function$;

-- l'identité d'un élément de liste : son id, sinon son contenu
create or replace function public.app_state_feld_ident(p_e jsonb, p_feld text)
returns text
language sql
immutable
set search_path to 'public', 'pg_temp'
as $function$
  select case when jsonb_typeof(p_e) = 'object' and coalesce(p_e ->> p_feld, '') <> ''
              then 'id:' || (p_e ->> p_feld)
              else '#' || md5(coalesce(p_e::text, 'null')) end;
$function$;

-- une entrée réindexée : « tag|bi(|suite) » → même tag, même suite, autre bi
create or replace function public.app_state_feld_verschoben(p_spec jsonb, p_halt text[], p_alt jsonb, p_k text, p_n jsonb)
returns boolean
language plpgsql
immutable
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_m     text[];
  v_felder text[];
  v_k     text;
begin
  if p_spec is null or not public.app_state_feld_gehalten(p_spec -> 'g', p_halt) or p_n is null
     or jsonb_typeof(p_alt) is distinct from 'object' then
    return false;
  end if;
  v_m := regexp_match(p_k, '^(.+?)\|(\d+)(\|.*)?$');
  if v_m is null then return false; end if;
  v_felder := array(select jsonb_array_elements_text(coalesce(p_spec -> 'felder', '[]'::jsonb)));
  for v_k in select jsonb_object_keys(p_alt) loop
    continue when v_k = p_k;
    continue when (regexp_match(v_k, '^(.+?)\|(\d+)(\|.*)?$')) is null;
    continue when (regexp_match(v_k, '^(.+?)\|(\d+)(\|.*)?$'))[1] <> v_m[1]
               or coalesce((regexp_match(v_k, '^(.+?)\|(\d+)(\|.*)?$'))[3], '') <> coalesce(v_m[3], '');
    -- « auf » : la duplication insère un Kasten — une entrée ne monte que vers un
    -- bi plus grand ; « ab » (la clé que l'entrée QUITTE, cherchée dans l'écriture) :
    -- son nouveau bi est plus grand
    continue when p_spec ->> 'richtung' = 'auf'
              and ((regexp_match(v_k, '^(.+?)\|(\d+)(\|.*)?$'))[2])::int >= (v_m[2])::int;
    continue when p_spec ->> 'richtung' = 'ab'
              and ((regexp_match(v_k, '^(.+?)\|(\d+)(\|.*)?$'))[2])::int <= (v_m[2])::int;
    if (case when jsonb_typeof(p_alt -> v_k) = 'object' then (p_alt -> v_k) - v_felder else p_alt -> v_k end)
       = (case when jsonb_typeof(p_n) = 'object' then p_n - v_felder else p_n end) then
      return true;
    end if;
  end loop;
  return false;
end $function$;

-- LA PROJECTION. NULL (SQL) = champ absent.
create or replace function public.app_state_feld_projizieren(p_spec jsonb, p_alt jsonb, p_neu jsonb, p_halt text[])
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_p      text := coalesce(p_spec ->> 'p', 'gruppe');
  v_out    jsonb;
  v_r      jsonb;
  v_s      jsonb;
  v_k      text;
  v_z      jsonb;
  v_std    jsonb;
  v_hat    boolean := false;
  v_idf    text;
  v_ids    text[];
  v_altel  jsonb[];
  v_benutzt boolean[];
  v_i      int;
  v_j      int;
  v_n      jsonb;
  v_id     text;
  v_f      text;
  v_g      jsonb;
  v_pos    jsonb;
  v_nset   jsonb;
  v_cur    int;
begin
  if p_alt is not distinct from p_neu then return p_alt; end if;

  if v_p = 'gruppe' then
    if public.app_state_feld_gehalten(p_spec -> 'g', p_halt)
       and (p_spec -> 'wenn' is null or (p_neu is not null and public.app_state_feld_wenn(p_spec -> 'wenn', p_neu)))
       and (not coalesce((p_spec ->> 'nicht_leer')::boolean, false)
            or coalesce(p_neu #>> '{}', '') <> '')
       and (not coalesce((p_spec ->> 'nur_leer')::boolean, false)
            or coalesce(p_neu #>> '{}', '') = '') then
      return p_neu;
    end if;
    return p_alt;
  end if;

  if v_p = 'wahl' then
    for v_z in select jsonb_array_elements(p_spec -> 'zweige') loop
      v_r := public.app_state_feld_projizieren(v_z, p_alt, p_neu, p_halt);
      if v_r is not distinct from p_neu then return p_neu; end if;
      if coalesce((v_z ->> 'standard')::boolean, false) and not v_hat then v_std := v_r; v_hat := true; end if;
    end loop;
    return case when v_hat then v_std else p_alt end;
  end if;

  if v_p = 'objekt' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'object') or (p_neu is not null and jsonb_typeof(p_neu) <> 'object') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_out := '{}'::jsonb;
    for v_k in select jsonb_object_keys(coalesce(p_alt, '{}'::jsonb))
               union select jsonb_object_keys(coalesce(p_neu, '{}'::jsonb)) loop
      v_s := coalesce(p_spec -> 'teile' -> v_k, p_spec -> 'rest', '{"g":"-"}'::jsonb);
      v_r := public.app_state_feld_projizieren(v_s, p_alt -> v_k, p_neu -> v_k, p_halt);
      if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;
    end loop;
    if v_out = '{}'::jsonb and (p_neu is null or (p_alt is null and p_neu <> '{}'::jsonb)) then
      return null;
    end if;
    return v_out;
  end if;

  if v_p = 'liste' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'array') or (p_neu is not null and jsonb_typeof(p_neu) <> 'array') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_idf := coalesce(p_spec ->> 'id', 'id');
    v_altel := array(select e from jsonb_array_elements(coalesce(p_alt, '[]'::jsonb)) with ordinality t(e, o) order by o);
    v_ids := array(select public.app_state_feld_ident(e, v_idf) from unnest(v_altel) with ordinality t(e, o) order by o);
    v_benutzt := array_fill(false, array[greatest(coalesce(array_length(v_altel, 1), 0), 1)]);
    -- identité → rang (la première occurrence), et les identités écrites
    select coalesce(jsonb_object_agg(x.i, x.o), '{}'::jsonb) into v_pos
      from (select distinct on (i) i, o from unnest(v_ids) with ordinality t(i, o) order by i, o) x;
    select coalesce(jsonb_object_agg(x.i, true), '{}'::jsonb) into v_nset
      from (select distinct public.app_state_feld_ident(e, v_idf) i from jsonb_array_elements(coalesce(p_neu, '[]'::jsonb)) e) x;
    v_cur := 1;
    v_out := '[]'::jsonb;
    for v_n in select e from jsonb_array_elements(coalesce(p_neu, '[]'::jsonb)) with ordinality t(e, o) order by o loop
      v_id := public.app_state_feld_ident(v_n, v_idf);
      v_i := (v_pos ->> v_id)::int;
      if v_i is not null and v_benutzt[v_i] then v_i := null; end if;   -- doublon : un ajout
      if v_i is not null then
        -- les retraits refusés AVANT cet élément reprennent leur place
        for v_j in v_cur .. v_i - 1 loop
          if not v_benutzt[v_j] and not (v_nset ? v_ids[v_j])
             and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_j]) then
            v_out := v_out || jsonb_build_array(v_altel[v_j]);
            v_benutzt[v_j] := true;
          end if;
        end loop;
        v_cur := greatest(v_cur, v_i);
        v_benutzt[v_i] := true;
        v_r := public.app_state_feld_projizieren(coalesce(p_spec -> 'element', '{"g":"-"}'::jsonb), v_altel[v_i], v_n, p_halt);
        if v_r is not null then v_out := v_out || jsonb_build_array(v_r); end if;
      elsif public.app_state_feld_bedingung(p_spec -> 'neu', p_halt, v_n) then
        -- un ajout : les retraits refusés qui le précèdent dans la base (jusqu'au
        -- prochain élément encore écrit) se posent avant lui
        while v_cur <= coalesce(array_length(v_altel, 1), 0)
              and (v_benutzt[v_cur] or not (v_nset ? v_ids[v_cur])) loop
          if not v_benutzt[v_cur]
             and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_cur]) then
            v_out := v_out || jsonb_build_array(v_altel[v_cur]);
            v_benutzt[v_cur] := true;
          end if;
          v_cur := v_cur + 1;
        end loop;
        v_r := v_n;
        if jsonb_typeof(v_r) = 'object' and p_spec -> 'neu_streng' is not null then
          for v_f, v_g in select key, value from jsonb_each(p_spec -> 'neu_streng') loop
            if not public.app_state_feld_gehalten(v_g, p_halt) then v_r := v_r - v_f; end if;
          end loop;
        end if;
        v_out := v_out || jsonb_build_array(v_r);
      end if;
    end loop;
    -- ce qui reste de la base : retiré par l'écriture
    for v_j in 1 .. coalesce(array_length(v_altel, 1), 0) loop
      if not v_benutzt[v_j] and not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, v_altel[v_j]) then
        v_out := v_out || jsonb_build_array(v_altel[v_j]);
      end if;
    end loop;
    if p_neu is null and v_out = '[]'::jsonb then return null; end if;
    if p_alt is null and v_out = '[]'::jsonb and p_neu <> '[]'::jsonb then return null; end if;
    return v_out;
  end if;

  if v_p = 'karte' then
    if (p_alt is not null and jsonb_typeof(p_alt) <> 'object') or (p_neu is not null and jsonb_typeof(p_neu) <> 'object') then
      return public.app_state_feld_projizieren(coalesce(p_spec -> 'sonst', '{"g":"-"}'::jsonb), p_alt, p_neu, p_halt);
    end if;
    v_out := '{}'::jsonb;
    for v_k in select jsonb_object_keys(coalesce(p_alt, '{}'::jsonb))
               union select jsonb_object_keys(coalesce(p_neu, '{}'::jsonb)) loop
      if p_alt -> v_k is null then
        if public.app_state_feld_bedingung(p_spec -> 'neu', p_halt, p_neu -> v_k)
           or public.app_state_feld_verschoben(p_spec -> 'verschieben', p_halt, p_alt, v_k, p_neu -> v_k) then
          v_out := v_out || jsonb_build_object(v_k, p_neu -> v_k);
        end if;
      elsif p_neu -> v_k is null then
        -- une entrée qui QUITTE sa clé pour une autre (réindexation) : son retrait
        -- est la moitié du déplacement
        if not public.app_state_feld_bedingung(p_spec -> 'weg', p_halt, p_alt -> v_k)
           and not (p_spec -> 'verschieben' ->> 'richtung' = 'auf'
                    and public.app_state_feld_verschoben(jsonb_set(p_spec -> 'verschieben', '{richtung}', '"ab"'),
                                                         p_halt, p_neu, v_k, p_alt -> v_k)) then
          v_out := v_out || jsonb_build_object(v_k, p_alt -> v_k);
        end if;
      else
        v_r := public.app_state_feld_projizieren(coalesce(p_spec -> 'wert', '{"g":"-"}'::jsonb), p_alt -> v_k, p_neu -> v_k, p_halt);
        if v_r is distinct from p_neu -> v_k
           and public.app_state_feld_verschoben(p_spec -> 'verschieben', p_halt, p_alt, v_k, p_neu -> v_k) then
          v_r := p_neu -> v_k;
        end if;
        if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;
      end if;
    end loop;
    if p_neu is null and v_out = '{}'::jsonb then return null; end if;
    if p_alt is null and v_out = '{}'::jsonb and p_neu <> '{}'::jsonb then return null; end if;
    return v_out;
  end if;

  -- forme inconnue : la base
  return p_alt;
end $function$;

-- l'écriture n'a fait qu'AJOUTER des clés d'objet (défauts de normalisation) ?
create or replace function public.app_state_feld_nur_ergaenzt(p_alt jsonb, p_neu jsonb)
returns boolean
language plpgsql
immutable
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_k text;
  v_a jsonb;
  v_n jsonb;
  v_t boolean;
begin
  if p_alt is not distinct from p_neu then return true; end if;
  if p_alt is null or p_neu is null then return p_alt is null and jsonb_typeof(p_neu) = 'object'; end if;
  if jsonb_typeof(p_alt) = 'object' and jsonb_typeof(p_neu) = 'object' then
    for v_k in select jsonb_object_keys(p_alt) loop
      if p_neu -> v_k is null or not public.app_state_feld_nur_ergaenzt(p_alt -> v_k, p_neu -> v_k) then return false; end if;
    end loop;
    return true;
  end if;
  if jsonb_typeof(p_alt) = 'array' and jsonb_typeof(p_neu) = 'array' then
    if jsonb_array_length(p_alt) <> jsonb_array_length(p_neu) then return false; end if;
    for v_a in select jsonb_array_elements(p_alt) loop
      v_t := false;
      for v_n in select jsonb_array_elements(p_neu) loop
        if public.app_state_feld_ident(v_a, 'id') = public.app_state_feld_ident(v_n, 'id')
           or (v_a ->> 'id' is null and public.app_state_feld_nur_ergaenzt(v_a, v_n)) then
          v_t := public.app_state_feld_nur_ergaenzt(v_a, v_n);
          exit when v_t;
        end if;
      end loop;
      if not v_t then return false; end if;
    end loop;
    return true;
  end if;
  return false;
end $function$;

-- les groupes que la session tient pour une clé
create or replace function public.app_state_feld_halt(p_gk text)
returns text[]
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_drole text := public.app_state_drole();
begin
  if v_drole is not null and not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
    v_drole := null;
  end if;
  return array(
    select g.gruppe from public.app_state_feldgruppe g
     where g.grundschluessel = p_gk
       and (exists (select 1 from unnest(g.bereiche) b(b)
                     where (v_drole is not null and v_drole = any (public.app_state_bereich_droles(b.b)))
                        or public.authorize('schreiben.' || b.b))
            or exists (select 1 from unnest(g.rechte) r(r) where public.authorize(r.r)))
     order by g.gruppe);
end $function$;

create or replace function public.app_state_feldprojektion_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims   text := coalesce(current_setting('request.jwt.claims', true), '');
  v_gk       text;
  v_def      record;
  v_alt_text text;
  v_alt      jsonb;
  v_neu      jsonb;
  v_halt     text[];
  v_drole    text;
  v_erg      jsonb;
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  v_gk := public.app_state_grundschluessel(new.key);
  select f.form, f.leer, f.still_ergaenzt into v_def from public.app_state_feldprojektion f where f.grundschluessel = v_gk and f.scharf;
  if not found then return new; end if;
  if not coalesce((select s.feld_scharf from public.app_state_ma_schalter s limit 1), false) then return new; end if;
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
  if v_alt is null or v_alt = 'null'::jsonb then v_alt := v_def.leer; v_alt_text := null; end if;
  if v_neu = 'null'::jsonb then v_neu := null; end if;
  if v_alt is not distinct from v_neu then return new; end if;

  v_halt := public.app_state_feld_halt(v_gk);
  if 'ganz' = any (v_halt) then return new; end if;
  if coalesce(cardinality(v_halt), 0) = 0 then
    v_drole := public.app_state_drole();
    -- hors session Dispo et sans permission nommée : la base se tait, comme
    -- la matrice (app_state_matrix_urteil) et trg_16
    if v_drole is null or not exists (select 1 from public.app_state_dispo_profil p where p.drole = v_drole) then
      return new;
    end if;
    raise exception 'Keine Berechtigung — kein Schreibbereich für %', v_gk using errcode = '42501';
  end if;

  v_erg := public.app_state_feld_projizieren(v_def.form, v_alt, v_neu, v_halt);
  if v_erg is not distinct from v_neu then return new; end if;
  if v_erg is not distinct from v_alt then
    if v_def.still_ergaenzt and public.app_state_feld_nur_ergaenzt(v_alt, v_neu) then
      new.value := coalesce(v_alt_text, v_alt::text);
      return new;
    end if;
    raise exception 'Keine Berechtigung — diese Änderung an % gehört nicht zum eigenen Schreibbereich', v_gk
      using errcode = '42501';
  end if;
  new.value := v_erg::text;
  return new;
end $function$;

drop trigger if exists trg_17_app_state_feldprojektion on public.app_state;
create trigger trg_17_app_state_feldprojektion
  before insert or update on public.app_state
  for each row execute function public.app_state_feldprojektion_garde();

revoke all on function public.app_state_feldprojektion_garde() from public, anon, authenticated;
revoke all on function public.app_state_feld_projizieren(jsonb, jsonb, jsonb, text[]) from public, anon, authenticated;
revoke all on function public.app_state_feld_halt(text) from public, anon, authenticated;
revoke all on function public.app_state_feld_bedingung(jsonb, text[], jsonb) from public, anon, authenticated;
revoke all on function public.app_state_feld_wenn(jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_feld_gehalten(jsonb, text[]) from public, anon, authenticated;
revoke all on function public.app_state_feld_ident(jsonb, text) from public, anon, authenticated;
revoke all on function public.app_state_feld_verschoben(jsonb, text[], jsonb, text, jsonb) from public, anon, authenticated;
revoke all on function public.app_state_feld_nur_ergaenzt(jsonb, jsonb) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- state:qualis
-- -----------------------------------------------------------------------------
insert into public.app_state_feldgruppe (grundschluessel, gruppe, bereiche, rechte, notiz) values
('state:qualis', 'nachweise', '{plan,verwaltung}', '{nachweise.write}',
 'ZertPflege : poser / retirer un titre (App.jsx:17645, 17664), ses champs.'),
('state:qualis', 'archiv', '{verwaltung}', '{}',
 'Verwaltung : archiver les titres d un Mitarbeiter sorti (nachweiseArchivieren : deletedAt, archiviertGrund).'),
('state:qualis', 'saat', '{}', '{config.write}',
 'SaatPanel : les titres saat-* (?saat=1).'),
('state:qualis', 'ganz', '{}', '{config.write}',
 'Restauration / sortie d usine / demo.')
on conflict (grundschluessel, gruppe) do update
  set bereiche = excluded.bereiche, rechte = excluded.rechte, oeffnet = excluded.oeffnet, notiz = excluded.notiz;

insert into public.app_state_feldprojektion (grundschluessel, form, leer, notiz) values
('state:qualis',
 '{"p":"liste","id":"id",
   "neu":[{"g":"nachweise","ausser":"praefixe:id=saat-"},{"g":"saat","wenn":"praefixe:id=saat-"}],
   "weg":[{"g":"nachweise","ausser":"praefixe:id=saat-"},{"g":"saat","wenn":"praefixe:id=saat-"}],
   "element":{"p":"objekt","rest":{"g":"nachweise"},"sonst":{"g":"nachweise"},
     "teile":{"deletedAt":{"g":"archiv"},"archiviertGrund":{"g":"archiv"}}}}',
 '[]',
 'Liste des titres par id.')
on conflict (grundschluessel) do update set form = excluded.form, leer = excluded.leer, notiz = excluded.notiz;
