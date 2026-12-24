-- =============================================================================
-- INVERSE de 20261224004000 — LOTS-RESTES, 24.12.2026. JAMAIS JOUÉ D'OFFICE. La carte acceptée couvre de nouveau ses sept jours, refusés compris.
-- Remet le texte de 20261213200600 ; aucune cloche effacée, aucun droit changé. Rejouable.
-- =============================================================================
do $do$
declare
  v_def text; v_n int;
  v_neu text := $q$and coalesce(p_ln -> k.key ->> 'st', '') <> 'abgelehnt')$q$;
  v_alt text := $q$and coalesce(p_ln -> k.key ->> 'st', '') <> 'abgelehnt'
                          and not coalesce(k.key = g.wtag || '|' || g.bi || '|box' and jsonb_typeof(p_ln -> k.key -> 'abgelehnteTage') = 'array'
                            and p_ln -> k.key -> 'abgelehnteTage' @> to_jsonb(g.d::int)
                            and not exists (select 1 from generate_series(0, 6) x(d) cross join lateral (select p_ln -> (g.wtag || '|' || g.bi || '|' || x.d) r, p_ln -> (g.wtag || '|' || g.bi || '|' || g.d) nein) y
                                             where x.d <> g.d and jsonb_typeof(y.r) = 'object' and coalesce(y.r ->> 'st', '') not in ('', 'abgelehnt')
                                               and g.tag between y.r #>> '{zeitraum,von}' and y.r #>> '{zeitraum,bis}'
                                               and greatest(y.r ->> 'ts', y.r ->> 'pruefTs') > coalesce(greatest(y.nein ->> 'ts', y.nein ->> 'pruefTs'), '')), false))$q$;
begin
  if to_regprocedure('public.n3_ln_kw_fehlt_alle_kaesten(date, jsonb, jsonb, jsonb)') is null then raise notice '004000 zurück : n3_ln_kw_fehlt_alle_kaesten fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.n3_ln_kw_fehlt_alle_kaesten(date, jsonb, jsonb, jsonb)'::regprocedure), E'\r', '');
  if position('abgelehnteTage' in v_def) = 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise warning '004000 zurück : Anker % mal gefunden (erwartet : 1), n3_ln_kw_fehlt_alle_kaesten bleibt, wie es ist', v_n; return; end if;
  execute replace(v_def, v_alt, v_neu);
end $do$;
