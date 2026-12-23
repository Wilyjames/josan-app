-- =============================================================================
-- 20261223158400 · C2-PLAFONDS lot 4 (ordre du Chef, 23.12.2026) — QUATRE GESTES QUI NE VIVAIENT QUE DANS UNE FENÊTRE OUVERTE. À poser par COORD2.
-- Clé read_from["zwilling:fenster_server_1223"] (AUS : rien n'est lu, rien n'est écrit). Toutes les 15 minutes, de 5 h à 22 h, le serveur :
--   ① km.mitteilungen.fadenArchivieren.fadenArchivieren : un fil d'Abteilung où le bureau a eu le dernier mot il y a plus de 30 jours.
--      Niveau 4 : 24 h pour s'opposer, puis archivé. Rien n'est effacé ; un nouveau message rouvre le fil (chat/repository.js, reaktivieren).
--   ② st.baustelleArchiv : les Baustellen sans jour planifié depuis 60 jours et sans jour à venir. UNE question pour toutes (25 au plus), niveau 3 :
--      seul un Ja archive. Un Nein vaut 180 jours. Archiver = retirer des listes de choix, réversible.
--   ③ qm.nachfassen : la relance d'une Tankanfrage sans réponse, la même qu'au lot 1. Seulement si zwilling:plafonds_1223 est AN aussi.
--   ④ phasec.akteWaehlen : une Baustelle qui touche deux Akten sonne chez la Projektleitung. Le serveur ne choisit jamais ; choisie, la cloche part.
-- LE FAIT EST RELU SOUS VERROU, DANS LA MÊME TRANSACTION, JUSTE AVANT D'ÉCRIRE. Disparu : rien n'est écrit, l'ordre se ferme avec sa raison.
-- Une source illisible : rien n'est jugé, elle est nommée dans le résultat. Jamais la paie.
-- L'app : après un Ja, elle appelle zwilling_fenster_schritt (même relecture, droit de la session vérifié).
-- Dépend de 20261223140000 et 20261223158000. Inverse : supabase/rollback/20261223158400_zwilling_fenster_serveur_1223_inverse.sql
-- =============================================================================
create or replace function public.zwilling_fenster_name(p text)
returns text language sql immutable set search_path = '' as $$
  select lower(btrim(regexp_replace(coalesce(p, ''), '\s+', ' ', 'g')));
$$;
revoke all on function public.zwilling_fenster_name(text) from public, anon, authenticated;

create or replace function public.zwilling_fenster_liste(p jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end;
$$;
revoke all on function public.zwilling_fenster_liste(jsonb) from public, anon, authenticated;

-- les heures ouvrées entre deux instants : tous les jours de Berlin sauf le dimanche (src/lib/antwortzeit.js, werkStundenZwischen)
create or replace function public.zwilling_fenster_werkstunden(p_von timestamptz, p_bis timestamptz)
returns numeric language sql stable set search_path = '' as $$
  select coalesce(sum(greatest(0, extract(epoch from least(p_bis, (d + 1)::timestamp at time zone 'Europe/Berlin') - greatest(p_von, d::timestamp at time zone 'Europe/Berlin')) / 3600)), 0)
    from (select ((p_von at time zone 'Europe/Berlin')::date + i) d
            from generate_series(0, greatest(0, (p_bis at time zone 'Europe/Berlin')::date - (p_von at time zone 'Europe/Berlin')::date)) i) t
   where extract(isodow from d) <> 7;
$$;
revoke all on function public.zwilling_fenster_werkstunden(timestamptz, timestamptz) from public, anon, authenticated;

-- chaque jour planifié du plan : son nom de Baustelle, son jour, ses numéros (règle tagGeplant : heure, client, A-Nr. ou marque « geplant »)
create or replace function public.zwilling_fenster_plan(p_ab date)
returns table (baustelle text, tag date, anr text, pnr text) language sql stable security definer set search_path = '' as $$
  select t.titel, w.monday + s.wochentag, btrim(coalesce(s.roh ->> 2, '')), btrim(coalesce(s.roh ->> 10, ''))
    from public.plan_wochen w
    join public.plan_bloecke b on b.woche_id = w.id
    join public.schichten s on s.block_id = b.id
    cross join lateral (select btrim(regexp_replace(coalesce(nullif(btrim(coalesce(b.kasten -> 't' ->> s.wochentag, '')), ''),
                          (select x from jsonb_array_elements_text(public.zwilling_fenster_liste(b.kasten -> 't')) with ordinality y(x, o) where btrim(coalesce(x, '')) <> '' order by o limit 1), ''), '\s+', ' ', 'g')) titel) t
   where w.monday >= p_ab and w.deleted_at is null and s.wochentag between 0 and 6 and jsonb_typeof(s.roh) = 'array' and t.titel not in ('', '—')
     and (public.netz_plan_js_wahr(s.roh -> 0) or public.netz_plan_js_wahr(s.roh -> 1) or public.netz_plan_js_wahr(s.roh -> 2)
          or lower(coalesce(s.roh -> 15 ->> 'geplant', '')) in ('true', '1', 'x'));
$$;
revoke all on function public.zwilling_fenster_plan(date) from public, anon, authenticated;

-- les Baustellen à proposer : null = pas lisible (aucune semaine en cours au plan)
create or replace function public.zwilling_fenster_alte_baustellen(p_jetzt timestamptz)
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_archiv jsonb;
begin
  if not exists (select 1 from public.plan_wochen w where w.deleted_at is null and w.monday between v_heute - 7 and v_heute + 7) then return null; end if;
  select a.value::jsonb -> 'baustellenArchiv' into v_archiv from public.app_state a where a.key = 'app:stammdaten';
  if not found then return null; end if;
  return coalesce((select array_agg(z.name order by z.bis, z.name) from (
    select min(p.baustelle) as name, max(p.tag) as bis from public.zwilling_fenster_plan('2000-01-01') p group by public.zwilling_fenster_name(p.baustelle)) z
    where z.bis < v_heute - 60
      and not exists (select 1 from jsonb_object_keys(case when jsonb_typeof(v_archiv) = 'object' then v_archiv else '{}'::jsonb end) k
                       where public.zwilling_fenster_name(k) = public.zwilling_fenster_name(z.name))), '{}');
end $$;
revoke all on function public.zwilling_fenster_alte_baustellen(timestamptz) from public, anon, authenticated;

create or replace function public.zwilling_fenster_faden_reif(p_wert text, p_jetzt timestamptz)
returns text language plpgsql stable set search_path = '' as $$   -- l'instant du dernier message si le fil peut être archivé, sinon null
declare
  v jsonb; m jsonb;
begin
  v := p_wert::jsonb;
  if jsonb_typeof(v) <> 'object' or coalesce(v ->> 'archiviertAm', '') <> '' then return null; end if;
  select x into m from jsonb_array_elements(public.zwilling_fenster_liste(v -> 'messages')) with ordinality y(x, o) where jsonb_typeof(x) = 'object' order by o desc limit 1;
  if m is null or btrim(coalesce(m ->> 'vonRolle', '')) = '' then return null; end if;   -- la personne a eu le dernier mot : elle attend une réponse
  return case when (m ->> 'ts')::timestamptz < p_jetzt - interval '30 days' then m ->> 'ts' end;
exception when others then return null;   -- date ou contenu illisible : le fil reste
end $$;
revoke all on function public.zwilling_fenster_faden_reif(text, timestamptz) from public, anon, authenticated;

-- LES FAITS --------------------------------------------------------------------
create or replace function public.zwilling_fenster_faelle(p_geste text, p_jetzt timestamptz)
returns table (geste text, ablauf text, schritt text, schluessel text, entwurf jsonb, deckel int)
language plpgsql stable security definer set search_path = '' as $$
declare
  v jsonb; v_reg jsonb; v_alt text[];
begin
  if p_geste = 'km.mitteilungen.fadenArchivieren.fadenArchivieren' then
    return query select p_geste, 'D4.mitteilungen.fadenArchivieren', 'mitteilungen.fadenArchivieren', 'server:faden:' || substr(a.key, 11) || ':' || r.ts,
                        jsonb_build_object('konvId', substr(a.key, 11), 'letzte', r.ts), 4
      from public.app_state a cross join lateral (select public.zwilling_fenster_faden_reif(a.value, p_jetzt) ts) r
     where a.key like 'chat:konv:a\_%' and a.value is not null and r.ts is not null and char_length(a.key) < 200;
  elsif p_geste = 'st.baustelleArchiv' then
    v_alt := public.zwilling_fenster_alte_baustellen(p_jetzt);
    if v_alt is null then raise exception 'Wochenplan nicht lesbar'; end if;
    v_alt := (select array_agg(x order by o) from (select x, o from unnest(v_alt) with ordinality u(x, o)
                where not exists (select 1 from public.zwilling_auftraege z where z.geste = p_geste and z.status in ('abgelehnt', 'verworfen', 'rueckgaengig')
                                     and coalesce(z.ergebnis ->> 'selbst_zu', '') = '' and coalesce(z.entschieden_am, z.erstellt_am) > p_jetzt - interval '180 days'
                                     and z.entwurf -> 'baustellen' ? x) order by o limit 25) q);
    if cardinality(v_alt) > 0 then
      return query select p_geste, 'D4.stammdaten.baustelleArchivieren', 'stammdaten.baustelleArchivieren',
        'server:baustellen:' || md5(array_to_string(v_alt, '|')) || ':' || to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD'),
        jsonb_build_object('baustellen', to_jsonb(v_alt), 'anzahl', cardinality(v_alt), 'tage_ohne_einsatz', 60), 3;
    end if;
  elsif p_geste = 'qm.nachfassen' then
    select a.value::jsonb into v from public.app_state a where a.key = 'state:fuelreq';
    select a.value::jsonb into v_reg from public.app_state a where a.key = 'state:nachfassen';
    return query
      select p_geste, 'D4.audit.qmNachfassen', 'audit.qmNachfassen', 'qm.nachfassen:tankanfrage:' || x.id || ':' || x.stufe || ':' || x.regard,
             jsonb_build_object('art', 'tankanfrage', 'refId', x.id, 'werkstunden', round(x.h), 'stufe', x.stufe), 4
        from (select q.id, q.regard, q.h, case when q.h >= 96 then 96 when q.h >= 48 then 48 end stufe
                from (select btrim(f.v ->> 'id') id, coalesce(e.v ->> 'ts', '') regard,
                             public.zwilling_fenster_werkstunden(coalesce(nullif(e.v ->> 'ts', ''), f.v ->> 'createdAt')::timestamptz, p_jetzt) h
                        from jsonb_array_elements(public.zwilling_fenster_liste(v -> 'anfragen')) f(v)
                        cross join lateral (select v_reg -> 'eintraege' -> ('qm-nachfass:tankanfrage:' || btrim(f.v ->> 'id')) v) e
                       where btrim(coalesce(f.v ->> 'id', '')) <> '' and coalesce(nullif(e.v ->> 'ts', ''), f.v ->> 'createdAt') ~ '^\d{4}-\d{2}-\d{2}T'
                         and coalesce(f.v ->> 'status', '') not in ('angenommen', 'abgelehnt', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')) q) x
       where x.stufe is not null;
  end if;
end $$;
revoke all on function public.zwilling_fenster_faelle(text, timestamptz) from public, anon, authenticated;

-- UN ORDRE : la ligne verrouillée, le fait relu, l'écriture, la trace. null = le fait n'est plus là --------------
create or replace function public.zwilling_fenster_schreiben(a public.zwilling_auftraege, p_jetzt timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  e jsonb := a.entwurf;
  v_ts text := to_char(p_jetzt at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_spur jsonb := jsonb_build_object('auftrag', a.id, 'stufe', a.stufe, 'quelle', 'server');
  v_key text; v jsonb; v_neu jsonb; v_namen text[]; n text; v_id text; v_nr int; v_kritisch boolean; r text;
begin
  if a.geste = 'km.mitteilungen.fadenArchivieren.fadenArchivieren' then
    v_key := 'chat:konv:' || (e ->> 'konvId');
    perform 1 from public.app_state s where s.key = v_key for update;
    if public.zwilling_fenster_faden_reif((select s.value from public.app_state s where s.key = v_key), p_jetzt) is distinct from e ->> 'letzte' then return null; end if;
    update public.app_state s set value = (s.value::jsonb || jsonb_build_object('archiviertAm', v_ts, 'archiviertVon', 'Zwilling', 'archivGrund', 'Beantwortet, seit 30 Tagen still'))::text,
           version = coalesce(s.version, 0) + 1, updated_at = now() where s.key = v_key;
    perform public.verlauf_schreiben('faden_archiviert', 'chat', 'Zwilling', 'system', e ->> 'konvId', null, v_ts, 'Beantwortet, seit 30 Tagen still', null, v_spur);
    return jsonb_build_object('konvId', e ->> 'konvId');

  elsif a.geste = 'st.baustelleArchiv' then
    perform 1 from public.app_state s where s.key = 'app:stammdaten' for update;
    v_namen := public.zwilling_fenster_alte_baustellen(p_jetzt);
    if v_namen is null then raise exception 'Wochenplan nicht lesbar'; end if;
    v_namen := (select array_agg(x) from unnest(v_namen) x where e -> 'baustellen' ? x);   -- le Ja portait sur ces noms-là, et sur aucun autre
    if coalesce(cardinality(v_namen), 0) = 0 then return null; end if;
    select s.value::jsonb into v from public.app_state s where s.key = 'app:stammdaten';
    v_neu := case when jsonb_typeof(v -> 'baustellenArchiv') = 'object' then v -> 'baustellenArchiv' else '{}'::jsonb end;
    foreach n in array v_namen loop v_neu := v_neu || jsonb_build_object(n, jsonb_build_object('am', v_ts, 'wer', 'Zwilling')); end loop;
    update public.app_state s set value = jsonb_set(v, '{baustellenArchiv}', v_neu)::text, version = coalesce(s.version, 0) + 1, updated_at = now() where s.key = 'app:stammdaten';
    foreach n in array v_namen loop
      perform public.verlauf_schreiben('baustelle_archiviert', 'stammdaten', 'Zwilling', 'system', n, null, v_ts, 'Seit 60 Tagen kein Einsatz, von einer Person bestätigt', null, v_spur);
    end loop;
    return jsonb_build_object('anzahl', cardinality(v_namen), 'baustellen', to_jsonb(v_namen), 'am', v_ts);

  elsif a.geste = 'qm.nachfassen' then
    perform pg_advisory_xact_lock(hashtext('zwilling:nachfassen'));
    perform 1 from public.app_state s where s.key = 'state:nachfassen' for update;
    if not exists (select 1 from public.zwilling_fenster_faelle(a.geste, p_jetzt) f where f.schluessel = a.schluessel) then return null; end if;
    v_id := 'qm-nachfass:tankanfrage:' || (e ->> 'refId');
    v := coalesce((select s.value::jsonb from public.app_state s where s.key = 'state:nachfassen'), '{"eintraege":{}}'::jsonb);
    v_nr := case when v -> 'eintraege' ? v_id then greatest(1, coalesce((v -> 'eintraege' -> v_id ->> 'nummer')::int, 1)) else 0 end + 1;
    v_kritisch := (e ->> 'stufe')::int >= 96;
    v_neu := jsonb_build_object('id', v_id, 'art', 'tankanfrage', 'refId', e ->> 'refId', 'ts', v_ts, 'nummer', v_nr, 'autor', 'Zwilling', 'akteurRolle', 'system',
                                'rollen', '["master","chefin","kraftstoff"]'::jsonb);
    v := v || jsonb_build_object('eintraege', case when jsonb_typeof(v -> 'eintraege') = 'object' then v -> 'eintraege' else '{}'::jsonb end || jsonb_build_object(v_id, v_neu));
    insert into public.app_state (key, value) values ('state:nachfassen', v::text)
    on conflict (key) do update set value = excluded.value, version = coalesce(public.app_state.version, 0) + 1, updated_at = now();
    foreach r in array array['master', 'chefin', 'kraftstoff'] loop   -- les mêmes cloches que audit/nachfassen.js (nachfassGlocken) ; la nouvelle remplace la précédente
      perform public.e6_glocke_setzen('dispo:' || r, v_id || case when v_nr > 1 then '#' || v_nr else '' end || ':' || r, 'qm_nachfass', case when v_kritisch then 'kritisch' else 'wichtig' end,
        case when v_kritisch then 'Seit 96 Werkstunden ohne Antwort' else 'Seit 48 Werkstunden ohne Antwort' end, 'Das Qualitätsmanagement erinnert an diese offene Anfrage.',
        '{"view":"fuel"}'::jsonb, '{}'::jsonb);
    end loop;
    if v_nr > 1 then
      perform public.zwilling_fenster_glocken_weg(array(select v_id || case when v_nr > 2 then '#' || (v_nr - 1) else '' end || ':' || x from unnest(array['master', 'chefin', 'kraftstoff']) x), 'ersetzt');
    end if;
    perform public.verlauf_schreiben('qm_nachgefasst', 'nachfassen', 'Zwilling', 'system', v_id, null, v_ts, null, null, v_spur);
    return jsonb_build_object('refId', e ->> 'refId', 'nummer', v_nr);
  end if;
  raise exception 'Geste % hat keinen Server-Weg', a.geste;
end $$;
revoke all on function public.zwilling_fenster_schreiben(public.zwilling_auftraege, timestamptz) from public, anon, authenticated;

create or replace function public.zwilling_fenster_glocken_weg(p_quellen text[], p_grund text)
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_intern text := coalesce(current_setting('josan.intern', true), '');
  k int;
begin
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = now(), daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', p_grund)
   where n.quelle_id = any (p_quellen) and n.zurueckgezogen_am is null;
  get diagnostics k = row_count;
  perform set_config('josan.intern', v_intern, true);
  return k;
end $$;
revoke all on function public.zwilling_fenster_glocken_weg(text[], text) from public, anon, authenticated;

-- une Baustelle, deux Akten : la question sonne, la réponse reste à une personne -------------------------------
create or replace function public.zwilling_fenster_akten(p_jetzt timestamptz, p_an boolean)
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  r record; v_akten jsonb; v_da text[] := '{}'; k int := 0; q text;
begin
  if p_an then
    select a.value::jsonb -> 'eintraege' into v_akten from public.app_state a where a.key = 'state:akten';
    if v_akten is null then return 0; end if;   -- pas encore de registre
    for r in
      select z.name, z.akten from (
        select min(p.baustelle) as name, array_agg(distinct x.v ->> 'nummer') as akten
          from public.zwilling_fenster_plan((p_jetzt at time zone 'Europe/Berlin')::date - 7) p
          join jsonb_array_elements(public.zwilling_fenster_liste(v_akten)) x(v) on jsonb_typeof(x.v -> 'schluessel') = 'array'
           and x.v -> 'schluessel' ?| array_remove(array['n:' || lower(p.baustelle), case when p.anr <> '' then 'a:' || lower(p.anr) end, case when p.pnr <> '' then 'p:' || lower(p.pnr) end], null)
         group by public.zwilling_fenster_name(p.baustelle), p.anr, p.pnr) z
       where cardinality(z.akten) > 1
    loop
      q := 'akte-waehlen:' || md5(public.zwilling_fenster_name(r.name));
      if q = any (v_da) then continue; end if;
      v_da := v_da || q;
      if not exists (select 1 from public.notifications n where n.quelle_id = q and n.zurueckgezogen_am is null and n.text like r.name || ' passt zu %') then
        perform public.e6_glocke_setzen('dispo:projektmanager', q, 'akte_waehlen', 'wichtig', 'Welche Akte gehört zur Baustelle?',
          r.name || ' passt zu ' || array_to_string(r.akten, ' und ') || '. Bis eine gewählt ist, legt die App dafür keine neue Checkliste an. Öffne die Checkliste der Baustelle im Wochenplan und wähle die richtige Akte.',
          '{"view":"plan"}'::jsonb, '{}'::jsonb);
        k := k + 1;
      end if;
    end loop;
  end if;
  perform public.zwilling_fenster_glocken_weg(array(select distinct n.quelle_id from public.notifications n
     where n.typ = 'akte_waehlen' and n.quelle_id like 'akte-waehlen:%' and n.zurueckgezogen_am is null and not (n.quelle_id = any (v_da))), case when p_an then 'erledigt' else 'aus' end);
  return k;
end $$;
revoke all on function public.zwilling_fenster_akten(timestamptz, boolean) from public, anon, authenticated;

-- LE PASSAGE ---------------------------------------------------------------------
create or replace function public.zwilling_fenster_lauf(p_jetzt timestamptz default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_gesten text[] := array['km.mitteilungen.fadenArchivieren.fadenArchivieren', 'st.baustelleArchiv', 'qm.nachfassen'];
  v_g text; v_dom text; v_keys text[]; f record; a public.zwilling_auftraege; j jsonb; r jsonb; v_w int; v_n int;
  v_neu int := 0; v_ok int := 0; v_weg int := 0; v_fehler int := 0; v_wartet int := 0; v_akten int := 0; v_unlesbar jsonb := '{}'::jsonb;
begin
  if not public.zwilling_blockaden_schalter('zwilling:fenster_server_1223') or not public.vernetzung_ausfuehrer_an() then
    if exists (select 1 from public.notifications n where n.typ = 'akte_waehlen' and n.quelle_id like 'akte-waehlen:%' and n.zurueckgezogen_am is null) then perform public.zwilling_fenster_akten(v_jetzt, false); end if;
    return jsonb_build_object('lauf', 'aus');
  end if;
  if extract(hour from v_jetzt at time zone 'Europe/Berlin') not between 5 and 21 then return jsonb_build_object('lauf', 'nacht'); end if;
  if not pg_try_advisory_xact_lock(hashtext('zwilling:fenster_lauf')) then return jsonb_build_object('lauf', 'laeuft_schon'); end if;

  foreach v_g in array v_gesten loop
    if v_g = 'qm.nachfassen' and not public.zwilling_blockaden_schalter('zwilling:plafonds_1223') then continue; end if;
    v_dom := case when v_g like 'km.%' then 'komm' else 'verw' end;
    begin
      v_keys := array(select x.schluessel from public.zwilling_fenster_faelle(v_g, v_jetzt) x);
    exception when others then v_unlesbar := v_unlesbar || jsonb_build_object(v_g, left(sqlerrm, 200)); continue;   -- source tombée : rien n'est jugé pour ce geste
    end;

    -- a. ce qui est dû (niveau 4, délai passé) ; un ordre après Ja est écrit par l'app, avec le droit de la personne
    for a in select x.* from public.zwilling_auftraege x
              where x.geste = v_g and x.stufe = 4 and (x.status = 'faellig' or (x.status = 'einspruch_frist' and x.einspruch_bis <= v_jetzt))
              order by x.erstellt_am limit 200 for update skip locked
    loop
      j := to_jsonb(a);   -- colonnes de la réservation (compte 4) : lues si elles existent
      if j ->> 'gehalten_am' is not null or coalesce((j ->> 'reserviert_bis')::timestamptz > clock_timestamp(), false) then v_wartet := v_wartet + 1; continue; end if;
      if coalesce((public.vernetzung_stufe(a.ablauf, a.schritt, null, v_dom, null, 0) ->> 'wirksam')::int, 0) < 4 then v_wartet := v_wartet + 1; continue; end if;   -- niveau baissé, ou Stopp
      if coalesce(a.ergebnis ? 'am', false) then   -- écrit par l'app, qui s'est fermée avant de le noter
        update public.zwilling_auftraege x set status = 'ausgefuehrt', ausgefuehrt_am = v_jetzt where x.id = a.id; v_ok := v_ok + 1; continue;
      end if;
      begin
        r := public.zwilling_fenster_schreiben(a, v_jetzt);
        if r is null then
          update public.zwilling_auftraege x set status = 'verworfen', stufe = 3, entschieden_am = v_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'fakt_weg'),
                 grund = 'Automatisch zurückgezogen: Der Grund besteht nicht mehr, nichts wurde geschrieben.' where x.id = a.id;
          v_weg := v_weg + 1;
        else
          update public.zwilling_auftraege x set status = 'ausgefuehrt', ausgefuehrt_am = v_jetzt, ergebnis = r where x.id = a.id;
          v_ok := v_ok + 1;
        end if;
      exception when others then   -- l'écriture est défaite avec son bloc ; l'ordre dit pourquoi
        update public.zwilling_auftraege x set status = 'fehler', ausgefuehrt_am = v_jetzt, ergebnis = jsonb_build_object('fehler', 'server', 'text', left(sqlerrm, 200)) where x.id = a.id;
        v_fehler := v_fehler + 1;
      end;
    end loop;

    -- b. la question des Baustellen : une seule ouverte ; elle se ferme quand plus aucun de ses noms n'est concerné
    if v_g = 'st.baustelleArchiv' then
      update public.zwilling_auftraege x set status = 'ausgefuehrt', ausgefuehrt_am = v_jetzt where x.geste = v_g and x.status = 'faellig' and x.ergebnis ? 'am';   -- écrit, mais l'app s'est fermée avant de le noter
      update public.zwilling_auftraege x set status = 'verworfen', entschieden_am = v_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'fakt_weg'), grund = 'Automatisch zurückgezogen: Der Anlass besteht nicht mehr.'
       where x.geste = v_g and x.status in ('vorschlag', 'wartet_ja', 'faellig', 'fehler')
         and not exists (select 1 from unnest(public.zwilling_fenster_alte_baustellen(v_jetzt)) n where x.entwurf -> 'baustellen' ? n);
      get diagnostics v_n = row_count; v_weg := v_weg + v_n;
      if exists (select 1 from public.zwilling_auftraege x where x.geste = v_g and x.status in ('vorschlag', 'wartet_ja', 'faellig', 'fehler')) then v_keys := '{}'; end if;
    end if;

    -- c. les faits neufs, au niveau réglé
    if cardinality(v_keys) > 0 then
      for f in select x.* from public.zwilling_fenster_faelle(v_g, v_jetzt) x where not exists (select 1 from public.zwilling_auftraege z where z.schluessel = x.schluessel) order by x.schluessel limit 50 loop
        v_w := least((public.vernetzung_stufe(f.ablauf, f.schritt, null, v_dom, null, 0) ->> 'wirksam')::int, f.deckel);
        if coalesce(v_w, 0) < 2 or public.zwilling_blockaden_lohn(f.ablauf) then continue; end if;
        insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_von)
        values (f.schluessel, f.geste, f.ablauf, f.schritt, f.entwurf, v_w, case v_w when 2 then 'vorschlag' when 3 then 'wartet_ja' else 'einspruch_frist' end,
                case when v_w = 4 then v_jetzt + interval '24 hours' end, null)
        on conflict (schluessel) do nothing;
        if found then v_neu := v_neu + 1; end if;
      end loop;
    end if;
    -- d. vu : sans cela le rangement (20261223140000) croirait la question oubliée
    insert into public.zwilling_auftrag_sicht (auftrag_id, erste_am, zuletzt_am)
    select x.id, v_jetzt, v_jetzt from public.zwilling_auftraege x where x.geste = v_g and x.schluessel like 'server:%' and x.status in ('vorschlag', 'wartet_ja')
    on conflict (auftrag_id) do update set zuletzt_am = excluded.zuletzt_am;
  end loop;

  begin
    v_akten := public.zwilling_fenster_akten(v_jetzt, true);
  exception when others then v_unlesbar := v_unlesbar || jsonb_build_object('phasec.akteWaehlen', left(sqlerrm, 200));
  end;
  return jsonb_build_object('lauf', 'gelaufen', 'neu', v_neu, 'ausgefuehrt', v_ok, 'fakt_weg', v_weg, 'wartet', v_wartet, 'fehler', v_fehler, 'akten', v_akten)
    || case when v_unlesbar = '{}'::jsonb then '{}'::jsonb else jsonb_build_object('unlesbar', v_unlesbar) end;
end $$;
revoke all on function public.zwilling_fenster_lauf(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_fenster_lauf(timestamptz) to service_role;

-- L'APP, APRÈS UN JA ----------------------------------------------------------------
create or replace function public.zwilling_fenster_schritt(p_geste text, p_entwurf jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege;
  r jsonb;
begin
  if not public.vernetzung_ausfuehrer_an() or not public.zwilling_blockaden_schalter('zwilling:fenster_server_1223') then raise exception 'Schalter ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if p_geste = 'st.baustelleArchiv' and not (public.hat_recht('schreiben.plan') or public.hat_recht('schreiben.verwaltung')) then
    raise exception 'Dein Profil darf keine Baustelle archivieren' using errcode = '42501';
  end if;
  select * into a from public.zwilling_auftraege x
   where x.geste = p_geste and x.status = 'faellig' and x.entwurf = p_entwurf and x.schluessel like 'server:%' order by x.erstellt_am desc limit 1 for update;
  if not found then raise exception 'Unbekannter Auftrag' using errcode = '22023'; end if;
  if coalesce(a.ergebnis ? 'am', false) then return a.ergebnis; end if;   -- déjà écrit : un second appel ne double rien
  r := public.zwilling_fenster_schreiben(a, now());
  if r is null then raise exception 'Der Anlass besteht nicht mehr, nichts wurde geschrieben' using errcode = '22023'; end if;
  r := r || jsonb_build_object('auftrag', a.id);
  update public.zwilling_auftraege x set ergebnis = r || case when r ? 'am' then '{}'::jsonb else jsonb_build_object('am', now()) end where x.id = a.id returning x.ergebnis into r;
  return r;
end $$;
revoke all on function public.zwilling_fenster_schritt(text, jsonb) from public, anon;
grant execute on function public.zwilling_fenster_schritt(text, jsonb) to authenticated, service_role;

-- Rückgängig de ② : seulement les noms archivés par CET ordre
create or replace function public.zwilling_fenster_zurueck(p_auftrag uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a public.zwilling_auftraege; v jsonb; v_neu jsonb; n text; k int := 0;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if not (public.hat_recht('schreiben.plan') or public.hat_recht('schreiben.verwaltung')) then raise exception 'Dein Profil darf keine Baustelle zurückholen' using errcode = '42501'; end if;
  select * into a from public.zwilling_auftraege x where x.id = p_auftrag and x.geste = 'st.baustelleArchiv' for update;
  if not found or not coalesce(a.ergebnis ? 'am', false) then raise exception 'Auftrag passt nicht' using errcode = '22023'; end if;
  perform 1 from public.app_state s where s.key = 'app:stammdaten' for update;
  select s.value::jsonb into v from public.app_state s where s.key = 'app:stammdaten';
  v_neu := coalesce(v -> 'baustellenArchiv', '{}'::jsonb);
  for n in select jsonb_array_elements_text(public.zwilling_fenster_liste(a.entwurf -> 'baustellen')) loop   -- l'app ne garde que les valeurs simples du résultat
    if v_neu -> n ->> 'am' = a.ergebnis ->> 'am' then
      v_neu := v_neu - n; k := k + 1;
      perform public.verlauf_schreiben('baustelle_zurueckgeholt', 'stammdaten', 'Zwilling', 'system', n, a.ergebnis ->> 'am', null, 'Rückgängig', null, jsonb_build_object('auftrag', a.id, 'quelle', 'server'));
    end if;
  end loop;
  if k > 0 then
    update public.app_state s set value = jsonb_set(v, '{baustellenArchiv}', v_neu)::text, version = coalesce(s.version, 0) + 1, updated_at = now() where s.key = 'app:stammdaten';
  end if;
  return jsonb_build_object('zurueck', k);
end $$;
revoke all on function public.zwilling_fenster_zurueck(uuid) from public, anon;
grant execute on function public.zwilling_fenster_zurueck(uuid) to authenticated, service_role;

do $do$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-fenster-lauf', '12-59/15 * * * *', $c$ select public.zwilling_fenster_lauf(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-fenster-lauf" à planifier au staging/prod.';
  end if;
end $do$;
