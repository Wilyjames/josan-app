-- =============================================================================
-- M3 vague 3 · F1 point 2 (30.11.2026) · C32 / C17 — LES MENEURS SERVEUR NE RESSUSCITENT PLUS UNE CLOCHE RETIRÉE
--  À L'IDENTIQUE (garde 1064).
-- =============================================================================
-- DÉFAUT (réserve 5.1) : public.ks_beleg_mahnungen_fuehren (Tankbeleg-Mahnung) et public.uk_bedarf_fuehren
--  (UK-Bedarf), meneurs serveur depuis la passation 20261130161100 (waechter_uhr.uebernommen), posent leurs
--  cloches par un upsert propre dont la clause « or n.zurueckgezogen_am is not null » fait REVIVRE une ligne retirée
--  au tick suivant (5 min), même au contenu identique : « lu » effacé, push renvoyé. Les autres portes ne le font
--  plus sous read_from["glocke:keine_auferstehung_1064"] = "an" (AN en prod) : glocke_senden (20261123190000),
--  notification_upsert (20261124030000 n°1064b), l'escalade C43 (20261130133000).
-- CORRECTIF PUR (aucun interrupteur nouveau : la garde suit la clé 1064 existante, comme notification_upsert) :
--  avant l'upsert, sous la clé, une ligne (destinataire, quelle_id) RETIRÉE dont le contenu (typ, prioritaet,
--  titel, text, ziel [, daten pour ks]) est identique à celui du soll est SAUTÉE — compteur
--  « bleibt_zurueckgezogen », ajouté au compte rendu seulement quand il n'est pas nul (la forme d'avant reste
--  celle que lisent waechter_uhr.letzte_zahlen et les bancs). Elle reste dans le soll : la sortie ne la retire pas une seconde fois. Un contenu
--  changé (nouvel étage, autre texte) repart comme avant. Clé AUS : comportement inchangé.
--  CORPS DE DÉPART = CORPS PROD, lus le 30.11 : ks_beleg_mahnungen_fuehren md5 prosrc 0a671ee2 (= 20261130161000),
--  uk_bedarf_fuehren md5 prosrc f3b00f0e (= 20261108250800 greffé par 20261113433630 A17). Rien d'autre ne change.
-- EFFET PROD À LA POSE (agrégats lus le 30.11 ~10:00Z) : aucune écriture. tankbeleg_mahnung : 18 lignes actives,
--  54 retirées, soll courant 8 quelles, 0 ligne retirée dans le soll (rien n'est gelé aujourd'hui) ;
--  unterkunft_bedarf_offen : 0 ligne. L'effet porte sur les ticks suivants : une Mahnung retirée qui revient à
--  l'identique reste retirée.
-- DROITS : re-émis à l'identique (SECURITY DEFINER, search_path '' ; revoke all from public, anon, authenticated,
--  service_role : le seul appelant est waechter_uhr_ticken, propriétaire). Aucun DELETE, aucun DROP. Rejouable.
-- ROLLBACK : supabase/rollback/20261130192000_f1_meneurs_keine_auferstehung_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Banc : src/__tests__/v3-f1/meneurs-keine-auferstehung-pglite.test.js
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
  v_bleibt int := 0;   -- F1 (192000) : lignes retirées laissées retirées (contenu identique, 1064)
  v_keine boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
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
      -- F1 (20261130192000) : PAS DE RÉSURRECTION À L'IDENTIQUE, comme notification_upsert et glocke_senden sous
      -- read_from["glocke:keine_auferstehung_1064"] = "an" (20261124030000 n°1064b) et le saut de 20261130133000 :
      -- une ligne RETIRÉE dont le contenu n'a pas changé reste retirée (ni « lu » effacé, ni push renvoyé).
      -- Un contenu CHANGÉ repart, comme avant. La ligne reste dans le soll : la sortie ne la compte pas.
      if v_keine and exists (select 1 from public.notifications x
                              where x.empfaenger_id = e and x.quelle_id = m.o_quelle and x.zurueckgezogen_am is not null
                                and (x.typ, x.prioritaet, x.titel, x.text, x.ziel, x.daten)
                                    is not distinct from ('tankbeleg_mahnung', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_daten)) then
        v_bleibt := v_bleibt + 1; continue;
      end if;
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
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg)
    || case when v_bleibt > 0 then jsonb_build_object('bleibt_zurueckgezogen', v_bleibt) else '{}'::jsonb end;   -- F1 : la forme d'avant tant que rien n'est gelé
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
  v_bleibt  int := 0;   -- F1 (192000) : lignes retirées laissées retirées (contenu identique, 1064)
  v_keine   boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false);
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
      -- F1 (20261130192000) : PAS DE RÉSURRECTION À L'IDENTIQUE (1064, comme notification_upsert et le saut de
      -- 20261130133000) : une ligne RETIRÉE au contenu inchangé reste retirée ; un contenu CHANGÉ repart.
      if v_keine and exists (select 1 from public.notifications x
                              where x.empfaenger_id = e and x.quelle_id = m.o_quelle and x.zurueckgezogen_am is not null
                                and (x.typ, x.prioritaet, x.titel, x.text, x.ziel)
                                    is not distinct from ('unterkunft_bedarf_offen', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel)) then
        v_bleibt := v_bleibt + 1; continue;
      end if;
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
  return jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'wochen', jsonb_array_length(v_wochen))
    || case when v_bleibt > 0 then jsonb_build_object('bleibt_zurueckgezogen', v_bleibt) else '{}'::jsonb end;   -- F1 : la forme d'avant tant que rien n'est gelé
end $function$;

revoke all on function public.ks_beleg_mahnungen_fuehren() from public, anon, authenticated, service_role;
revoke all on function public.uk_bedarf_fuehren() from public, anon, authenticated, service_role;
