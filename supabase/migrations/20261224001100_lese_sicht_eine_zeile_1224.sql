-- =============================================================================
-- 20261224001100 · SRV2-SCHNELL (24.12.2026, compte 4) — OUVERTURE DE LA VILLE : LA QUESTION DES DROITS NE COMPTE PLUS 2 001 LIGNES DU VERLAUF.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, chaque réponse est la même au caractère. Aucune clé neuve.
--
-- CONSTAT : pour dire « offen », « teil » ou « zu », la fonction compte jusqu'à 2 001 lignes visibles. Sur event_log, chaque ligne passe par deux
--   gardes : 2 001 appels de verlauf_direkt_verdeckt, un tiers du temps de la demande.
-- CORRECTIF : une ligne visible est cherchée d'abord. Aucune : « zu ». Une, et plus de 2 000 lignes dans la table (ou une seule) : « offen », comme hier.
--   Sinon (2 à 2 000 lignes) : le compte d'hier, mot pour mot.
-- GARDE : empreinte du corps ; un autre texte : avertissement, rien ne change. Rejouable. Droits d'exécution inchangés.
-- INVERSE : supabase/rollback/20261224001100_lese_sicht_eine_zeile_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/lese-sicht-eine-zeile.test.js
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.planspiel_lese_sicht_1223(text[],text[])') is null then raise notice '1224001100 : planspiel_lese_sicht_1223 fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.planspiel_lese_sicht_1223(text[],text[])'::regprocedure), E'\r', ''));
  if v_md = '8543c60e011647a6726701215700b97a' then return; end if;
  if v_md <> '4e0ebfab566964cacc64f8a25303cb2f' then raise warning '1224001100 : planspiel_lese_sicht_1223 ist nicht die erwartete (%), sie bleibt, wie sie ist', v_md; return; end if;
  execute $neu$CREATE OR REPLACE FUNCTION public.planspiel_lese_sicht_1223(p_tabellen text[], p_schluessel text[] DEFAULT '{}'::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_t   text;
  v_n   integer;
  v_wort text;
  v_tab jsonb := '{}'::jsonb;
  v_key jsonb := '{}'::jsonb;
  v_zu  text[];
begin
  if public.planspiel_zeilen_vergleich_1223('app_config', 0) is null then   -- le compagnon ne répond qu'à un compte actif du bureau
    raise exception 'Nur für das Büro' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_tabellen), 0) > 200 or coalesce(cardinality(p_schluessel), 0) > 200 then
    raise exception 'Zu viele Tabellen oder Schlüssel' using errcode = '22023';
  end if;
  foreach v_t in array coalesce(p_tabellen, '{}'::text[]) loop
    continue when v_t is null;
    v_wort := public.planspiel_zeilen_vergleich_1223(v_t, 0);   -- leer, tuer, unbekannt : rien à compter
    if v_wort = 'zu' then
      begin
        -- 20261224001100 : erst eine sichtbare Zeile ; keine : zu ; über 2 000 Zeilen da (oder genau eine) : offen, ohne weiter zu zählen
        execute format('select count(*)::int from (select 1 from public.%I limit 1) x', v_t) into v_n;
        if v_n > 0 then
          v_wort := public.planspiel_zeilen_vergleich_1223(v_t, 1);
          if v_wort = 'teil' then
            execute format('select count(*)::int from (select 1 from public.%I limit 2001) x', v_t) into v_n;
            v_wort := public.planspiel_zeilen_vergleich_1223(v_t, v_n);
          end if;
        end if;
      exception
        when insufficient_privilege then v_wort := 'zu';
        when query_canceled then raise;
        when others then v_wort := 'unbekannt';
      end;
    end if;
    v_tab := v_tab || jsonb_build_object(v_t, v_wort);
  end loop;
  if coalesce(cardinality(p_schluessel), 0) > 0 then
    v_zu := public.planspiel_schluessel_zu_1223(p_schluessel);
    -- une clé refusée n'est pas dans la réponse de la porte ; « eigen » = la part de ce compte
    select coalesce(jsonb_object_agg(s.k, case when r.key is null then 'zu' when r.da is false then case when s.k = any (v_zu) then 'zu' else 'leer' end when r.quelle = 'eigen' then 'teil' else 'offen' end), '{}'::jsonb)
      into v_key
      from (select distinct k from unnest(p_schluessel) k where k is not null) s
      left join (select l.key, l.da, l.quelle   -- la porte prend au plus 60 clés à la fois
                   from (select array_agg(x.k) ks from (select k, (row_number() over (order by k) - 1) / 50 g from (select distinct k from unnest(p_schluessel) k where k is not null) d) x group by x.g) t
                   cross join lateral public.kv_tabellen_lesen(t.ks) l) r on r.key = s.k;
  end if;
  return jsonb_build_object('tabellen', v_tab, 'schluessel', v_key);
end
$function$
$neu$;
end
$do$;
