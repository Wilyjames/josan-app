-- Inverse de 20261224010100 (Z1, 24.12.2026) : rend les trois passages d'avant, au caractère. L'app neuve lit alors comme hier (tout voyage).
do $z1$
declare
  v_oid oid := to_regprocedure('public.oeffnung_buendel_lesen(jsonb)');
  v_def text;
  v_1 text := $z0a$  v_ohne text[];
  v_ganz text[] := '{}';   -- 20261224010100 : les clés que ce compte a déjà reçues entières d'app_state
begin$z0a$;
  n_1 text := $z0b$  v_ohne text[];
begin$z0b$;
  v_2 text := $z1a$        select coalesce(json_agg(t), '[]'::json), coalesce(array_agg(t.key) filter (where t.value is not null), '{}') into erg, v_neu   -- 20261224010100
          from (select s.key, s.value, s.version, s.updated_at from public.app_state s where s.key = any (k)) t;
        v_ganz := v_ganz || v_neu;   -- 20261224010100
$z1a$;
  n_2 text := $z1b$        select coalesce(json_agg(t), '[]'::json) into erg
          from (select s.key, s.value, s.version, s.updated_at from public.app_state s where s.key = any (k)) t;
$z1b$;
  v_3 text := $z2a$      elsif f = 'app_state_eigen_viele_lesen' then
        -- 20261224010100 : « ganz » : la part propre ne sert que là où la ligne entière est refusée ; livrée entière plus haut, sa part ne voyage pas (absente = pas de part)
        if z -> 'ganz' = 'true'::jsonb then k := array(select x from unnest(k) with ordinality u(x, n) where x <> all (v_ganz) order by n); end if;
        erg := to_json(public.app_state_eigen_viele_lesen(k));
$z2a$;
  n_3 text := $z2b$      elsif f = 'app_state_eigen_viele_lesen' then erg := to_json(public.app_state_eigen_viele_lesen(k));
$z2b$;
begin
  if v_oid is null then raise warning 'Z1 20261224010100 inverse : oeffnung_buendel_lesen fehlt'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  if position('20261224010100' in v_def) = 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_1, '')) <> length(v_1) or length(v_def) - length(replace(v_def, v_2, '')) <> length(v_2) or length(v_def) - length(replace(v_def, v_3, '')) <> length(v_3) then
    raise warning 'Z1 20261224010100 inverse : oeffnung_buendel_lesen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(replace(replace(v_def, v_1, n_1), v_2, n_2), v_3, n_3);
end
$z1$;
