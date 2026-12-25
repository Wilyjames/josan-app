-- JUMEAU-2, 26.12.2026, demandé par COORD. Lecture seule, seulement des nombres.
-- A) Deux gestes de la même personne en moins de 3 secondes sur deux choses différentes, depuis le 24.12. 23:41 (les boutons dans la ville).
--    PLAFOND, pas une preuve : la base ne garde pas « appuyé dans le Zwilling ». gleiche_art = un seul appui sur plusieurs choses, le plus souvent ; verschiedene_art = à regarder.
--    zurueckgenommen_danach = parmi les différentes, combien ont un « zurück » sur la deuxième chose dans les 10 minutes.
with e as (
  select id, am, akteur, domaene, aktion, coalesce(ref_text, ref_id::text) ref
    from public.event_log
   where am >= timestamptz '2026-12-24 23:41 Europe/Berlin' and akteur is not null and coalesce(demo, false) = false
     and aktion is not null and coalesce(ref_text, ref_id::text) is not null
), p as (
  select e.*, lag(am) over w am0, lag(ref) over w ref0, lag(domaene || '.' || aktion) over w art0 from e window w as (partition by akteur order by am, id)
), t as (select *, domaene || '.' || aktion = art0 gleich from p where am - am0 < interval '3 seconds' and ref <> ref0)
select count(*) paare, count(*) filter (where gleich) gleiche_art, count(*) filter (where not gleich) verschiedene_art,
       count(*) filter (where not gleich and exists (select 1 from e z where z.akteur = t.akteur and z.ref = t.ref and z.am > t.am and z.am < t.am + interval '10 minutes' and z.aktion ~* '(zurueck|rueck|storn|aufgehoben|offen)')) zurueckgenommen_danach,
       count(distinct akteur) personen
  from t;

-- B) Jours « durchgeführt » saisis depuis le 24.12. alors que la réponse actuelle de la personne pour cette même Schicht est « abgelehnt », donnée AVANT la saisie.
--    nein_ohne_zeit : le refus n'a pas d'heure, on ne sait pas s'il est d'avant.
with d as (
  select w.key wk, s.key sk, s.value v from public.app_state a, jsonb_each(a.value::jsonb) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
   where a.key = 'state:durchfuehrung' and jsonb_typeof(a.value::jsonb) = 'object' and s.value ->> 'st' = 'durchgefuehrt' and s.value ->> 'ts' >= '2026-12-23T23:00'
), c as (select a.value::jsonb j from public.app_state a where a.key = 'state:conf2')
select count(*) durchgefuehrt_seit_24,
       count(*) filter (where n ->> 'st' = 'abgelehnt' and n ->> 'ts' < v ->> 'ts') trotz_nein,
       count(*) filter (where n ->> 'st' = 'abgelehnt' and n ->> 'ts' is null) nein_ohne_zeit,
       count(*) filter (where n ->> 'st' = 'abgelehnt' and n ->> 'ts' >= v ->> 'ts') nein_erst_danach,
       count(distinct wk) filter (where n ->> 'st' = 'abgelehnt' and n ->> 'ts' < v ->> 'ts') personenwochen,
       count(*) filter (where n is null) ohne_antwort_gefunden
  from (select d.*, c.j -> d.wk -> 'schichten' -> d.sk n from d left join c on true) x;

-- C) Est-ce que ces deux clés sont à jour dans app_state, ou l'app écrit-elle dans les tables ? Si `neueste_zeile` est bien plus récent, dis-le-moi : B se lit alors dans les tables.
select (select max(updated_at) from public.app_state where key = 'state:durchfuehrung') durch_app_state, (select max(updated_at) from public.app_state where key = 'state:conf2') conf2_app_state,
       (select max(value ->> 'ts') from (select s.value from public.app_state a, jsonb_each(a.value::jsonb) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s where a.key = 'state:durchfuehrung') x) juengste_eintragung;

-- B2) Même question que B, lue dans les tables (state:durchfuehrung ne bouge plus dans app_state depuis le 30.11.).
--     Trois endroits possibles pour la Durchführung, chacun compté à part ; la réponse vient de state:conf2 et, à côté, des tables. Seulement des nombres.
with zeit as (select timestamptz '2026-12-24 00:00 Europe/Berlin' ab),
d as (
  select 'durchfuehrung_befunde' quelle, b.woche_tag || '_' || b.ma_schluessel wk, 'b' || b.block_idx || ':t' || b.tag_idx || ':p' || b.pos_idx sk, b.festgestellt_am am from public.durchfuehrung_befunde b where b.status::text = 'durchgefuehrt'
  union all
  select 'durchfuehrung_kv_eintraege', e.eintrag_id, s.key, (s.value ->> 'ts')::timestamptz from public.durchfuehrung_kv_eintraege e, jsonb_each(case when jsonb_typeof(e.daten -> 'schichten') = 'object' then e.daten -> 'schichten' else '{}'::jsonb end) s where e.quelle = 'state:durchfuehrung' and s.value ->> 'st' = 'durchgefuehrt'
), n as (
  select w.key wk, s.key sk, s.value ->> 'st' st, (s.value ->> 'ts')::timestamptz am from public.app_state a, jsonb_each(a.value::jsonb) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s where a.key = 'state:conf2' and jsonb_typeof(a.value::jsonb) = 'object'
  union all
  select e.eintrag_id, s.key, s.value ->> 'st', (s.value ->> 'ts')::timestamptz from public.bestaetigung_kv_eintraege e, jsonb_each(case when jsonb_typeof(e.daten -> 'schichten') = 'object' then e.daten -> 'schichten' else '{}'::jsonb end) s where e.quelle = 'state:conf2'
  union all
  select b.woche_tag || '_' || b.namens_schluessel, b.schicht_key, b.status::text, b.entschieden_am from public.schicht_bestaetigungen b
), x as (select d.*, exists (select 1 from n where n.wk = d.wk and n.sk = d.sk and n.st = 'abgelehnt' and n.am < d.am) nein_vorher, exists (select 1 from n where n.wk = d.wk and n.sk = d.sk and n.st = 'abgelehnt' and n.am is null) nein_ohne_zeit, exists (select 1 from n where n.wk = d.wk and n.sk = d.sk) hat_antwort from d, zeit where d.am >= zeit.ab)
select q.quelle, count(x.wk) durchgefuehrt_seit_24, count(*) filter (where x.nein_vorher) trotz_nein, count(*) filter (where x.nein_ohne_zeit) nein_ohne_zeit, count(distinct x.wk) filter (where x.nein_vorher) personenwochen, count(x.wk) filter (where not x.hat_antwort) ohne_antwort_gefunden
  from (values ('durchfuehrung_befunde'), ('durchfuehrung_kv_eintraege')) q(quelle) left join x on x.quelle = q.quelle group by 1 order by 1;

-- C2) Lequel de ces endroits vit ? À lire avec B2 : une ligne vieille du 30.11. ne prouve rien.
select 'durchfuehrung_befunde' wo, count(*) zeilen, max(updated_at) zuletzt from public.durchfuehrung_befunde
union all select 'durchfuehrung_kv_eintraege', count(*), max(updated_at) from public.durchfuehrung_kv_eintraege where quelle = 'state:durchfuehrung'
union all select 'schicht_bestaetigungen', count(*), max(updated_at) from public.schicht_bestaetigungen
union all select 'bestaetigung_kv_eintraege', count(*), max(updated_at) from public.bestaetigung_kv_eintraege where quelle = 'state:conf2'
union all select 'app_state state:conf2', count(*), max(updated_at) from public.app_state where key = 'state:conf2';
