-- =============================================================================
--  20261030130200 · EXT-13 — LA MESURE DU DEPLOY-AGENT AVANT LA BASCULE C2/C3.
--
--  POURQUOI. La bascule read_from["kvs:<d>"] → tables de material, conf2/conf,
--  fuelreq, fuhrpark, notation a un Tor (< 20 ms Ø, < 100 ms max par appel de
--  la porte). En Production ces domaines se lisent au KV : la porte n'y
--  recompose rien, et la forme (kv_lese_form) n'y est pas tenue (110500). Ces
--  deux fonctions mesurent, SUR LES DONNÉES DE PRODUCTION, ce que la porte
--  ferait en tables — sans rien écrire, sans rien basculer :
--
--   kv_lese_messen(domaines, runden, comptes) — une ligne par clé (konto nul) :
--     bytes, eintraege (lignes du miroir), modus, spiegel_an, spiegel_fehler
--     (depuis la quittance), la forme (celle de la table si elle est de la
--     version du KV, sinon calculée ici : form_quelle, form_ms), kv_ms (lire la
--     valeur KV), alt_ms (l'ancienne recomposition), neu_ms / neu_max_ms (la
--     recomposition en un passage, 20261030130000 : la PREMIÈRE lecture d'une
--     version), stand_ms (l'empreinte des lignes, 20261030130100 : payée à
--     chaque lecture d'une clé C2/C3 — une lecture gardée ≈ kv_ms + stand_ms),
--     gleich_kv (neu = KV en jsonb), gleich_alt (neu = alt au texte près) ;
--     puis une ligne par (clé, compte) : lesbar, et pour une clé refusée le
--     coût et la taille de la part (app_state_eigen_lesen) — les claims du
--     compte posés le temps de la mesure (set_config local), puis remis.
--   kv_lese_erklaeren(domaine, clé) — EXPLAIN (ANALYZE, BUFFERS) de la
--     première lecture d'une version (état des lignes + recomposition).
--
--  LECTURE SEULE : aucune insertion, aucune mise à jour (la mémoire de la
--  porte n'est ni lue ni écrite) ; jouable dans une transaction
--  « read only ». Propriétaire seul (Deploy-Agent) : révoquées de tous les rôles
--  d'API, comme kv_lese_paritaet. docs/EXT13-LESEPFAD-C2-C3.md.
--  ROLLBACK ci-dessous ; rien d'autre ne dépend d'elles.
--
--  ROLLBACK :
--    drop function if exists public.kv_lese_erklaeren(text, text);
--    drop function if exists public.kv_lese_messen(text[], integer, uuid[]);
-- =============================================================================

create or replace function public.kv_lese_messen(p_domaenen text[] default null, p_runden integer default 5,
                                                 p_konten uuid[] default null)
returns table (domaene text, schluessel text, konto uuid, bytes integer, eintraege integer, modus text,
               spiegel_an boolean, spiegel_fehler integer, form_quelle text, form_ms numeric, kv_ms numeric,
               alt_ms numeric, neu_ms numeric, neu_max_ms numeric, stand_ms numeric, gleich_kv boolean,
               gleich_alt boolean, lesbar boolean, eigen_ms numeric, eigen_bytes integer)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  q       public.kv_lese_quellen;
  a       record;
  v_rf    jsonb;
  v_form  jsonb;
  v_src   text;
  v_alt   text;
  v_neu   text;
  v_stand text;
  v_n     integer := greatest(coalesce(p_runden, 5), 1);
  v_claims text := current_setting('request.jwt.claims', true);
  t0      timestamptz;
  ms      numeric;
  i       integer;
  kt      uuid;
  teil    jsonb;
begin
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  for q in select * from public.kv_lese_quellen x
            where not x.praefix
              and (p_domaenen is null or x.domaene = any(p_domaenen))
            order by x.domaene loop
    select s.key, s.value, s.version into a from public.app_state s where s.key = q.schluessel;
    domaene := q.domaene; schluessel := q.schluessel; konto := null;
    modus := coalesce(v_rf ->> ('kvs:' || q.domaene), 'kv');
    spiegel_an := public.kv_spiegel_an(q.spiegel);
    spiegel_fehler := (select count(*)::int from public.kv_spiegel_fehler e
                        where e.domaene in (q.spiegel, 'lese_' || q.domaene) and e.schluessel = q.schluessel
                          and e.am > coalesce(q.quittiert_am, '-infinity'::timestamptz));
    bytes := null; eintraege := null; form_quelle := null; form_ms := null; kv_ms := null; alt_ms := null;
    neu_ms := null; neu_max_ms := null; stand_ms := null; gleich_kv := null; gleich_alt := null;
    lesbar := null; eigen_ms := null; eigen_bytes := null;
    if a.key is null or a.value is null then return next; continue; end if;
    bytes := octet_length(a.value);
    eintraege := jsonb_array_length(public.kvl_zeilen(q.domaene, q.schluessel));
    -- la forme : celle de la table si elle est de cette version, sinon calculée (comme la bascule en dual)
    select f.form into v_form from public.kv_lese_form f where f.schluessel = q.schluessel and f.kv_version = a.version;
    if found then
      form_quelle := 'tabelle';
    else
      t0 := clock_timestamp();
      v_form := public.kvl_form(q.spec, a.value::jsonb, public.kvl_entitaeten(q.domaene, a.value));
      form_ms := round(extract(epoch from clock_timestamp() - t0)::numeric * 1000, 2);
      form_quelle := 'berechnet';
    end if;
    t0 := clock_timestamp();
    for i in 1 .. v_n loop perform length(s.value) from public.app_state s where s.key = q.schluessel; end loop;
    kv_ms := round(extract(epoch from clock_timestamp() - t0)::numeric * 1000 / v_n, 2);
    t0 := clock_timestamp();
    for i in 1 .. v_n loop
      v_alt := public.kvl_zusammensetzen(q.spec, public.kvl_zeilen(q.domaene, q.schluessel), true, v_form)::text;
    end loop;
    alt_ms := round(extract(epoch from clock_timestamp() - t0)::numeric * 1000 / v_n, 2);
    v_src := public.kvl_quelle_sql(q.domaene);
    neu_ms := 0; neu_max_ms := 0;
    for i in 1 .. v_n loop
      t0 := clock_timestamp();
      v_neu := public.kvl_wert_text(q.domaene, q.schluessel, q.spec, v_form);
      ms := extract(epoch from clock_timestamp() - t0)::numeric * 1000;
      neu_ms := neu_ms + ms; neu_max_ms := greatest(neu_max_ms, ms);
    end loop;
    neu_ms := round(neu_ms / v_n, 2); neu_max_ms := round(neu_max_ms, 2);
    if v_src is not null then
      t0 := clock_timestamp();
      for i in 1 .. v_n loop execute 'select ' || public.kvl_stand_sql(v_src) into v_stand using q.schluessel; end loop;
      stand_ms := round(extract(epoch from clock_timestamp() - t0)::numeric * 1000 / v_n, 2);
    end if;
    begin gleich_kv := v_neu::jsonb = a.value::jsonb; exception when others then gleich_kv := false; end;
    gleich_alt := v_neu = v_alt;
    return next;
    -- les comptes : la décision de lecture, et la part d'une clé refusée
    foreach kt in array coalesce(p_konten, '{}'::uuid[]) loop
      perform set_config('request.jwt.claims', json_build_object('sub', kt, 'role', 'authenticated')::text, true);
      konto := kt;
      bytes := null; eintraege := null; form_quelle := null; form_ms := null; kv_ms := null; alt_ms := null;
      neu_ms := null; neu_max_ms := null; stand_ms := null; gleich_kv := null; gleich_alt := null;
      eigen_ms := null; eigen_bytes := null;
      lesbar := public.app_state_lesbar(q.schluessel);
      if not lesbar then
        t0 := clock_timestamp();
        for i in 1 .. v_n loop teil := public.app_state_eigen_lesen(q.schluessel); end loop;
        eigen_ms := round(extract(epoch from clock_timestamp() - t0)::numeric * 1000 / v_n, 2);
        eigen_bytes := octet_length(teil ->> 'value');
      end if;
      return next;
    end loop;
    perform set_config('request.jwt.claims', coalesce(v_claims, ''), true);
  end loop;
end;
$$;
revoke all on function public.kv_lese_messen(text[], integer, uuid[]) from public, anon, authenticated, service_role;

-- EXPLAIN (ANALYZE, BUFFERS) de la première lecture d'une version (état + recomposition, la requête de
-- kvl_tabellen_text) ; la forme : comme kv_lese_messen.
create or replace function public.kv_lese_erklaeren(p_domaene text, p_schluessel text default null)
returns setof text
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  q      public.kv_lese_quellen;
  a      record;
  v_form jsonb;
  v_src  text;
  z      text;
begin
  select * into q from public.kv_lese_quellen where domaene = p_domaene;
  if not found then raise exception 'kv_lese_erklaeren : domaine inconnu %', p_domaene using errcode = '22023'; end if;
  select s.key, s.value, s.version into a from public.app_state s where s.key = coalesce(p_schluessel, q.schluessel);
  if a.key is null or a.value is null then return; end if;
  select f.form into v_form from public.kv_lese_form f where f.schluessel = a.key and f.kv_version = a.version;
  if not found then
    v_form := public.kvl_form(q.spec, a.value::jsonb, public.kvl_entitaeten(q.domaene, a.value));
  end if;
  v_src := public.kvl_quelle_sql(q.domaene);
  if v_src is null then
    return next 'kein Ein-Durchlauf-Pfad fuer ' || p_domaene || ' (alter Pfad kvl_zusammensetzen)';
    return;
  end if;
  for z in execute 'explain (analyze, buffers) select ' || public.kvl_stand_sql(v_src) || ', w.wert from (' || public.kvl_wert_sql(v_src) || ') w'
             using a.key, q.spec, v_form loop
    return next z;
  end loop;
end;
$$;
revoke all on function public.kv_lese_erklaeren(text, text) from public, anon, authenticated, service_role;
