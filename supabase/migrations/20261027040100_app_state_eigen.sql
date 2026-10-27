-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — LE MITARBEITER NE LIT QUE SA PART des clés
-- partagées : app_state_eigen_lesen / app_state_eigen_schreiben
-- =============================================================================
-- BEFUND (code mesuré le 27.10, inventaire docs/W4-RLS-LESEN.md) : l'appli du
-- Mitarbeiter (legacy/App.jsx, MA) lit state:fuelreq, state:notation,
-- state:fuhrpark et state:verwaltung EN ENTIER et ne filtre qu'à l'écran — le
-- navigateur d'un salarié reçoit les Anfragen, les notes, les permis et les
-- pièces de toute la maison. Il ÉCRIT aussi trois d'entre elles par
-- lecture-modification-écriture du blob entier (Kraftstoff-Anfrage, Beleg,
-- Chat ; réponse à une Stellungnahme, Check-in ; protocole de véhicule, panne,
-- Fahrzeug-Anfrage). Fermer la lecture par app_state_lesematrix seule
-- viderait ses écrans et casserait ces écritures.
--
-- LE GESTE (aucun droit ne change dans CE fichier ; l'armement est
-- 20261027040300) :
--  1) app_state_eigen_spec : par clé, les PARTIES du blob et la règle qui dit
--     qu'une entrée est « à moi » (champ = mon id, tableau qui me contient,
--     renvoi vers une de mes entrées, clé d'objet = mon id, nom en repli),
--     ce que je vois des entrées des autres, et ce que j'ai le droit d'écrire ;
--  2) app_state_eigen_lesen(clé) : la PROJECTION de la valeur sur ma part,
--     avec la version de la ligne (le compare-and-swap du client reste) ;
--  3) app_state_eigen_schreiben(clé, valeur, version) : la valeur que mon
--     écran a construite sur ma projection est FONDUE dans la valeur complète,
--     entrée par entrée : ce que je ne vois pas reste tel quel, une entrée
--     d'un autre ne change que dans les champs ouverts, une insertion doit
--     être à moi. Tout le reste lève 42501 ; une version périmée lève PT409
--     (collision, la file du client relit et rejoue).
-- MON IDENTITÉ : profiles.mitarbeiter_id (id KV), la fiche liée
-- (profiles.mitarbeiter_uuid → mitarbeiter.source_key), et en repli la fiche
-- vivante UNIQUE au nom du profil (ma_von_name). Le NOM ne vaut que pour une
-- entrée qui ne porte aucun id (les anciennes Anfragen) — un nom n'est pas
-- une identité (n°159).
--
-- ROLLBACK :
--   drop function if exists public.app_state_eigen_schreiben(text, text, bigint);
--   drop function if exists public.app_state_eigen_lesen(text);
--   drop function if exists public.app_state_eigen_mischen(jsonb, jsonb, jsonb, text[], text);
--   drop function if exists public.app_state_eigen_projektion(jsonb, jsonb, text[], text);
--   drop function if exists public.app_state_eigen_zeigen(jsonb, jsonb, boolean, text[]);
--   drop function if exists public.app_state_eigen_ist(jsonb, jsonb, text[], text, jsonb, text);
--   drop function if exists public.app_state_eigen_id(jsonb, jsonb);
--   drop function if exists public.app_state_eigene_ids();
--   drop function if exists public.app_state_eigener_name();
--   delete from public.tabellen_klassen where tabelle = 'app_state_eigen_spec';
--   drop table if exists public.app_state_eigen_spec;
-- =============================================================================

create table if not exists public.app_state_eigen_spec (
  grundschluessel text primary key,
  spec            jsonb not null,
  notiz           text
);
alter table public.app_state_eigen_spec enable row level security;
do $$ begin
  revoke all on public.app_state_eigen_spec from authenticated, anon;
exception when others then null; end $$;
comment on table public.app_state_eigen_spec is
  'W4 27.10.2026 : par cle de app_state, les parties que le Mitarbeiter voit et ecrit de sa part (app_state_eigen_lesen / _schreiben). Lue par les fonctions security definer seules.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('app_state_eigen_spec', 'referenz',
  'W4 27.10.2026 : la carte « ma part » des cles partagees, semee par la migration. Reference de la maison : se garde.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- ------------------------------------------------------------
-- 1) QUI JE SUIS
-- ------------------------------------------------------------
create or replace function public.app_state_eigene_ids()
returns text[]
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(array_agg(distinct i) filter (where i is not null and i <> ''), '{}')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id), public.ma_von_name(p.name))
    cross join lateral unnest(array[p.mitarbeiter_id, m.source_key,
                                    regexp_replace(coalesce(m.source_key, ''), '^ma:', ''), m.id::text]) as t(i)
   where p.id = auth.uid() and coalesce(p.aktiv, true);
$$;

create or replace function public.app_state_eigener_name()
returns text
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select nullif(lower(btrim(coalesce(m.name, p.name, ''))), '')
    from public.profiles p
    left join public.mitarbeiter m
      on m.id = coalesce(p.mitarbeiter_uuid, public.ma_von_source(p.mitarbeiter_id), public.ma_von_name(p.name))
   where p.id = auth.uid() and coalesce(p.aktiv, true)
   limit 1;
$$;
revoke all on function public.app_state_eigene_ids() from public, anon;
revoke all on function public.app_state_eigener_name() from public, anon;
grant execute on function public.app_state_eigene_ids() to authenticated, service_role;
grant execute on function public.app_state_eigener_name() to authenticated, service_role;

-- ------------------------------------------------------------
-- 2) LES PIÈCES PURES (immuables, jouées au banc sans compte)
-- ------------------------------------------------------------
-- L'identité d'une entrée : la première alternative dont tous les champs sont
-- remplis ([["id"]] par défaut ; [["id"], ["fahrzeugId", "von"]] = id, sinon
-- véhicule|début).
create or replace function public.app_state_eigen_id(p_e jsonb, p_idspec jsonb)
returns text
language sql
immutable
as $$
  select (select string_agg(p_e ->> f, '|' order by o)
            from jsonb_array_elements_text(a.alt) with ordinality t(f, o))
    from jsonb_array_elements(coalesce(p_idspec, '[["id"]]'::jsonb)) with ordinality a(alt, ao)
   where jsonb_typeof(p_e) = 'object'
     and not exists (select 1 from jsonb_array_elements_text(a.alt) f where nullif(p_e ->> f, '') is null)
   order by a.ao
   limit 1;
$$;

-- « À moi » : champ = un de mes ids ; tableau qui me contient ; renvoi vers une
-- de mes entrées d'une partie déjà lue ; clé d'objet = mon id ; le nom, en
-- repli, seulement quand l'entrée ne porte aucun des champs d'id.
create or replace function public.app_state_eigen_ist(p_e jsonb, p_regel jsonb, p_ids text[], p_name text,
                                                      p_verweise jsonb, p_schluessel text default null)
returns boolean
language sql
immutable
as $$
  select coalesce(coalesce(p_regel, '{}'::jsonb) <> '{}'::jsonb and (
       (coalesce((p_regel ->> 'schluessel')::boolean, false) and p_schluessel = any(p_ids))
    or (jsonb_typeof(p_e) = 'object' and (
         exists (select 1 from jsonb_array_elements_text(coalesce(p_regel -> 'felder', '[]')) f
                  where jsonb_typeof(p_e -> f) in ('string', 'number') and (p_e ->> f) = any(p_ids))
      or (p_name is not null
          and not exists (select 1 from jsonb_array_elements_text(coalesce(p_regel -> 'felder', '[]')) f
                           where nullif(p_e ->> f, '') is not null)
          and exists (select 1 from jsonb_array_elements_text(coalesce(p_regel -> 'namen', '[]')) n
                       where lower(btrim(p_e ->> n)) = p_name))
      or exists (select 1 from jsonb_array_elements_text(coalesce(p_regel -> 'enthaelt', '[]')) f
                  where jsonb_typeof(p_e -> f) = 'array'
                    and exists (select 1 from jsonb_array_elements_text(p_e -> f) x where x = any(p_ids)))
      or exists (select 1 from jsonb_array_elements(coalesce(p_regel -> 'verweis', '[]')) v
                  where nullif(p_e ->> (v ->> 'feld'), '') is not null
                    and coalesce(p_verweise -> (v ->> 'teil'), '[]') ? (p_e ->> (v ->> 'feld')))))), false);
$$;

-- Ce que je vois d'UNE entrée : la mienne (champs `eigen_felder` si nommés ;
-- `unter_eigen` : sous-objets réduits à mes clés ; `nur_eigene_in` : tableaux
-- réduits à mes ids) ; celle d'un autre selon `fremd` (nein | voll | felder),
-- et seulement si les champs `fremd_nur_ohne` sont vides (Gruppenschulung) ;
-- `fremd_ohne` retire des champs d'une entrée « voll » (qui conduit quoi).
create or replace function public.app_state_eigen_zeigen(p_e jsonb, p_teil jsonb, p_eigen boolean, p_ids text[])
returns jsonb
language plpgsql
immutable
as $$
declare
  r jsonb;
  u text;
begin
  if jsonb_typeof(p_e) <> 'object' then
    return case when p_eigen or coalesce(p_teil ->> 'fremd', 'nein') <> 'nein' then p_e end;
  end if;
  if p_eigen then
    r := case when p_teil ? 'eigen_felder'
              then coalesce((select jsonb_object_agg(k, p_e -> k)
                               from jsonb_array_elements_text(p_teil -> 'eigen_felder') k where p_e ? k), '{}')
              else p_e end;
    for u in select jsonb_array_elements_text(coalesce(p_teil -> 'unter_eigen', '[]')) loop
      if jsonb_typeof(r -> u) = 'object' then
        r := jsonb_set(r, array[u], coalesce((select jsonb_object_agg(k, v) from jsonb_each(r -> u) x(k, v)
                                                where k = any(p_ids)), '{}'));
      end if;
    end loop;
    for u in select jsonb_array_elements_text(coalesce(p_teil -> 'nur_eigene_in', '[]')) loop
      if jsonb_typeof(r -> u) = 'array' then
        r := jsonb_set(r, array[u], coalesce((select jsonb_agg(x) from jsonb_array_elements(r -> u) x
                                                where x #>> '{}' = any(p_ids)), '[]'));
      end if;
    end loop;
    return r;
  end if;
  if exists (select 1 from jsonb_array_elements_text(coalesce(p_teil -> 'fremd_nur_ohne', '[]')) f
              where nullif(p_e ->> f, '') is not null) then
    return null;
  end if;
  return case coalesce(p_teil ->> 'fremd', 'nein')
           when 'voll' then p_e - coalesce(array(select jsonb_array_elements_text(p_teil -> 'fremd_ohne')), '{}')
           when 'felder' then coalesce((select jsonb_object_agg(k, p_e -> k)
                                          from jsonb_array_elements_text(p_teil -> 'fremd_felder') k where p_e ? k), '{}')
           else null end;
end;
$$;

-- La projection d'une valeur sur ma part. Les parties hors spécification
-- n'arrivent pas (l'écran les retrouve vides par sa normalisation) ;
-- form « wert » = la partie entière (réglages sans personne).
create or replace function public.app_state_eigen_projektion(p_spec jsonb, p_wert jsonb, p_ids text[], p_name text)
returns jsonb
language plpgsql
immutable
as $$
declare
  t jsonb;
  f text;
  v jsonb;
  e jsonb;
  k text;
  z jsonb;
  mein boolean;
  liste jsonb;
  objekt jsonb;
  eigene jsonb;
  aus jsonb := '{}';
  verweise jsonb := '{}';
begin
  if jsonb_typeof(p_wert) <> 'object' then return '{}'; end if;
  for t in select jsonb_array_elements(p_spec -> 'teile') loop
    f := t ->> 'feld';
    v := p_wert -> f;
    if v is null then continue; end if;
    case coalesce(t ->> 'form', 'liste')
      when 'wert' then
        aus := aus || jsonb_build_object(f, v);
      when 'liste' then
        if jsonb_typeof(v) <> 'array' then continue; end if;
        liste := '[]'; eigene := '[]';
        for e in select jsonb_array_elements(v) loop
          mein := public.app_state_eigen_ist(e, t -> 'eigen', p_ids, p_name, verweise);
          if mein then eigene := eigene || to_jsonb(public.app_state_eigen_id(e, t -> 'id')); end if;
          z := public.app_state_eigen_zeigen(e, t, mein, p_ids);
          if z is not null then liste := liste || jsonb_build_array(z); end if;
        end loop;
        verweise := verweise || jsonb_build_object(coalesce(t ->> 'teil', f), eigene);
        aus := aus || jsonb_build_object(f, liste);
      when 'objekt' then
        if jsonb_typeof(v) <> 'object' then continue; end if;
        objekt := '{}'; eigene := '[]';
        for k, e in select x.key, x.value from jsonb_each(v) x loop
          mein := public.app_state_eigen_ist(e, t -> 'eigen', p_ids, p_name, verweise, k);
          if mein then eigene := eigene || to_jsonb(k); end if;
          z := public.app_state_eigen_zeigen(e, t, mein, p_ids);
          if z is not null then objekt := objekt || jsonb_build_object(k, z); end if;
        end loop;
        verweise := verweise || jsonb_build_object(coalesce(t ->> 'teil', f), eigene);
        aus := aus || jsonb_build_object(f, objekt);
      else null;
    end case;
  end loop;
  return aus;
end;
$$;

-- La fusion. `p_neu` = ce que l'écran a écrit sur sa projection. Règles par
-- partie (`schreiben`) : nein = rien ne change (une insertion ou un retrait
-- lève) ; anhaengen = insérer une entrée à moi ; eigen = insérer, changer,
-- retirer les miennes (sauf `geschuetzt`, qui garde la valeur du serveur ;
-- `eigen_aenderbar` borne les champs) ; une entrée d'un autre que je vois ne
-- change que dans `fremd_aenderbar` ({champ: "frei" | "eigen_oder_null"}).
-- `erlaubt` ({champ: [valeurs]}) borne ce que j'insère ou change chez moi
-- (un champ inchangé ne se juge pas) ; `erlaubt_vorher` borne ce que je reprends.
create or replace function public.app_state_eigen_mischen(p_spec jsonb, p_voll jsonb, p_neu jsonb, p_ids text[], p_name text)
returns jsonb
language plpgsql
immutable
as $$
declare
  t jsonb;
  f text;
  modus text;
  r jsonb := case when jsonb_typeof(p_voll) = 'object' then p_voll else '{}' end;
  va jsonb := '{}';     -- mes ids par partie, sur la valeur d'avant (ce que l'écran a vu)
  vn jsonb := '{}';     -- mes ids par partie, sur la valeur fondue (renvois des insertions)
  vv jsonb; nn jsonb;
  nmap jsonb; vmap jsonb;
  e jsonb; ne jsonb; ae jsonb; neu jsonb;
  id text; k text; regel text;
  mein boolean;
  res jsonb; eig_a jsonb; eig_n jsonb;
  vorne jsonb; hinten jsonb; pos bigint;
  geaendert jsonb := '[]';
begin
  if jsonb_typeof(p_neu) <> 'object' then
    raise exception 'app_state_eigen : valeur illisible' using errcode = '22023';
  end if;
  for t in select jsonb_array_elements(p_spec -> 'teile') loop
    f := t ->> 'feld';
    modus := coalesce(t ->> 'schreiben', 'nein');
    if coalesce(t ->> 'form', 'liste') = 'wert' then continue; end if;

    if coalesce(t ->> 'form', 'liste') = 'liste' then
      vv := case when jsonb_typeof(r -> f) = 'array' then r -> f else '[]' end;
      nn := case when jsonb_typeof(p_neu -> f) = 'array' then p_neu -> f end;
      vmap := '{}'; eig_a := '[]';
      for e in select jsonb_array_elements(vv) loop
        id := public.app_state_eigen_id(e, t -> 'id');
        if id is null then continue; end if;
        mein := public.app_state_eigen_ist(e, t -> 'eigen', p_ids, p_name, va);
        if mein then eig_a := eig_a || to_jsonb(id); end if;
        if not vmap ? id then vmap := vmap || jsonb_build_object(id, mein); end if;
      end loop;
      va := va || jsonb_build_object(coalesce(t ->> 'teil', f), eig_a);
      if nn is null then
        vn := vn || jsonb_build_object(coalesce(t ->> 'teil', f), eig_a);
        continue;
      end if;
      nmap := '{}';
      for e in select jsonb_array_elements(nn) loop
        id := public.app_state_eigen_id(e, t -> 'id');
        if id is null then continue; end if;   -- une entrée sans identité d'avant reste telle quelle (①)
        if not nmap ? id then nmap := nmap || jsonb_build_object(id, e); end if;
      end loop;
      res := '[]';
      -- ① les entrées d'avant, dans leur ordre
      for e in select jsonb_array_elements(vv) loop
        id := public.app_state_eigen_id(e, t -> 'id');
        mein := id is not null and coalesce((vmap ->> id)::boolean, false);
        ae := case when id is null then null else public.app_state_eigen_zeigen(e, t, mein, p_ids) end;
        if ae is null then res := res || jsonb_build_array(e); continue; end if;
        if not nmap ? id then
          if mein and modus = 'eigen' then geaendert := geaendert || to_jsonb(f || ':' || id); continue; end if;
          raise exception 'app_state_eigen : « % » ne se retire pas ici (%)', f, id using errcode = '42501';
        end if;
        ne := nmap -> id;
        if ne = ae then res := res || jsonb_build_array(e); continue; end if;
        neu := e;
        if mein and modus = 'eigen' then
          for k in select x from jsonb_object_keys(ne) x
                    where (not t ? 'eigen_aenderbar' or t -> 'eigen_aenderbar' ? x)
                      and not coalesce(t -> 'geschuetzt', '[]') ? x loop
            if coalesce(t -> 'unter_eigen', '[]') ? k and jsonb_typeof(ne -> k) = 'object' then
              neu := jsonb_set(neu, array[k], coalesce(case when jsonb_typeof(e -> k) = 'object' then e -> k end, '{}')
                       || coalesce((select jsonb_object_agg(x.key, x.value) from jsonb_each(ne -> k) x
                                     where x.key = any(p_ids)), '{}'));
            else
              neu := neu || jsonb_build_object(k, ne -> k);
            end if;
          end loop;
          if not t ? 'eigen_aenderbar' and not t ? 'eigen_felder' then
            for k in select x from jsonb_object_keys(ae) x where not ne ? x and not coalesce(t -> 'geschuetzt', '[]') ? x loop
              neu := neu - k;
            end loop;
          end if;
          if not public.app_state_eigen_ist(neu, t -> 'eigen', p_ids, p_name, va) then
            raise exception 'app_state_eigen : « % » % cesserait d''être à moi', f, id using errcode = '42501';
          end if;
          for k in select x from jsonb_object_keys(coalesce(t -> 'erlaubt', '{}')) x loop
            if (neu -> k) is distinct from (e -> k)
               and not (t -> 'erlaubt' -> k) @> jsonb_build_array(coalesce(neu -> k, 'null'::jsonb)) then
              raise exception 'app_state_eigen : « %.% » hors des valeurs permises', f, k using errcode = '42501';
            end if;
          end loop;
          for k in select x from jsonb_object_keys(coalesce(t -> 'erlaubt_vorher', '{}')) x loop
            if not (t -> 'erlaubt_vorher' -> k) @> jsonb_build_array(coalesce(e -> k, 'null'::jsonb)) then
              raise exception 'app_state_eigen : « % » % n''est plus à reprendre (%)', f, id, k using errcode = '42501';
            end if;
          end loop;
          geaendert := geaendert || to_jsonb(f || ':' || id);
        else
          for k, regel in select x.key, x.value #>> '{}' from jsonb_each(coalesce(t -> 'fremd_aenderbar', '{}')) x loop
            if (ne -> k) is not distinct from (ae -> k) then continue; end if;
            if regel = 'eigen_oder_null'
               and not coalesce((ne ->> k) = any(p_ids)
                        or (coalesce(jsonb_typeof(ne -> k), 'null') = 'null' and (e ->> k) = any(p_ids)), false) then
              raise exception 'app_state_eigen : « %.% » ne s''écrit qu''à mon nom', f, k using errcode = '42501';
            end if;
            neu := case when ne ? k then neu || jsonb_build_object(k, ne -> k) else neu - k end;
          end loop;
        end if;
        res := res || jsonb_build_array(neu);
      end loop;
      -- ② les insertions (une entrée à moi, jamais par-dessus une entrée cachée)
      vorne := '[]'; hinten := '[]';
      for e, pos in select x, o from jsonb_array_elements(nn) with ordinality y(x, o) loop
        id := public.app_state_eigen_id(e, t -> 'id');
        if vmap ? id then continue; end if;
        if modus not in ('eigen', 'anhaengen') then
          raise exception 'app_state_eigen : « % » ne reçoit pas d''entrée ici', f using errcode = '42501';
        end if;
        if not public.app_state_eigen_ist(e, t -> 'eigen', p_ids, p_name, vn) then
          raise exception 'app_state_eigen : l''entrée neuve de « % » n''est pas à moi', f using errcode = '42501';
        end if;
        for k in select x from jsonb_object_keys(coalesce(t -> 'erlaubt', '{}')) x loop
          if not (t -> 'erlaubt' -> k) @> jsonb_build_array(coalesce(e -> k, 'null'::jsonb)) then
            raise exception 'app_state_eigen : « %.% » hors des valeurs permises', f, k using errcode = '42501';
          end if;
        end loop;
        vmap := vmap || jsonb_build_object(id, true);
        geaendert := geaendert || to_jsonb(f || ':' || id);
        if pos = 1 and jsonb_array_length(nn) > 1 then vorne := vorne || jsonb_build_array(e);
        else hinten := hinten || jsonb_build_array(e); end if;
      end loop;
      res := vorne || res || hinten;
      r := r || jsonb_build_object(f, res);
      eig_n := '[]';
      for e in select jsonb_array_elements(res) loop
        if public.app_state_eigen_ist(e, t -> 'eigen', p_ids, p_name, vn) then
          eig_n := eig_n || to_jsonb(public.app_state_eigen_id(e, t -> 'id'));
        end if;
      end loop;
      vn := vn || jsonb_build_object(coalesce(t ->> 'teil', f), eig_n);

    elsif t ->> 'form' = 'objekt' then
      vv := case when jsonb_typeof(r -> f) = 'object' then r -> f else '{}' end;
      nn := case when jsonb_typeof(p_neu -> f) = 'object' then p_neu -> f end;
      eig_a := coalesce((select jsonb_agg(x.key) from jsonb_each(vv) x
                          where public.app_state_eigen_ist(x.value, t -> 'eigen', p_ids, p_name, va, x.key)), '[]');
      va := va || jsonb_build_object(coalesce(t ->> 'teil', f), eig_a);
      vn := vn || jsonb_build_object(coalesce(t ->> 'teil', f), eig_a);
      if nn is null then continue; end if;
      if modus <> 'eigen' then
        if exists (select 1 from jsonb_each(nn) x where not vv ? x.key) then
          raise exception 'app_state_eigen : « % » ne reçoit pas d''entrée ici', f using errcode = '42501';
        end if;
        continue;   -- lecture seule : ce que l'écran renvoie ne change rien
      end if;
      for k, ne in select x.key, x.value from jsonb_each(nn) x loop
        if not public.app_state_eigen_ist(ne, t -> 'eigen', p_ids, p_name, vn, k) then
          if vv ? k and public.app_state_eigen_zeigen(vv -> k, t, false, p_ids) is not distinct from ne then continue; end if;
          raise exception 'app_state_eigen : « %.% » n''est pas à moi', f, k using errcode = '42501';
        end if;
        if vv -> k is distinct from ne then
          vv := vv || jsonb_build_object(k, ne);
          geaendert := geaendert || to_jsonb(f || ':' || k);
        end if;
      end loop;
      for k in select x from jsonb_array_elements_text(eig_a) x loop
        if not nn ? k then vv := vv - k; geaendert := geaendert || to_jsonb(f || ':' || k); end if;
      end loop;
      r := r || jsonb_build_object(f, vv);
    end if;
  end loop;

  -- La suite d'une réponse à une Stellungnahme : le dossier se ferme quand
  -- chacun des nommés a répondu (notation/repository.js#stellungnahmeAntworten,
  -- unbeantwortetVon). L'écran ne voit que SA réponse : le serveur décide.
  if p_spec ->> 'nachher' = 'stellungnahme_status' and jsonb_typeof(r -> 'stellungnahmen') = 'array' then
    r := jsonb_set(r, '{stellungnahmen}', (
      select coalesce(jsonb_agg(
        case when geaendert ? ('stellungnahmen:' || (s ->> 'id')) then
          case when s ->> 'status' = 'offen'
                and not exists (select 1 from jsonb_array_elements_text(coalesce(s -> 'verursacher', '[]')) v
                                 where nullif(btrim(coalesce(s #>> array['antworten', v, 'text'], '')), '') is null)
               then s || jsonb_build_object('status', 'erledigt', 'erledigtAm', to_jsonb(now()), 'updatedAt', to_jsonb(now()))
               else s || jsonb_build_object('updatedAt', to_jsonb(now())) end
        else s end order by o), '[]')
        from jsonb_array_elements(r -> 'stellungnahmen') with ordinality x(s, o)));
  end if;
  return r;
end;
$$;

revoke all on function public.app_state_eigen_id(jsonb, jsonb) from public, anon;
revoke all on function public.app_state_eigen_ist(jsonb, jsonb, text[], text, jsonb, text) from public, anon;
revoke all on function public.app_state_eigen_zeigen(jsonb, jsonb, boolean, text[]) from public, anon;
revoke all on function public.app_state_eigen_projektion(jsonb, jsonb, text[], text) from public, anon;
revoke all on function public.app_state_eigen_mischen(jsonb, jsonb, jsonb, text[], text) from public, anon;
grant execute on function public.app_state_eigen_id(jsonb, jsonb) to authenticated, service_role;
grant execute on function public.app_state_eigen_ist(jsonb, jsonb, text[], text, jsonb, text) to authenticated, service_role;
grant execute on function public.app_state_eigen_zeigen(jsonb, jsonb, boolean, text[]) to authenticated, service_role;
grant execute on function public.app_state_eigen_projektion(jsonb, jsonb, text[], text) to authenticated, service_role;
grant execute on function public.app_state_eigen_mischen(jsonb, jsonb, jsonb, text[], text) to authenticated, service_role;

-- ------------------------------------------------------------
-- 3) LES DEUX PORTES
-- ------------------------------------------------------------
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
begin
  if auth.uid() is null then return null; end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null then return null; end if;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key;
  if not found or v_row.value is null then return null; end if;
  begin v_wert := v_row.value::jsonb; exception when others then return null; end;
  return jsonb_build_object(
    'value', public.app_state_eigen_projektion(v_spec, v_wert, public.app_state_eigene_ids(), public.app_state_eigener_name())::text,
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
  v_spec jsonb;
  v_row  record;
  v_voll jsonb;
  v_neu  jsonb;
  v_ids  text[] := public.app_state_eigene_ids();
  v_name text := public.app_state_eigener_name();
  v_aus  jsonb;
begin
  if auth.uid() is null then
    raise exception 'app_state_eigen_schreiben : pas de session' using errcode = '42501';
  end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null then
    raise exception 'app_state_eigen_schreiben : % n''a pas de part' , p_key using errcode = '42501';
  end if;
  begin v_neu := p_wert::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : valeur illisible' using errcode = '22023';
  end;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key for update;
  if not found then
    v_aus := public.app_state_eigen_mischen(v_spec, '{}', v_neu, v_ids, v_name);
    insert into public.app_state (key, value, version, updated_at) values (p_key, v_aus::text, 1, now());
    return jsonb_build_object('version', 1);
  end if;
  if p_version is not null and v_row.version is distinct from p_version then
    raise exception 'Kollision: %', p_key using errcode = 'PT409';
  end if;
  begin v_voll := v_row.value::jsonb; exception when others then
    raise exception 'app_state_eigen_schreiben : % illisible au serveur', p_key using errcode = '22023';
  end;
  v_aus := public.app_state_eigen_mischen(v_spec, v_voll, v_neu, v_ids, v_name);
  if v_aus is not distinct from v_voll then
    return jsonb_build_object('version', v_row.version, 'unveraendert', true);
  end if;
  update public.app_state set value = v_aus::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = p_key;
  return jsonb_build_object('version', coalesce(v_row.version, 0) + 1);
end;
$$;
revoke all on function public.app_state_eigen_lesen(text) from public, anon;
revoke all on function public.app_state_eigen_schreiben(text, text, bigint) from public, anon;
grant execute on function public.app_state_eigen_lesen(text) to authenticated, service_role;
grant execute on function public.app_state_eigen_schreiben(text, text, bigint) to authenticated, service_role;
comment on function public.app_state_eigen_lesen(text) is
  'W4 27.10.2026 : la part du compte connecte d''une cle partagee (app_state_eigen_spec), avec la version de la ligne. NULL : cle sans part, absente ou illisible.';
comment on function public.app_state_eigen_schreiben(text, text, bigint) is
  'W4 27.10.2026 : fond dans la valeur complete ce que l''ecran a ecrit sur sa part. PT409 = version perimee (collision) ; 42501 = toucher ce qui n''est pas a moi.';

-- ------------------------------------------------------------
-- 4) LES QUATRE CLÉS (formes lues dans le code, 27.10 ; voir docs/W4-RLS-LESEN.md)
-- ------------------------------------------------------------
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:fuelreq', '{"teile": [
     {"feld": "anfragen", "eigen": {"felder": ["maId"], "namen": ["name", "maName"]}, "schreiben": "eigen",
      "geschuetzt": ["maId", "betragFreigegeben", "bearbeiter", "bearbeitungNotiz", "freigegebenFuer"]},
     {"feld": "transaktionen", "eigen": {"verweis": [{"feld": "anfrageId", "teil": "anfragen"}]}},
     {"feld": "belege", "eigen": {"verweis": [{"feld": "transaktionId", "teil": "transaktionen"}]}, "schreiben": "eigen"},
     {"feld": "chats", "eigen": {"verweis": [{"feld": "transaktionId", "teil": "transaktionen"}]}, "schreiben": "anhaengen"},
     {"feld": "bewegungen", "eigen": {"felder": ["maId"]}, "schreiben": "anhaengen"},
     {"feld": "lohnabzuege", "eigen": {"felder": ["maId"], "namen": ["maName"]}},
     {"feld": "rueckzahlungen", "eigen": {"felder": ["maId"], "namen": ["maName"], "verweis": [{"feld": "anfrageId", "teil": "anfragen"}]}},
     {"feld": "konten", "form": "objekt", "eigen": {"schluessel": true}},
     {"feld": "verbrauchRegeln", "form": "wert"}]}',
   'MA : ses Anfragen (einreichen, Beleg -> statut), leurs transactions/Belege/chats, ses mouvements et son compte ; les regles de consommation. Ecrit : Anfrage, Beleg, chat, mouvement.'),
  ('state:notation', '{"nachher": "stellungnahme_status", "teile": [
     {"feld": "stellungnahmen", "eigen": {"enthaelt": ["verursacher"]},
      "eigen_felder": ["id", "betreff", "baustelle", "createdAt", "status", "verursacher", "antworten"],
      "unter_eigen": ["antworten"], "nur_eigene_in": ["verursacher"],
      "schreiben": "eigen", "eigen_aenderbar": ["antworten"]},
     {"feld": "notenVorschlaege", "eigen": {"felder": ["mitarbeiterId"]}, "schreiben": "eigen",
      "erlaubt": {"quelle": ["puenktlichkeit"], "status": ["vorgeschlagen"]},
      "erlaubt_vorher": {"quelle": ["puenktlichkeit"], "status": ["vorgeschlagen"]}},
     {"feld": "regeln", "form": "wert"}]}',
   'MA : les Stellungnahmen ou il est nomme (objet, chantier, date, statut, SA reponse — jamais les autres noms, le recit ni la Schuldfrage, n°32), ses propositions de ponctualite (Check-in), le bareme. Aucune note.'),
  ('state:fuhrpark', '{"teile": [
     {"feld": "fahrzeuge", "eigen": {"felder": ["mitarbeiterId"]}, "fremd": "voll", "fremd_ohne": ["mitarbeiterId"],
      "fremd_aenderbar": {"mitarbeiterId": "eigen_oder_null"}, "schreiben": "nein"},
     {"feld": "zuordnungen", "id": [["id"], ["fahrzeugId", "von"]], "eigen": {"felder": ["mitarbeiterId"]},
      "fremd": "felder", "fremd_felder": ["id", "fahrzeugId", "von", "bis"],
      "fremd_aenderbar": {"bis": "frei", "beendetVon": "frei", "beendetAm": "frei"}, "schreiben": "eigen"},
     {"feld": "protokolle", "eigen": {"felder": ["maId"]}, "fremd": "felder",
      "fremd_felder": ["id", "fahrzeugId", "kennzeichen", "art", "km", "tank", "widerrufen", "ts"], "schreiben": "anhaengen"},
     {"feld": "dokumente", "eigen": {"felder": ["maId"]}, "schreiben": "anhaengen"},
     {"feld": "ereignisse", "eigen": {"felder": ["meldungMaId"]}, "schreiben": "anhaengen"},
     {"feld": "fahrzeugAnfragen", "eigen": {"felder": ["maId"], "namen": ["maName"]}, "schreiben": "anhaengen"},
     {"feld": "fuehrerscheine", "form": "objekt", "eigen": {"schluessel": true}},
     {"feld": "einstellungen", "form": "wert"}]}',
   'MA : la liste des vehicules sans leur conducteur (QR, Anfrage, Kraftstoff), les periodes sans les noms, le dernier etat de chaque vehicule sans signature ni personne ; ses protocoles, pieces, pannes, demandes, SON permis. Jamais assurances ni couts.'),
  ('state:verwaltung', '{"teile": [
     {"feld": "maDokumente", "eigen": {"felder": ["mitarbeiterId"]}},
     {"feld": "dokumentTypen", "form": "wert"},
     {"feld": "urlaubKonto", "form": "objekt", "eigen": {"schluessel": true}},
     {"feld": "schulungen", "eigen": {"felder": ["mitarbeiterId"]}, "fremd": "felder", "fremd_nur_ohne": ["mitarbeiterId"],
      "fremd_felder": ["id", "thema", "von", "datum", "bis", "bisDatum", "ablaufAm", "notiz", "deletedAt"]},
     {"feld": "urlaubVorlage", "form": "wert"}]}',
   'MA, lecture seule : ses pieces et les types, SON compte de conges, ses Unterweisungen ; la Vorlage du Urlaubsantrag. Des Schulungen des autres, seules les Gruppenschulungen (sans personne).')
on conflict (grundschluessel) do update set spec = excluded.spec, notiz = excluded.notiz;
