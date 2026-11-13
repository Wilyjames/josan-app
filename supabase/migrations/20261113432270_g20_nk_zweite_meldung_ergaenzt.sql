-- =============================================================================
-- G20 · 12.11.2026 (M1.ba-15) — LA SECONDE MELDUNG D'UN MITARBEITER COMPLÈTE LE
-- DOSSIER OUVERT, AU SERVEUR. Décision du propriétaire du 12.11 (14:10Z, choix A,
-- relayée par M2 …dpb2 et M1) : l'Ergänzung du MA S'AJOUTE au dossier ouvert, en
-- AJOUT seulement. Il ne modifie rien et ne lit rien de plus.
--
-- CONSTAT (sondes PGlite sur le banc w4/luecke-g20, 12.11) : la part du MA sur
-- state:nichtkonformitaeten (app_state_ma_kvd_nk_sicht, 20261108100300,
-- « verbergen ») ne porte PAS le dossier d'autrui. Le client du MA ne voit donc
-- jamais le jumeau ouvert : `erfassen` (src/lib/audit/nichtkonformitaeten.js:555)
-- crée une fiche NEUVE, que le serveur écrit. Résultat : deux dossiers pour un
-- même fait. C'est le doublon que la règle R3.3 (point 5) voulait éviter.
--
-- GESTE : un déclencheur BEFORE UPDATE sur app_state, trg_14 (il passe avant le juge
-- du MA, trg_15_app_state_ma_eigene, qui juge ensuite la valeur transformée avec
-- la règle G20 déjà posée en 20261109070000 : ergaenzungen = liste, kein_weg,
-- hat:von, name:von, hat:am). Il n'agit que si TOUT ceci est vrai :
--   · la clé est state:nichtkonformitaeten ;
--   · read_from["nk:zweite_meldung"] = "an" (ABSENT = AUS) ;
--   · la session est celle d'un Mitarbeiter (app_state_ma_sitzung).
-- Pour chaque fiche NEUVE (id absent de l'ancienne valeur), d'origine « meldung »,
-- qui a un JUMEAU OUVERT dans l'ancienne valeur (mêmes règles que `zwilling` de
-- nichtkonformitaeten.js:555 : même titre, même origine et même ref d'origine,
-- même objet, pas d'abschluss), la fiche neuve n'est PAS ajoutée comme dossier :
-- elle devient une entrée `ergaenzungen` du jumeau, avec von, rolle, am,
-- beschreibung, ref (et sid si la fiche en porte un). Le même nom avec le même
-- texte, déjà présent, n'ajoute rien (le double clic, comme dans le client).
-- RIEN d'autre du dossier d'autrui ne change.
--
-- CONFIDENTIALITÉ : la part du MA (app_state_ma_kvd_nk_sicht) n'est PAS touchée,
-- et le MA ne lit rien de plus. La réponse d'app_state_eigen_schreiben reste
-- { version } : ni contenu, ni auteur, ni identifiant du dossier d'autrui.
-- Aucun droit de lecture n'est donné. Le seul droit d'écriture ajouté est
-- l'ajout d'une Ergänzung, déjà permis par 20261109070000, et ici derrière
-- l'interrupteur AUS.
--
-- AMENDEMENT 12.11 (M2 …el4k, OUI à l'écart 2 ; migration pas encore posée) :
--   · SA TRACE : sous AN, la part du MA (app_state_ma_kvd_nk_sicht, redéfinie ici)
--     montre chaque Meldung qu'il a vu ranger, TELLE QU'IL L'A ÉCRITE (elle est gardée
--     dans l'Ergänzung, clé `meldung`), plus ses propres Ergänzungen de cette Meldung
--     (clé `zu`), et la suite donnée (bewertung, ursache, abschluss). Rien d'autre du
--     dossier d'autrui : ni qu'il existe, ni son id, son titre
--     exact ou son auteur. PAS D'ORACLE : « neuf » et « complété » donnent
--     la même réponse ({ version }) et la même part ; sous AN la part est rangée par
--     erfasstAm (puis l'ordre d'origine), dans les deux mondes. Sous AUS : le corps
--     d'aujourd'hui (20261108100300), mot pour mot.
--   · L'ÉCHO (TOUJOURS, même AUS) : app_state_ma_einblenden réécrit comme fiche neuve
--     un id vu dans la part mais absent du vrai. trg_14 retire donc toute fiche neuve
--     dont (id, sid) est une Meldung rangée ; les Ergänzungen neuves qu'elle porte (le
--     chemin « ergänzt » du client sur sa propre fiche) vont au dossier, marquées `zu`.
--     D'autres changements de cette fiche sont ignorés (elle est en lecture seule).
--   · DÉCISION DU PROPRIÉTAIRE 16:05Z (…3654), option (a) : sa Meldung rangée montre la
--     SUITE donnée par le bureau au dossier qui la porte — bewertung, ursache, abschluss —
--     et rien d'autre (JAMAIS les massnahmen, ni contenu, auteur ou id du dossier). Ainsi
--     « neuf » et « complété » restent égaux aussi après le traitement (pas d'oracle différé).
--   · TITRE NORMALISÉ pour le jumeau : bords, casse, espaces multiples (nk_titel_norm).
--   · Le double clic : une Meldung rangée du même nom avec le même texte → rien de plus.
--   · (relecture M2.fautes-serveur …4mvv) l'écho n'est retiré que si la Meldung rangée est à
--     l'auteur de la session ; le WHEN de trg_14 filtre la clé (comme trg_15t / trg_15u).
--   · Les doublons déjà créés ne sont PAS repris (aucune réécriture de données).
--
-- ROLLBACK (rejouable) : enlever l'interrupteur suffit :
--   update public.app_config set value = value - 'nk:zweite_meldung' where key = 'read_from';
-- et, pour retirer le geste :
--   drop trigger if exists trg_14_nk_zweite_meldung on public.app_state;
--   drop function if exists public.app_state_nk_zweite_meldung();
--   drop function if exists public.nk_zweite_meldung_an();
--   drop function if exists public.nk_titel_norm(text);
--   puis rejouer 20261108100300 (app_state_ma_kvd_nk_sicht) et
--   select public.dokumente_probe_wachen_angleichen();
-- =============================================================================

create or replace function public.nk_zweite_meldung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'nk:zweite_meldung' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.nk_zweite_meldung_an() is
  'G20 : read_from["nk:zweite_meldung"] = "an". Absent = AUS : la seconde Meldung du MA reste un dossier neuf (comme avant).';
revoke all on function public.nk_zweite_meldung_an() from public, anon;

create or replace function public.nk_titel_norm(p text)
returns text
language sql
immutable
set search_path = ''
as $$
  select lower(btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g')));
$$;
comment on function public.nk_titel_norm(text) is
  'G20 : le titre comparé pour le jumeau — bords, casse et espaces multiples ne comptent pas.';
-- Fonction NEUVE : pas d'EXECUTE pour public ni anon (verdict A.mig, règle du 12.11 17:45Z).
-- Seul le déclencheur (security definer, propriétaire) l'appelle : aucun grant n'est nécessaire.
revoke execute on function public.nk_titel_norm(text) from public, anon;

create or replace function public.app_state_nk_zweite_meldung()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt     jsonb;
  v_neu     jsonb;
  v_alt_ids text[];
  v_e       jsonb;
  v_y       jsonb;
  v_m       jsonb;
  v_zu_id   text;
  v_tid     text;
  v_twin    jsonb;
  v_text    text;
  v_von     text;
  v_erg     jsonb;
  v_weg     text[] := '{}';
  v_zu      jsonb := '{}'::jsonb;   -- id du jumeau → les Ergänzungen à ajouter
  v_name    text;
begin
  if public.app_state_grundschluessel(new.key) <> 'state:nichtkonformitaeten' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  if old.value is not distinct from new.value then return new; end if;
  select a.ma_name into v_name from public.app_state_ma_akte() a;   -- la clé de nom de la session (comme la part)
  begin
    v_alt := old.value::jsonb;
    v_neu := new.value::jsonb;
  exception when others then
    return new;   -- forme illisible : les gardes suivantes jugent, rien n'est transformé
  end;
  if jsonb_typeof(v_alt) <> 'array' or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  select coalesce(array_agg(e ->> 'id') filter (where e ->> 'id' is not null), '{}')
    into v_alt_ids from jsonb_array_elements(v_alt) e where jsonb_typeof(e) = 'object';

  for v_e in select e from jsonb_array_elements(v_neu) e loop
    if jsonb_typeof(v_e) <> 'object' or coalesce(v_e ->> 'id', '') = '' or (v_e ->> 'id') = any (v_alt_ids) then continue; end if;

    -- ① L'ÉCHO (toujours) : la fiche est une Meldung déjà rangée (même id, même sid)
    v_tid := null; v_m := null;
    select a.t ->> 'id', x.k -> 'meldung' into v_tid, v_m
      from jsonb_array_elements(v_alt) with ordinality a(t, o)
      cross join lateral jsonb_array_elements(case when jsonb_typeof(a.t -> 'ergaenzungen') = 'array'
                                                   then a.t -> 'ergaenzungen' else '[]'::jsonb end) with ordinality x(k, m)
     where jsonb_typeof(a.t) = 'object' and jsonb_typeof(x.k) = 'object' and jsonb_typeof(x.k -> 'meldung') = 'object'
       and (x.k #>> '{meldung,id}') = (v_e ->> 'id')
       and v_name is not null and public.app_state_ma_namensschluessel(x.k #>> '{meldung,erfasstVon}') = v_name   -- SA Meldung seulement
       and case when v_e ? 'sid' then (x.k #>> '{meldung,sid}') is not distinct from (v_e ->> 'sid')
                else ((x.k -> 'meldung') - array['ergaenzungen', 'bewertung', 'ursache', 'abschluss'])
                     = (v_e - array['ergaenzungen', 'bewertung', 'ursache', 'abschluss']) end
     order by a.o, x.m
     limit 1;
    if v_tid is not null then
      v_weg := v_weg || (v_e ->> 'id');
      v_zu_id := coalesce(v_m ->> 'sid', v_m ->> 'id');
      select t into v_twin from jsonb_array_elements(v_alt) t where jsonb_typeof(t) = 'object' and t ->> 'id' = v_tid limit 1;
      for v_y in select y from jsonb_array_elements(case when jsonb_typeof(v_e -> 'ergaenzungen') = 'array'
                                                          then v_e -> 'ergaenzungen' else '[]'::jsonb end) y loop
        if jsonb_typeof(v_y) <> 'object' then continue; end if;
        if exists (select 1 from jsonb_array_elements(
                     case when jsonb_typeof(v_m -> 'ergaenzungen') = 'array' then v_m -> 'ergaenzungen' else '[]'::jsonb end
                     || case when jsonb_typeof(v_twin -> 'ergaenzungen') = 'array' then v_twin -> 'ergaenzungen' else '[]'::jsonb end
                     || coalesce(v_zu -> v_tid, '[]'::jsonb)) z
                    where (z ->> 'zu' is not distinct from v_zu_id or z = v_y)
                      and case when v_y ? 'sid' then (z ->> 'sid') is not distinct from (v_y ->> 'sid')
                               else (z - 'zu') = v_y end) then
          continue;   -- déjà rangée
        end if;
        v_zu := jsonb_set(v_zu, array[v_tid], coalesce(v_zu -> v_tid, '[]'::jsonb)
                  || jsonb_build_array(v_y || jsonb_build_object('zu', v_zu_id)), true);
      end loop;
      continue;
    end if;

    -- ② LA SECONDE MELDUNG : seulement sous AN
    if not public.nk_zweite_meldung_an() then continue; end if;
    if coalesce(v_e #>> '{herkunft,art}', '') <> 'meldung' then continue; end if;
    -- le jumeau OUVERT, dans l'ancienne valeur (le premier, comme `find`), titre normalisé
    v_tid := null;
    select a.t ->> 'id', a.t into v_tid, v_twin
      from jsonb_array_elements(v_alt) with ordinality a(t, o)
     where jsonb_typeof(a.t) = 'object'
       and coalesce(a.t -> 'abschluss', 'null'::jsonb) = 'null'::jsonb
       and public.nk_titel_norm(a.t ->> 'titel') = public.nk_titel_norm(v_e ->> 'titel')
       and coalesce(a.t #>> '{herkunft,art}', '') = 'meldung'
       and btrim(coalesce(a.t #>> '{herkunft,ref}', '')) = btrim(coalesce(v_e #>> '{herkunft,ref}', ''))
       and coalesce(a.t #>> '{ziel,art}', '') = coalesce(v_e #>> '{ziel,art}', '')
       and coalesce(a.t #>> '{ziel,id}', '') = coalesce(v_e #>> '{ziel,id}', '')
     order by a.o
     limit 1;
    if v_tid is null then continue; end if;
    v_weg := v_weg || (v_e ->> 'id');
    v_text := nullif(btrim(coalesce(v_e ->> 'beschreibung', '')), '');
    v_von := btrim(coalesce(v_e ->> 'erfasstVon', ''));
    -- le double clic : une Meldung rangée du même nom avec le même texte (dans le dossier, ou par ce geste) : rien de plus
    if exists (select 1 from jsonb_array_elements(
                 case when jsonb_typeof(v_twin -> 'ergaenzungen') = 'array' then v_twin -> 'ergaenzungen' else '[]'::jsonb end
                 || coalesce(v_zu -> v_tid, '[]'::jsonb)) x
                where jsonb_typeof(x -> 'meldung') = 'object'
                  and btrim(coalesce(x ->> 'von', '')) = v_von
                  and nullif(btrim(coalesce(x ->> 'beschreibung', '')), '') is not distinct from v_text) then
      continue;
    end if;
    v_erg := jsonb_build_object(
               'von', v_e -> 'erfasstVon',
               'rolle', v_e -> 'erfasstRolle',
               'am', v_e -> 'erfasstAm',
               'beschreibung', to_jsonb(v_text),
               'ref', coalesce(to_jsonb(nullif(btrim(coalesce(v_e #>> '{herkunft,ref}', '')), '')), 'null'::jsonb),
               'meldung', v_e)
             || case when v_e ? 'sid' then jsonb_build_object('sid', v_e -> 'sid') else '{}'::jsonb end;
    v_zu := jsonb_set(v_zu, array[v_tid], coalesce(v_zu -> v_tid, '[]'::jsonb) || jsonb_build_array(v_erg), true);
  end loop;

  if cardinality(v_weg) = 0 then return new; end if;
  new.value := coalesce((
    select jsonb_agg(case when v_zu ? (x.t ->> 'id')
                          then jsonb_set(x.t, '{ergaenzungen}',
                                 case when jsonb_typeof(x.t -> 'ergaenzungen') = 'array' then x.t -> 'ergaenzungen' else '[]'::jsonb end
                                 || (v_zu -> (x.t ->> 'id')), true)
                          else x.t end
                     order by x.o)
      from jsonb_array_elements(v_neu) with ordinality x(t, o)
     where not (jsonb_typeof(x.t) = 'object' and (x.t ->> 'id') = any (v_weg))), '[]'::jsonb)::text;
  return new;
end;
$$;
comment on function public.app_state_nk_zweite_meldung() is
  'G20 (12.11.2026) : toujours, l''écho d''une Meldung rangée est retiré (ses Ergänzungen neuves vont au dossier, marquées zu) ; sous read_from["nk:zweite_meldung"] = "an", la fiche NEUVE d''un MA qui a un jumeau ouvert devient une Ergänzung de ce jumeau (ajout seul, la Meldung gardée telle quelle) ; trg_15 juge ensuite.';
revoke all on function public.app_state_nk_zweite_meldung() from public, anon, authenticated;

drop trigger if exists trg_14_nk_zweite_meldung on public.app_state;
create trigger trg_14_nk_zweite_meldung
  before update on public.app_state
  for each row
  when (new.key in ('state:nichtkonformitaeten', 'demo:state:nichtkonformitaeten')
        and coalesce(current_setting('request.jwt.claims', true), '') <> ''
        and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
  execute function public.app_state_nk_zweite_meldung();

-- La part du MA : sous AUS, le corps de 20261108100300 mot pour mot ; sous AN, + SES Meldungen rangées.
create or replace function public.app_state_ma_kvd_nk_sicht(p_wert jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_basis jsonb;
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'array' then
    raise warning 'KV-DROITS A10 : state:nichtkonformitaeten de forme inattendue — part MA vide';
    return '[]'::jsonb;
  end if;
  v_basis := coalesce((
    select jsonb_agg(case when h.eigen then h.e else h.e || jsonb_build_object('erklaerungen', coalesce(h.meine, '[]'::jsonb)) end
                     order by h.n)
      from (select n.e, n.n,
                   (p_name is not null and public.app_state_ma_namensschluessel(n.e ->> 'erfasstVon') = p_name) as eigen,
                   (select jsonb_agg(x.k order by x.m)
                      from jsonb_array_elements(case when jsonb_typeof(n.e -> 'erklaerungen') = 'array'
                                                     then n.e -> 'erklaerungen' else '[]'::jsonb end) with ordinality x(k, m)
                     where jsonb_typeof(x.k) = 'object'
                       and public.app_state_ma_kvd_meins(x.k ->> 'maId', x.k ->> 'name', p_id, p_name)) as meine
              from jsonb_array_elements(p_wert) with ordinality n(e, n)
             where jsonb_typeof(n.e) = 'object') h
     where h.eigen or h.meine is not null), '[]'::jsonb);
  if p_name is null or not public.nk_zweite_meldung_an() then return v_basis; end if;
  -- G20 (AN) : chaque Meldung rangée qui est à lui, telle qu'il l'a écrite, + ses Ergänzungen `zu` ;
  -- du dossier qui la porte, SEULEMENT bewertung, ursache, abschluss (décision (a)). La part entière est rangée
  -- par erfasstAm (puis l'ordre d'origine).
  return coalesce((
    select jsonb_agg(u.e order by coalesce(u.e ->> 'erfasstAm', ''), u.o1, u.o2)
      from (select b.e, b.n as o1, 0::bigint as o2
              from jsonb_array_elements(v_basis) with ordinality b(e, n)
            union all
            select (x.k -> 'meldung')
                   -- décision du propriétaire 16:05Z (…3654), option (a) : la suite donnée par le bureau, et elle seule
                   || jsonb_build_object('bewertung', coalesce(n.e -> 'bewertung', 'null'::jsonb),
                                         'ursache', coalesce(n.e -> 'ursache', 'null'::jsonb),
                                         'abschluss', coalesce(n.e -> 'abschluss', 'null'::jsonb))
                   || coalesce((
                     select jsonb_build_object('ergaenzungen',
                              case when jsonb_typeof(x.k #> '{meldung,ergaenzungen}') = 'array' then x.k #> '{meldung,ergaenzungen}' else '[]'::jsonb end
                              || jsonb_agg(z.k - 'zu' order by z.m))
                       from jsonb_array_elements(n.e -> 'ergaenzungen') with ordinality z(k, m)
                      where jsonb_typeof(z.k) = 'object'
                        and (z.k ->> 'zu') = coalesce(x.k #>> '{meldung,sid}', x.k #>> '{meldung,id}')
                        and public.app_state_ma_namensschluessel(z.k ->> 'von') = p_name
                     having count(*) > 0), '{}'::jsonb),
                   n.n, x.m
              from jsonb_array_elements(p_wert) with ordinality n(e, n)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(n.e -> 'ergaenzungen') = 'array'
                                                           then n.e -> 'ergaenzungen' else '[]'::jsonb end) with ordinality x(k, m)
             where jsonb_typeof(n.e) = 'object'
               and public.app_state_ma_namensschluessel(n.e ->> 'erfasstVon') is distinct from p_name
               and jsonb_typeof(x.k) = 'object' and jsonb_typeof(x.k -> 'meldung') = 'object'
               and public.app_state_ma_namensschluessel(x.k ->> 'von') = p_name
               and public.app_state_ma_namensschluessel(x.k #>> '{meldung,erfasstVon}') = p_name) u), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_kvd_nk_sicht(jsonb, text, text) from public, anon, authenticated;

-- La sonde de dokumente_wache_probe suit les déclencheurs BEFORE UPDATE d'app_state (jumeau probe_trg_14_*).
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
