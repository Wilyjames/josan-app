-- =============================================================================
-- 20261224006000 · Z1 (24.12.2026, compte 4, audit du serveur V5) : L'HISTORIQUE D'UN PROFIL, PAR FENÊTRES DE TEMPS.
-- ÉCRITE SEULEMENT : COORD la pose. Mêmes pages au caractère, mêmes droits, aucune donnée.
--
-- CONSTAT (production, 24 h : 6 430 pages, la lecture la plus coûteuse) : la direction reçoit sa page par l'index de l'heure (9 ms).
--   Les autres profils attendaient que la base juge toutes leurs lignes de la période, puis les trie, pour en garder 500 (80 à 170 ms
--   au banc avec 40 000 lignes, et plus chaque semaine).
-- CORRECTIF : verlauf_seite_brut remplit la page par fenêtres de temps, de la plus récente à la plus ancienne, et s'arrête quand elle est
--   pleine. verlauf_seite, INCHANGÉE, juge seule chaque ligne. Un profil aux lignes rares passe, comme hier, par l'index de lecture.
--   Banc PostgreSQL 17, 14 jours, somme de 14 profils : 1 499 → 408 ms.
-- CE QUI NE CHANGE PAS : signature, STABLE, SECURITY DEFINER, search_path, propriétaire, droits d'exécution ; verlauf_seite,
--   verlauf_gezielt et les masques ne sont pas touchés.
-- SÛRETÉ : le corps n'est remplacé que si son md5 est celui de 20261223663000 ; sinon rien, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261224006000_verlauf_seite_brut_fenster_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/verlauf-fenster-pglite.test.js ; tirage au sort : scripts/z1-serveur-1224/verlauf17.mjs
-- =============================================================================
do $lot$
declare
  f     record;
  v_oid oid;
  v_src text;
  v_def text;
begin
  for f in select * from (values
    -- public.verlauf_seite_brut(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)
    ('public.verlauf_seite_brut(text,timestamp with time zone,timestamp with time zone,text,timestamp with time zone,bigint,integer)', '7dfcd8ee76c25a6a4d0c7b730f3dfe98', 'plpgsql', $koerper$
#variable_conflict use_column
declare
  v_voll   int := least(greatest(coalesce(p_limit, 200), 1), 500);   -- la borne de verlauf_seite
  v_fehlt  int := v_voll;            -- ce qui manque encore à la page
  v_oben   timestamptz := p_bis;     -- on lit [v_unten, v_oben), du plus récent au plus ancien
  v_unten  timestamptz;
  v_weite  int := 4 * v_voll;        -- autant de lignes du journal par fenêtre
  v_n      int;
  v_bitmap text := current_setting('enable_bitmapscan');
  v_eng    boolean := not coalesce(public.app_state_lese_recht('verlauf.alle_lesen') and public.app_state_lesbar('state:eventlog'), false);
begin
  -- 20261223663000 : domaene_brut par la clé primaire (id, am), ligne par ligne, au lieu d'une jointure sur tout le journal.
  -- Z1 1224 : qui ne lit pas tout le journal attendait que la base juge TOUTES ses lignes avant d'en garder 500. Pour lui, la page se
  -- remplit par fenêtres de temps, de la plus récente à la plus ancienne ; on s'arrête dès qu'elle est pleine. verlauf_seite juge seule,
  -- dans chaque fenêtre ; les fenêtres se suivent sans trou ni recouvrement : les mêmes lignes, dans le même ordre.
  while v_eng loop
    v_unten := (select l.am from public.event_log l
                 where l.quelle_key = 'verlauf' and (p_von is null or l.am >= p_von) and (v_oben is null or l.am < v_oben)
                   and (p_vor_am is null or l.am <= p_vor_am)
                 order by l.am desc, l.id desc offset v_weite limit 1);
    perform set_config('enable_bitmapscan', 'off', true);   -- fenêtre étroite : l'index de l'heure ; la base se trompe sinon de chemin
    return query
    select s.server_id, s.id, s.ts, s.domaene, s.aktion, s.akteur, s.rolle, s.ref,
           s.vorher, s.nachher, s.grund, s.details, s.dateien, s.demo,
           (select l.domaene from public.event_log l where l.id = s.server_id and l.am = s.ts)
      from public.verlauf_seite(p_domaene, coalesce(v_unten, p_von), v_oben, p_ref, p_vor_am, p_vor_id, v_fehlt) s
     order by s.ts desc, s.server_id desc;
    get diagnostics v_n = row_count;
    perform set_config('enable_bitmapscan', v_bitmap, true);
    v_fehlt := v_fehlt - v_n;
    if v_fehlt <= 0 or v_unten is null then return; end if;   -- page pleine, ou plus rien avant
    v_oben := v_unten;
    exit when v_n = 0 or v_fehlt::numeric * v_weite / v_n > 6000;   -- ses lignes sont trop rares : la dernière lecture, par l'index de lecture
    v_weite := ceil(1.3 * v_fehlt * v_weite / v_n);                 -- la fenêtre suivante devrait suffire
  end loop;
  -- la page d'un trait, moins ce qui est déjà donné. Pour un profil aux lignes rares, sans borne basse dans la question (elle menait la
  -- base à relire tout l'intervalle) : les v_voll plus récentes, puis celles d'après p_von : la même page.
  return query
  select s.server_id, s.id, s.ts, s.domaene, s.aktion, s.akteur, s.rolle, s.ref,
         s.vorher, s.nachher, s.grund, s.details, s.dateien, s.demo,
         (select l.domaene from public.event_log l where l.id = s.server_id and l.am = s.ts)
    from public.verlauf_seite(p_domaene, case when v_eng then null else p_von end, p_bis, p_ref, p_vor_am, p_vor_id, v_voll) s
   where p_von is null or s.ts >= p_von
   order by s.ts desc, s.server_id desc offset v_voll - v_fehlt;
end
$koerper$)
  ) w(sig, md5_vorher, sprache, koerper) loop
    v_oid := to_regprocedure(f.sig);
    if v_oid is null then raise warning 'Z1 20261224006000 : % fehlt', f.sig; continue; end if;
    select replace(p.prosrc, E'\r', '') into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
    if v_src = f.koerper then continue; end if;   -- schon da
    if md5(v_src) <> f.md5_vorher then
      raise warning 'Z1 20261224006000 : % n''est pas le corps attendu (md5 %), laissée telle quelle', f.sig, md5(v_src);
      continue;
    end if;
    -- signature, volatilité, SECURITY DEFINER, search_path, propriétaire et droits d'exécution : repris de la base, inchangés
    v_def := pg_catalog.pg_get_functiondef(v_oid);
    v_def := left(v_def, position(E'\nAS $function$' in v_def) - 1);
    execute regexp_replace(v_def, E'\n LANGUAGE [a-z]+\n', E'\n LANGUAGE ' || f.sprache || E'\n') || E'\nAS ' || quote_literal(f.koerper);
  end loop;
end
$lot$;
