-- =============================================================================
-- C2-STUFE4 lot 2 (23.12.2026) — QUATRE GESTES DE NIVEAU 4 VONT AU BOUT SANS FENÊTRE OUVERTE
--
-- Hier : le Zwilling ne cherche un fait et n'exécute un ordre que dans une app de bureau ouverte. Le soir, le week-end : rien.
-- Aujourd'hui, toutes les 15 minutes, le serveur fait les deux, pour quatre gestes du Bereich Verwaltung :
--   vw.psaBestand.psaBestellungSpeichern  article sous son Mindestbestand → Bestellung « offen » (ni montant, ni fournisseur, ni envoi)
--   dc.zurueckholen                       Auffälligkeit zurückgestellt, date atteinte → de nouveau visible
--   dc.vorschlagBestaetigen               proposition avec deux indices différents → confirmée
--   nk.schliessen                         écart dont l'efficacité est confirmée et tout est fait → fermé (« gering, nicht wesentlich » ; sinon niveau 3)
-- MÊME CLÉ (schluessel) et MÊME brouillon que l'app (lib/vernetzung/wirkung) : l'app et le serveur ne font jamais deux ordres
--  d'un fait, et le « Rückgängig » de l'app défait ce que le serveur a écrit.
-- L'ordre : niveau lu au serveur (vernetzung_stufe) ; 2 = Vorschlag, 3 = attend un Ja, 4 = 24 h d'Einspruch. Exécuté seulement si le
--  délai est passé (ou le Ja donné), si le niveau est encore là, si le Bereich n'est pas arrêté, si aucune session ne l'a réservé, et
--  si le fait existe ENCORE, relu sous verrou dans la même transaction. Fait disparu : rien n'est écrit, compté (« fakt_weg » ; C2-BLOCKADEN ferme).
-- Ne touche pas vernetzung_tick, ni ausfuehren.js, ni la paie.
-- Clé : read_from["vernetzung:server_lauf_1223"] = "an", ET celles du Vernetzung (concept, ausfuehrer, wirkung_verw). Absente : rien.
-- Contrôle : select public.stufe4_lauf(now());   → {"lauf":"aus"} tant que la clé est absente
-- APRÈS 20261223147000 (stufe4_kv, stufe4_bereich_haelt). Inverse : supabase/rollback/20261223147100_stufe4_server_lauf_1223_inverse.sql
-- =============================================================================

create or replace function public.stufe4_zahl(p jsonb)
returns numeric language sql immutable set search_path = '' as $$
  select case when p is null or jsonb_typeof(p) = 'null' then null
              when (p #>> '{}') ~ '^\s*-?\d+(\.\d+)?\s*$' then (p #>> '{}')::numeric end;
$$;
revoke all on function public.stufe4_zahl(jsonb) from public, anon, authenticated;

create or replace function public.stufe4_liste(p jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end;
$$;
revoke all on function public.stufe4_liste(jsonb) from public, anon, authenticated;

-- ① LES FAITS : les mêmes que finden() de l'app -----------------------------------
create or replace function public.stufe4_faelle(p_jetzt timestamptz, p_geste text default null)
returns table (geste text, ablauf text, schritt text, schluessel text, entwurf jsonb, deckel int)
language plpgsql stable security definer set search_path = '' as $$
declare v_k jsonb;   -- le magasin lu

begin
  if p_geste is null or p_geste = 'vw.psaBestand.psaBestellungSpeichern' then
    begin
      v_k := public.stufe4_kv('state:verwaltung', '{}'::jsonb);
      return query
        select 'vw.psaBestand.psaBestellungSpeichern', 'D4.verwaltung.psaBestand', 'verwaltung.psaBestellungSpeichern',
               'vw.psaBestellung:' || a.id || ':' || b.n,
               jsonb_build_object('artikel', a.id, 'menge', trim_scale(a.mindest - a.bestand)::text, 'bestand', trim_scale(a.bestand)::text,
                 'mindest', trim_scale(a.mindest)::text, 'ruf', 'zwilling:vw.psaBestellung:' || a.id || ':' || b.n), 4
          from (select btrim(coalesce(x.v ->> 'id', '')) id, coalesce(public.stufe4_zahl(x.v -> 'bestand'), 0) bestand, public.stufe4_zahl(x.v -> 'mindest') mindest
                  from jsonb_array_elements(public.stufe4_liste(v_k -> 'psaArtikel')) x(v) where jsonb_typeof(x.v) = 'object') a
          cross join lateral (select count(*)::int n, coalesce(bool_or(y.v ->> 'status' in ('offen', 'bestellt')), false) offen
                                from jsonb_array_elements(public.stufe4_liste(v_k -> 'psaBestellungen')) y(v) where y.v ->> 'artikelId' = a.id) b
         where a.id <> '' and a.mindest is not null and a.bestand < a.mindest and not b.offen;
    exception when others then   -- une source en échec se nomme ; les autres gestes passent
      return query select 'vw.psaBestand.psaBestellungSpeichern', null::text, null::text, null::text, jsonb_build_object('fehler', left(sqlerrm, 200)), 0;
    end;
  end if;
  if p_geste is null or p_geste = 'dc.zurueckholen' then
    return query
      select 'dc.zurueckholen', 'D4.datencenter.auffaelligkeitBehandeln', 'datencenter.auffaelligkeitZurueckholen',
             'dc.zurueckholen:' || z.anomalie_id || ':' || to_char(z.bis, 'YYYY-MM-DD'),
             jsonb_build_object('id', z.anomalie_id, 'bis', to_char(z.bis, 'YYYY-MM-DD'), 'fakt', btrim(z.fakt)), 4
        from public.datencenter_zurueckstellungen z
       where z.zustand = 'aktiv' and z.bis <= (p_jetzt at time zone 'Europe/Berlin')::date and btrim(z.anomalie_id) <> '';
  end if;
  if p_geste is null or p_geste = 'dc.vorschlagBestaetigen' then
    begin
      v_k := public.stufe4_kv('state:dokumentregister_zeiger', '[]'::jsonb);
      return query
        select 'dc.vorschlagBestaetigen', 'D4.datencenter.vorschlagKlaeren', 'datencenter.vorschlagBestaetigen',
               'dc.vorschlagBestaetigen:' || (x.v ->> 'id'), jsonb_build_object('zeiger', x.v ->> 'id', 'hinweise', i.n), 4
          from jsonb_array_elements(v_k) x(v)
          cross join lateral (select count(distinct btrim(y.v ->> 'art'))::int n from jsonb_array_elements(public.stufe4_liste(x.v -> 'indizien')) y(v)
                               where btrim(coalesce(y.v ->> 'art', '')) <> '') i
         where jsonb_typeof(x.v) = 'object' and btrim(coalesce(x.v ->> 'id', '')) <> '' and btrim(coalesce(x.v ->> 'geschlossenAm', '')) = ''
           and x.v -> 'bestaetigt' is distinct from 'true'::jsonb and btrim(coalesce(x.v ->> 'herkunft', '')) = 'vorschlag' and i.n >= 2
           and btrim(coalesce(x.v ->> 'wurzel', '')) <> '' and btrim(coalesce(x.v #>> '{ziel,art}', '')) <> '' and btrim(coalesce(x.v #>> '{ziel,id}', '')) <> '';
    exception when others then   -- une source en échec se nomme ; les autres gestes passent
      return query select 'dc.vorschlagBestaetigen', null::text, null::text, null::text, jsonb_build_object('fehler', left(sqlerrm, 200)), 0;
    end;
  end if;
  if p_geste is null or p_geste = 'nk.schliessen' then
    begin
      v_k := public.stufe4_kv('state:nichtkonformitaeten', '[]'::jsonb);
      return query
        select 'nk.schliessen', 'D4.audit.nkAbschlussTl', 'audit.nkSchliessen',
               'nk.schliessen:' || (n.v ->> 'id') || ':' || btrim(coalesce(n.v #>> '{wirksamkeit,am}', '')),
               jsonb_build_object('id', n.v ->> 'id', 'schwere', nullif(n.v #>> '{bewertung,schwere}', ''),
                 'wesentlich', public.netz_plan_js_wahr(n.v #> '{bewertung,wesentlich}')),
               case when n.v #>> '{bewertung,schwere}' = 'gering' and not public.netz_plan_js_wahr(n.v #> '{bewertung,wesentlich}') then 4 else 3 end
          from jsonb_array_elements(v_k) n(v)
         where jsonb_typeof(n.v) = 'object' and btrim(coalesce(n.v ->> 'id', '')) <> '' and not public.netz_plan_js_wahr(n.v -> 'abschluss')
           and n.v #> '{wirksamkeit,wirksam}' = 'true'::jsonb
           and public.netz_plan_js_wahr(n.v -> 'bewertung') and public.netz_plan_js_wahr(n.v -> 'sofortmassnahme') and public.netz_plan_js_wahr(n.v -> 'ursache')
           and jsonb_array_length(public.stufe4_liste(n.v #> '{ursache,warum}')) >= 5
           and not exists (select 1 from jsonb_array_elements(public.stufe4_liste(n.v -> 'massnahmen')) m(v)   -- une mesure faite APRÈS le contrôle : contrôle périmé
                            where jsonb_typeof(m.v) = 'object' and not public.netz_plan_js_wahr(m.v -> 'zurueckgezogenAm')
                              and btrim(coalesce(n.v #>> '{wirksamkeit,am}', '')) <> ''
                              and btrim(coalesce(m.v ->> 'gemeldetAm', '')) collate "C" > btrim(n.v #>> '{wirksamkeit,am}') collate "C")
           and (select count(*) from jsonb_array_elements(v_k) o(v) where o.v ->> 'id' = n.v ->> 'id') = 1;   -- numéro en double : l'humain
    exception when others then   -- une source en échec se nomme ; les autres gestes passent
      return query select 'nk.schliessen', null::text, null::text, null::text, jsonb_build_object('fehler', left(sqlerrm, 200)), 0;
    end;
  end if;
end $$;
revoke all on function public.stufe4_faelle(timestamptz, text) from public, anon, authenticated;

create or replace function public.stufe4_kv_schreiben(p_key text, p_wert jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.app_state a set value = p_wert::text, version = coalesce(a.version, 0) + 1, updated_at = now() where a.key = p_key;
  if not found then raise exception '% fehlt', p_key using errcode = 'P0002'; end if;
end $$;
revoke all on function public.stufe4_kv_schreiben(text, jsonb) from public, anon, authenticated;

-- ② UN ORDRE : le fait relu sous verrou, l'écriture, la trace. null = le fait n'est plus là --------
create or replace function public.stufe4_ausfuehren(a public.zwilling_auftraege, p_jetzt timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  e jsonb := a.entwurf;
  v_ts text := to_char(p_jetzt at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_key text := case a.geste when 'vw.psaBestand.psaBestellungSpeichern' then 'state:verwaltung'
                             when 'dc.vorschlagBestaetigen' then 'state:dokumentregister_zeiger' when 'nk.schliessen' then 'state:nichtkonformitaeten' end;
  v jsonb; x jsonb; v_id text; v_wer text; v_spur jsonb := jsonb_build_object('auftrag', a.id, 'stufe', a.stufe, 'quelle', 'server');
begin
  if v_key is not null then
    perform 1 from public.app_state s where s.key = v_key for update;
    v := public.stufe4_kv(v_key, case v_key when 'state:verwaltung' then '{}'::jsonb else '[]'::jsonb end);
  else
    perform 1 from public.datencenter_zurueckstellungen z where z.anomalie_id = e ->> 'id' for update;
  end if;
  if a.geste = 'vw.psaBestand.psaBestellungSpeichern' then   -- une app a déjà commandé pour cet ordre : on le note, rien de plus
    select y ->> 'id' into v_id from jsonb_array_elements(public.stufe4_liste(v -> 'psaBestellungen')) y where y ->> 'clientRequestId' = e ->> 'ruf' limit 1;
    if v_id is not null then return jsonb_build_object('bestellung', v_id); end if;
  end if;
  if not exists (select 1 from public.stufe4_faelle(p_jetzt, a.geste) f where f.schluessel = a.schluessel) then
    if exists (select 1 from public.stufe4_faelle(p_jetzt, a.geste) f where f.schluessel is null) then raise exception 'Quelle nicht lesbar'; end if;
    return null;
  end if;

  if a.geste = 'vw.psaBestand.psaBestellungSpeichern' then
    if public.lohnmonat_geschlossen(to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM')) is distinct from false then
      raise exception 'Der Monat ist abgeschlossen';
    end if;
    select y into x from jsonb_array_elements(v -> 'psaArtikel') y where btrim(y ->> 'id') = e ->> 'artikel' limit 1;
    v_id := 'zw-' || replace(gen_random_uuid()::text, '-', '');
    x := jsonb_build_object('id', v_id, 'artikelId', e ->> 'artikel', 'artikelName', x ->> 'name', 'menge', (e ->> 'menge')::numeric, 'lieferant', null,
      'betrag', 0, 'datum', to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD'), 'status', 'offen',
      'notiz', 'Unter Mindestbestand (' || (e ->> 'bestand') || ' von ' || (e ->> 'mindest') || ') — Vorschlag des Zwillings',
      'geliefertAm', null, 'kostenId', null, 'clientRequestId', e ->> 'ruf', 'createdAt', v_ts);
    perform public.stufe4_kv_schreiben(v_key, jsonb_set(v, '{psaBestellungen}', public.stufe4_liste(v -> 'psaBestellungen') || jsonb_build_array(x)));
    perform public.verlauf_schreiben('psa_bestellung_angelegt', 'verwaltung', 'Zwilling', 'system', v_id, null, x ->> 'artikelName', 'Unter Mindestbestand', null,
      v_spur || jsonb_build_object('artikelName', x ->> 'artikelName', 'menge', x -> 'menge', 'betrag', 0, 'lieferant', null, 'status', 'offen'));
    return jsonb_build_object('bestellung', v_id);

  elsif a.geste = 'dc.zurueckholen' then
    update public.datencenter_zurueckstellungen z set zustand = 'gehoben' where z.anomalie_id = e ->> 'id';
    perform public.verlauf_schreiben('datencenter_zurueckgeholt', 'dateien', 'Zwilling', 'system', e ->> 'id', null, null, 'Datum erreicht', null, v_spur);
    return jsonb_build_object('id', e ->> 'id');

  elsif a.geste = 'dc.vorschlagBestaetigen' then
    select y into x from jsonb_array_elements(v) y where y ->> 'id' = e ->> 'zeiger' limit 1;
    perform public.stufe4_kv_schreiben(v_key, (select jsonb_agg(case when t.y ->> 'id' = e ->> 'zeiger'
        then t.y || jsonb_build_object('bestaetigt', true, 'gesetztAm', coalesce(nullif(btrim(coalesce(t.y ->> 'gesetztAm', '')), ''), v_ts)) else t.y end order by t.o)
      from jsonb_array_elements(v) with ordinality t(y, o)));
    perform public.verlauf_schreiben('dokumentregister_zeiger_bestaetigt', 'dateien', 'Zwilling', 'system', x ->> 'wurzel', null, null, 'Zwei Hinweise stimmen überein', null,
      v_spur || jsonb_build_object('ziel', x -> 'ziel', 'rolle', x -> 'rolle', 'herkunft', 'vorschlag'));
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.quelle_id = 'dokumentregister_vorschlag:' || (e ->> 'zeiger') and n.zurueckgezogen_am is null;
    perform set_config('josan.intern', '', true);
    return jsonb_build_object('zeiger', e ->> 'zeiger');

  elsif a.geste = 'nk.schliessen' then
    select y into x from jsonb_array_elements(v) y where y ->> 'id' = e ->> 'id';
    perform public.stufe4_kv_schreiben(v_key, (select jsonb_agg(case when t.y ->> 'id' = e ->> 'id' then t.y || jsonb_build_object('abschluss',
        jsonb_build_object('am', v_ts, 'von', 'Zwilling', 'text', 'Vom Zwilling geschlossen: Wirksamkeit bestätigt, alle Schritte erledigt')) else t.y end order by t.o)
      from jsonb_array_elements(v) with ordinality t(y, o)));
    perform public.verlauf_schreiben('nichtkonformitaet_geschlossen', 'audit', 'Zwilling', 'system', e ->> 'id', 'offen', 'geschlossen',
      'Vom Zwilling geschlossen: Wirksamkeit bestätigt, alle Schritte erledigt', null, v_spur);
    v_wer := nullif(btrim(coalesce(x ->> 'erfasstMaId', '')), '');
    if v_wer is not null and coalesce((select c.value ->> 'audit:nk_abschluss_ma' = 'an' from public.app_config c where c.key = 'read_from'), false) then
      perform public.e6_glocke_setzen('ma:' || v_wer, 'nk-abschluss-ma:' || (e ->> 'id'), 'nichtkonformitaet', 'info', 'Deine Meldung ist abgeschlossen',
        'Danke für deine Meldung — sie wurde bearbeitet und abgeschlossen.', null, '{}'::jsonb);
    end if;
    return jsonb_build_object('id', e ->> 'id');
  end if;
  raise exception 'Geste % hat keinen Server-Weg', a.geste;
end $$;
revoke all on function public.stufe4_ausfuehren(public.zwilling_auftraege, timestamptz) from public, anon, authenticated;

-- ③ LE PASSAGE ------------------------------------------------------------------
create or replace function public.stufe4_lauf(p_jetzt timestamptz default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  f record; a public.zwilling_auftraege; j jsonb; r jsonb; v_w int;
  v_neu int := 0; v_ok int := 0; v_weg int := 0; v_fehler int := 0; v_wartet int := 0; v_unlesbar jsonb := '{}'::jsonb;
begin
  if not coalesce((select c.value ->> 'vernetzung:server_lauf_1223' = 'an' from public.app_config c where c.key = 'read_from'), false)
     or not public.vernetzung_wirkung_an('verw') then return jsonb_build_object('lauf', 'aus'); end if;
  if extract(hour from v_jetzt at time zone 'Europe/Berlin') not between 5 and 21 then return jsonb_build_object('lauf', 'nacht'); end if;
  if public.stufe4_bereich_haelt('verw') then return jsonb_build_object('lauf', 'stopp'); end if;

  -- a. les ordres dus
  for a in select x.* from public.zwilling_auftraege x
            where x.geste in ('vw.psaBestand.psaBestellungSpeichern', 'dc.zurueckholen', 'dc.vorschlagBestaetigen', 'nk.schliessen')
              and x.schluessel not like 'v2dossier:%'
              and (x.status = 'faellig' or (x.status = 'einspruch_frist' and x.stufe = 4 and x.einspruch_bis <= v_jetzt))
            order by x.erstellt_am limit 200 for update skip locked
  loop
    j := to_jsonb(a);   -- colonnes de la réservation (20261223205000, 213000) : lues si elles existent
    if j ->> 'gehalten_am' is not null or coalesce((j ->> 'reserviert_bis')::timestamptz > clock_timestamp(), false) then v_wartet := v_wartet + 1; continue; end if;
    v_w := (public.vernetzung_stufe(a.ablauf, a.schritt, null, 'verw', null, 0) ->> 'wirksam')::int;
    if coalesce(v_w, 0) < a.stufe then v_wartet := v_wartet + 1; continue; end if;   -- niveau baissé depuis
    begin
      r := public.stufe4_ausfuehren(a, v_jetzt);
      if r is null then v_weg := v_weg + 1; continue; end if;
      update public.zwilling_auftraege x set status = 'ausgefuehrt', ausgefuehrt_am = v_jetzt, ergebnis = r where x.id = a.id;
      v_ok := v_ok + 1;
    exception when others then   -- l'écriture métier est défaite avec son bloc ; l'ordre dit pourquoi
      update public.zwilling_auftraege x set status = 'fehler', ausgefuehrt_am = v_jetzt,
        ergebnis = jsonb_build_object('fehler', 'server', 'text', left(sqlerrm, 200)) where x.id = a.id;
      v_fehler := v_fehler + 1;
    end;
  end loop;

  -- b. les faits neufs : un ordre par fait, au niveau réglé
  for f in select * from public.stufe4_faelle(v_jetzt) x where not exists (select 1 from public.zwilling_auftraege z where z.schluessel = x.schluessel) loop
    if f.schluessel is null then v_unlesbar := v_unlesbar || jsonb_build_object(f.geste, f.entwurf ->> 'fehler'); continue; end if;
    if char_length(f.schluessel) > 300 then continue; end if;
    v_w := least((public.vernetzung_stufe(f.ablauf, f.schritt, null, 'verw', null, 0) ->> 'wirksam')::int, f.deckel, 4);
    if coalesce(v_w, 0) < 2 then continue; end if;
    insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_von)
    values (f.schluessel, f.geste, f.ablauf, f.schritt, f.entwurf, v_w, case v_w when 2 then 'vorschlag' when 3 then 'wartet_ja' else 'einspruch_frist' end,
            case when v_w = 4 then v_jetzt + interval '24 hours' end, null)
    on conflict (schluessel) do nothing;
    if found then v_neu := v_neu + 1; end if;
  end loop;
  return jsonb_build_object('lauf', 'gelaufen', 'neu', v_neu, 'ausgefuehrt', v_ok, 'fakt_weg', v_weg, 'wartet', v_wartet, 'fehler', v_fehler)
    || case when v_unlesbar = '{}'::jsonb then '{}'::jsonb else jsonb_build_object('unlesbar', v_unlesbar) end;
end $$;
revoke all on function public.stufe4_lauf(timestamptz) from public, anon, authenticated;
comment on function public.stufe4_lauf(timestamptz) is
  'C2-STUFE4 lot 2 (23.12.2026) : quatre gestes de la Verwaltung, du fait à l''écriture, sans fenêtre ouverte. Clé vernetzung:server_lauf_1223, AUS : rien.';

do $do$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('stufe4-server-lauf', '9-59/15 * * * *', $c$ select public.stufe4_lauf(now()) $c$);
  else
    raise notice 'pg_cron absent — job "stufe4-server-lauf" à planifier au staging/prod.';
  end if;
end $do$;
