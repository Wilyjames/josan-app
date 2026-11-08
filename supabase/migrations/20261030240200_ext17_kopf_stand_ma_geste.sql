-- =============================================================================
-- 20261030240200 · EXT-17 (R3.5.1, 28.10.2026, variante A du Koordinator, choisie
-- par le Inhaber) — LE STAND DES TÊTES SUIT AUSSI LES GESTES DU MITARBEITER.
--
-- MESURÉ (PGlite, 1 160 fiches, médiane de 5 paires) : un geste du MA par
-- dokument_setzen (ouvrir, signer) 562 → 679 ms (+117 ms) avec le stand de
-- 20261030240100 : la garde du MA (trg_15) réécrit TOUTE la ligne
-- (`new.value := (v_proj -> 'wert')::text`), l'empreinte de la porte ne
-- correspond donc jamais, et le stand se recalcule entier.
--
-- CE QUI CHANGE (aucun droit, aucun jugement, aucune valeur écrite ne change) :
--   ① app_state_ma_eigene_garde (trg_15) : corps de 20261027110100 à l'identique,
--     plus, quand la garde ADMET une écriture de state:dokumente venue de
--     dokument_setzen (fiche remplacée, ligne reçue = empreinte de la porte) :
--     `josan.dokument_ma_teil` (l'id), `josan.dokument_ma_dok` (cette fiche telle
--     que la garde la rend) et `josan.dokument_ma_hash` (empreinte de la ligne
--     réécrite, hashtextextended : 2× plus rapide que md5 sur 10 Mo ; elle ne
--     lie que deux déclencheurs de la même instruction), locaux à la transaction ;
--   ② dokumente_kopf_stand : + `ids` (l'id de chaque fiche) et `eindeutig` ;
--   ③ dokumente_kopf_stand_folgen (trg_97) : ce raccourci du MA — seulement si
--     la ligne écrite porte cette empreinte, que l'id est celui de la porte,
--     que le stand est celui de l'ancienne ligne et que l'ancienne liste n'a
--     QUE des fiches-objets à id unique. Alors, par construction de
--     app_state_ma_dokumente (une fiche identique à l'ancienne passe telle
--     quelle ; aucune fiche ajoutée ni retirée), seule cette fiche diffère :
--     sa tête et son drapeau sont remplacés. Sinon : le calcul entier.
--     (Ids doublés : la garde peut toucher l'autre fiche du même id —
--     le banc le montre, d'où la condition.)
-- Rejouable : create or replace, add column if not exists ; la reprise recalcule le stand.
-- ROLLBACK : rejouer app_state_ma_eigene_garde de 20261027110100, et
-- dokumente_kopf_stand_setzen / dokumente_kopf_stand_folgen de 20261030240100 ;
-- alter table public.dokumente_kopf_stand drop column if exists ids, drop column if exists eindeutig.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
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
  v_teil     text;    -- EXT-17
  v_dok      text;    -- EXT-17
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
    -- EXT-17 (28.10.2026) : la seule fiche que dokument_setzen nomme, telle que la
    -- garde la rend, pour le stand des têtes (trg_97) — seulement si la ligne
    -- reçue est exactement celle que la porte a cousue (empreinte). Le jugement
    -- et la valeur écrite ne changent pas.
    perform set_config('josan.dokument_ma_teil', '', true);
    if v_grund is null and v_form = 'dokumente' and tg_op = 'UPDATE' then
      v_teil := nullif(current_setting('josan.dokument_teil', true), '');
      if v_teil is not null and current_setting('josan.dokument_teil_hat_alt', true) = 't'
         and md5(new.value) = current_setting('josan.dokument_teil_md5', true) then
        begin   -- un indice seulement : rien ici ne peut changer le jugement
          v_dok := jsonb_path_query_first(v_proj, '$.wert[*] ? (@.id == $i)', jsonb_build_object('i', v_teil))::text;
        exception when others then
          v_dok := null;
        end;
      end if;
    end if;
    if v_grund is null then new.value := (v_proj -> 'wert')::text; end if;
    if v_dok is not null then
      perform set_config('josan.dokument_ma_dok', v_dok, true);
      perform set_config('josan.dokument_ma_hash', hashtextextended(new.value, 0)::text, true);
      perform set_config('josan.dokument_ma_teil', v_teil, true);
    end if;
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
revoke all on function public.app_state_ma_eigene_garde() from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
-- Le stand garde aussi, par fiche, son id (`ids` : e ->> 'id' d'une fiche-objet,
-- NULL sinon) et `eindeutig` (que des fiches-objets à id non vide, sans doublon) :
-- la position d'une fiche se lit sans parcourir les têtes, et la condition du
-- raccourci du MA ne se recalcule pas à chaque geste.
alter table public.dokumente_kopf_stand add column if not exists ids text[];
alter table public.dokumente_kopf_stand add column if not exists eindeutig boolean;

create or replace function public.dokumente_kopf_stand_setzen(p_key text, p_value text, p_version bigint, p_am timestamptz)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_wert  jsonb;
  v_liste jsonb;
  v_n     bigint;
  v_fl    boolean[];
  v_ids   text[];
  v_ein   boolean;
  v_ok    boolean := true;
begin
  if p_value is null then
    delete from public.dokumente_kopf_stand where key = p_key;
    return;
  end if;
  begin
    v_wert := p_value::jsonb;
    if jsonb_typeof(v_wert) <> 'array' then
      v_liste := v_wert; v_n := 0; v_fl := null; v_ids := null; v_ein := false;
    else
      select coalesce(jsonb_agg(public.dokument_kopf_aus(d.dok) order by d.o), '[]'::jsonb),
             count(*) filter (where public.dokument_offene_pflicht(d.dok)),
             coalesce(array_agg(public.dokument_offene_pflicht(d.dok) order by d.o), '{}'::boolean[]),
             coalesce(array_agg(case when jsonb_typeof(d.dok) = 'object' then d.dok ->> 'id' end order by d.o), '{}'::text[]),
             coalesce(bool_and(jsonb_typeof(d.dok) = 'object' and coalesce(d.dok ->> 'id', '') <> ''), true)
               and count(distinct case when jsonb_typeof(d.dok) = 'object' then d.dok ->> 'id' end) = count(*)
        into v_liste, v_n, v_fl, v_ids, v_ein
        from jsonb_array_elements(v_wert) with ordinality d(dok, o);
    end if;
  exception when others then
    v_ok := false; v_liste := null; v_n := null; v_fl := null; v_ids := null; v_ein := false;
  end;
  insert into public.dokumente_kopf_stand as s (key, version, am, laenge, gueltig, liste, n, pflicht, ids, eindeutig)
  values (p_key, p_version, p_am, octet_length(p_value), v_ok, v_liste, v_n, v_fl, v_ids, v_ein)
  on conflict (key) do update
    set version = excluded.version, am = excluded.am, laenge = excluded.laenge, gueltig = excluded.gueltig,
        liste = excluded.liste, n = excluded.n, pflicht = excluded.pflicht, ids = excluded.ids, eindeutig = excluded.eindeutig;
end;
$$;
revoke all on function public.dokumente_kopf_stand_setzen(text, text, bigint, timestamptz) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
create or replace function public.dokumente_kopf_stand_folgen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_s       public.dokumente_kopf_stand%rowtype;
  v_teil    text;
  v_daten   text;
  v_hat_alt text;
  v_alt     text;
  v_dok     jsonb;
  v_flag    boolean;
  v_pos     bigint;
  v_ma_teil text;     -- 240200
begin
  if tg_op = 'DELETE' then
    delete from public.dokumente_kopf_stand where key = old.key;
    return null;
  end if;
  if new.value is null then
    delete from public.dokumente_kopf_stand where key = new.key;
    return null;
  end if;

  if tg_op = 'UPDATE' then
    select * into v_s from public.dokumente_kopf_stand s where s.key = new.key;
    if found and v_s.gueltig and v_s.version = old.version and v_s.am is not distinct from old.updated_at
       and old.value is not null and v_s.laenge = octet_length(old.value) then
      -- la valeur n'a pas bougé (version ou horodatage seuls) : le stand suit la ligne
      if octet_length(new.value) = v_s.laenge and new.value = old.value then
        update public.dokumente_kopf_stand set version = new.version, am = new.updated_at where key = new.key;
        return null;
      end if;
      -- dokument_setzen : une fiche nommée, la ligne exactement celle que la porte a cousue
      v_teil    := nullif(current_setting('josan.dokument_teil', true), '');
      v_daten   := current_setting('josan.dokument_teil_daten', true);
      v_hat_alt := current_setting('josan.dokument_teil_hat_alt', true);
      v_alt     := current_setting('josan.dokument_teil_alt', true);
      if v_teil is not null and v_hat_alt in ('t', 'f') and coalesce(v_daten, '') <> ''
         and jsonb_typeof(v_s.liste) = 'array'
         and octet_length(new.value) = v_s.laenge + octet_length(v_daten)
               - (case when v_hat_alt = 't' then octet_length(v_alt)
                       when jsonb_array_length(v_s.liste) = 0 then 0 else -1 end)
         and md5(new.value) = current_setting('josan.dokument_teil_md5', true) then
        begin
          v_dok := v_daten::jsonb;
          -- 240200 : la position par la colonne `ids` (même règle : la première fiche-objet de cet id)
          v_pos := case when v_s.ids is not null then array_position(v_s.ids, v_teil) else (
            select t.o from jsonb_array_elements(v_s.liste) with ordinality t(e, o)
             where jsonb_typeof(t.e) = 'object' and t.e ->> 'id' = v_teil order by t.o limit 1) end;
          if (v_pos is not null) = (v_hat_alt = 't') then
            v_flag := public.dokument_offene_pflicht(v_dok);
            if v_pos is not null then
              update public.dokumente_kopf_stand
                 set liste = jsonb_set(liste, array[(v_pos - 1)::text], public.dokument_kopf_aus(v_dok)),
                     n = n - (case when pflicht[v_pos] then 1 else 0 end) + (case when v_flag then 1 else 0 end),
                     pflicht[v_pos] = v_flag,
                     version = new.version, am = new.updated_at, laenge = octet_length(new.value)
               where key = new.key;
            else
              update public.dokumente_kopf_stand
                 set liste = liste || jsonb_build_array(public.dokument_kopf_aus(v_dok)),
                     n = n + (case when v_flag then 1 else 0 end),
                     pflicht = array_append(pflicht, v_flag),
                     ids = case when ids is not null then array_append(ids, v_teil) end,
                     version = new.version, am = new.updated_at, laenge = octet_length(new.value)
               where key = new.key;
            end if;
            return null;
          end if;
        exception when others then
          null;   -- le calcul entier, plus bas
        end;
      end if;
      -- 240200 : le geste du MA par dokument_setzen — la garde (trg_15) a réécrit
      -- la ligne et nommé la seule fiche qui change (voir l'en-tête).
      v_ma_teil := nullif(current_setting('josan.dokument_ma_teil', true), '');
      -- `eindeutig` : l'ancienne liste n'a que des fiches-objets, chacune à id non vide et unique.
      if v_ma_teil is not null and v_ma_teil = v_teil and v_hat_alt = 't'
         and jsonb_typeof(v_s.liste) = 'array' and v_s.eindeutig is true and v_s.ids is not null
         and hashtextextended(new.value, 0)::text = current_setting('josan.dokument_ma_hash', true) then
        begin
          v_dok := current_setting('josan.dokument_ma_dok', true)::jsonb;
          v_pos := array_position(v_s.ids, v_teil);
          if v_pos is not null and jsonb_typeof(v_dok) = 'object' and v_dok ->> 'id' = v_teil then
            v_flag := public.dokument_offene_pflicht(v_dok);
            update public.dokumente_kopf_stand
               set liste = jsonb_set(liste, array[(v_pos - 1)::text], public.dokument_kopf_aus(v_dok)),
                   n = n - (case when pflicht[v_pos] then 1 else 0 end) + (case when v_flag then 1 else 0 end),
                   pflicht[v_pos] = v_flag,
                   version = new.version, am = new.updated_at, laenge = octet_length(new.value)
             where key = new.key;
            return null;
          end if;
        exception when others then
          null;   -- le calcul entier, plus bas
        end;
      end if;
    end if;
  end if;

  perform public.dokumente_kopf_stand_setzen(new.key, new.value, new.version, new.updated_at);
  return null;
end;
$$;
revoke all on function public.dokumente_kopf_stand_folgen() from public, anon, authenticated;

-- reprise (rejouable) : le stand de la ligne présente, avec ids et eindeutig
select public.dokumente_kopf_stand_setzen(a.key, a.value, a.version, a.updated_at)
  from public.app_state a
 where a.key = 'state:dokumente' and a.value is not null;
