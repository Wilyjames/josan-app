-- =============================================================================
-- 20261224001200 · SRV2-SCHNELL (24.12.2026, compte 4) — OUVERTURE DE LA VILLE : LA QUESTION DES DROITS NE LIT PLUS LES VALEURS.
-- ÉCRITE SEULEMENT : COORD2 la pose, APRÈS 20261224001100. AUCUN DROIT NE CHANGE, chaque réponse est la même au caractère. Aucune clé neuve.
--
-- CONSTAT (sonde de lecture en production, 24.12.) : 388 à 459 ms, la plus lourde des demandes de l'ouverture. Pour dire « offen » d'une clé, la fonction
--   faisait rendre sa valeur entière par kv_tabellen_lesen, puis la jetait : documents, messages, Stammdaten, 91 clés, plusieurs Mo.
-- CORRECTIF : les clés que la garde de lecture d'app_state laisse voir (app_state_lesen = app_state_lesbar(key), la même décision que kv_tabellen_lesen) sont
--   « offen » : lues par leur nom seul. Toutes les autres (absentes, refusées, part du compte) passent par le chemin d'hier, mot pour mot.
-- GARDE : empreinte du corps (celui de 20261224001100) ; un autre texte : avertissement, rien ne change. Rejouable. Droits d'exécution inchangés.
-- INVERSE : supabase/rollback/20261224001200_lese_sicht_ohne_werte_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/lese-sicht-eine-zeile.test.js
-- =============================================================================
do $do$
declare v_md text;
begin
  if to_regprocedure('public.planspiel_lese_sicht_1223(text[],text[])') is null then raise notice '1224001200 : planspiel_lese_sicht_1223 fehlt, nichts zu tun'; return; end if;
  v_md := md5(replace(pg_get_functiondef('public.planspiel_lese_sicht_1223(text[],text[])'::regprocedure), E'\r', ''));
  if v_md = 'bb8a834bbbae4d43af9a00ab3ae300d7' then return; end if;
  if v_md <> '8543c60e011647a6726701215700b97a' then raise warning '1224001200 : planspiel_lese_sicht_1223 ist nicht die erwartete (%) ; erst 20261224001100 setzen. Sie bleibt, wie sie ist', v_md; return; end if;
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
  v_offen text[];
  v_da  jsonb := '{}'::jsonb;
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
    -- 20261224001200 : was die Zeilenregel von app_state (app_state_lesbar) zeigt, ist offen ; der Wert wird dafür nicht gelesen. Nur der Rest geht durch die Tür
    select coalesce(array_agg(a.key), '{}') into v_offen from public.app_state a where a.key = any (p_schluessel);
    select coalesce(jsonb_object_agg(k, 'offen'), '{}'::jsonb) into v_da from unnest(v_offen) k;
    p_schluessel := array(select distinct k from unnest(p_schluessel) k where k is not null and k <> all (v_offen));
    v_zu := public.planspiel_schluessel_zu_1223(p_schluessel);
    -- une clé refusée n'est pas dans la réponse de la porte ; « eigen » = la part de ce compte
    select coalesce(jsonb_object_agg(s.k, case when r.key is null then 'zu' when r.da is false then case when s.k = any (v_zu) then 'zu' else 'leer' end when r.quelle = 'eigen' then 'teil' else 'offen' end), '{}'::jsonb)
      into v_key
      from (select distinct k from unnest(p_schluessel) k where k is not null) s
      left join (select l.key, l.da, l.quelle   -- la porte prend au plus 60 clés à la fois
                   from (select array_agg(x.k) ks from (select k, (row_number() over (order by k) - 1) / 50 g from (select distinct k from unnest(p_schluessel) k where k is not null) d) x group by x.g) t
                   cross join lateral public.kv_tabellen_lesen(t.ks) l) r on r.key = s.k;
  end if;
  return jsonb_build_object('tabellen', v_tab, 'schluessel', v_da || v_key);
end
$function$
$neu$;
end
$do$;
