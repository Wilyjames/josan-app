-- =============================================================================
-- 20261224021500 · JUMEAU-2 (ZWILLING-AGIT point 3, ordre du Chef du 25.12.2026) — DEUX RAPPELS PARTENT SANS FENÊTRE OUVERTE.
-- HIER : hors de la Verwaltung et sans app de bureau ouverte, un ordre du niveau 4 attendait. Le serveur ne savait en faire que cinq (20261223147100, 017200).
-- AUJOURD'HUI, toutes les 15 minutes, de 7 h à 21 h, le serveur trouve le fait, crée l'ordre et l'exécute pour :
--   vw.nachweisAblauf.dokumentAnfordern                    un papier arrive à un palier ou a expiré → la personne reçoit la demande (une seule cloche, même pour plusieurs papiers)
--   pl.anforderungen.anforderungStellen.anforderungErinnern  une demande interne est en retard depuis sept jours au plus → rappel à qui n'a pas répondu
-- MÊMES faits, MÊMES clés d'ordre, MÊMES mots que l'app (le banc compare) : l'app et le serveur ne font jamais deux fois la même chose.
-- LE NIVEAU RÉGLÉ DÉCIDE (vernetzung_stufe) : 2 = proposition, 3 = attend un Ja, 4 = 24 h pour dire non, puis exécution. Niveau baissé, Bereich arrêté, ordre pris par un
--   appareil : rien. Le fait est relu juste avant d'écrire ; disparu : noté, et rangé 24 h après (20261224020900).
-- NE TOUCHE NI le plan, NI la paie, NI rien qui sort de l'app vers un client. Aucun DELETE.
-- CLÉ : read_from["vernetzung:server_rappel_1225"] = "an" (absente : rien), avec vernetzung (concept, ausfuehrer, wirkung_verw / wirkung_plan) et zwilling:plafonds_1223.
-- APRÈS 20261223147000, 147100, 158000, 205000. Contrôle : select public.zwilling_server_rappel(now()); → {"lauf":"aus"} sans la clé.
-- INVERSE : supabase/rollback/20261224021500_zwilling_server_rappel_1225_inverse.sql · BANC : src/__tests__/c2-stufe4-1223/rappel-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_rappel_faelle(p_jetzt timestamptz, p_geste text)
returns table (geste text, domaene text, ablauf text, schritt text, schluessel text, entwurf jsonb, deckel int)
language plpgsql stable security definer set search_path = '' as $$
declare v_k jsonb; v_s jsonb; v_heute date := (p_jetzt at time zone 'Europe/Berlin')::date;
begin
  if p_geste = 'vw.nachweisAblauf.dokumentAnfordern' then
    v_k := public.stufe4_kv('state:verwaltung', '{}'::jsonb);
    v_s := public.stufe4_kv('app:stammdaten', '{}'::jsonb);
    return query
      with typen as (
        select distinct on (x.v ->> 'id') x.v ->> 'id' id, x.v t from jsonb_array_elements(public.stufe4_liste(v_k -> 'dokumentTypen')) with ordinality x(v, o)
         where jsonb_typeof(x.v) = 'object' and not public.uk_js_wahr(x.v -> 'deletedAt') order by x.v ->> 'id', x.o desc
      ), aktiv as (
        select btrim(m.v ->> 'id') id from jsonb_array_elements(public.stufe4_liste(v_s -> 'mitarbeiter')) m(v)
         where jsonb_typeof(m.v) = 'object' and coalesce(m.v -> 'aktiv', 'true'::jsonb) <> 'false'::jsonb
           and not (coalesce(m.v ->> 'austritt', '') ~ '^\d{4}-\d{2}-\d{2}' and left(m.v ->> 'austritt', 10) < v_heute::text)
      ), offen as (
        select split_part(n.quelle_id, ':', 2) ma, substr(n.quelle_id, length('dokument-angefordert:' || split_part(n.quelle_id, ':', 2)) + 2) typ
          from public.notifications n where n.typ = 'dokument_angefordert' and n.zurueckgezogen_am is null and n.quelle_id like 'dokument-angefordert:%'
        union
        select split_part(n.quelle_id, ':', 2), btrim(s.v ->> 'typ') from public.notifications n
          cross join lateral jsonb_array_elements(public.stufe4_liste(n.daten -> 'stuecke')) s(v)
         where n.typ = 'dokument_angefordert' and n.zurueckgezogen_am is null and n.quelle_id like 'dokument-angefordert:%'
      ), docs as (
        select distinct on (d.v ->> 'mitarbeiterId', d.v ->> 'typId') btrim(d.v ->> 'id') id, btrim(d.v ->> 'mitarbeiterId') ma, btrim(d.v ->> 'typId') typ, d.v, t.t
          from jsonb_array_elements(public.stufe4_liste(v_k -> 'maDokumente')) with ordinality d(v, o)
          join typen t on t.id = d.v ->> 'typId'
         where jsonb_typeof(d.v) = 'object' and not public.uk_js_wahr(d.v -> 'deletedAt') and btrim(coalesce(d.v ->> 'id', '')) <> ''
           and exists (select 1 from aktiv a where a.id = btrim(d.v ->> 'mitarbeiterId'))
         order by d.v ->> 'mitarbeiterId', d.v ->> 'typId', btrim(coalesce(d.v ->> 'ablaufAm', '')) collate "C" desc, d.o
      ), stand as (
        select d.*, public.e6_js_berlin_tag(d.v -> 'ablaufAm') - v_heute tage from docs d where public.uk_js_wahr(d.v -> 'ablaufAm')
      ), palier as (
        select s.*, case when s.tage < 0 then 'abgelaufen' else public.e6_warn_stufe(s.t -> 'warnungTage', not (s.t ? 'warnungTage'), s.tage)::text end stufe from stand s where s.tage is not null
      )
      select p_geste, 'verw', 'D4.verwaltung.nachweisAblauf', 'verwaltung.dokumentAnfordern', 'vw.dokumentAnfordern:' || p.id || ':' || p.stufe,
             jsonb_build_object('ma', p.ma, 'typ', p.typ, 'dok', p.id, 'stufe', p.stufe), 4
        from palier p where p.stufe is not null and not exists (select 1 from offen o where o.ma = p.ma and o.typ = p.typ);
  elsif p_geste = 'pl.anforderungen.anforderungStellen.anforderungErinnern' then
    return query
      select p_geste, 'plan', 'D4.anforderungen.anforderungStellen', 'anforderungen.anforderungErinnern', 'pl.anforderungErinnern:' || a.id || ':' || v_heute::text,
             jsonb_build_object('anforderung', a.id, 'offen', z.offen::text), case when v_heute - (a.frist at time zone 'Europe/Berlin')::date between 0 and 7 then 4 else 3 end
        from public.team_anforderung a
        cross join lateral (select count(*) offen from public.team_anforderung_empfaenger e where e.anforderung_id = a.id and e.status = 'offen') z
       where a.zurueckgezogen_am is null and a.frist <= p_jetzt and z.offen > 0;
  end if;
end $$;
revoke all on function public.zwilling_rappel_faelle(timestamptz, text) from public, anon, authenticated;

-- UNE CLOCHE POUR UNE PERSONNE, comme verwaltung/anforderungSammeln.js : le médical est compté, jamais nommé (Art. 9), et c'est son type qui est dans l'id.
create or replace function public.zwilling_rappel_dokumente(p_ma text, p_stuecke jsonb, p_spur jsonb)
returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  v_k jsonb := public.stufe4_kv('state:verwaltung', '{}'::jsonb);
  v_l jsonb; v_n int; v_namen text[]; v_still int; v_w text; v_text text; r jsonb; x record;
begin
  select jsonb_agg(jsonb_build_object('typ', s.v ->> 'typ', 'dok', s.v ->> 'dok', 'bis', nullif(d.v ->> 'ablaufAm', ''), 'name', t.v ->> 'name', 'still', coalesce(t.v ->> 'kategorie' = 'medizinisch', false))
                   order by coalesce(t.v ->> 'kategorie' = 'medizinisch', false) desc, s.v ->> 'typ')
    into v_l from jsonb_array_elements(p_stuecke) s(v)
    join lateral (select y.v from jsonb_array_elements(public.stufe4_liste(v_k -> 'dokumentTypen')) y(v) where y.v ->> 'id' = s.v ->> 'typ' and not public.uk_js_wahr(y.v -> 'deletedAt') limit 1) t on true
    left join lateral (select y.v from jsonb_array_elements(public.stufe4_liste(v_k -> 'maDokumente')) y(v) where y.v ->> 'id' = s.v ->> 'dok' limit 1) d on true;
  v_n := coalesce(jsonb_array_length(v_l), 0);
  if v_n <> jsonb_array_length(p_stuecke) then raise exception 'Diesen Dokumenttyp gibt es nicht mehr'; end if;
  if v_n = 1 then
    v_text := case when (v_l -> 0 ->> 'still')::boolean then '' else (v_l -> 0 ->> 'name') || ' — ' end || 'Die Verwaltung erwartet ein Dokument — bitte in deiner Personalakte hochladen.';
  else
    select array_agg(q.name order by q.o) into v_namen from (select e.v ->> 'name' name, min(e.o) o from jsonb_array_elements(v_l) with ordinality e(v, o)
      where not (e.v ->> 'still')::boolean and coalesce(e.v ->> 'name', '') <> '' group by 1) q;
    v_still := (select count(*) from jsonb_array_elements(v_l) e(v) where (e.v ->> 'still')::boolean or coalesce(e.v ->> 'name', '') = '');
    if v_namen is not null then
      if v_still > 0 then v_namen := v_namen || case when v_still = 1 then 'ein weiteres Dokument' else v_still || ' weitere Dokumente' end; end if;
      v_w := case when cardinality(v_namen) < 2 then v_namen[1] else array_to_string(v_namen[1:cardinality(v_namen) - 1], ', ') || ' und ' || v_namen[cardinality(v_namen)] end;
    end if;
    v_text := 'Die Verwaltung erwartet ' || v_n || ' Dokumente' || coalesce(': ' || v_w, '') || '. Bitte in deiner Personalakte hochladen.';
  end if;
  r := public.e6_glocke_setzen('ma:' || p_ma, 'dokument-angefordert:' || p_ma || ':' || (v_l -> 0 ->> 'typ'), 'dokument_angefordert', 'wichtig', 'Dokument angefordert', v_text, '{"view":"konto"}'::jsonb,
    case when v_n > 1 then jsonb_build_object('stuecke', (select jsonb_agg(e.v - 'name' - 'still' order by e.o) from jsonb_array_elements(v_l) with ordinality e(v, o))) else '{}'::jsonb end);
  if coalesce((r ->> 'geschrieben')::int, 0) = 0 then raise exception '%', case when coalesce((r ->> 'empfaenger')::int, 0) = 0 then 'Diese Person hat kein Konto in der App' else 'Die Anforderung wurde nicht zugestellt' end; end if;
  for x in select e.v from jsonb_array_elements(v_l) e(v) loop
    perform public.verlauf_schreiben('dokument_angefordert', 'verwaltung', 'Zwilling', 'system', p_ma, 'vorhanden', 'angefordert', null, null,
      p_spur || jsonb_build_object('mitarbeiterId', p_ma, 'typId', x.v ->> 'typ', 'typName', x.v ->> 'name', 'dokumentId', x.v ->> 'dok'));
  end loop;
end $$;
revoke all on function public.zwilling_rappel_dokumente(text, jsonb, jsonb) from public, anon, authenticated;

create or replace function public.zwilling_rappel_anforderung(p_id text)
returns int language plpgsql volatile security definer set search_path = '' as $$
declare r record; v_zahl int := 0;
begin
  for r in
    update public.team_anforderung_empfaenger e set erinnert_zahl = e.erinnert_zahl + 1, zuletzt_erinnert_am = now()
      from public.team_anforderung a
     where a.id = e.anforderung_id and a.id = p_id and a.zurueckgezogen_am is null and e.status = 'offen' and public.team_ma_konto(e.profil)
       and (e.zuletzt_erinnert_am is null or e.zuletzt_erinnert_am <= now() - interval '10 minutes')
    returning a.id, a.typ, a.frist, e.profil, e.erinnert_zahl
  loop
    perform public.notification_upsert(r.profil, 'team_anforderung', 'wichtig'::public.notification_prioritaet, 'Frist abgelaufen',
      public.team_anforderung_titel(r.typ) || ' · Frist ' || public.team_frist_text(r.frist), jsonb_build_object('team', 'fuer_dich', 'anforderung', r.id),
      'anf:' || r.id || ':e' || r.erinnert_zahl || ':' || r.profil::text, null);
    insert into public.team_anforderung_verlauf (anforderung_id, profil, aktion, zahl) values (r.id, null, 'erinnert', r.erinnert_zahl);   -- profil null = der Server
    v_zahl := v_zahl + 1;
  end loop;
  return v_zahl;
end $$;
revoke all on function public.zwilling_rappel_anforderung(text) from public, anon, authenticated;

create or replace function public.zwilling_server_rappel(p_jetzt timestamptz default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_jetzt timestamptz := coalesce(p_jetzt, now());
  v_std int := extract(hour from coalesce(p_jetzt, now()) at time zone 'Europe/Berlin');
  g record; f record; p record; v_ids uuid[]; v_l jsonb; v_w int; v_erg jsonb; v_n int;
  v_neu int := 0; v_ok int := 0; v_weg int := 0; v_fehler int := 0; v_wartet int := 0; v_unlesbar jsonb := '{}'::jsonb;
begin
  if not public.zwilling_blockaden_schalter('vernetzung:server_rappel_1225') or not public.vernetzung_ausfuehrer_an() or not public.zwilling_blockaden_schalter('zwilling:plafonds_1223') then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if v_std < 7 or v_std >= 21 then return jsonb_build_object('lauf', 'nacht'); end if;
  if not pg_try_advisory_xact_lock(hashtext('zwilling_server_rappel')) then return jsonb_build_object('lauf', 'laeuft'); end if;

  for g in select * from (values ('vw.nachweisAblauf.dokumentAnfordern', 'verw', array['dok', 'stufe']),
                                 ('pl.anforderungen.anforderungStellen.anforderungErinnern', 'plan', array['anforderung'])) q(geste, dom, gleich) loop
    continue when not public.vernetzung_wirkung_an(g.dom) or public.stufe4_bereich_haelt(g.dom);
    begin   -- une source illisible se nomme ; l'autre geste passe
      create temporary table if not exists pg_temp.zw_rappel (schluessel text, ablauf text, schritt text, entwurf jsonb, deckel int) on commit drop;
      delete from pg_temp.zw_rappel;
      insert into pg_temp.zw_rappel select x.schluessel, x.ablauf, x.schritt, x.entwurf, x.deckel from public.zwilling_rappel_faelle(v_jetzt, g.geste) x;
    exception when others then v_unlesbar := v_unlesbar || jsonb_build_object(g.geste, left(sqlerrm, 200)); continue; end;

    -- a. les ordres dus : une personne (ou une demande) à la fois
    for p in select coalesce(a.entwurf ->> 'ma', a.entwurf ->> 'anforderung') wer from public.zwilling_auftraege a
              where a.geste = g.geste and a.schluessel not like 'v2dossier:%' and (a.status = 'faellig' or (a.status = 'einspruch_frist' and a.stufe = 4 and a.einspruch_bis <= v_jetzt))
              group by 1 having coalesce(a.entwurf ->> 'ma', a.entwurf ->> 'anforderung') is not null order by min(a.erstellt_am) limit 200
    loop
      v_ids := '{}'; v_l := '[]'::jsonb;
      for f in select a.* from public.zwilling_auftraege a
                where a.geste = g.geste and coalesce(a.entwurf ->> 'ma', a.entwurf ->> 'anforderung') = p.wer and a.schluessel not like 'v2dossier:%'
                  and (a.status = 'faellig' or (a.status = 'einspruch_frist' and a.stufe = 4 and a.einspruch_bis <= v_jetzt))
                order by a.erstellt_am for update skip locked
      loop
        if to_jsonb(f) ->> 'gehalten_am' is not null or coalesce(f.reserviert_bis > clock_timestamp(), false) or f.reserviert_mal > 0   -- un appareil l'a déjà commencé : une personne regarde
           or coalesce((public.vernetzung_stufe(f.ablauf, f.schritt, null, g.dom, null, 0) ->> 'wirksam')::int, 0) < f.stufe then v_wartet := v_wartet + 1; continue; end if;
        if not exists (select 1 from pg_temp.zw_rappel z where not exists (select 1 from unnest(g.gleich) k where z.entwurf ->> k is distinct from f.entwurf ->> k)) then
          v_weg := v_weg + 1;
          if f.stufe = 4 and f.ergebnis ->> 'fakt_fehlt_seit' is null then
            update public.zwilling_auftraege a set status = 'faellig', ergebnis = coalesce(a.ergebnis, '{}'::jsonb) || jsonb_build_object('fakt_fehlt_seit', v_jetzt) where a.id = f.id;
          end if;
          continue;
        end if;
        if not v_l @> jsonb_build_array(jsonb_build_object('typ', f.entwurf ->> 'typ')) or f.entwurf ->> 'typ' is null then
          v_l := v_l || jsonb_build_array(jsonb_build_object('typ', f.entwurf ->> 'typ', 'dok', f.entwurf ->> 'dok'));
        end if;
        v_ids := v_ids || f.id;
      end loop;
      continue when cardinality(v_ids) = 0;
      begin
        if g.dom = 'verw' then
          perform public.zwilling_rappel_dokumente(p.wer, v_l, jsonb_build_object('auftrag', v_ids[1], 'quelle', 'server'));
        else
          v_n := public.zwilling_rappel_anforderung(p.wer);
        end if;
        update public.zwilling_auftraege a set status = 'ausgefuehrt', ausgefuehrt_am = v_jetzt,
               ergebnis = case when g.dom = 'plan' then jsonb_build_object('erinnert', v_n) else jsonb_build_object('ma', p.wer, 'typ', a.entwurf ->> 'typ') || case when jsonb_array_length(v_l) = 1 then '{"neu":true}'::jsonb else '{}'::jsonb end end
         where a.id = any (v_ids);
        v_ok := v_ok + cardinality(v_ids);
      exception when others then
        v_erg := jsonb_build_object('fehler', 'server', 'text', left(sqlerrm, 200));
        update public.zwilling_auftraege a set status = 'fehler', ausgefuehrt_am = v_jetzt, ergebnis = v_erg where a.id = any (v_ids);
        v_fehler := v_fehler + cardinality(v_ids);
      end;
    end loop;

    -- b. les faits neufs : un ordre par fait, au niveau réglé
    for f in select * from pg_temp.zw_rappel z where not exists (select 1 from public.zwilling_auftraege a where a.schluessel = z.schluessel) and char_length(z.schluessel) <= 300 loop
      if exists (select 1 from public.zwilling_auftraege a where a.geste = g.geste and a.status = 'ausgefuehrt' and a.ausgefuehrt_am = v_jetzt
                    and coalesce(a.entwurf ->> 'dok', a.entwurf ->> 'anforderung') = coalesce(f.entwurf ->> 'dok', f.entwurf ->> 'anforderung')) then continue; end if;   -- réglé dans ce passage
      v_w := least((public.vernetzung_stufe(f.ablauf, f.schritt, null, g.dom, null, 0) ->> 'wirksam')::int, f.deckel, 4);
      if coalesce(v_w, 0) < 2 then continue; end if;
      insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_von)
      values (f.schluessel, g.geste, f.ablauf, f.schritt, f.entwurf, v_w, case v_w when 2 then 'vorschlag' when 3 then 'wartet_ja' else 'einspruch_frist' end, case when v_w = 4 then v_jetzt + interval '24 hours' end, null)
      on conflict (schluessel) do nothing;
      if found then v_neu := v_neu + 1; end if;
    end loop;
  end loop;
  return jsonb_build_object('lauf', 'gelaufen', 'neu', v_neu, 'ausgefuehrt', v_ok, 'fakt_weg', v_weg, 'wartet', v_wartet, 'fehler', v_fehler)
    || case when v_unlesbar = '{}'::jsonb then '{}'::jsonb else jsonb_build_object('unlesbar', v_unlesbar) end;
end $$;
revoke all on function public.zwilling_server_rappel(timestamptz) from public, anon, authenticated;
comment on function public.zwilling_server_rappel(timestamptz) is
  'JUMEAU-2 (25.12.2026) : « Dokument anfordern » et « Überfällige Anforderung erinnern », du fait à la cloche, sans fenêtre ouverte. Clé vernetzung:server_rappel_1225, AUS : rien.';

do $do$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('zwilling-server-rappel', '4-59/15 * * * *', $c$ select public.zwilling_server_rappel(now()) $c$);
  else
    raise notice 'pg_cron absent — job "zwilling-server-rappel" à planifier au staging/prod.';
  end if;
end $do$;
