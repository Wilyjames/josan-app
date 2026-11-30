-- =============================================================================
-- INVERSE de 20261130192000_f1_meneurs_keine_auferstehung.sql — M3 vague 3 F1, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Remet ks_beleg_mahnungen_fuehren (md5 prosrc 0a671ee2) et uk_bedarf_fuehren (md5 prosrc f3b00f0e) dans leurs corps
-- prod d'avant F1, droits identiques. Aucune cloche n'est touchée. Rejouable.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.ks_beleg_mahnungen_fuehren()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$

declare
  v_roh   text;
  v_s     jsonb;
  v_gesetzt int := 0;
  v_weg   int := 0;
  m       record;
  e       uuid;
  v_id    uuid;
  v_emp   uuid[] := '{}';
  v_q     text[] := '{}';
begin
  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  select s.value into v_roh from public.app_state s where s.key = 'state:fuelreq';
  begin
    v_s := case when v_roh is null or btrim(v_roh) = '' then '{}'::jsonb else v_roh::jsonb end;
  exception when others then
    return jsonb_build_object('fehler', 'state:fuelreq illisible');
  end;
  if jsonb_typeof(v_s) <> 'object' then v_s := '{}'::jsonb; end if;

  for m in select * from public._ks_beleg_mahnungen_soll(v_s, now()) loop
    -- 433630 A17 (14.11.2026) : sous read_from["waechter:glocken_recht"] = "an", une adresse dispo:* ne va qu'aux comptes qui ont kraftstoff.bearbeiten
    for e in select g.k from public.glocke_empfaenger(m.o_an) g(k)
              where not (m.o_an like 'dispo:%'
                         and coalesce((select c.value ->> 'waechter:glocken_recht' = 'an' from public.app_config c where c.key = 'read_from'), false))
                 or public.hat_recht_fuer(g.k, 'kraftstoff.bearbeiten') loop
      v_emp := v_emp || e; v_q := v_q || m.o_quelle;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
      values (e, m.o_an, 'tankbeleg_mahnung', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_daten, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel, daten = excluded.daten,   -- L6 v2 : daten (abgelehntAm), comme glocke_senden
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel, excluded.daten)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      v_id := null;
    end loop;
  end loop;

  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'tankbeleg_mahnung'
     and n.quelle_id like 'ks-beleg-mahnung:%'
     and n.zurueckgezogen_am is null
     and not exists (select 1 from unnest(v_emp, v_q) s(empfaenger, quelle)
                      where s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id);
  get diagnostics v_weg = row_count;
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg);
end $function$;

CREATE OR REPLACE FUNCTION public.uk_bedarf_fuehren()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_heute   date := (now() at time zone 'Europe/Berlin')::date;
  v_index   jsonb;
  v_wochen  jsonb := '[]'::jsonb;
  v_tag     text;
  v_roh     text;
  v_w       jsonb;
  v_mon     date;
  v_sd      jsonb;
  v_zuo     jsonb;
  v_reg     jsonb;
  v_gesetzt int := 0;
  v_weg     int := 0;
  m         record;
  e         uuid;
  v_id      uuid;
  v_emp     uuid[] := '{}';
  v_q       text[] := '{}';
  -- une valeur KV lue sans lever (illisible → null)
  v_lesen   text;
begin
  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  -- plan:index, puis les semaines à venir seulement (BORNE : une semaine finie n'est pas lue)
  -- C.rel-trig (jzqg) : une clé PRÉSENTE dont le JSON est illisible fait sortir AVANT
  -- la règle et le retrait (comme app:stammdaten) ; une clé ABSENTE reste « rien ».
  select s.value into v_roh from public.app_state s where s.key = 'plan:index';
  begin v_index := v_roh::jsonb; exception when others then
    return jsonb_build_object('fehler', 'plan:index illisible', 'wochen', 0); end;
  if jsonb_typeof(v_index) = 'array' then
    for v_tag in select x #>> '{}' from jsonb_array_elements(v_index) x where jsonb_typeof(x) in ('string', 'number') loop
      -- le lundi d'abord, sans déplier la semaine (le JSON entier ne se lit que si elle est à venir)
      select s.value into v_roh from public.app_state s where s.key = 'plan:week:' || v_tag;
      continue when v_roh is null;
      v_mon := null;
      v_mon := public._uk_js_berlin_tag(substring(v_roh from '"monday"\s*:\s*"([^"]*)"'));
      continue when v_mon is not null and v_mon + 6 < v_heute;
      begin v_w := v_roh::jsonb; exception when others then
        return jsonb_build_object('fehler', 'plan:week:' || v_tag || ' illisible', 'wochen', jsonb_array_length(v_wochen)); end;
      continue when jsonb_typeof(v_w) <> 'object';
      v_wochen := v_wochen || jsonb_build_array(v_w);
    end loop;
  end if;
  select s.value into v_lesen from public.app_state s where s.key = 'app:stammdaten';
  begin v_sd := v_lesen::jsonb; exception when others then v_sd := null; end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_zuordnungen';
  begin v_zuo := v_lesen::jsonb -> 'zuordnungen'; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_zuordnungen illisible', 'wochen', jsonb_array_length(v_wochen)); end;
  select s.value into v_lesen from public.app_state s where s.key = 'state:unterkunft_regeln';
  begin v_reg := v_lesen::jsonb; exception when others then
    return jsonb_build_object('fehler', 'state:unterkunft_regeln illisible', 'wochen', jsonb_array_length(v_wochen)); end;
  -- comme UnterkunftWaechter : sans Stammdaten ni Zuordnungen lisibles, on n'émet ni ne retire RIEN
  if jsonb_typeof(v_sd) is distinct from 'object' then
    return jsonb_build_object('fehler', 'app:stammdaten illisible', 'wochen', jsonb_array_length(v_wochen));
  end if;

  for m in select * from public._uk_bedarf_soll(v_wochen, v_sd, v_zuo, case when jsonb_typeof(v_reg) = 'object' then v_reg else '{}'::jsonb end, v_heute) loop
    -- 433630 A17 (14.11.2026) : sous read_from["waechter:glocken_recht"] = "an", une adresse dispo:* ne va qu'aux comptes qui ont schreiben.unterkunft
    for e in select g.k from public.glocke_empfaenger(m.o_an) g(k)
              where not (m.o_an like 'dispo:%'
                         and coalesce((select c.value ->> 'waechter:glocken_recht' = 'an' from public.app_config c where c.key = 'read_from'), false))
                 or public.hat_recht_fuer(g.k, 'schreiben.unterkunft') loop
      v_emp := v_emp || e; v_q := v_q || m.o_quelle;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'unterkunft_bedarf_offen', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel)
         or n.zurueckgezogen_am is not null
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      v_id := null;
    end loop;
  end loop;

  update public.notifications n
     set zurueckgezogen_am = now()
   where n.typ = 'unterkunft_bedarf_offen'
     and n.quelle_id like 'uk-bedarf:%'
     and n.zurueckgezogen_am is null
     and not exists (select 1 from unnest(v_emp, v_q) s(empfaenger, quelle)
                      where s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id);
  get diagnostics v_weg = row_count;
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'wochen', jsonb_array_length(v_wochen));
end $function$;

revoke all on function public.ks_beleg_mahnungen_fuehren() from public, anon, authenticated, service_role;
revoke all on function public.uk_bedarf_fuehren() from public, anon, authenticated, service_role;
