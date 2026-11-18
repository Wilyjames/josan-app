-- =============================================================================
--  R9 · PREUVE ln_versionen_marke (A2, migration 20261117100000) — STAGING SEUL
--  Écrit par R9 le 18.11.2026 pour M5 (spec 20261118T112548Z-M5-M6_ctrl-zuyl, point C.2).
--  Modèle : bus/travail/M5/R9/R9-PAIE-44-JUGE.sql (claims puis set local role authenticated).
--
--  NON EXÉCUTÉ. CTRL et M5 le relisent AVANT. À lancer AU STAGING seulement.
--  TOUT TIENT DANS UNE TRANSACTION TERMINÉE PAR ROLLBACK. AUCUN COMMIT.
--  En plus, chaque écriture vit dans une SOUS-TRANSACTION annulée exprès
--  (exception R9RB1) : le md5 « après » se mesure DANS la transaction, après
--  l'annulation, puis le ROLLBACK final retire le reste.
--  Aucun nom, aucun montant imprimé : des oui/non, des codes, des md5.
--
--  Comptes (INVENTÉS, FIXTURES-STAGING-1118) :
--    r9-lohn-1118  fddcec86-cde2-463f-a779-722a793039d6  (disposition / drole lohn)
--    r9-m6-1117    ef83ca26-1e9e-409d-adc9-57bc230a1b7e  (master, relecture)
--
--  G. GARDE : aucun appel sortant (pg_net / http / webhook) sur le chemin.
--     Si un trigger d'app_state appelle net.http_* / http_* : EXCEPTION, tout
--     s'arrête AVANT la moindre écriture. Contrôle en plus : la file
--     net.http_request_queue et public.notifications, comptées avant / pendant /
--     après (une ligne de table = annulée par le ROLLBACK).
--  B0. La migration 20261117100000 est là (règle {"g":[…,"lohn"]} lue dans le catalogue).
--  B1. Sous r9-lohn : app_state_lesbar / app_state_schreibbar('app:stammdaten'),
--      puis l'écriture de la SEULE marque lnAbgleichRegeln = "eingespielt" par le
--      chemin de l'app (lecture directe si lesbar, sinon app_state_eigen_lesen →
--      app_state_eigen_schreiben, comme K08.3b et le banc a2-marke-lohn-schreibt-pglite ①).
--  B2. Relecture sous master : la marque est là ; les règles des Zuschläge NE SONT PAS
--      supprimées (même nombre, même md5 de la partie zuschlaege) ; seule la marque change.
--  B3. Annulation de la sous-transaction, md5 d'app:stammdaten identique avant / après.
--  NOTE staging 18.11 : app:stammdaten ne STOCKE aucune règle (zuschlaege.regeln absent :
--  les 3 versions LN sont injectées au chargement par normSd). « Non supprimées » se lit
--  donc ici : la partie zuschlaege est identique, octet pour octet.
-- =============================================================================
begin;

create temp table r9_beweis (n serial, teil text, pruefung text, ergebnis text, detail text) on commit drop;

-- ---------------------------------------------------------------------------
-- G. GARDE — avant toute écriture
-- ---------------------------------------------------------------------------
do $g$
declare v_treffer text;
begin
  select string_agg(distinct p.proname, ', ') into v_treffer
    from pg_trigger t join pg_proc p on p.oid = t.tgfoid
   where t.tgrelid = 'public.app_state'::regclass and not t.tgisinternal and t.tgenabled <> 'D'
     and p.prosrc ~* '(net\.http_|net\._http|http_post|http_get|http_request|extensions\.http|supabase_functions\.|dblink)';
  if v_treffer is not null then
    raise exception 'R9 GARDE : appel sortant possible dans un trigger d''app_state (%) — on n''exécute pas', v_treffer;
  end if;
  insert into r9_beweis (teil, pruefung, ergebnis, detail) values
    ('G garde', 'triggers app_state sans appel sortant', 'ok', 'aucun net.http_* / http_* / supabase_functions / dblink'),
    ('G garde', 'fonctions qui appellent pg_net (info)',
     coalesce((select string_agg(p.proname, ', ' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where n.nspname = 'public' and p.prosrc ~* '(net\.http_|http_post)'), '(aucune)'),
     'attendu au 18.11 : push_probe_anfordern (RPC client), push_uhr_ticken (cron) — hors de ce chemin');
end
$g$;

-- ---------------------------------------------------------------------------
-- AVANT
-- ---------------------------------------------------------------------------
create temp table r9_vorher on commit drop as
select md5(a.value) as md5_wert, a.version, a.value::jsonb as wert,
       md5(coalesce(a.value::jsonb -> 'zuschlaege', 'null'::jsonb)::text) as md5_zuschlaege,
       (select count(*) from jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'zuschlaege' -> 'regeln') = 'array'
                                                        then a.value::jsonb -> 'zuschlaege' -> 'regeln' else '[]'::jsonb end)) as n_regeln,
       (select count(*) from jsonb_array_elements(case when jsonb_typeof(a.value::jsonb -> 'zuschlaege' -> 'regeln') = 'array'
                                                        then a.value::jsonb -> 'zuschlaege' -> 'regeln' else '[]'::jsonb end) r
         where r ->> 'herkunft' = 'ln-abgleich') as n_ln,
       a.value::jsonb ->> 'lnAbgleichRegeln' as marke,
       (select count(*) from public.notifications) as n_notif
  from public.app_state a where a.key = 'app:stammdaten';

insert into r9_beweis (teil, pruefung, ergebnis, detail)
select 'A avant', 'app:stammdaten', md5_wert, 'version ' || version || ' ; règles ' || n_regeln || ' (ln-abgleich ' || n_ln || ') ; marque ' || coalesce(marke, '(absente)')
  from r9_vorher;

-- ---------------------------------------------------------------------------
-- B0. LA MIGRATION 20261117100000
-- ---------------------------------------------------------------------------
insert into r9_beweis (teil, pruefung, ergebnis, detail)
select 'B0 migration', 'feldprojektion teile.lnAbgleichRegeln',
       case when f.form -> 'teile' -> 'lnAbgleichRegeln' -> 'g' ? 'lohn' then 'ok' else 'ABSENTE' end,
       coalesce((f.form -> 'teile' -> 'lnAbgleichRegeln')::text, '(pas de règle)')
  from public.app_state_feldprojektion f where f.grundschluessel = 'app:stammdaten';
insert into r9_beweis (teil, pruefung, ergebnis, detail)
select 'B0 migration', 'supabase_migrations.schema_migrations 20261117100000',
       case when to_regclass('supabase_migrations.schema_migrations') is null then '(table absente)'
            when exists (select 1 from supabase_migrations.schema_migrations where version = '20261117100000') then 'inscrite'
            else 'non inscrite (info : l''effet ci-dessus fait foi)' end, 'info';

-- ---------------------------------------------------------------------------
-- B1 + B2 : écriture sous r9-lohn, relecture sous master, puis ANNULATION
-- ---------------------------------------------------------------------------
do $b$
declare
  c_lohn   constant text := 'fddcec86-cde2-463f-a779-722a793039d6';
  c_master constant text := 'ef83ca26-1e9e-409d-adc9-57bc230a1b7e';
  c_key    constant text := 'app:stammdaten';
  v_l boolean; v_s boolean; v_weg text := '-'; v_r jsonb; j jsonb; v_ver bigint; neu jsonb; n int;
  e_schreib text := 'nicht versucht'; e_relu text := '-'; e_regeln text := '-'; e_nur text := '-';
  v_relu jsonb; v_q0 bigint; v_q1 bigint; v_n0 bigint; v_n1 bigint; v_m_l boolean;
  vor record;
begin
  select * into vor from r9_vorher;
  begin
    -- la file pg_net (lecture postgres) : rien ne doit y entrer pendant le test
    begin select count(*) into v_q0 from net.http_request_queue; exception when others then v_q0 := null; end;

    -- B1 : sous r9-lohn
    perform set_config('request.jwt.claims', json_build_object('sub', c_lohn, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';
    v_l := coalesce(public.app_state_lesbar(c_key), false);
    v_s := coalesce(public.app_state_schreibbar(c_key), false);
    begin
      if v_l then
        v_weg := 'direkt (RLS app_state_schreibbar)';
        select a.value::jsonb, a.version into j, v_ver from public.app_state a where a.key = c_key;
        neu := j || jsonb_build_object('lnAbgleichRegeln', 'eingespielt');
        update public.app_state set value = neu::text where key = c_key and version = v_ver;
        get diagnostics n = row_count;
        e_schreib := case when n = 1 then 'ok' else 'REFUS (UPDATE 0 ligne)' end;
      else
        v_weg := 'app_state_eigen_lesen → app_state_eigen_schreiben';
        v_r := public.app_state_eigen_lesen(c_key);
        j := v_r -> 'value'; if jsonb_typeof(j) = 'string' then j := (j #>> '{}')::jsonb; end if;
        v_ver := (v_r ->> 'version')::bigint;
        neu := coalesce(j, '{}'::jsonb) || jsonb_build_object('lnAbgleichRegeln', 'eingespielt');   -- SEULE la marque
        perform public.app_state_eigen_schreiben(c_key, neu::text, v_ver);
        e_schreib := 'ok';
      end if;
    exception when others then
      e_schreib := 'REFUS ' || sqlstate || ' ' || left(sqlerrm, 160);
    end;
    execute 'reset role';

    -- B2 : relecture sous master (lecture directe, la RLS de master)
    perform set_config('request.jwt.claims', json_build_object('sub', c_master, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';
    v_m_l := coalesce(public.app_state_lesbar(c_key), false);
    select a.value::jsonb into v_relu from public.app_state a where a.key = c_key;
    execute 'reset role';
    perform set_config('request.jwt.claims', '', true);

    e_relu := case when v_relu is null then 'ILLISIBLE (master lesbar=' || v_m_l || ')'
                   when v_relu ->> 'lnAbgleichRegeln' = 'eingespielt' then 'ok' else 'ABSENTE' end;
    e_regeln := case when v_relu is null then '-'
                     when md5(coalesce(v_relu -> 'zuschlaege', 'null'::jsonb)::text) = vor.md5_zuschlaege
                          and (select count(*) from jsonb_array_elements(case when jsonb_typeof(v_relu -> 'zuschlaege' -> 'regeln') = 'array'
                                 then v_relu -> 'zuschlaege' -> 'regeln' else '[]'::jsonb end)) = vor.n_regeln then 'ok'
                     else 'RÈGLES TOUCHÉES' end;
    -- seule la marque a changé ? (comparaison sans la clé marque, versions de champs serveur exclues)
    e_nur := case when v_relu is null then '-'
                  when (v_relu - 'lnAbgleichRegeln') = (vor.wert - 'lnAbgleichRegeln') then 'ok (seule la marque diffère)'
                  else 'AUTRE CHAMP CHANGÉ' end;

    select count(*) into v_n1 from public.notifications;
    begin select count(*) into v_q1 from net.http_request_queue; exception when others then v_q1 := null; end;
    v_n0 := vor.n_notif;

    raise exception using errcode = 'R9RB1', message = 'R9 : annulation voulue de la sous-transaction';
  exception
    when sqlstate 'R9RB1' then null;   -- tout ce qui précède est annulé ; les variables restent
  end;

  insert into r9_beweis (teil, pruefung, ergebnis, detail) values
    ('B1 lohn', 'lesbar / schreibbar app:stammdaten', (case when v_l then 'L' else '-' end) || (case when v_s then 'S' else '-' end), 'attendu : S (M5 : « -S »)'),
    ('B1 lohn', 'écriture de la marque seule', e_schreib, 'chemin : ' || v_weg),
    ('B2 master', 'marque relue', e_relu, 'master lesbar = ' || coalesce(v_m_l::text, '?')),
    ('B2 master', 'règles des Zuschläge NON supprimées', e_regeln, 'nombre et md5 de la partie zuschlaege comparés à AVANT'),
    ('B2 master', 'seule la marque a changé', e_nur, 'app:stammdaten relu sans lnAbgleichRegeln = la ligne AVANT sans lnAbgleichRegeln'),
    ('G pendant', 'notifications (lignes de table)', coalesce((v_n1 - v_n0)::text, '?'), 'delta pendant le test ; annulé par le rollback'),
    ('G pendant', 'net.http_request_queue', coalesce((v_q1 - v_q0)::text, '(illisible)'), 'doit être 0 : rien de sortant mis en file');
end
$b$;

-- ---------------------------------------------------------------------------
-- B3. APRÈS L'ANNULATION : md5 identique
-- ---------------------------------------------------------------------------
insert into r9_beweis (teil, pruefung, ergebnis, detail)
select 'B3 après', 'md5 app:stammdaten',
       case when md5(a.value) = v.md5_wert and a.version = v.version then 'IDENTIQUE' else 'DIFFÉRENT' end,
       md5(a.value) || ' version ' || a.version
  from public.app_state a, r9_vorher v where a.key = 'app:stammdaten';
insert into r9_beweis (teil, pruefung, ergebnis, detail)
select 'B3 après', 'notifications', case when count(*) = (select n_notif from r9_vorher) then 'IDENTIQUE' else 'DIFFÉRENT' end, count(*)::text
  from public.notifications;

-- ---------------------------------------------------------------------------
-- VERDICT, PUIS RIEN NE RESTE
-- ---------------------------------------------------------------------------
select teil, pruefung, ergebnis, detail from r9_beweis order by n;
rollback;
-- Contrôle facultatif APRÈS (lecture seule, hors transaction) :
--   select md5(value), version from public.app_state where key = 'app:stammdaten';
--   → le md5 et la version de la ligne « A avant ».
