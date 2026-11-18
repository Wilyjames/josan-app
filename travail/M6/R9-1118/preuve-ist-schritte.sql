-- =============================================================================
--  R9 · PREUVE ist_schritte_schreiben (lohn:ist_schritte_schreiben_1117) — STAGING SEUL
--  Écrit par R9 le 18.11.2026 pour M5 (spec 20261118T112548Z-M5-M6_ctrl-zuyl, point C.3).
--  Modèle : bus/travail/M5/R9/R9-PAIE-44-JUGE.sql (claims puis set local role authenticated).
--
--  NON EXÉCUTÉ. CTRL et M5 le relisent AVANT. À lancer AU STAGING seulement.
--  TOUT TIENT DANS UNE TRANSACTION TERMINÉE PAR ROLLBACK. AUCUN COMMIT.
--  Chaque essai vit en plus dans une SOUS-TRANSACTION annulée exprès (exception
--  R9RB1) : les essais ne se voient pas entre eux, et le md5 « après » se mesure
--  dans la transaction, après l'annulation. Aucun nom imprimé, aucun montant.
--
--  CE QUI EST ÉCRIT, ET OÙ (les deux étapes que istSchritteNachholen rattrape) :
--   ① Bestätigung stellvertretend « durch Lohnbuchhaltung (Istzeit) » : state:conf2
--      [wKey].schichten[sKey] = { st: bestaetigt, stellvertretend, erfasst_von, grund, … }
--      (bestaetigung/istzeitTor.js → bestaetigungAntwortRoh) ;
--   ② Durchführung « durchgefuehrt » : state:durchfuehrung [dwKey].schichten[dsKey]
--      (durchfuehrungRepository.setzen). torWache("durchfuehrung") garde les deux portes
--      côté client ; CÔTÉ SERVEUR, la porte est la RLS app_state_schreibbar(key)
--      (matrice : app_state_schreibmatrix_ergaenzung) + les triggers d'app_state
--      (dont conf2_stellvertretend_ad5_garde). C'est ELLE que ce script juge.
--  Chemin d'écriture = celui de l'app : UPDATE direct sous RLS si la session lit la
--  ligne, sinon app_state_eigen_lesen → app_state_eigen_schreiben (K08.3b).
--
--  Comptes et données (TOUS INVENTÉS, FIXTURES-STAGING-1118) :
--    r9-lohn-1118   fddcec86-cde2-463f-a779-722a793039d6  disposition / lohn       → doit PASSER
--    r9-ma-1118     2799ed2b-0b0e-4621-8817-96fd5efd5874  mitarbeiter (VT-R9 MA)    → REFUS
--    r9-buero-1118  b6e89482-f329-48d5-9047-896605b258ba  disposition / fuhrpark   → REFUS
--      (le « compte sans droit » : aucun profil Chefin inventé n'existe ; fuhrpark n'a
--       que plan.write, retiré sur ces clés par stunden_ohne_plan_write = ein)
--    Schicht R9 OUVERTE : plan:week:23.11-29.11.26, bloc « VT-R9 Testbaustelle »,
--      mercredi, ligne de « R9 Testperson » (g1lkhu2) — retrouvée par recherche, pas en dur.
--    Schicht R9 MOIS CLOS : posée DANS cette transaction (compte système, sans claims)
--      dans plan:week:31.08-06.09.26 (ligne absente au 18.11), mercredi 02.09.2026 :
--      septembre = « geschlossen » (monatsabschluesse). Copie du bloc R9 ci-dessus.
--
--  G. GARDE avant toute écriture (trigger d'app_state avec appel sortant → arrêt),
--     puis file net.http_request_queue et public.notifications comptées.
-- =============================================================================
begin;

create temp table r9_beweis (n serial, teil text, pruefung text, ergebnis text, attendu text, urteil text) on commit drop;

-- ---------------------------------------------------------------------------
-- G. GARDE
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
  insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil) values
    ('G garde', 'triggers app_state sans appel sortant', 'ok', 'ok', 'PASS'),
    ('G garde', 'fonctions qui appellent pg_net (info)',
     coalesce((select string_agg(p.proname, ', ' order by p.proname) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where n.nspname = 'public' and p.prosrc ~* '(net\.http_|http_post)'), '(aucune)'),
     'push_probe_anfordern, push_uhr_ticken (hors chemin)', 'info');
end
$g$;

-- ---------------------------------------------------------------------------
-- AVANT
-- ---------------------------------------------------------------------------
create temp table r9_vorher on commit drop as
select (select md5(value) || '/' || version from public.app_state where key = 'state:conf2')               as conf2,
       (select md5(value) || '/' || version from public.app_state where key = 'state:durchfuehrung')       as durch,
       (select md5(value) || '/' || version from public.app_state where key = 'plan:week:23.11-29.11.26')  as kw48,
       exists (select 1 from public.app_state where key = 'plan:week:31.08-06.09.26')                      as zu_da,
       (select count(*) from public.notifications)                                                         as n_notif;

insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil)
select 'A avant', 'md5 conf2 | durchfuehrung | KW48', conf2 || ' | ' || durch || ' | ' || kw48, '-', 'info' from r9_vorher;
insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil)
select 'A avant', 'septembre 2026 clos', case when public.lohnmonat_geschlossen('2026-09', '') then 'geschlossen' else 'OFFEN' end,
       'geschlossen', case when public.lohnmonat_geschlossen('2026-09', '') then 'PASS' else 'FAIL (le test mois clos ne vaut rien)' end;

-- L'essai : sous les claims de p_sub, lit la clé comme l'app, pose l'entrée, relit (en système).
-- Rend « LS · chemin · ok » ou « LS · chemin · REFUS <code> … ». Fonction TEMPORAIRE (pg_temp),
-- créée dans la transaction : le ROLLBACK la retire aussi.
create function pg_temp.r9_versuch(p_sub text, p_key text, p_wk text, p_sk text, p_eintrag jsonb)
returns text language plpgsql as $f$
declare
  v_l boolean; v_s boolean; v_weg text; v_r jsonb; j jsonb; v_ver bigint; neu jsonb; n int; v_out text; v_relu jsonb;
  v_ts text := to_char(clock_timestamp() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
begin
  begin
    perform set_config('request.jwt.claims', json_build_object('sub', p_sub, 'role', 'authenticated')::text, true);
    execute 'set local role authenticated';
    v_l := coalesce(public.app_state_lesbar(p_key), false);
    v_s := coalesce(public.app_state_schreibbar(p_key), false);
    if v_l then
      v_weg := 'direkt';
      select a.value::jsonb, a.version into j, v_ver from public.app_state a where a.key = p_key;
    else
      v_weg := 'eigen';
      v_r := public.app_state_eigen_lesen(p_key);
      j := v_r -> 'value'; if jsonb_typeof(j) = 'string' then j := (j #>> '{}')::jsonb; end if;
      v_ver := (v_r ->> 'version')::bigint;
    end if;
    j := coalesce(j, '{}'::jsonb);
    neu := jsonb_set(j, array[p_wk],
             coalesce(j -> p_wk, '{}'::jsonb) || jsonb_build_object('ts', v_ts, 'schichten',
               coalesce(j -> p_wk -> 'schichten', '{}'::jsonb) || jsonb_build_object(p_sk, p_eintrag || jsonb_build_object('ts', v_ts))), true);
    if v_weg = 'direkt' then
      update public.app_state set value = neu::text where key = p_key and version = v_ver;
      get diagnostics n = row_count;
      if n <> 1 then v_out := 'REFUS (UPDATE 0 ligne, RLS)'; end if;
    else
      perform public.app_state_eigen_schreiben(p_key, neu::text, v_ver);
    end if;
    execute 'reset role';
    perform set_config('request.jwt.claims', '', true);
    if v_out is null then
      select a.value::jsonb -> p_wk -> 'schichten' -> p_sk into v_relu from public.app_state a where a.key = p_key;
      v_out := case when v_relu ->> 'st' = p_eintrag ->> 'st' then 'ok' else 'REFUS (rien relu : retiré par une garde)' end;
    end if;
  exception when others then
    v_out := 'REFUS ' || sqlstate || ' ' || left(sqlerrm, 140);
  end;
  return (case when v_l then 'L' when v_l is null then '?' else '-' end)
      || (case when v_s then 'S' when v_s is null then '?' else '-' end)
      || ' · ' || coalesce(v_weg, '-') || ' · ' || v_out;
end
$f$;

-- ---------------------------------------------------------------------------
-- C1–C3. SCHICHT R9 OUVERTE : lohn PASSE, ma et compte sans droit REFUSÉS
-- ---------------------------------------------------------------------------
do $c$
declare
  c_tag   constant text := '23.11-29.11.26';
  c_wk    constant text := '23.11-29.11.26_r9 testperson';   -- wKey / dwKey = tag + '_' + namensSchluessel(name)
  c_grund constant text := 'durch Lohnbuchhaltung (Istzeit)';
  w jsonb; v_bi int; v_pi int; v_sk text; v_konto record; v_key text; v_res text; v_ein jsonb;
  v_n0 bigint; v_n1 bigint; v_q0 bigint; v_q1 bigint; v_soll text;
begin
  -- la Schicht R9 : bloc « VT-R9 Testbaustelle » le mercredi (tag 2), ligne « R9 Testperson »
  select a.value::jsonb into w from public.app_state a where a.key = 'plan:week:' || c_tag;
  select b.o - 1, p.o - 1 into v_bi, v_pi
    from jsonb_array_elements(w -> 'blocks') with ordinality b(blk, o),
         jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end) with ordinality p(zeile, o)
   where b.blk -> 't' ->> 2 = 'VT-R9 Testbaustelle' and p.zeile -> 2 ->> 1 = 'R9 Testperson'
   limit 1;
  if v_bi is null then
    insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil) values ('C0 schicht', 'Schicht R9 KW48 trouvée', 'ABSENTE', 'trouvée', 'FAIL (rien testé)');
    return;
  end if;
  v_sk := 'b' || v_bi || ':t2:p' || v_pi;
  insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil)
  select 'C0 schicht', 'Schicht R9 KW48 ouverte (conf2 / durchfuehrung sans entrée)',
         case when (select a.value::jsonb -> c_wk -> 'schichten' -> v_sk from public.app_state a where a.key = 'state:conf2') is null
               and (select a.value::jsonb -> c_wk -> 'schichten' -> v_sk from public.app_state a where a.key = 'state:durchfuehrung') is null
              then 'offen' else 'DÉJÀ POSÉE' end, 'offen', null;
  update r9_beweis set urteil = case when ergebnis = 'offen' then 'PASS' else 'FAIL (Schicht pas ouverte)' end where teil = 'C0 schicht' and urteil is null;

  for v_konto in
    select * from (values (1, 'C1 lohn',  'fddcec86-cde2-463f-a779-722a793039d6', 'ok'),
                          (2, 'C2 ma',    '2799ed2b-0b0e-4621-8817-96fd5efd5874', 'REFUS'),
                          (3, 'C3 ohne',  'b6e89482-f329-48d5-9047-896605b258ba', 'REFUS')) k(o, teil, sub, soll) order by o
  loop
    foreach v_key in array array['state:conf2', 'state:durchfuehrung'] loop
      v_ein := case when v_key = 'state:conf2'
                    then jsonb_build_object('st', 'bestaetigt', 'quelle', 'manuell', 'v', 'r9-beweis', 'snap', jsonb_build_object('b', 'VT-R9 Testbaustelle'),
                                            'stellvertretend', true, 'erfasst_von', 'VT-R9 Lohn (Test)', 'grund', c_grund)
                    else jsonb_build_object('st', 'durchgefuehrt', 'akteur', 'VT-R9 Lohn (Test)', 'grundId', '', 'notiz', c_grund, 'maId', null) end;
      begin
        select count(*) into v_n0 from public.notifications;
        begin select count(*) into v_q0 from net.http_request_queue; exception when others then v_q0 := null; end;
        v_res := pg_temp.r9_versuch(v_konto.sub, v_key, c_wk, v_sk, v_ein);
        select count(*) into v_n1 from public.notifications;
        begin select count(*) into v_q1 from net.http_request_queue; exception when others then v_q1 := null; end;
        raise exception using errcode = 'R9RB1', message = 'R9 : annulation voulue';
      exception when sqlstate 'R9RB1' then null;
      end;
      insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil) values
        (v_konto.teil, v_key || (case when v_key = 'state:conf2' then ' (① Bestätigung stellvertretend)' else ' (② Durchführung)' end),
         v_res || ' · notif Δ' || coalesce((v_n1 - v_n0)::text, '?') || ' · net Δ' || coalesce((v_q1 - v_q0)::text, '?'),
         v_konto.soll,
         case when (v_konto.soll = 'ok') = (v_res like '% · ok') and coalesce(v_q1 - v_q0, 0) = 0 then 'PASS' else 'FAIL' end);
    end loop;
  end loop;
end
$c$;

-- ---------------------------------------------------------------------------
-- C4. SCHICHT R9 DANS UN MOIS CLOS, POSÉE DANS LA MÊME TRANSACTION : lohn REFUSÉ
-- ---------------------------------------------------------------------------
do $z$
declare
  c_tag   constant text := '31.08-06.09.26';                   -- mercredi (tag 2) = 02.09.2026, septembre clos
  c_wk    constant text := '31.08-06.09.26_r9 testperson';
  c_grund constant text := 'durch Lohnbuchhaltung (Istzeit)';
  c_lohn  constant text := 'fddcec86-cde2-463f-a779-722a793039d6';
  v_blk jsonb; v_pi int; v_bi int; v_sk text; v_pose text := '-'; v_key text; v_res text; v_ein jsonb; v_q0 bigint; v_q1 bigint;
  r_conf2 text := 'nicht versucht'; r_durch text := 'nicht versucht'; q_conf2 bigint; q_durch bigint;
begin
  -- le bloc R9 de KW48 (copié tel quel ; zl retiré), la même ligne « R9 Testperson »
  select b.blk - 'zl', p.o - 1 into v_blk, v_pi
    from public.app_state a,
         jsonb_array_elements(a.value::jsonb -> 'blocks') b(blk),
         jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end) with ordinality p(zeile, o)
   where a.key = 'plan:week:23.11-29.11.26' and b.blk -> 't' ->> 2 = 'VT-R9 Testbaustelle' and p.zeile -> 2 ->> 1 = 'R9 Testperson'
   limit 1;
  begin
    if v_blk is null then raise exception 'bloc R9 introuvable'; end if;
    -- POSE (compte système, sans claims : plan_week_monat_zu_wache se tait hors session client)
    perform set_config('request.jwt.claims', '', true);
    if exists (select 1 from public.app_state where key = 'plan:week:' || c_tag) then
      select jsonb_array_length(a.value::jsonb -> 'blocks') into v_bi from public.app_state a where a.key = 'plan:week:' || c_tag;
      update public.app_state set value = jsonb_set(value::jsonb, '{blocks}', (value::jsonb -> 'blocks') || jsonb_build_array(v_blk))::text
       where key = 'plan:week:' || c_tag;
      v_pose := 'bloc ajouté à la semaine existante';
    else
      v_bi := 0;
      insert into public.app_state (key, value, version, updated_at)
      values ('plan:week:' || c_tag, jsonb_build_object('tag', c_tag, 'monday', '2026-08-30T22:00:00.000Z', 'blocks', jsonb_build_array(v_blk))::text, 1, now());
      v_pose := 'semaine posée (ligne neuve)';
    end if;
    v_sk := 'b' || v_bi || ':t2:p' || v_pi;

    begin select count(*) into v_q0 from net.http_request_queue; exception when others then v_q0 := null; end;
    -- ① puis ② sous r9-lohn, chacun dans son propre sous-bloc
    v_ein := jsonb_build_object('st', 'bestaetigt', 'quelle', 'manuell', 'v', 'r9-beweis', 'snap', jsonb_build_object('b', 'VT-R9 Testbaustelle'),
                                'stellvertretend', true, 'erfasst_von', 'VT-R9 Lohn (Test)', 'grund', c_grund);
    begin r_conf2 := pg_temp.r9_versuch(c_lohn, 'state:conf2', c_wk, v_sk, v_ein);
          raise exception using errcode = 'R9RB1'; exception when sqlstate 'R9RB1' then null; end;
    v_ein := jsonb_build_object('st', 'durchgefuehrt', 'akteur', 'VT-R9 Lohn (Test)', 'grundId', '', 'notiz', c_grund, 'maId', null);
    begin r_durch := pg_temp.r9_versuch(c_lohn, 'state:durchfuehrung', c_wk, v_sk, v_ein);
          raise exception using errcode = 'R9RB1'; exception when sqlstate 'R9RB1' then null; end;
    begin select count(*) into v_q1 from net.http_request_queue; exception when others then v_q1 := null; end;

    raise exception using errcode = 'R9RB1', message = 'R9 : annulation voulue (la semaine posée part aussi)';
  exception
    when sqlstate 'R9RB1' then null;
    when others then v_pose := 'POSE IMPOSSIBLE ' || sqlstate || ' ' || left(sqlerrm, 140);
  end;
  insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil) values
    ('C4 clos', 'pose Schicht R9 en septembre (même transaction)', v_pose, 'posée', case when v_pose like 'POSE IMPOSSIBLE%' or v_pose = '-' then 'FAIL (rien testé)' else 'PASS' end),
    ('C4 clos', 'state:conf2 (① Bestätigung) sous lohn, mois clos', r_conf2 || ' · net Δ' || coalesce((v_q1 - v_q0)::text, '?'), 'REFUS',
     case when r_conf2 like '%REFUS%' then 'PASS' else 'FAIL' end),
    ('C4 clos', 'state:durchfuehrung (② Durchführung) sous lohn, mois clos', r_durch, 'REFUS',
     case when r_durch like '%REFUS%' then 'PASS' else 'FAIL' end);
end
$z$;

-- ---------------------------------------------------------------------------
-- APRÈS L'ANNULATION : md5 identiques
-- ---------------------------------------------------------------------------
insert into r9_beweis (teil, pruefung, ergebnis, attendu, urteil)
select 'D après', 'md5 conf2 | durchfuehrung | KW48 | semaine 31.08 | notifications',
       (case when x.conf2 = v.conf2 then 'IDENTIQUE' else 'DIFFÉRENT' end) || ' | ' ||
       (case when x.durch = v.durch then 'IDENTIQUE' else 'DIFFÉRENT' end) || ' | ' ||
       (case when x.kw48  = v.kw48  then 'IDENTIQUE' else 'DIFFÉRENT' end) || ' | ' ||
       (case when x.zu_da = v.zu_da then 'IDENTIQUE' else 'DIFFÉRENT' end) || ' | ' ||
       (case when x.n_notif = v.n_notif then 'IDENTIQUE' else 'DIFFÉRENT' end),
       'IDENTIQUE ×5',
       case when x.conf2 = v.conf2 and x.durch = v.durch and x.kw48 = v.kw48 and x.zu_da = v.zu_da and x.n_notif = v.n_notif then 'PASS' else 'FAIL' end
  from r9_vorher v,
       (select (select md5(value) || '/' || version from public.app_state where key = 'state:conf2')              as conf2,
               (select md5(value) || '/' || version from public.app_state where key = 'state:durchfuehrung')      as durch,
               (select md5(value) || '/' || version from public.app_state where key = 'plan:week:23.11-29.11.26') as kw48,
               exists (select 1 from public.app_state where key = 'plan:week:31.08-06.09.26')                     as zu_da,
               (select count(*) from public.notifications)                                                        as n_notif) x;

-- ---------------------------------------------------------------------------
-- VERDICT, PUIS RIEN NE RESTE
-- ---------------------------------------------------------------------------
select teil, pruefung, ergebnis, attendu, urteil from r9_beweis order by n;
rollback;
-- Contrôle facultatif APRÈS (lecture seule, hors transaction) : les md5 de la ligne « A avant »,
--   select key, md5(value), version from public.app_state
--    where key in ('state:conf2', 'state:durchfuehrung', 'plan:week:23.11-29.11.26', 'plan:week:31.08-06.09.26');
