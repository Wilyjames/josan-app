-- =============================================================================
-- 20261113432951 · D5 (P18) jumeau SQL de 1761c31333 (A.mig, 14.11.2026, train 40 ; feu CTRL 16:24Z)
-- CONSTAT : waOhneKarteUmhaengen (client, garde l.32) ne pose plus de clef vide quand rien n'est à emporter
--   (zahl 0). public.wa_ohne_umbenennen_karte(jsonb, text, text, text) de 20261113432950 la pose encore
--   quand la clef neuve n'existe pas et qu'aucune entrée n'est à la personne renommée (clef « » sous le
--   nom neuf, zahl 1). Banc de parité tour10-t9 ⑤ (fuzz, 300 cartes) rouge.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; 0 suppression de ligne ni de table) : create or replace de
--   la même fonction, corps de 432950 à UNE ligne près :
--     avant : if p_karte ? v_ziel and cardinality(v_mit) = 0 then continue; end if;
--     après : if cardinality(v_mit) = 0 then continue; end if;
--   Mêmes revoke/grant que 432950 (fermée ; service_role seul ; appelée par mitarbeiter_umbenennen,
--   security definer). Aucune fonction neuve ; aucun droit retiré.
-- INTERRUPTEUR : celui de 432950 (read_from["mae:client"] = "an" ; AUS : mitarbeiter_umbenennen n'appelle
--   pas cette fonction).
-- ORDRE : juste après 20261113432950 (pose hors ordre déclarée du 40, avec elle).
-- ROLLBACK : rejouer le bloc ① de 20261113432950 (create or replace, mêmes revoke/grant).
-- BANCS : src/__tests__/ma-erreichbarkeit/tour10-t9-majeurs-pglite.test.js (⑤ parité SQL = JS),
--         src/__tests__/ma-erreichbarkeit/d5-wa-ohne-umhaengen-leer.test.js.
-- =============================================================================

create or replace function public.wa_ohne_umbenennen_karte(p_karte jsonb, p_a text, p_neu text, p_id text)
returns jsonb
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_b      text := public.namens_schluessel(p_neu);
  v_id     text := btrim(coalesce(p_id, ''));
  v_aus    jsonb := '{}'::jsonb;
  v_zahl   int := 0;
  r        record;
  v_i      int;
  v_ziel   text;
  v_mit    text[];
  v_bleibt text[];
  v_vorh   text[];
  v_neuz   text;
begin
  if p_karte is null or jsonb_typeof(p_karte) <> 'object' or coalesce(p_a, '') = '' or v_b = '' or p_a = v_b then
    return jsonb_build_object('karte', p_karte, 'zahl', 0);
  end if;
  for r in select k, v from jsonb_each(p_karte) as t(k, v) loop
    if jsonb_typeof(r.v) <> 'string' or strpos(r.k, '_') = 0 then continue; end if;
    v_i := length(r.k) - strpos(reverse(r.k), '_') + 1;
    if substr(r.k, v_i + 1) <> p_a then continue; end if;
    v_ziel := substr(r.k, 1, v_i) || v_b;
    if p_karte ? v_ziel and jsonb_typeof(p_karte -> v_ziel) <> 'string' then continue; end if;
    -- « pos@maId » : maId = ce qui suit le premier « @ » (vide sans « @ »)
    select coalesce(array_agg(x order by n) filter (where btrim(coalesce(substr(x, nullif(strpos(x, '@'), 0) + 1), '')) in ('', v_id)), '{}'),
           coalesce(array_agg(x order by n) filter (where btrim(coalesce(substr(x, nullif(strpos(x, '@'), 0) + 1), '')) not in ('', v_id)), '{}')
      into v_mit, v_bleibt
      from unnest(string_to_array(r.v #>> '{}', ',')) with ordinality as u(x, n)
     where x <> '';
    if cardinality(v_mit) = 0 then continue; end if;   -- 432951 : rien à emporter = rien à écrire (jumeau de 1761c31333)
    v_vorh := case when p_karte ? v_ziel
                   then array(select x from unnest(string_to_array(p_karte ->> v_ziel, ',')) with ordinality as u(x, n) where x <> '' order by n)
                   else '{}'::text[] end;
    select coalesce(string_agg(x, ',' order by n0), '') into v_neuz
      from (select x, min(n) as n0 from unnest(v_vorh || v_mit) with ordinality as u(x, n) group by x) q;
    v_aus := v_aus || jsonb_build_object(v_ziel, v_neuz);
    if cardinality(v_mit) > 0 then
      v_aus := v_aus || jsonb_build_object(r.k, array_to_string(v_bleibt, ','));
    end if;
    v_zahl := v_zahl + 1;
  end loop;
  if v_zahl = 0 then return jsonb_build_object('karte', p_karte, 'zahl', 0); end if;
  return jsonb_build_object('karte', p_karte || v_aus, 'zahl', v_zahl);
end;
$$;

revoke all on function public.wa_ohne_umbenennen_karte(jsonb, text, text, text) from public, anon, authenticated;   -- A.mig …fse5 : personne ne l'appelle directement
grant execute on function public.wa_ohne_umbenennen_karte(jsonb, text, text, text) to service_role;
