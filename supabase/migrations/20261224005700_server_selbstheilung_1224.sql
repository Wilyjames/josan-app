-- =============================================================================
-- 20261224005700_server_selbstheilung_1224 (Z0, 24.12.2026, ordre du Chef de 14:36, AUDIT-SERVEUR-1224 F4) — LE SERVEUR REJOUE LUI-MÊME
-- UNE TÂCHE AUTOMATIQUE RATÉE OU ARRÊTÉE.
-- Clé server:selbstheilung_1224 (app_config.read_from), AUS par défaut : le gardien rend {aus:true}, rien n'est rejoué ni annulé.
--
--  LE GARDIEN server_heilung_waechter() (pg_cron, chaque minute) lit cron.job et cron.job_run_details, et ouvre au plus UN cas par tâche :
--   · « fehlgeschlagen » : son dernier passage a échoué ; « zu_lang » : il l'a lui-même annulé (voir plus bas) ;
--   · « stumm » : deux départs prévus sont passés sans elle (une tâche quotidienne ou plus rare : un seul, après 30 minutes).
--   Il libère UN cas à la fois : 1, 5 puis 15 minutes après l'échec, ensuite toutes les heures, huit fois au plus. Le prochain passage normal reste.
--  LE COUREUR server_heilung_lauf() (pg_cron, chaque minute, son propre passage : pg_cron n'en lance jamais deux à la fois) rejoue le cas libéré.
--   Un rejeu long ne retient donc ni le gardien, ni les autres tâches.
--
--  JAMAIS DEUX FOIS LE MÊME EFFET. pg_cron joue chaque commande dans UNE transaction ; aucune ne contient COMMIT. Un passage raté n'a rien laissé :
--   ni ligne, ni cloche, ni courrier (la file de pg_net est une table, elle est annulée avec le reste). Le rejeu et la fermeture du cas sont dans la
--   MÊME transaction : ou les deux, ou aucun. Une tâche en cours, ou dont un passage normal est à moins de deux minutes, n'est pas rejouée. Le seul
--   cas où l'on ne sait pas si le passage a compté est l'arrêt du serveur au milieu (« server restarted », « connection lost ») : seules les
--   tâches sûres par construction sont alors rejouées, les autres attendent leur prochain passage.
--  L'HEURE : « now() » dans la commande est remplacé par l'heure du passage manqué (une tâche qui n'agit qu'à 6 heures agit bien). Les tâches
--   qui lisent l'horloge elles-mêmes ne sont rejouées que dans leur demi-heure.
--  JAMAIS REJOUÉ : ce qui parle à Lexoffice (nom ou commande), et une tâche éteinte par une personne (cron.job.active = false, ou retirée).
--  TROP LONG : au-delà de 30 minutes, ou de trois fois son plus long passage réussi, le passage est annulé, puis rejoué comme un échec.
--   Rien n'est annulé chez Lexoffice.
--  LA LECTURE server_heilung_lesen() : même porte que l'écran « Überwachung » (tagesbericht_ablauf_konto() = 'leitung'). Aucun droit neuf, aucun
--   nom ni texte d'erreur : le nom de la tâche, des heures, des comptes.
-- LIMITE : si pg_cron entier s'arrête, le gardien aussi. La lecture rend « puls » : l'écran le dit.
-- Aucune table ni fonction existante modifiée. Inverse : supabase/rollback/20261224005700_server_selbstheilung_1224_inverse.sql.
-- =============================================================================

create or replace function public.server_heilung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'server:selbstheilung_1224' from public.app_config where key = 'read_from'), '') = 'an';
$$;

-- ① les tables : fermées à tous, seules les fonctions d'ici y touchent ------------------------------------------------------------------
create table if not exists public.server_heilung_puls (
  eins boolean primary key default true check (eins),
  an boolean not null default false,
  runid bigint not null default 0,
  zuletzt timestamptz
);
create table if not exists public.server_heilung_stand (
  name text primary key,
  gesehen_ab timestamptz not null,
  letzter_lauf timestamptz,
  runid bigint not null default 0,
  laengste interval not null default interval '0',
  abgebrochen bigint
);
create table if not exists public.server_heilung_fall (
  id bigint generated always as identity primary key,
  name text not null,
  grund text not null check (grund in ('fehlgeschlagen', 'stumm', 'zu_lang')),
  seit timestamptz not null,
  soll timestamptz not null,
  unklar boolean not null default false,
  versuche int not null default 0,
  zustand text not null default 'wartet' check (zustand in ('wartet', 'dran', 'zu')),
  naechster timestamptz,
  freigegeben timestamptz,
  ende text check (ende in ('nachgeholt', 'von_allein', 'ausgeschaltet', 'neu_begonnen')),
  zu_am timestamptz
);
create unique index if not exists server_heilung_fall_offen_eins on public.server_heilung_fall (name) where zustand <> 'zu';
create index if not exists server_heilung_fall_zu_am on public.server_heilung_fall (zu_am) where zustand = 'zu';
do $kl$   -- la classe des trois tables, dans la migration qui les crée
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('server_heilung_puls', 'betrieb', 'Z0 (24.12.) : Uhr des Wächters der Server-Aufgaben; bildet sich beim nächsten Durchlauf neu.', null, 0),
      ('server_heilung_stand', 'betrieb', 'Z0 (24.12.) : letzter Lauf je Server-Aufgabe; bildet sich beim nächsten Durchlauf neu.', null, 0),
      ('server_heilung_fall', 'betrieb', 'Z0 (24.12.) : ausgefallene und nachgeholte Server-Aufgaben der letzten 30 Tage.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
alter table public.server_heilung_puls enable row level security;
alter table public.server_heilung_stand enable row level security;
alter table public.server_heilung_fall enable row level security;
revoke all on table public.server_heilung_puls, public.server_heilung_stand, public.server_heilung_fall from public, anon, authenticated;

-- ② l'horaire cron : le dernier départ prévu, le prochain. Forme inconnue : null, la tâche n'est pas jugée ----------------------------------
create or replace function public.server_takt_feld(p_feld text, p_von int, p_bis int)
returns int[] language plpgsql immutable set search_path = '' as $$
declare
  t text; m text[]; a int; b int; s int; aus int[] := '{}';
begin
  foreach t in array pg_catalog.string_to_array(p_feld, ',') loop
    m := pg_catalog.regexp_match(t, '^(\*|\d+)(?:-(\d+))?(?:/(\d+))?$');
    if m is null or (m[1] = '*' and m[2] is not null) then return null; end if;
    s := coalesce(m[3]::int, 1);
    a := case when m[1] = '*' then p_von else m[1]::int end;
    b := case when m[1] = '*' then p_bis when m[2] is not null then m[2]::int when m[3] is not null then p_bis else a end;
    if s < 1 or a < p_von or b > p_bis or a > b then return null; end if;
    aus := aus || array(select pg_catalog.generate_series(a, b, s));
  end loop;
  return array(select distinct x from pg_catalog.unnest(aus) x order by x);
end;
$$;

/* p_vor : le dernier départ <= p_zeit ; sinon le premier > p_zeit. 400 jours au plus. */
create or replace function public.server_takt(p_plan text, p_zeit timestamptz, p_vor boolean)
returns timestamptz language plpgsql stable set search_path = '' as $$
declare
  f text[] := pg_catalog.regexp_split_to_array(pg_catalog.btrim(coalesce(p_plan, '')), '\s+');
  zone text := coalesce(nullif(pg_catalog.current_setting('cron.timezone', true), ''), 'GMT');
  mi int[]; st int[]; mt int[]; mo int[]; wt int[];
  z timestamp; tag date; t timestamptz; i int; passt boolean;
begin
  if pg_catalog.cardinality(f) <> 5 then return null; end if;
  mi := public.server_takt_feld(f[1], 0, 59); st := public.server_takt_feld(f[2], 0, 23); mt := public.server_takt_feld(f[3], 1, 31);
  mo := public.server_takt_feld(f[4], 1, 12); wt := public.server_takt_feld(f[5], 0, 7);
  if mi is null or st is null or mt is null or mo is null or wt is null then return null; end if;
  if 7 = any (wt) then wt := wt || 0; end if;
  z := p_zeit at time zone zone;
  for i in 0..400 loop
    tag := z::date + case when p_vor then -i else i end;
    -- comme cron : jour du mois et jour de semaine tous deux restreints, l'un des deux suffit
    passt := extract(month from tag)::int = any (mo)
      and case when f[3] like '*%' or f[5] like '*%' then extract(day from tag)::int = any (mt) and extract(dow from tag)::int = any (wt)
               else extract(day from tag)::int = any (mt) or extract(dow from tag)::int = any (wt) end;
    if passt then
      if p_vor then
        select max(x.t) into t from (select (tag + pg_catalog.make_interval(hours => h, mins => m)) at time zone zone t
                                       from pg_catalog.unnest(st) h, pg_catalog.unnest(mi) m) x where x.t <= p_zeit;
      else
        select min(x.t) into t from (select (tag + pg_catalog.make_interval(hours => h, mins => m)) at time zone zone t
                                       from pg_catalog.unnest(st) h, pg_catalog.unnest(mi) m) x where x.t > p_zeit;
      end if;
      if t is not null then return t; end if;
    end if;
  end loop;
  return null;
end;
$$;

-- ③ ce qui se rejoue ---------------------------------------------------------------------------------------------------------------------
/* Lexoffice : jamais tout seul. Les deux tâches d'ici ne se soignent pas elles-mêmes. */
create or replace function public.server_heilung_erlaubt(p_name text, p_befehl text)
returns boolean language sql immutable set search_path = '' as $$
  select p_name not in ('server-heilung-waechter', 'server-heilung-lauf') and (p_name || ' ' || coalesce(p_befehl, '')) !~* 'lexoffice|autopilot_geld|geld_autopilot';
$$;
/* Peut-on rejouer maintenant ? `p_soll` : le passage manqué. */
create or replace function public.server_heilung_jetzt(p_name text, p_soll timestamptz, p_unklar boolean, p_jetzt timestamptz)
returns boolean language sql immutable set search_path = '' as $$
  select (not p_unklar or p_name in ('sicherung-taeglich', 'aufbewahrung-inventar', 'event-log-partitionen', 'push-uhr-kehraus', 'notifications-gelesen-purge',
            'v2-lesejournal-purge', 'v2-sicht-audit-purge', 'waisen-berechnen-stuendlich', 'netz-wort-memo-fuellen-1222'))
     -- elles lisent l'heure elles-mêmes (« 8:30 à 9:00 », « 16:00 à 16:30 ») : après, elles ne feraient rien et sembleraient réparées
     and (p_name not in ('tagesbericht-auto-erinnerung-morgen', 'tagesbericht-auto-erinnerung-nachmittag', 'bestaetigung-ep-erinnern')
          or p_jetzt < p_soll + interval '25 minutes');
$$;
create or replace function public.server_heilung_pause(p_versuche int)
returns interval language sql immutable set search_path = '' as $$
  select case when p_versuche <= 0 then interval '1 minute' when p_versuche = 1 then interval '5 minutes' when p_versuche = 2 then interval '15 minutes'
              when p_versuche < 8 then interval '1 hour' end;
$$;

-- ④ le gardien ---------------------------------------------------------------------------------------------------------------------------
create or replace function public.server_heilung_waechter(p_jetzt timestamptz default pg_catalog.clock_timestamp())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  p public.server_heilung_puls;
  s public.server_heilung_stand;
  o public.server_heilung_fall;
  j record; l record; r record;
  s1 timestamptz; s2 timestamptz; ref timestamptz;
  selbst boolean; n_neu int := 0; n_zu int := 0; n_ab int := 0; v_frei text;
begin
  if pg_catalog.to_regclass('cron.job') is null or pg_catalog.to_regclass('cron.job_run_details') is null then return '{"ohne_cron": true}'::jsonb; end if;
  insert into public.server_heilung_puls (eins) values (true) on conflict do nothing;
  select * into p from public.server_heilung_puls for update;
  if not public.server_heilung_an() then
    if p.an then update public.server_heilung_puls set an = false; end if;
    return '{"aus": true}'::jsonb;
  end if;
  -- premier passage avec la clé : rien du passé n'est rejoué ; les durées déjà connues servent
  if not p.an then
    update public.server_heilung_fall set zustand = 'zu', ende = 'neu_begonnen', zu_am = p_jetzt where zustand <> 'zu';
    select coalesce(max(d.runid), 0) into p.runid from cron.job_run_details d;
    delete from public.server_heilung_stand;
    insert into public.server_heilung_stand (name, gesehen_ab, letzter_lauf, runid, laengste)
    select c.jobname, p_jetzt, x.lauf, p.runid, coalesce(x.lang, interval '0')
      from cron.job c
      left join (select d.jobid, max(d.start_time) lauf, max(d.end_time - d.start_time) filter (where d.status = 'succeeded') lang
                   from cron.job_run_details d group by d.jobid) x on x.jobid = c.jobid
     where c.jobname is not null
    on conflict (name) do nothing;
  end if;

  for j in select c.jobid, c.jobname as name, c.schedule, c.command, c.active, c.username = current_user and c.database = pg_catalog.current_database() as mein
             from cron.job c where c.jobname is not null and c.jobname not in ('server-heilung-waechter', 'server-heilung-lauf') order by c.jobname
  loop
    begin   -- une tâche illisible ne prive pas les autres du gardien
      insert into public.server_heilung_stand (name, gesehen_ab, runid) values (j.name, p_jetzt, 0) on conflict do nothing;
      select * into s from public.server_heilung_stand where name = j.name;
      o := null; select * into o from public.server_heilung_fall where name = j.name and zustand <> 'zu' for update skip locked;
      if o.id is null and exists (select 1 from public.server_heilung_fall where name = j.name and zustand <> 'zu') then continue; end if;   -- le coureur y est
      if not j.active then   -- éteinte exprès : elle le reste
        if o.id is not null then update public.server_heilung_fall set zustand = 'zu', ende = 'ausgeschaltet', zu_am = p_jetzt where id = o.id; end if;
        update public.server_heilung_stand set gesehen_ab = p_jetzt where name = j.name;
        continue;
      end if;
      s1 := public.server_takt(j.schedule, p_jetzt, true); s2 := public.server_takt(j.schedule, s1 - interval '1 second', true);
      selbst := s1 - s2 <= interval '5 minutes';   -- son passage normal revient tout de suite : c'est lui, le rejeu

      -- le dernier passage terminé depuis la dernière fois
      l := null;
      select d.runid, d.status, coalesce(d.start_time, d.end_time, p_jetzt) as start, coalesce(d.end_time, p_jetzt) as fertig, coalesce(d.return_message, '') as wort, d.end_time - d.start_time as dauer
        into l from cron.job_run_details d where d.runid > greatest(p.runid, s.runid) and d.jobid = j.jobid and d.status in ('succeeded', 'failed') order by d.runid desc limit 1;
      if l.runid is not null then
        update public.server_heilung_stand set runid = l.runid, letzter_lauf = greatest(letzter_lauf, l.start),
               laengste = case when l.status = 'succeeded' then greatest(laengste, l.dauer) else laengste end where name = j.name returning * into s;
        if l.status = 'succeeded' then
          if o.id is not null then
            update public.server_heilung_fall set zustand = 'zu', ende = 'von_allein', zu_am = l.fertig where id = o.id; n_zu := n_zu + 1; o := null;
          end if;
        elsif o.id is null then
          insert into public.server_heilung_fall (name, grund, seit, soll, unklar, naechster)
          values (j.name, case when s.abgebrochen = l.runid then 'zu_lang' else 'fehlgeschlagen' end, l.start, l.start, l.wort ~* 'server restarted|connection lost',
                  case when j.mein and public.server_heilung_erlaubt(j.name, j.command) then l.fertig + public.server_heilung_pause(0) end) returning * into o;
          n_neu := n_neu + 1;
        else
          update public.server_heilung_fall set soll = l.start, unklar = l.wort ~* 'server restarted|connection lost', versuche = versuche + case when selbst then 1 else 0 end
           where id = o.id returning * into o;
        end if;
      end if;

      -- muette : deux départs passés sans elle ; quotidienne ou plus rare : un seul suffit
      if o.id is null and s2 is not null and not exists (select 1 from cron.job_run_details d where d.runid > p.runid - 5000 and d.jobid = j.jobid
                                                            and d.status not in ('succeeded', 'failed') and coalesce(d.start_time, p_jetzt) > p_jetzt - interval '1 day') then
        ref := greatest(s.letzter_lauf, s.gesehen_ab);
        if (s1 - s2 >= interval '20 hours' and ref < s1 and p_jetzt >= s1 + interval '30 minutes')
           or (ref < s2 and p_jetzt >= s1 + interval '1 minute' and p_jetzt - ref > interval '10 minutes') then
          insert into public.server_heilung_fall (name, grund, seit, soll, naechster)
          values (j.name, 'stumm', coalesce(s.letzter_lauf, s.gesehen_ab), s1, case when j.mein and public.server_heilung_erlaubt(j.name, j.command) then p_jetzt end);
          n_neu := n_neu + 1;
        end if;
      end if;
    exception when others then
      raise warning 'server_heilung_waechter : % (%)', j.name, sqlstate;
    end;
  end loop;
  -- une tâche retirée n'attend plus rien
  update public.server_heilung_fall f set zustand = 'zu', ende = 'ausgeschaltet', zu_am = p_jetzt where f.zustand = 'wartet' and not exists (select 1 from cron.job c where c.jobname = f.name);

  -- trop long : le passage est annulé (cinq minutes plus tard, sa connexion fermée) ; il n'a rien laissé, il sera rejoué
  for r in select d.runid, d.job_pid, d.command, d.start_time, c.jobname, coalesce(t.abgebrochen, 0) = d.runid as schon, greatest(interval '30 minutes', 3 * coalesce(t.laengste, interval '0')) as grenze
             from cron.job_run_details d join cron.job c on c.jobid = d.jobid left join public.server_heilung_stand t on t.name = c.jobname
            where d.runid > p.runid - 5000 and d.status = 'running' and c.username = current_user and d.start_time < p_jetzt - interval '30 minutes'
              and c.jobname <> 'server-heilung-waechter' and (c.jobname = 'server-heilung-lauf' or public.server_heilung_erlaubt(c.jobname, c.command))
  loop
    if p_jetzt - r.start_time > r.grenze then
      -- le numéro de processus a pu être repris par un autre : même texte, même départ, ou rien
      perform case when r.schon and p_jetzt - r.start_time > r.grenze + interval '5 minutes' then pg_catalog.pg_terminate_backend(a.pid) else pg_catalog.pg_cancel_backend(a.pid) end
         from pg_catalog.pg_stat_activity a
        where a.pid = r.job_pid and a.pid <> pg_catalog.pg_backend_pid() and a.usename = current_user and a.state <> 'idle' and pg_catalog.btrim(a.query) = pg_catalog.btrim(r.command)
          and abs(extract(epoch from a.query_start - r.start_time)) < 30;
      if found and not r.schon then update public.server_heilung_stand set abgebrochen = r.runid where name = r.jobname; n_ab := n_ab + 1; end if;
    end if;
  end loop;

  -- un cas libéré que le coureur ne tient pas et n'a pas fermé (arrêt au milieu, coureur annulé) : ce rejeu a raté
  update public.server_heilung_fall f set zustand = 'wartet', naechster = p_jetzt + public.server_heilung_pause(f.versuche)
   where f.id in (select x.id from public.server_heilung_fall x where x.zustand = 'dran' and x.freigegeben < p_jetzt - interval '3 minutes' for update skip locked);

  -- UN cas à la fois ; jamais pendant un passage de la même tâche, ni juste avant
  if not exists (select 1 from public.server_heilung_fall where zustand = 'dran') then
    select f.id, f.name into r from public.server_heilung_fall f join cron.job c on c.jobname = f.name and c.active
     where f.zustand = 'wartet' and f.naechster <= p_jetzt + interval '30 seconds'   -- le coureur passe à la minute suivante
       and public.server_takt(c.schedule, p_jetzt, true) - public.server_takt(c.schedule, public.server_takt(c.schedule, p_jetzt, true) - interval '1 second', true) > interval '5 minutes'
       and public.server_takt(c.schedule, p_jetzt, false) > p_jetzt + interval '2 minutes'
       and public.server_heilung_jetzt(f.name, f.soll, f.unklar, p_jetzt)
       and not exists (select 1 from cron.job_run_details d where d.runid > p.runid - 5000 and d.jobid = c.jobid and d.status not in ('succeeded', 'failed') and coalesce(d.start_time, p_jetzt) > p_jetzt - interval '1 day')
     order by f.naechster, f.id limit 1;
    if found then
      update public.server_heilung_fall set zustand = 'dran', versuche = versuche + 1, freigegeben = p_jetzt, naechster = null where id = r.id; v_frei := r.name;
    end if;
  end if;

  delete from public.server_heilung_fall where zustand = 'zu' and zu_am < p_jetzt - interval '30 days';
  -- le curseur s'arrête devant le plus ancien passage encore en route
  update public.server_heilung_puls set an = true, zuletzt = p_jetzt,
    runid = coalesce((select min(d.runid) - 1 from cron.job_run_details d where d.runid > p.runid and d.status not in ('succeeded', 'failed') and coalesce(d.start_time, p_jetzt) > p_jetzt - interval '1 day'),
                     (select max(d.runid) from cron.job_run_details d), p.runid);
  return pg_catalog.jsonb_build_object('neu', n_neu, 'von_allein', n_zu, 'abgebrochen', n_ab, 'dran', v_frei);
end;
$$;

-- ⑤ le coureur ---------------------------------------------------------------------------------------------------------------------------
create or replace function public.server_heilung_lauf()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  f public.server_heilung_fall; c record; v_befehl text; v_pfad text := pg_catalog.current_setting('search_path');
begin
  if not public.server_heilung_an() or pg_catalog.to_regclass('cron.job') is null then return '{"aus": true}'::jsonb; end if;
  select * into f from public.server_heilung_fall where zustand = 'dran' order by freigegeben limit 1 for update skip locked;
  if f.id is null then return '{"nichts": true}'::jsonb; end if;
  select j.command into c from cron.job j where j.jobname = f.name and j.active and j.username = current_user and j.database = pg_catalog.current_database();
  if not found or not public.server_heilung_erlaubt(f.name, c.command) then
    update public.server_heilung_fall set zustand = 'zu', ende = 'ausgeschaltet', zu_am = pg_catalog.clock_timestamp() where id = f.id;
    return pg_catalog.jsonb_build_object('name', f.name, 'ausgeschaltet', true);
  end if;
  -- l'heure du passage manqué, seulement dans des appels simples « select public.x(now()…) », un ou plusieurs (signale-v2-fuhrpark en réunit six)
  v_befehl := case when c.command ~* '^(\s*select\s+public\.\w+\(\s*(now\(\)\s*(,\s*(true|false)\s*)?)?\)\s*(;|$))+\s*$'
                   then pg_catalog.regexp_replace(c.command, 'now\(\)', pg_catalog.format('%L::timestamptz', f.soll), 'gi') else c.command end;
  begin
    perform pg_catalog.set_config('lock_timeout', '30s', true);
    perform pg_catalog.set_config('search_path', '"$user", public, extensions', true);
    execute v_befehl;
    set constraints all immediate;
    perform pg_catalog.set_config('search_path', v_pfad, true);
  exception when query_canceled or others then
    -- tout ce que la tâche a fait ici est annulé ; il ne reste que ce compte
    update public.server_heilung_fall set zustand = 'wartet', freigegeben = null, naechster = pg_catalog.clock_timestamp() + public.server_heilung_pause(f.versuche) where id = f.id;
    return pg_catalog.jsonb_build_object('name', f.name, 'versuch', f.versuche, 'fehler', sqlstate);
  end;
  update public.server_heilung_fall set zustand = 'zu', ende = 'nachgeholt', zu_am = pg_catalog.clock_timestamp() where id = f.id;
  update public.server_heilung_stand set letzter_lauf = pg_catalog.clock_timestamp() where name = f.name;
  return pg_catalog.jsonb_build_object('name', f.name, 'versuch', f.versuche, 'nachgeholt', true);
end;
$$;

-- ⑥ la lecture ---------------------------------------------------------------------------------------------------------------------------
create or replace function public.server_heilung_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_offen jsonb; v_zu jsonb; v_puls timestamptz;
begin
  if not public.server_heilung_an() then raise exception 'Die Selbstheilung ist am Server aus' using errcode = '55000'; end if;
  if pg_catalog.to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Überwachung liest die Geschäftsführung' using errcode = '42501';
  end if;
  if pg_catalog.to_regclass('cron.job') is null then raise exception 'Keine Server-Aufgaben' using errcode = '55000'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('name', f.name, 'grund', f.grund, 'seit', f.seit, 'versuche', f.versuche, 'laeuft', f.zustand = 'dran',
           -- le prochain essai : le rejeu s'il est permis, sinon le prochain passage normal
           'naechster', case when f.zustand = 'dran' then null
                             when f.naechster is not null and public.server_heilung_jetzt(f.name, f.soll, f.unklar, greatest(f.naechster, now()))
                              then least(greatest(f.naechster, now()), public.server_takt(c.schedule, now(), false)) else public.server_takt(c.schedule, now(), false) end,
           'allein', public.server_heilung_erlaubt(f.name, c.command)) order by f.versuche desc, f.seit), '[]'::jsonb)
    into v_offen from public.server_heilung_fall f join cron.job c on c.jobname = f.name where f.zustand <> 'zu';
  select coalesce(jsonb_agg(jsonb_build_object('name', f.name, 'grund', f.grund, 'seit', f.seit, 'zu_am', f.zu_am, 'versuche', f.versuche) order by f.zu_am desc), '[]'::jsonb)
    into v_zu from (select * from public.server_heilung_fall where zustand = 'zu' and ende in ('nachgeholt', 'von_allein') and zu_am > now() - interval '24 hours' order by zu_am desc limit 50) f;
  select zuletzt into v_puls from public.server_heilung_puls;
  return jsonb_build_object('offen', v_offen, 'geheilt', v_zu, 'puls', v_puls, 'stand', now());
end;
$$;

-- ⑦ qui appelle : pg_cron (le propriétaire) ; la lecture, un compte connecté que la porte laisse passer -------------------------------------
revoke all on function public.server_heilung_an(), public.server_takt_feld(text, int, int), public.server_takt(text, timestamptz, boolean), public.server_heilung_erlaubt(text, text),
  public.server_heilung_jetzt(text, timestamptz, boolean, timestamptz), public.server_heilung_pause(int), public.server_heilung_waechter(timestamptz), public.server_heilung_lauf(),
  public.server_heilung_lesen() from public, anon, authenticated;
grant execute on function public.server_heilung_lesen() to authenticated, service_role;
comment on function public.server_heilung_waechter(timestamptz) is 'Z0 (24.12.2026, F4) : tâches automatiques ratées, muettes ou trop longues ; libère un rejeu à la fois. Clé server:selbstheilung_1224 ; AUS : {aus:true}.';

-- ⑧ les deux tâches ----------------------------------------------------------------------------------------------------------------------
do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    if exists (select 1 from cron.job where jobname = 'server-heilung-waechter') then perform cron.unschedule('server-heilung-waechter'); end if;
    if exists (select 1 from cron.job where jobname = 'server-heilung-lauf') then perform cron.unschedule('server-heilung-lauf'); end if;
    perform cron.schedule('server-heilung-waechter', '* * * * *', $c$ select public.server_heilung_waechter() $c$);
    perform cron.schedule('server-heilung-lauf', '* * * * *', $c$ select public.server_heilung_lauf() $c$);
  else
    raise notice 'pg_cron absent — « server-heilung-waechter » et « server-heilung-lauf » à planifier au staging/prod.';
  end if;
end
$job$;
