-- ============================================================
--  Z0 · 24.12.2026 — LE GARDIEN DU SERVEUR, PLUS LÉGER (COORD, production, 17:10 : server-heilung-waechter met 1,4 s chaque minute).
--
--  Pour CHACUNE des 74 tâches, deux fois par passage, il relisait les 5 000 derniers passages de pg_cron pour savoir si l'une d'elles
--  est encore en route : environ 370 000 lignes lues par minute. Il les lit maintenant UNE fois, au début du passage, et garde la liste
--  des tâches en route. La question, les bornes (5 000 passages, un jour) et les décisions sont les mêmes, mot pour mot.
--  Rien d'autre ne change : aucune table, aucun droit, aucune tâche planifiée. Inverse : supabase/rollback/…008200…_inverse.sql.
-- ============================================================
create or replace function public.server_heilung_waechter(p_jetzt timestamptz default pg_catalog.clock_timestamp())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  p public.server_heilung_puls;
  s public.server_heilung_stand;
  o public.server_heilung_fall;
  j record; l record; r record;
  s1 timestamptz; s2 timestamptz; ref timestamptz;
  selbst boolean; n_neu int := 0; n_zu int := 0; n_ab int := 0; v_frei text;
  v_laeuft bigint[];   -- les tâches dont un passage est encore en route : lu UNE fois par passage du gardien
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

  select coalesce(pg_catalog.array_agg(distinct d.jobid), '{}') into v_laeuft from cron.job_run_details d
   where d.runid > p.runid - 5000 and d.status not in ('succeeded', 'failed') and coalesce(d.start_time, p_jetzt) > p_jetzt - interval '1 day';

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
      if o.id is null and s2 is not null and not (j.jobid = any (v_laeuft)) then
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
       and not (c.jobid = any (v_laeuft))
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
