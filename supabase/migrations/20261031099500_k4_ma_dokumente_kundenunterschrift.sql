-- =============================================================================
-- 20261031099500 · K4-SIGNATUR (HOTFIX r363.1, Koordinator #43 6520666634 / 6520671591)
-- LA SIGNATURE DU BAUÜBERWACHER, POSÉE SUR L'APPAREIL DU SAKRA, N'EST PLUS
-- EFFACÉE EN SILENCE PAR LA GARDE DU MITARBEITER.
-- =============================================================================
-- MESURÉ (PGlite, toutes les migrations, supabase.js + storage.js + ablage.js
-- réels : src/__tests__/k4/signatur-speichern-pglite.test.js, ROUGE sans ceci) :
-- la Sakra (compte Mitarbeiter) tend son téléphone, le Bauüberwacher signe la
-- zone « kunde » (`kundenModusSchreiben` → `dokumentAblage.unterschreiben`).
-- La signature du client porte `maId: null` PAR CONSTRUCTION (unterschrift.js,
-- `maId: kunde ? null : …`) et `von` = la Sakra qui tient l'appareil.
-- `app_state_ma_dokumente` (20261029160420) ne garde d'une signature ajoutée
-- que celle dont `maId` = la fiche du MA : la signature du client sortait de la
-- liste SANS REFUS (la garde recoud la valeur, trg_15), avec elle « unterschrieben »,
-- `ausgabe` et `rueckmeldung`. dokument_setzen répondait ok, l'écran disait
-- « gespeichert », la cloche partait au LN-Manager — et le serveur gardait le
-- document « gesendet », sans la zone du client. Staging (lecture seule) : 0
-- signature de client dans state:dokumente.
--
-- LA RÈGLE (seul changement, la condition de `unterschriften`) : une signature
-- AJOUTÉE passe aussi quand elle est celle d'un client prise sur l'appareil de
-- CE MA — `maId` vide, `modus` = 'kundenmodus', et `von` = le nom de la fiche du
-- MA (même clé de nom que les Entscheidungen/Verlauf). Elle reste en AJOUT
-- seulement (une signature existante ne se change ni ne se retire), et ne peut
-- porter ni l'identité d'un autre MA (maId vide) ni l'appareil d'un autre Sakra
-- (von = soi). Tout le reste du corps est celui de 20261029160420, mot pour mot.
--
-- AUCUN DROIT NE CHANGE : role_permissions, rechte_katalog, policies, grants
-- intouchés ; la fonction garde SECURITY DEFINER et ses révocations.
-- REJOUABLE : create or replace.
-- ROLLBACK : rejouer app_state_ma_dokumente de 20261029160420.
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
                        -- K4-SIGNATUR : la signature du client sur l'appareil de CE MA (en-tête)
                        or (v_feld = 'unterschriften' and btrim(coalesce(b ->> 'maId', '')) = ''
                            and b ->> 'modus' = 'kundenmodus' and p_name is not null
                            and public.app_state_ma_namensschluessel(b ->> 'von') = p_name)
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
