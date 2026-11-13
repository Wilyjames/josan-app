-- =============================================================================
-- T38/R16 × T25 · OPTION (a) (décision M1 13.11.2026 05:05Z, porteur M1.ba-19)
--   docs/t38-1112/T38-R16-restauration.md : les deux tables « nur anhängen » (audit_kette 431110,
--   pruefer_zugang 431120) refusent DELETE pour tout rôle. En classe betrieb/gemischt, la restauration T25
--   (431310 ①, « delete from ») lève 42501 et échoue EN ENTIER.
--
-- ① CLASSES : audit_kette et pruefer_zugang en `system`. La sauvegarde (290000) ne les prend plus, la
--    restauration (431310) ne les vide plus. pruefer_zugang N'EST PAS RESTAURÉ : les accès des contrôleurs
--    (erteilt / widerruf) survivent à une restauration. Rien n'est retiré à personne.
-- ② LE MAILLON « REPRISE » : une restauration remet event_log à l'état de la photo. Sans rien de plus,
--    la chaîne garderait des maillons d'événements effacés (« fehlt ») et trg_98 ajouterait un maillon par
--    événement réinséré. Désormais :
--    - pendant la restauration, trg_98 se tait (josan.t25_reprise = 'an', local à la transaction) ;
--    - à la fin, UN maillon art = 'reprise' qui NOMME la sauvegarde remise (sicherung_id) et scelle
--      l'event_log remis : event_id = le plus grand id remis, inhalt_hash = sha256 de
--      « T25-REPRISE|<sicherung_id>|<nombre>|<empreintes des événements remis, dans l'ordre> ».
--      Il est écrit si db:pflichten est EIN, ou si la chaîne a déjà des maillons.
--    - audit_kette_pruefen : la chaîne entière est toujours vérifiée (« kette ») ; le contenu des maillons
--      d'AVANT la dernière reprise ne l'est plus (la restauration les a remplacés, la reprise le dit) ;
--      la dernière reprise est recalculée sur l'event_log d'aujourd'hui (grund « reprise ») ; après elle,
--      tout est vérifié comme avant.
-- ③ AUCUNE MIGRATION RÉÉCRITE : 431110, 431120 et 431310 (posée, train 35) restent tels quels ; les fonctions
--    sont redéfinies ici (create or replace, mêmes signatures). Le code de wiederherstellung_tabellen est celui
--    de 431310 v3, à l'identique (commentaires abrégés : ils sont dans 431310), plus les lignes « T38/R16 ».
--    Numéro 20261113432340 (A.mig, 13.11 05:05Z). La réserve 431360 (classes seules, pruefer_zugang en
--    betrieb) est RETIRÉE par A.mig et son fichier, jamais posé, quitte la branche : ① ci-dessus porte les
--    deux classes.
-- Droits : inchangés (wiederherstellung_tabellen : authenticated via authorize('config.write') et
--    service_role ; audit_kette_pruefen : authenticated, service_role ; fonctions internes : ni public, ni anon,
--    ni authenticated).
-- ROLLBACK (sans DELETE) : les deux classes restent `system` (en betrieb, la restauration échouerait) ;
--    rejouer 20261112431110 (audit_kette_anhaengen, audit_kette_pruefen),
--    20261112431310 (wiederherstellung_tabellen) ; drop function public.audit_kette_reprise_inhalt(uuid, bigint).
--    Les deux colonnes neuves de audit_kette restent (table en ajout seul : on archive, on ne retire pas).
-- Bancs : src/__tests__/t38-1112/t38r16-restauration-reprise-pglite.test.js
-- =============================================================================

-- ① classes
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('audit_kette', 'system',
   'T38 R10 (12.11.2026) : Hash-Kette über event_log, nur anhängen. Technisches Journal ; eine Wiederherstellung schreibt ein Glied « reprise » (T38/R16 (a), 13.11.2026).',
   null, 1),
  ('pruefer_zugang', 'system',
   'T38 R16 (12.11.2026) : Prüfer-Zugänge, nur anhängen. Klasse system (T38/R16 (a), 13.11.2026) : nicht gesichert, nicht wiederhergestellt — die Zugänge überleben eine Wiederherstellung.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ② les deux colonnes du maillon « reprise » (ALTER : aucune ligne n'est mise à jour, la garde « nur anhängen » reste)
alter table public.audit_kette add column if not exists art text not null default 'ereignis';
alter table public.audit_kette add column if not exists sicherung_id uuid;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'audit_kette_art_check' and conrelid = 'public.audit_kette'::regclass) then
    alter table public.audit_kette add constraint audit_kette_art_check
      check ((art = 'ereignis' and sicherung_id is null) or (art = 'reprise' and sicherung_id is not null));
  end if;
end $$;
comment on column public.audit_kette.art is 'ereignis = ein Glied je event_log-Zeile ; reprise = eine Wiederherstellung (T25), nennt die Sicherung (T38/R16 (a)).';
comment on column public.audit_kette.sicherung_id is 'reprise : die wiederhergestellte Sicherung (public.sicherungen.id). Kein Fremdschlüssel : das Glied bleibt, auch wenn die Sicherung archiviert wird.';

-- l'empreinte de l'event_log remis : le nombre et l'empreinte de chaque événement, dans l'ordre (id, am)
create or replace function public.audit_kette_reprise_inhalt(p_sicherung_id uuid, p_bis_id bigint)
returns text
language sql
stable
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
  select encode(extensions.digest(convert_to(
           'T25-REPRISE|' || p_sicherung_id::text || '|' || count(*)::text || '|'
           || coalesce(string_agg(public.audit_kette_inhalt(to_jsonb(e)), ',' order by e.id, e.am), ''),
         'UTF8'), 'sha256'), 'hex')
    from public.event_log e
   where e.id <= p_bis_id
$$;
revoke all on function public.audit_kette_reprise_inhalt(uuid, bigint) from public, anon, authenticated;

-- trg_98 : comme 431110, mais muet pendant une restauration (le maillon « reprise » scelle l'ensemble)
create or replace function public.audit_kette_anhaengen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
declare
  v_vorher text;
  v_inhalt text;
begin
  if not public.db_pflichten_an() then return null; end if;   -- AUS : wie heute
  if coalesce(current_setting('josan.t25_reprise', true), '') = 'an' then return null; end if;   -- T38/R16 : Wiederherstellung läuft
  perform pg_advisory_xact_lock(hashtext('t38_r10_audit_kette'));
  select k.hash into v_vorher from public.audit_kette k order by k.seq desc limit 1;
  v_vorher := coalesce(v_vorher, 'T38-R10-ANFANG');
  v_inhalt := public.audit_kette_inhalt(to_jsonb(new));
  insert into public.audit_kette (event_id, event_am, inhalt_hash, vorher_hash, hash)
  values (new.id, new.am, v_inhalt, v_vorher, public.audit_kette_glied(v_vorher, v_inhalt, new.id, new.am));
  return null;
end $$;
revoke all on function public.audit_kette_anhaengen() from public, anon, authenticated;

-- le contrôle : la chaîne entière ; le contenu à partir de la dernière reprise
create or replace function public.audit_kette_pruefen()
returns table (geprueft bigint, bruch_seq bigint, bruch_event_id bigint, grund text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
declare
  k        record;
  v_vorher text := 'T38-R10-ANFANG';
  v_n      bigint := 0;
  v_zeile  jsonb;
  v_reprise bigint;
begin
  if auth.uid() is not null and not public.authorize('verlauf.select') then
    raise exception 'audit_kette_pruefen: verlauf.select fehlt' using errcode = '42501';
  end if;
  select max(seq) into v_reprise from public.audit_kette where art = 'reprise';
  for k in select * from public.audit_kette order by seq loop
    v_n := v_n + 1;
    if k.vorher_hash <> v_vorher or k.hash <> public.audit_kette_glied(k.vorher_hash, k.inhalt_hash, k.event_id, k.event_am) then
      return query select v_n, k.seq, k.event_id, 'kette'::text; return;
    end if;
    if v_reprise is not null and k.seq < v_reprise then
      null;   -- avant la dernière reprise : la restauration a remplacé ces événements (la reprise le nomme)
    elsif k.art = 'reprise' then
      if public.audit_kette_reprise_inhalt(k.sicherung_id, k.event_id) <> k.inhalt_hash then
        return query select v_n, k.seq, k.event_id, 'reprise'::text; return;
      end if;
    else
      select to_jsonb(e) into v_zeile from public.event_log e where e.id = k.event_id and e.am = k.event_am;
      if v_zeile is null then
        return query select v_n, k.seq, k.event_id, 'fehlt'::text; return;
      end if;
      if public.audit_kette_inhalt(v_zeile) <> k.inhalt_hash then
        return query select v_n, k.seq, k.event_id, 'inhalt'::text; return;
      end if;
    end if;
    v_vorher := k.hash;
  end loop;
  return query select v_n, null::bigint, null::bigint, null::text;
end $$;
revoke all on function public.audit_kette_pruefen() from public, anon;
grant execute on function public.audit_kette_pruefen() to authenticated, service_role;
comment on function public.audit_kette_pruefen() is
  'T38 R10 (12.11.2026) + T38/R16 (a) (13.11.2026) : rechnet die ganze Hash-Kette nach ; den Inhalt ab der letzten Wiederherstellung (Glied reprise). Erster Bruch (kette / fehlt / inhalt / reprise) oder bruch_seq = null. Nur Zahlen.';

-- ③ T25 : le corps de 431310 v3, plus le maillon « reprise » (lignes « T38/R16 »)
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
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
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
      select st.tabelle, st.zeilen from public.sicherung_tabellen st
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
        execute format(
          'insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing',
          r.tabelle, spalten) using r.zeilen;
        get diagnostics n = row_count;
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
