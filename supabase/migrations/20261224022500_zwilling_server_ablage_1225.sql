-- =============================================================================
-- 20261224022500 · JUMEAU-2 (ZWILLING-AGIT point 3, suite, 25.12.2026) — DEUX RANGEMENTS PARTENT SANS FENÊTRE OUVERTE.
-- HIER : ces deux ordres attendaient une app de bureau ouverte. AUJOURD'HUI, dans le même passage que les rappels (20261224021500, toutes les 15 minutes, 7 h à 21 h) :
--   vw.psaAusgabe.psaBestandZurueckbuchen  une remise de PSA annulée dont le stock n'est pas revenu → le stock revient, une seule fois (le tampon de la remise le garde)
--   dc.zeigerSchliessen                    un document rattaché à une personne ou un véhicule qui n'existe plus → le lien se ferme avec sa raison ; rien n'est effacé
-- MÊMES faits, MÊMES clés d'ordre, MÊMES mots que l'app : son « Rückgängig » défait ce que le serveur a écrit.
-- LE NIVEAU RÉGLÉ DÉCIDE (vernetzung_stufe) : 2 = proposition, 3 = attend un Ja, 4 = 24 h pour dire non, puis exécution. Une liste de personnes ou de véhicules vide ou
--   illisible ne fait JAMAIS fermer un lien. Le fait est relu sous verrou, dans la même transaction ; disparu : noté, et rangé 24 h après (20261224020900).
-- NE TOUCHE NI le plan, NI la paie, NI rien qui sort de l'app. Aucun DELETE.
-- CLÉ : la même, read_from["vernetzung:server_rappel_1225"] = "an" ; PSA seulement avec psa:ausgabe_storno_bestand_1201.
-- APRÈS 20261224021500. Contrôle : select public.zwilling_server_ablage(now()); → {"lauf":"aus"} sans la clé.
-- INVERSE : supabase/rollback/20261224022500_zwilling_server_ablage_1225_inverse.sql · BANC : src/__tests__/c2-stufe4-1223/ablage-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_ablage_faelle(p_geste text)
returns table (ablauf text, schritt text, schluessel text, entwurf jsonb)
language plpgsql stable security definer set search_path = '' as $$
declare v jsonb; v_person text[]; v_fahrzeug text[];
begin
  if p_geste = 'vw.psaAusgabe.psaBestandZurueckbuchen' then
    if not public.zwilling_blockaden_schalter('psa:ausgabe_storno_bestand_1201') then return; end if;
    v := public.stufe4_kv('state:verwaltung', '{}'::jsonb);
    return query
      select 'D4.verwaltung.psaAusgabe', 'verwaltung.psaBestandZurueckbuchen', 'vw.psaZurueck:' || z.id, jsonb_build_object('ausgabe', z.id::text, 'artikel', btrim(z.artikel_ref))
        from public.psa_ausgaben z
        join lateral (select x.v -> 'ausgabeBuchungen' -> z.id::text b from jsonb_array_elements(public.stufe4_liste(v -> 'psaArtikel')) x(v) where x.v ->> 'id' = btrim(z.artikel_ref) limit 1) a on true
       where z.storniert_am is not null and btrim(coalesce(z.artikel_ref, '')) <> '' and jsonb_typeof(a.b) = 'object'
         and coalesce(a.b ->> 'zurueckAm', '') = '' and coalesce(public.stufe4_zahl(a.b -> 'abgebucht'), 0) > 0;
  elsif p_geste = 'dc.zeigerSchliessen' then
    select array_agg(btrim(x.v ->> 'id')) into v_person from jsonb_array_elements(public.stufe4_liste(public.stufe4_kv('app:stammdaten', '{}'::jsonb) -> 'mitarbeiter')) x(v) where btrim(coalesce(x.v ->> 'id', '')) <> '';
    select array_agg(btrim(x.v ->> 'id')) into v_fahrzeug from jsonb_array_elements(public.stufe4_liste(public.stufe4_kv('state:fuhrpark', '{}'::jsonb) -> 'fahrzeuge')) x(v) where btrim(coalesce(x.v ->> 'id', '')) <> '';
    v := public.stufe4_kv('state:dokumentregister_zeiger', '[]'::jsonb);
    return query
      select 'D4.datencenter.auffaelligkeitBehandeln', 'datencenter.zeigerSchliessen', 'dc.zeigerSchliessen:' || (z.v ->> 'id'), jsonb_build_object('zeiger', z.v ->> 'id', 'art', btrim(z.v #>> '{ziel,art}'))
        from jsonb_array_elements(public.stufe4_liste(v)) z(v)
       where jsonb_typeof(z.v) = 'object' and btrim(coalesce(z.v ->> 'id', '')) <> '' and btrim(coalesce(z.v ->> 'wurzel', '')) <> '' and btrim(coalesce(z.v ->> 'geschlossenAm', '')) = '' and btrim(coalesce(z.v #>> '{ziel,id}', '')) <> ''
         and case btrim(coalesce(z.v #>> '{ziel,art}', '')) when 'person' then cardinality(v_person) > 0 and not btrim(z.v #>> '{ziel,id}') = any (v_person)
                                                            when 'fahrzeug' then cardinality(v_fahrzeug) > 0 and not btrim(z.v #>> '{ziel,id}') = any (v_fahrzeug) else false end;
  end if;
end $$;
revoke all on function public.zwilling_ablage_faelle(text) from public, anon, authenticated;

-- UN ORDRE : la ligne du magasin verrouillée, le fait relu, l'écriture, la trace. null = le fait n'est plus là
create or replace function public.zwilling_ablage_schreiben(a public.zwilling_auftraege, p_jetzt timestamptz)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  e jsonb := a.entwurf; v_ts text := to_char(p_jetzt at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_key text := case a.geste when 'dc.zeigerSchliessen' then 'state:dokumentregister_zeiger' else 'state:verwaltung' end;
  v_spur jsonb := jsonb_build_object('auftrag', a.id, 'stufe', a.stufe, 'quelle', 'server');
  v jsonb; x jsonb; b jsonb; v_zur numeric; v_alt numeric; v_grund text; v_satz text;
begin
  perform 1 from public.app_state s where s.key = v_key for update;
  if not exists (select 1 from public.zwilling_ablage_faelle(a.geste) f where f.schluessel = a.schluessel) then return null; end if;
  if a.geste = 'vw.psaAusgabe.psaBestandZurueckbuchen' then
    v := public.stufe4_kv(v_key, '{}'::jsonb);
    select y into x from jsonb_array_elements(v -> 'psaArtikel') y where y ->> 'id' = e ->> 'artikel' limit 1;
    b := x -> 'ausgabeBuchungen' -> (e ->> 'ausgabe'); v_zur := public.stufe4_zahl(b -> 'abgebucht'); v_alt := coalesce(public.stufe4_zahl(x -> 'bestand'), 0);
    b := x || jsonb_build_object('bestand', trim_scale(round(v_alt + v_zur, 3)), 'rev', coalesce(public.stufe4_zahl(x -> 'rev'), 0) + 1,
           'ausgabeBuchungen', (x -> 'ausgabeBuchungen') || jsonb_build_object(e ->> 'ausgabe', b || jsonb_build_object('zurueck', v_zur, 'zurueckAm', v_ts)));
    perform public.stufe4_kv_schreiben(v_key, jsonb_set(v, '{psaArtikel}', (select jsonb_agg(case when t.y ->> 'id' = e ->> 'artikel' then b else t.y end order by t.o) from jsonb_array_elements(v -> 'psaArtikel') with ordinality t(y, o))));
    perform public.verlauf_schreiben('psa_bestand_ausgabe_storniert', 'verwaltung', 'Zwilling', 'system', e ->> 'artikel', trim_scale(v_alt)::text, trim_scale(round(v_alt + v_zur, 3))::text, null, null,
      v_spur || jsonb_build_object('artikel', x ->> 'name', 'ausgabeId', e ->> 'ausgabe', 'menge', null, 'zurueck', v_zur));
    return jsonb_build_object('stand', 'zurueckgebucht', 'am', v_ts);
  elsif a.geste = 'dc.zeigerSchliessen' then
    v := public.stufe4_kv(v_key, '[]'::jsonb); v_grund := 'Ziel (' || (e ->> 'art') || ') gibt es nicht mehr (Vorschlag des Zwillings)';
    select y into x from jsonb_array_elements(v) y where y ->> 'id' = e ->> 'zeiger' limit 1;
    perform public.stufe4_kv_schreiben(v_key, (select jsonb_agg(case when t.y ->> 'id' = e ->> 'zeiger' then t.y || jsonb_build_object('geschlossenAm', v_ts, 'geschlossenVon', null, 'grund', v_grund) else t.y end order by t.o)
      from jsonb_array_elements(v) with ordinality t(y, o)));
    perform public.verlauf_schreiben('dokumentregister_zeiger_geschlossen', 'dateien', 'Zwilling', 'system', x ->> 'wurzel', null, null, v_grund, null, v_spur || jsonb_build_object('ziel', x -> 'ziel', 'rolle', x -> 'rolle'));
    perform set_config('josan.intern', 'on', true);
    update public.notifications n set zurueckgezogen_am = now() where n.quelle_id in ('dokumentregister_vorschlag:' || (e ->> 'zeiger'), 'dokumentregister_zeiger:geoeffnet:' || (e ->> 'zeiger')) and n.zurueckgezogen_am is null;
    perform set_config('josan.intern', '', true);
    if x -> 'bestaetigt' = 'true'::jsonb then   -- quelqu'un s'appuyait dessus : la même cloche que datencenter/registerRepository.js (zeigerGlocke)
      v_satz := case e ->> 'art' when 'person' then 'Person ' else 'Fahrzeug ' end || (x #>> '{ziel,id}') || ' · ' || coalesce(case x ->> 'rolle' when 'betrifft' then 'betrifft' when 'weistNach' then 'weist nach' when 'decktSchichten' then 'deckt Schichten'
        when 'rueckgabeVon' then 'Rückgabe von' when 'anlageZu' then 'Anlage zu' when 'ersetzt' then 'ersetzt' end, x ->> 'rolle', '') || coalesce(' · ' || nullif(btrim(coalesce(x ->> 'gesetztVon', '')), ''), '') || ' · ' || v_grund;
      perform public.e6_glocke_setzen('dispo:verwaltung', 'dokumentregister_zeiger:geschlossen:' || (e ->> 'zeiger'), 'dokumentregister_zeiger', 'wichtig', 'Zuordnung eines Dokuments wurde zurückgenommen', v_satz, '{"view":"datencenter"}'::jsonb, '{}'::jsonb);
    end if;
    return jsonb_build_object('zeiger', e ->> 'zeiger');
  end if;
  raise exception 'Geste % hat keinen Server-Weg', a.geste;
end $$;
revoke all on function public.zwilling_ablage_schreiben(public.zwilling_auftraege, timestamptz) from public, anon, authenticated;

create or replace function public.zwilling_server_ablage(p_jetzt timestamptz default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now()); v_std int := extract(hour from coalesce(p_jetzt, now()) at time zone 'Europe/Berlin');
  v_g text; a public.zwilling_auftraege; f record; r jsonb; v_keys text[]; v_w int; v_deckel int;
  v_neu int := 0; v_ok int := 0; v_weg int := 0; v_fehler int := 0; v_wartet int := 0; v_unlesbar jsonb := '{}'::jsonb;
begin
  if not public.zwilling_blockaden_schalter('vernetzung:server_rappel_1225') or not public.vernetzung_ausfuehrer_an() or not public.vernetzung_wirkung_an('verw') then return jsonb_build_object('lauf', 'aus'); end if;
  if v_std < 7 or v_std >= 21 then return jsonb_build_object('lauf', 'nacht'); end if;
  if public.stufe4_bereich_haelt('verw') then return jsonb_build_object('lauf', 'stopp'); end if;
  if not pg_try_advisory_xact_lock(hashtext('zwilling_server_ablage')) then return jsonb_build_object('lauf', 'laeuft'); end if;
  foreach v_g in array array['vw.psaAusgabe.psaBestandZurueckbuchen', 'dc.zeigerSchliessen'] loop
    v_deckel := case when v_g = 'dc.zeigerSchliessen' and not public.zwilling_blockaden_schalter('zwilling:plafonds_1223') then 3 else 4 end;   -- comme l'app (plafonds1223.js)
    begin v_keys := array(select x.schluessel from public.zwilling_ablage_faelle(v_g) x);
    exception when others then v_unlesbar := v_unlesbar || jsonb_build_object(v_g, left(sqlerrm, 200)); continue; end;   -- une source illisible se nomme ; l'autre geste passe

    for a in select z.* from public.zwilling_auftraege z where z.geste = v_g and z.schluessel not like 'v2dossier:%'
                and (z.status = 'faellig' or (z.status = 'einspruch_frist' and z.stufe = 4 and z.einspruch_bis <= v_jetzt)) order by z.erstellt_am limit 200 for update skip locked
    loop
      if to_jsonb(a) ->> 'gehalten_am' is not null or coalesce(a.reserviert_bis > clock_timestamp(), false) or a.reserviert_mal > 0   -- un appareil l'a déjà commencé : une personne regarde
         or coalesce((public.vernetzung_stufe(a.ablauf, a.schritt, null, 'verw', null, 0) ->> 'wirksam')::int, 0) < a.stufe or (a.stufe = 4 and v_deckel < 4) then v_wartet := v_wartet + 1; continue; end if;
      begin
        r := case when a.schluessel = any (v_keys) then public.zwilling_ablage_schreiben(a, v_jetzt) end;
        if r is null then
          v_weg := v_weg + 1;
          if a.stufe = 4 and a.ergebnis ->> 'fakt_fehlt_seit' is null then
            update public.zwilling_auftraege z set status = 'faellig', ergebnis = coalesce(z.ergebnis, '{}'::jsonb) || jsonb_build_object('fakt_fehlt_seit', v_jetzt) where z.id = a.id;
          end if;
          continue;
        end if;
        update public.zwilling_auftraege z set status = 'ausgefuehrt', ausgefuehrt_am = v_jetzt, ergebnis = r where z.id = a.id;
        v_ok := v_ok + 1;
      exception when others then   -- l'écriture est défaite avec son bloc ; l'ordre dit pourquoi
        update public.zwilling_auftraege z set status = 'fehler', ausgefuehrt_am = v_jetzt, ergebnis = jsonb_build_object('fehler', 'server', 'text', left(sqlerrm, 200)) where z.id = a.id;
        v_fehler := v_fehler + 1;
      end;
    end loop;

    for f in select * from public.zwilling_ablage_faelle(v_g) x where char_length(x.schluessel) <= 300 and not exists (select 1 from public.zwilling_auftraege z where z.schluessel = x.schluessel) loop
      v_w := least((public.vernetzung_stufe(f.ablauf, f.schritt, null, 'verw', null, 0) ->> 'wirksam')::int, v_deckel);
      if coalesce(v_w, 0) < 2 then continue; end if;
      insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_von)
      values (f.schluessel, v_g, f.ablauf, f.schritt, f.entwurf, v_w, case v_w when 2 then 'vorschlag' when 3 then 'wartet_ja' else 'einspruch_frist' end, case when v_w = 4 then v_jetzt + interval '24 hours' end, null)
      on conflict (schluessel) do nothing;
      if found then v_neu := v_neu + 1; end if;
    end loop;
  end loop;
  return jsonb_build_object('lauf', 'gelaufen', 'neu', v_neu, 'ausgefuehrt', v_ok, 'fakt_weg', v_weg, 'wartet', v_wartet, 'fehler', v_fehler)
    || case when v_unlesbar = '{}'::jsonb then '{}'::jsonb else jsonb_build_object('unlesbar', v_unlesbar) end;
end $$;
revoke all on function public.zwilling_server_ablage(timestamptz) from public, anon, authenticated;
comment on function public.zwilling_server_ablage(timestamptz) is
  'JUMEAU-2 (25.12.2026) : stock d''une remise de PSA annulée, lien vers un objet disparu ; du fait à l''écriture, sans fenêtre ouverte. Clé vernetzung:server_rappel_1225, AUS : rien.';

-- le même rendez-vous que les rappels : aucun job de plus
do $do$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-server-rappel', '4-59/15 * * * *', $c$ select public.zwilling_server_rappel(now()), public.zwilling_server_ablage(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-server-rappel" à planifier au staging/prod.';
  end if;
end $do$;
