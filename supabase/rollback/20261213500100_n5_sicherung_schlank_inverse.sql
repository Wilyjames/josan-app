-- INVERSE de 20261213500100_n5_sicherung_schlank (Z1, lot N5, 13.12.2026). N'EFFACE RIEN.
--  · le job sicherung-taeglich est éteint (active = false), comme en prod et en staging avant la pose ;
--  · sicherung_taeglich reprend son corps d'avant (20261113432690 : photo de toutes les tables, journal compris) ;
--  · wiederherstellung_tabellen reprend son corps d'avant (20261113433820) ;
--  · les fonctions neuves sont fermées (revoke), pas supprimées ; les colonnes sicherungen.ausgelassen /
--    ausgelassen_grund et les photos déjà prises RESTENT.
--  ATTENTION : avec le corps d'avant, restaurer une photo « schlank » viderait event_log sans le remettre.
--  Après ce retour, ne restaurer que des photos où ausgelassen est NULL.
do $cron$
declare v_job bigint;
begin
  if to_regclass('cron.job') is null then return; end if;
  select jobid into v_job from cron.job where jobname = 'sicherung-taeglich';
  if v_job is null then return; end if;
  if to_regprocedure('cron.alter_job(bigint,text,text,text,text,boolean)') is not null then
    execute 'select cron.alter_job(job_id => $1, active => false)' using v_job;
  else
    update cron.job set active = false where jobid = v_job;
  end if;
end
$cron$;

create or replace function public.sicherung_taeglich(
  p_tag date default (now() at time zone 'Europe/Berlin')::date)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_id uuid; v jsonb;
begin
  insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt, source_key)
  values ('taeglich', 'real', 'cron', 'cron', 'T18 taegliche Sicherung', '{}'::jsonb, 'taeglich|' || p_tag::text)
  on conflict (source_key) do nothing
  returning id into v_id;
  if v_id is null then
    return jsonb_build_object('tag', p_tag, 'uebersprungen', 'schon_vorhanden',
                              'archiviert', public.sicherung_aufbewahrung_markieren(p_tag));
  end if;
  v := public.sicherung_tabellen_schreiben_intern(v_id);
  return v || jsonb_build_object('tag', p_tag, 'archiviert', public.sicherung_aufbewahrung_markieren(p_tag));
end $$;

create or replace function public.wiederherstellung_tabellen(p_sicherung_id uuid, p_bestaetigt boolean default false)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r record; k record; n int; spalten text; pruefung jsonb; rest text[]; runde int := 0; fortschritt boolean := true;
  n_tab int := 0; n_zeilen bigint := 0; n_geloescht bigint := 0;
  v_vorher text; v_inhalt text; v_bis bigint; v_am timestamptz; v_reprise bigint;   -- T38/R16
  p record; m int; v_luecke text;                                                   -- 433820
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;
  -- 433820 : une photo en parts doit être COMPLÈTE, sinon rien n'est vidé
  select string_agg(st.tabelle, ', ' order by st.tabelle) into v_luecke
    from public.sicherung_tabellen st
   where st.sicherung_id = p_sicherung_id and st.teile is not null
     and (select count(*) from public.sicherung_tabellen_teile tz
           where tz.sicherung_id = st.sicherung_id and tz.tabelle = st.tabelle and tz.teil < st.teile) <> st.teile;
  if v_luecke is not null then
    raise exception 'Diese Sicherung ist unvollständig (Teile fehlen: %)', v_luecke using errcode = '23514';
  end if;

  pruefung := public.wiederherstellung_pruefen(p_sicherung_id);
  if (pruefung ->> 'bestaetigung_noetig')::boolean and not coalesce(p_bestaetigt, false) then
    raise exception 'Wiederherstellung braucht eine Bestätigung: % Monat(e) würden wieder geöffnet, % Lohnfreigabe(n) zurückgenommen',
      jsonb_array_length(pruefung -> 'monate_geoeffnet'), jsonb_array_length(pruefung -> 'freigaben_entfernt')
      using errcode = '55000', detail = pruefung::text;
  end if;

  perform set_config('josan.t25_reprise', 'an', true);   -- T38/R16 : trg_98 se tait jusqu'à la reprise

  while fortschritt and runde < 8 loop
    fortschritt := false;
    runde := runde + 1;
    for k in
      select kl.tabelle from public.tabellen_klassen kl
       where kl.klasse in ('betrieb', 'gemischt')
         and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                      where ns.nspname = 'public' and c.relname = kl.tabelle
                        and c.relkind in ('r', 'p') and not c.relispartition)
       order by kl.ordnung desc, kl.tabelle
    loop
      begin
        execute format('delete from public.%I', k.tabelle);
        get diagnostics n = row_count;
        if n > 0 then n_geloescht := n_geloescht + n; fortschritt := true; end if;
      exception when foreign_key_violation then
        null;
      end;
    end loop;
  end loop;

  select coalesce(array_agg(tabelle order by tabelle), '{}') into rest
    from public.sicherung_tabellen where sicherung_id = p_sicherung_id;
  fortschritt := true; runde := 0;
  while fortschritt and cardinality(rest) > 0 loop
    fortschritt := false;
    runde := runde + 1;
    for r in
      select st.tabelle, st.zeilen, st.teile from public.sicherung_tabellen st
       where st.sicherung_id = p_sicherung_id and st.tabelle = any(rest)
         and (st.tabelle not in ('buero_monatsabschluss', 'lohn_freigaben')
              or not exists (select 1 from unnest(rest) x(t) where x.t not in ('buero_monatsabschluss', 'lohn_freigaben')))
       order by (st.tabelle in ('buero_monatsabschluss', 'lohn_freigaben')), st.tabelle
    loop
      begin
        select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into spalten
          from pg_attribute a
         where a.attrelid = format('public.%I', r.tabelle)::regclass
           and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
        if r.teile is null then                                                     -- 433820
          execute format(
            'insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing',
            r.tabelle, spalten) using r.zeilen;
          get diagnostics n = row_count;
        else                                                                        -- 433820 : part par part
          n := 0;
          for p in select tz.zeilen from public.sicherung_tabellen_teile tz
                    where tz.sicherung_id = p_sicherung_id and tz.tabelle = r.tabelle and tz.teil < r.teile
                    order by tz.teil
          loop
            execute format(
              'insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing',
              r.tabelle, spalten) using p.zeilen;
            get diagnostics m = row_count;
            n := n + m;
          end loop;
        end if;
        n_tab := n_tab + 1; n_zeilen := n_zeilen + n;
        rest := array_remove(rest, r.tabelle);
        fortschritt := true;
      exception
        when foreign_key_violation then
          null;
        when others then
          raise exception 'Wiederherstellung: % abgelehnt (%)', r.tabelle, sqlerrm using errcode = sqlstate;
      end;
    end loop;
  end loop;
  if cardinality(rest) > 0 then
    raise exception 'Wiederherstellung: % nicht wiederherstellbar (Fremdschlüssel)', array_to_string(rest, ', ') using errcode = '23503';
  end if;

  -- T38/R16 : le maillon « reprise », qui nomme la sauvegarde remise et scelle l'event_log remis
  perform set_config('josan.t25_reprise', '', true);
  if public.db_pflichten_an() or exists (select 1 from public.audit_kette) then
    perform pg_advisory_xact_lock(hashtext('t38_r10_audit_kette'));
    select k2.hash into v_vorher from public.audit_kette k2 order by k2.seq desc limit 1;
    v_vorher := coalesce(v_vorher, 'T38-R10-ANFANG');
    select coalesce(max(e.id), 0) into v_bis from public.event_log e;
    v_am := clock_timestamp();
    v_inhalt := public.audit_kette_reprise_inhalt(p_sicherung_id, v_bis);
    insert into public.audit_kette (event_id, event_am, inhalt_hash, vorher_hash, hash, art, sicherung_id)
    values (v_bis, v_am, v_inhalt, v_vorher, public.audit_kette_glied(v_vorher, v_inhalt, v_bis, v_am), 'reprise', p_sicherung_id)
    returning seq into v_reprise;
  end if;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen,
                            'geloescht', n_geloescht, 'runden', runde,
                            'sicherung_id', p_sicherung_id, 'reprise_seq', v_reprise);
end $$;

revoke all on function public.wiederherstellung_tabellen(uuid, boolean) from public, anon;
grant execute on function public.wiederherstellung_tabellen(uuid, boolean) to authenticated, service_role;

revoke all on function public.sicherung_tabellen_schreiben_schlank(uuid) from public, anon, authenticated, service_role;
revoke all on function public.sicherung_schlank_rotieren(date, int, int) from public, anon, authenticated, service_role;
