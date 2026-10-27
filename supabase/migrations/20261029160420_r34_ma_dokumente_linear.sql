-- =============================================================================
-- 20261029160420 · R3.4 — LA GARDE DES DOCUMENTS DU MITARBEITER, EN TEMPS LINÉAIRE.
--
-- MESURÉ (Staging, Vorlagen-Agent, compte Sakra/MA, 27.10.2026) : 500 avec
-- « statement timeout » sur les écritures de state:dokumente. La garde W4
-- app_state_ma_dokumente (20261027035900), appelée par trg_15 À CHAQUE
-- écriture d'un MA sur cette clé (PATCH, eigen_schreiben, dokument_setzen),
-- était quadratique :
--   · pour CHAQUE document de l'ancienne liste, un balayage complet de la
--     nouvelle (`select … from jsonb_array_elements(p_neu) … limit 1`) ;
--   · la liste rendue grandissait par `v_aus := v_aus || …` — une copie de
--     toute la liste à chaque document.
-- Avec quelques centaines de documents (plusieurs Mo), la seule garde passe
-- le délai du serveur ; le MA ne peut plus signer.
--
-- CE QUI CHANGE (mêmes règles, même résultat, au document près) :
--   · la première fiche de chaque id de la liste neuve est indexée UNE fois ;
--   · une fiche identique à l'ancienne passe telle quelle (la boucle n'y
--     trouvait rien de neuf au nom du MA) ;
--   · la liste rendue se collecte (jsonb[]), elle n'est plus recopiée ;
--   · « aucun document ajouté ni retiré » : la même question, en jointure.
-- Banc : r34-ma-dokumente-linear-pglite (ancienne et nouvelle garde rendent
-- la même chose sur chaque cas ; la nouvelle tient le temps).
-- Signature, droits et drapeaux inchangés. Rejouable : create or replace.
-- ROLLBACK : rejouer app_state_ma_dokumente de 20261027035900.
-- =============================================================================

create or replace function public.app_state_ma_dokumente(p_alt jsonb, p_neu jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_liste jsonb[] := '{}';   -- R3.4 : collectées, pas recopiées à chaque tour
  v_map  jsonb;
  v_doc  jsonb;
  v_neu  jsonb;
  v_feld text;
  v_dazu jsonb;
  v_gehandelt boolean;
begin
  if jsonb_typeof(p_alt) is distinct from 'array' or jsonb_typeof(p_neu) is distinct from 'array' then
    return jsonb_build_object('grund', 'die Dokumente sind nicht in der erwarteten Form');
  end if;
  -- R3.4 : même question, en jointure (une passe par liste, pas une par document).
  if exists (select 1 from jsonb_array_elements(p_neu) b left join jsonb_array_elements(p_alt) a
               on a ->> 'id' = b ->> 'id' where a is null)
     or exists (select 1 from jsonb_array_elements(p_alt) a left join jsonb_array_elements(p_neu) b
               on a ->> 'id' = b ->> 'id' where b is null) then
    return jsonb_build_object('grund', 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt');
  end if;
  -- R3.4 : la PREMIÈRE fiche de chaque id dans la liste neuve (ce que
  -- « limit 1 » rendait, dans l'ordre de la liste), lue une seule fois.
  select jsonb_object_agg(k, e) into v_map from (
    select distinct on (b ->> 'id') b ->> 'id' as k, b as e
      from jsonb_array_elements(p_neu) with ordinality y(b, nr)
     where b ->> 'id' is not null order by b ->> 'id', nr) x;
  for v_doc in select a from jsonb_array_elements(p_alt) with ordinality x(a, nr) order by nr loop
    v_neu := v_map -> (v_doc ->> 'id');
    -- R3.4 : une fiche que le MA n'a pas touchée reste telle quelle — c'est ce
    -- que la boucle ci-dessous rendait aussi (rien de neuf à son nom).
    if v_neu = v_doc then v_liste := v_liste || v_doc; continue; end if;
    v_gehandelt := false;
    foreach v_feld in array array['umlauf', 'unterschriften', 'entscheidungen', 'verlauf'] loop
      select coalesce(jsonb_agg(b order by nr), '[]'::jsonb) into v_dazu
        from jsonb_array_elements(case when jsonb_typeof(v_neu -> v_feld) = 'array' then v_neu -> v_feld else '[]'::jsonb end)
             with ordinality y(b, nr)
       where not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_doc -> v_feld) = 'array'
                                                                 then v_doc -> v_feld else '[]'::jsonb end) a
                          where a = b
                             or (coalesce(a ->> 'id', '') <> '' and a ->> 'id' = b ->> 'id'))
         and (case when v_feld in ('umlauf', 'unterschriften')
                   then btrim(coalesce(b ->> 'maId', '')) = coalesce(p_id, '#')
                   else public.app_state_ma_namensschluessel(coalesce(b ->> 'von', b ->> 'name')) = p_name end);
      if jsonb_array_length(v_dazu) > 0 then
        v_doc := jsonb_set(v_doc, array[v_feld],
                   (case when jsonb_typeof(v_doc -> v_feld) = 'array' then v_doc -> v_feld else '[]'::jsonb end) || v_dazu, true);
        v_gehandelt := true;
      end if;
    end loop;
    if (v_neu -> 'rueckmeldung') is distinct from (v_doc -> 'rueckmeldung')
       and public.app_state_ma_namensschluessel(v_neu -> 'rueckmeldung' ->> 'von') = p_name then
      v_doc := v_doc || jsonb_build_object('rueckmeldung', v_neu -> 'rueckmeldung', 'ausgabe', v_neu -> 'ausgabe');
      v_gehandelt := true;
    end if;
    if v_gehandelt then
      if v_neu ? 'geaendertAm' then v_doc := v_doc || jsonb_build_object('geaendertAm', v_neu -> 'geaendertAm'); end if;
      if v_neu ->> 'zustand' = 'unterschrieben' then
        v_doc := v_doc || jsonb_build_object('zustand', v_neu -> 'zustand');
        if (v_neu -> 'ausgabe') is not null then v_doc := v_doc || jsonb_build_object('ausgabe', v_neu -> 'ausgabe'); end if;
        if (v_neu -> 'rueckmeldung') is not null then v_doc := v_doc || jsonb_build_object('rueckmeldung', v_neu -> 'rueckmeldung'); end if;
      end if;
    end if;
    v_liste := v_liste || v_doc;
  end loop;
  return jsonb_build_object('wert', coalesce(to_jsonb(v_liste), '[]'::jsonb));
end $function$;

revoke all on function public.app_state_ma_dokumente(jsonb, jsonb, text, text) from public, anon, authenticated;
