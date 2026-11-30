-- =============================================================================
-- 20261130198000 · M3 vague 4 G4, 30.11.2026 · point 1 — LES DERNIERS MENEURS SERVEUR SANS GARDE 1064.
--   Interrupteur NEUF, AUS à la pose : read_from["glocke:meneurs_keine_auferstehung_1130"] = "an" (avec 1064).
-- =============================================================================
-- INVENTAIRE (prod, lu le 30.11 ~16:0xZ : toute fonction de public dont le corps insère dans public.notifications
--  ou remet zurueckgezogen_am à null — 20 fonctions) :
--  · déjà gardées par la clé n°1064 (AN en prod) : glocke_senden (20261123190000), notification_upsert (20261124030000),
--    ks_beleg_mahnungen_fuehren et uk_bedarf_fuehren (20261130192000), material_rueckgabe_fuehren, planungsfall_offen_erinnern
--    (20261130197000) ; aufgabe_eskalation_fuehren saute déjà toute ligne retirée (20261130133000) ;
--  · « on conflict do nothing » ou insert simple, aucune résurrection possible : benachrichtige_profil,
--    dokumente_ablauf_pruefen, fuhrpark_fristen_ticken, fuhrpark_glocken_ticken, kv_spiegel_fehler_alarm,
--    l2_fristen_glocken_ticken, l3_klaerung_fristen_ticken, push_probe_anfordern, uebernahme_chat_notif_dateien,
--    unterkunft_kaution_entscheid_melden ;
--  · SANS GARDE, « or n.zurueckgezogen_am is not null » (ou « where n.zurueckgezogen_am is not null ») — CE FICHIER :
--    ① public.e6_glocke_setzen — la porte commune de dix tickers serveur (cron) : dok_ablauf_ma_glocken,
--      uw_faellig_glocken, ln_unterschrift_erinnern, ln_unterschrift_fehlt_erinnern, bestaetigung_erinnern,
--      bestaetigung_einsatzplanung_erinnern, notify_auto_taeglich, push_abo_erinnern, l1_abgelehnt_ohne_ersatz_ticken,
--      aufgabe_eskalation_fuehren ;
--    ② public.uk_fristen_glocken (cron « unterkunft-fristen-glocken ») ;
--    ③ public.ks_schaetz_glocken_fuehren (edge ks-schaetz-waechter ; « une fois par dépassement » : seule une ligne
--      RETIRÉE repart — sous la garde, seulement si son contenu a changé, comme glocke_senden pour le navigateur).
--  · hors champ : glocke_uebernehmen (outil de reprise KV → table, appelé à la main seulement : aucun cron, aucune
--    fonction ne l'appelle ; EXECUTE service_role seul) — décision laissée ouverte (rapport G4).
-- LE GESTE (le modèle exact de planungsfall_offen_erinnern, 20261130197000) : dans le « do update … where » de l'upsert,
--  « or n.zurueckgezogen_am is not null » devient « or (n.zurueckgezogen_am is not null and not v_1064) ». Une ligne
--  retirée dont le contenu (typ, prioritaet, titel, text, ziel, daten, deadline) n'a pas changé RESTE retirée (comptée
--  « unveraendert » par e6 et uk) ; un contenu changé repart comme avant. Rien d'autre ne change.
-- POURQUOI UN INTERRUPTEUR NEUF (et pas la clé 1064 seule, comme 192000) : l'effet nul n'est pas mesurable pour
--  e6_glocke_setzen sans lire des absences (bestaetigung_erinnern et _einsatzplanung_ lisent state:antraege — interdit
--  à ce lot). Et un cas légitime existe : une semaine RENVOYÉE retire l'Erinnerung d'étage 1 (created_at < gesendet),
--  puis la repose À L'IDENTIQUE sous le même id le lendemain ; sous la garde elle resterait retirée (l'étage 2 vient
--  toujours, sous un autre id). À trancher avant l'allumage (fiche).
--  v_1064 = read_from["glocke:keine_auferstehung_1064"] = "an" ET read_from["glocke:meneurs_keine_auferstehung_1130"] = "an".
--  AUS (clé absente) : octet pour octet le comportement d'avant.
-- MESURE PROD (30.11 ~16:1xZ, lecture seule, agrégats) : uk_fristen_soll 0 ligne ; kraftstoff_ueber_schaetzung 0 ligne ;
--  dok_ablauf_ma_soll 13 lignes dont 0 retirée au contenu identique ; uw_faellig_soll 0 ; notify_auto_taeglich_soll 20
--  (ids datés du jour) ; aufgabe_eskalation_soll 0. Familles retirées en table : best_ep 150 (108 sur 14 j),
--  best_erinnern 23 (16), notify_auto 470, push_fehlt 144 (push_abo_erinnern ne rappelle jamais un id déjà posé),
--  aufgabe-eskal 5, l1 0. À LA POSE : aucune écriture (clé absente).
-- DROITS : re-émis à l'identique (SECURITY DEFINER ; search_path public, pg_temp pour e6 et uk, '' pour ks ;
--  revoke public, anon, authenticated ; ks : grant service_role). Commentaires inchangés. Aucun DELETE, aucun DROP.
-- CONTRÔLE AVANT POSE (prod, lecture seule) : select proname, md5(prosrc) from pg_proc where proname in
--  ('e6_glocke_setzen', 'uk_fristen_glocken', 'ks_schaetz_glocken_fuehren');
--  attendu AVANT : f7227874bc54c59371d901ba16900aa6, c768e71639fb795938f983f2dfd1a5e1, 3f92c59b5b47104b659b51fb62dca54f ;
--  APRÈS : e6 d5ca3aa055e8360f4b952b9f837130f0, uk d73b48a18d1ab10b2317544236f58827, ks ecbbda871a28dc0b50c46a8364f6f264. Toute autre valeur avant : NE PAS poser.
-- INVERSE (JAMAIS JOUÉ D'OFFICE) : supabase/rollback/20261130198000_g4_meneurs_garde_1064_inverse.sql.
-- FICHE : docs/schalter/glocke-meneurs-keine-auferstehung-1130.md.
-- BANC : src/__tests__/v4-g4/meneurs-garde-1064-pglite.test.js (G4_OHNE=1 : rouge sans ce fichier).
-- =============================================================================

create or replace function public.e6_glocke_setzen(p_an text, p_quelle text, p_typ text, p_prio text,
  p_titel text, p_text text, p_ziel jsonb, p_daten jsonb)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_emp uuid; v_besitzer uuid; v_id uuid;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_n int := 0;
  v_quelle text := nullif(left(btrim(coalesce(p_quelle, '')), 160), '');
  v_daten jsonb := case when p_daten = '{}'::jsonb then null else p_daten end;
  -- G4 (20261130198000) : n°1064 aux meneurs — une ligne RETIRÉE au contenu identique reste retirée, sous
  -- read_from["glocke:keine_auferstehung_1064"] = "an" ET read_from["glocke:meneurs_keine_auferstehung_1130"] = "an".
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false)
                and coalesce((select c.value ->> 'glocke:meneurs_keine_auferstehung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  perform set_config('josan.intern', 'on', true);
  for v_emp in select public.glocke_empfaenger(p_an) loop
    v_n := v_n + 1;
    v_besitzer := null;
    select x.absender_id into v_besitzer from public.notifications x
     where x.empfaenger_id = v_emp and x.quelle_id = v_quelle;
    if v_besitzer is not null and exists (select 1 from public.profiles p where p.id = v_besitzer and p.role = 'mitarbeiter') then
      v_fremd := v_fremd + 1; continue;                                      -- E1 ② : bleibt stehen
    end if;
    v_id := null;
    insert into public.notifications as n
      (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
    values (v_emp, p_an, left(p_typ, 60), p_prio::public.notification_prioritaet,
            left(coalesce(nullif(btrim(p_titel), ''), 'Benachrichtigung'), 200),
            nullif(left(coalesce(p_text, ''), 2000), ''), p_ziel,
            null, v_daten, v_quelle, null)
    on conflict (empfaenger_id, quelle_id) where quelle_id is not null
    do update set
      an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
      titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
      deadline = excluded.deadline, daten = excluded.daten,
      created_at = now(), gelesen_am = null, bestaetigt_am = null,
      abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
      push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
      push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
    where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
          is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                            excluded.ziel, excluded.daten, excluded.deadline)
       or (n.zurueckgezogen_am is not null and not v_1064)   -- G4 (198000) : n°1064, keine Auferstehung im Gleichen
    returning n.id into v_id;
    if v_id is not null then v_geschr := v_geschr + 1; else v_unver := v_unver + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('empfaenger', v_n, 'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd);
end $$;
revoke all on function public.e6_glocke_setzen(text, text, text, text, text, text, jsonb, jsonb) from public, anon, authenticated;

create or replace function public.uk_fristen_glocken(p_heute date default null)
returns jsonb
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  s record; v_emp uuid; v_besitzer uuid; v_id uuid;
  v_geschr int := 0; v_unver int := 0; v_fremd int := 0; v_ohne int := 0; v_zurueck int := 0; v_n int;
  v_soll text[] := '{}'; v_vor int;
  c_ziel constant jsonb := '{"view": "unterkunft"}';
  -- G4 (20261130198000) : n°1064 aux meneurs — une ligne RETIRÉE au contenu identique reste retirée, sous
  -- read_from["glocke:keine_auferstehung_1064"] = "an" ET read_from["glocke:meneurs_keine_auferstehung_1130"] = "an".
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false)
                and coalesce((select c.value ->> 'glocke:meneurs_keine_auferstehung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  if coalesce((select c.value ->> 'unterkunft:fristen_server' from public.app_config c where c.key = 'read_from'), 'an') = 'aus' then
    return jsonb_build_object('lauf', 'aus');
  end if;
  begin
    perform 1 from public.uk_fristen_soll(p_heute);
  exception when others then
    return jsonb_build_object('lauf', 'quelle_unlesbar', 'grund', left(sqlerrm, 300));   -- n°266 : weder senden noch räumen
  end;
  perform set_config('josan.intern', 'on', true);
  for s in select * from public.uk_fristen_soll(p_heute) loop
    v_soll := v_soll || nullif(left(btrim(s.quelle_id), 160), '');
    v_vor := v_geschr;
    v_n := 0;
    for v_emp in select public.glocke_empfaenger(s.an) loop
      v_n := v_n + 1;
      select x.absender_id into v_besitzer from public.notifications x
       where x.empfaenger_id = v_emp and x.quelle_id = nullif(left(btrim(s.quelle_id), 160), '');
      if v_besitzer is not null and exists (select 1 from public.profiles p where p.id = v_besitzer and p.role = 'mitarbeiter') then
        v_fremd := v_fremd + 1; continue;                                    -- E1 ② : bleibt stehen
      end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, deadline, daten, quelle_id, absender_id)
      -- dieselbe Normalform wie glocke_senden (Titel getrimmt, Text/Kennung gekürzt)
      values (v_emp, s.an, left(s.typ, 60), s.prioritaet::public.notification_prioritaet,
              left(coalesce(nullif(btrim(s.titel), ''), 'Benachrichtigung'), 200),
              nullif(left(coalesce(s.text, ''), 2000), ''), c_ziel,
              null, null, nullif(left(btrim(s.quelle_id), 160), ''), null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        deadline = excluded.deadline, daten = excluded.daten,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      where (n.typ, n.prioritaet, n.titel, n.text, n.ziel, n.daten, n.deadline)
            is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text,
                              excluded.ziel, excluded.daten, excluded.deadline)
         or (n.zurueckgezogen_am is not null and not v_1064)   -- G4 (198000) : n°1064, keine Auferstehung im Gleichen
      returning n.id into v_id;
      if v_id is not null then v_geschr := v_geschr + 1; else v_unver := v_unver + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  -- raeumeAuf je Familie : Präfix + Typen, was nicht im Soll steht
  update public.notifications x set zurueckgezogen_am = now()
   where x.zurueckgezogen_am is null
     and ((x.quelle_id like 'uk-zahlung:%' and x.typ in ('unterkunft_zahlung_faellig', 'unterkunft_zahlung_ueberfaellig'))
       or (x.quelle_id like 'uk-vertrag:%' and x.typ in ('unterkunft_vertrag_ablauf', 'unterkunft_kuendigungsfrist')))
     and not (x.quelle_id = any (v_soll))
     -- FAUTE-A2-sql-18 (U1, 13.11) : une cloche dont l'expéditeur actuel est un MA « bleibt
     -- stehen » à l'émission (E1 ② ci-dessus) ; elle échappe donc AUSSI au retrait.
     and not exists (select 1 from public.profiles p where p.id = x.absender_id and p.role = 'mitarbeiter');
  get diagnostics v_zurueck = row_count;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', coalesce(array_length(v_soll, 1), 0),
    'geschrieben', v_geschr, 'unveraendert', v_unver, 'fremder_absender', v_fremd,
    'ohne_empfaenger', v_ohne, 'zurueckgezogen', v_zurueck);
end $$;
revoke all on function public.uk_fristen_glocken(date) from public, anon, authenticated;

create or replace function public.ks_schaetz_glocken_fuehren(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  g        jsonb;
  w        jsonb;
  e        uuid;
  v_id     uuid;
  v_an     text;
  v_q      text;
  v_pf     text;
  v_prio   text;
  v_emp    uuid[] := '{}';
  v_qs     text[] := '{}';
  v_gesetzt int := 0;
  v_weg    int := 0;
  v_n      int;
  v_verw   int := 0;
  -- G4 (20261130198000) : n°1064 aux meneurs — une ligne RETIRÉE au contenu identique reste retirée, sous
  -- read_from["glocke:keine_auferstehung_1064"] = "an" ET read_from["glocke:meneurs_keine_auferstehung_1130"] = "an".
  v_1064 boolean := coalesce((select c.value ->> 'glocke:keine_auferstehung_1064' = 'an' from public.app_config c where c.key = 'read_from'), false)
                and coalesce((select c.value ->> 'glocke:meneurs_keine_auferstehung_1130' = 'an' from public.app_config c where c.key = 'read_from'), false);
begin
  if not coalesce((select c.value ->> 'kraftstoff:alarm_server' = 'an'
                     from public.app_config c where c.key = 'read_from'), false) then
    return pg_catalog.jsonb_build_object('aus', true);
  end if;
  if p is null or pg_catalog.jsonb_typeof(p) <> 'object'
     or pg_catalog.jsonb_typeof(p -> 'jeWoche') <> 'array' then
    return pg_catalog.jsonb_build_object('fehler', 'jeWoche fehlt');
  end if;
  perform pg_catalog.set_config('josan.intern', 'on', true);

  for g in select x from pg_catalog.jsonb_array_elements(
             case when pg_catalog.jsonb_typeof(p -> 'lot') = 'array' then p -> 'lot' else '[]'::jsonb end) x
  loop
    v_q  := pg_catalog.btrim(coalesce(g ->> 'id', ''));
    v_an := pg_catalog.btrim(coalesce(g ->> 'an', ''));
    if v_q not like 'ks-schaetzung:%' or v_an = ''
       or coalesce(g ->> 'typ', '') <> 'kraftstoff_ueber_schaetzung' then
      v_verw := v_verw + 1;
      continue;
    end if;
    -- même lecture de la priorité que glocke_senden (« warnung » → info)
    v_prio := case pg_catalog.lower(pg_catalog.btrim(coalesce(g ->> 'prioritaet', '')))
                when 'kritisch' then 'kritisch' when 'wichtig' then 'wichtig'
                when 'hoch' then 'wichtig' else 'info' end;
    for e in select * from public.glocke_empfaenger(v_an) loop
      v_emp := v_emp || e; v_qs := v_qs || v_q;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, v_an, 'kraftstoff_ueber_schaetzung', v_prio::public.notification_prioritaet,
              left(coalesce(nullif(pg_catalog.btrim(coalesce(g ->> 'titel', '')), ''), 'Benachrichtigung'), 200),
              nullif(left(coalesce(g ->> 'text', ''), 2000), ''),
              case when pg_catalog.jsonb_typeof(g -> 'ziel') = 'object' then g -> 'ziel' end,
              left(v_q, 160), null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null
      do update set
        an = excluded.an, typ = excluded.typ, prioritaet = excluded.prioritaet,
        titel = excluded.titel, text = excluded.text, ziel = excluded.ziel,
        created_at = now(), gelesen_am = null, bestaetigt_am = null,
        abgelehnt_am = null, ablehnung_grund = null, zurueckgezogen_am = null,
        push_gesendet_am = null, push_ergebnis = null, push_versuche = 0,
        push_naechster_versuch = null, push_beansprucht_bis = null, push_rest = null
      -- UNE FOIS PAR DÉPASSEMENT : seule une cloche RETIRÉE repart.
      where n.zurueckgezogen_am is not null
        and (not v_1064 or (n.typ, n.prioritaet, n.titel, n.text, n.ziel)   -- G4 (198000) : n°1064, keine Auferstehung im Gleichen
                           is distinct from (excluded.typ, excluded.prioritaet, excluded.titel, excluded.text, excluded.ziel))
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
      v_id := null;
    end loop;
  end loop;

  for w in select x from pg_catalog.jsonb_array_elements(p -> 'jeWoche') x loop
    v_pf := coalesce(w ->> 'praefix', '');
    if v_pf not like 'ks-schaetzung:%:' then
      v_verw := v_verw + 1;
      continue;
    end if;
    update public.notifications n
       set zurueckgezogen_am = now()
     where n.typ = 'kraftstoff_ueber_schaetzung'
       and left(n.quelle_id, length(v_pf)) = v_pf
       and n.zurueckgezogen_am is null
       and not exists (select 1 from unnest(v_emp, v_qs) s(empfaenger, quelle)
                        where s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id);
    get diagnostics v_n = row_count;
    v_weg := v_weg + v_n;
  end loop;

  return pg_catalog.jsonb_build_object('gesetzt', v_gesetzt, 'zurueckgezogen', v_weg, 'verworfen', v_verw);
end $$;
revoke execute on function public.ks_schaetz_glocken_fuehren(jsonb) from public, anon, authenticated;
grant execute on function public.ks_schaetz_glocken_fuehren(jsonb) to service_role;
