-- 20261223643000 (23.12.2026) C2-VITESSE-SERVEUR, d'après 20261223630000 de SRV2-SCHNELL, qu'elle remplace — LES TÂCHES DES ABLÄUFE DÉCODÉES UNE FOIS PAR REQUÊTE.
--  POURQUOI UN NUMÉRO NEUF : 630000 attendait le corps d'avant jumeau_nr_filter_setzen (20261217200700, étapes 1 à 40) et n'aurait rien changé en base.
--  AVANT : zwilling_regler_lesen appelle zwilling_schritt_aufgaben pour chacun des 53 Abläufe, et chaque appel décode toute la liste state:koordination.
--  LE GESTE : la liste est décodée une fois par instruction ; la copie vaut pour CETTE version de la ligne (ctid + xmin) et disparaît avec la transaction.
--  LE CORPS EN PLACE EST MODIFIÉ, PAS REMPLACÉ : le réglage des numéros d'étape (1 à 8, ou 1 à 40) reste ce qu'il est.
--  Aucune donnée, aucun droit, aucune clé. RETOUR : supabase/rollback/20261223643000_schritt_aufgaben_einmal_1223_inverse.sql
do $c2$
declare
  v_oid oid := to_regprocedure('public.zwilling_schritt_aufgaben(text,integer)');
  v_md5 text;
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = v_oid and position('20261223643000' in p.prosrc) > 0) then return; end if;   -- déjà posée
  select md5(replace(replace(p.prosrc, E'\r', ''), '([1-9]|[1-3][0-9]|40)', '[1-8]')) into v_md5 from pg_catalog.pg_proc p where p.oid = v_oid;
  if v_md5 is distinct from '9ec022351b05f3f2b2eed76a551c9f4f' then
    raise warning '20261223643000 : zwilling_schritt_aufgaben n''est pas le corps attendu (md5 %), rien n''est posé', v_md5;
    return;
  end if;
  execute replace(replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', ''), $alt$declare
  v_roh text;
  v_todos jsonb;
begin
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then v_todos := null;
  end;
$alt$, $neu$declare   -- SRV2, posé par 20261223643000
  v_todos jsonb;
  v_marke text;   -- quelle version de la ligne : ctid + xmin (toute écriture, même dans cette transaction, en fait une autre)
  v_m text := coalesce(current_setting('josan.schritt_todos_1223', true), '');
begin
  -- SRV2 1223 : state:koordination est décodée UNE fois par instruction ; seules les tâches d'un Ablauf sont gardées, avec les quatre champs lus
  --   ci-dessous (hier : la liste entière décodée à chaque Ablauf, 53 fois par ouverture de la Steuerung)
  select a.ctid::text || a.xmin::text into v_marke from public.app_state a where a.key = 'state:koordination';
  v_marke := statement_timestamp()::text || '|' || coalesce(v_marke, '-');
  if split_part(v_m, '#', 1) = v_marke then
    v_todos := nullif(substr(v_m, strpos(v_m, '#') + 1), '')::jsonb;
  else
    begin
      select case when coalesce(a.value, '') = '' then '[]'::jsonb else (a.value::jsonb) -> 'todos' end into v_todos
        from public.app_state a where a.key = 'state:koordination';
    exception when others then v_todos := null;
    end;
    if jsonb_typeof(v_todos) = 'array' then
      select coalesce(jsonb_agg(jsonb_build_object('id', e.t -> 'id', 'createdAt', e.t -> 'createdAt', 'status', e.t -> 'status', 'erledigtAm', e.t -> 'erledigtAm') order by e.o), '[]'::jsonb)
        into v_todos from jsonb_array_elements(v_todos) with ordinality e(t, o)
       where jsonb_typeof(e.t) = 'object' and coalesce(e.t ->> 'id', '') like 'kette:funktion\_folge:%';
    else v_todos := null;
    end if;
    perform set_config('josan.schritt_todos_1223', v_marke || '#' || coalesce(v_todos::text, ''), true);
  end if;
$neu$);
end
$c2$;
