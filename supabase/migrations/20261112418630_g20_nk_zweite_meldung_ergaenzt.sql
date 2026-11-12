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
-- ROLLBACK (rejouable) : enlever l'interrupteur suffit :
--   update public.app_config set value = value - 'nk:zweite_meldung' where key = 'read_from';
-- et, pour retirer le geste :
--   drop trigger if exists trg_14_nk_zweite_meldung on public.app_state;
--   drop function if exists public.app_state_nk_zweite_meldung();
--   drop function if exists public.nk_zweite_meldung_an();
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
  v_tid     text;
  v_twin    jsonb;
  v_text    text;
  v_von     text;
  v_erg     jsonb;
  v_weg     text[] := '{}';
  v_zu      jsonb := '{}'::jsonb;   -- id du jumeau → les Ergänzungen à ajouter
begin
  if public.app_state_grundschluessel(new.key) <> 'state:nichtkonformitaeten' then return new; end if;
  if not public.nk_zweite_meldung_an() then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  if old.value is not distinct from new.value then return new; end if;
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
    if coalesce(v_e #>> '{herkunft,art}', '') <> 'meldung' then continue; end if;
    -- le jumeau OUVERT, dans l'ancienne valeur (le premier, comme `find`)
    select a.t ->> 'id', a.t into v_tid, v_twin
      from jsonb_array_elements(v_alt) with ordinality a(t, o)
     where jsonb_typeof(a.t) = 'object'
       and coalesce(a.t -> 'abschluss', 'null'::jsonb) = 'null'::jsonb
       and btrim(coalesce(a.t ->> 'titel', '')) = btrim(coalesce(v_e ->> 'titel', ''))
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
    -- le même nom avec le même texte, déjà là (dans le dossier, ou ajouté par ce même geste) : rien de plus
    if (btrim(coalesce(v_twin ->> 'erfasstVon', '')) = v_von
          and nullif(btrim(coalesce(v_twin ->> 'beschreibung', '')), '') is not distinct from v_text)
       or exists (select 1 from jsonb_array_elements(
                    case when jsonb_typeof(v_twin -> 'ergaenzungen') = 'array' then v_twin -> 'ergaenzungen' else '[]'::jsonb end
                    || coalesce(v_zu -> v_tid, '[]'::jsonb)) x
                   where btrim(coalesce(x ->> 'von', '')) = v_von
                     and nullif(btrim(coalesce(x ->> 'beschreibung', '')), '') is not distinct from v_text) then
      continue;
    end if;
    v_erg := jsonb_build_object(
               'von', v_e -> 'erfasstVon',
               'rolle', v_e -> 'erfasstRolle',
               'am', v_e -> 'erfasstAm',
               'beschreibung', to_jsonb(v_text),
               'ref', coalesce(to_jsonb(nullif(btrim(coalesce(v_e #>> '{herkunft,ref}', '')), '')), 'null'::jsonb))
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
  'G20 (12.11.2026) : sous read_from["nk:zweite_meldung"] = "an", la fiche NEUVE d''un MA qui a un jumeau ouvert devient une Ergänzung de ce jumeau (ajout seul) ; trg_15 juge ensuite.';
revoke all on function public.app_state_nk_zweite_meldung() from public, anon, authenticated;

drop trigger if exists trg_14_nk_zweite_meldung on public.app_state;
create trigger trg_14_nk_zweite_meldung
  before update on public.app_state
  for each row
  when (coalesce(current_setting('request.jwt.claims', true), '') <> ''
        and coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role')
  execute function public.app_state_nk_zweite_meldung();
