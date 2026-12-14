-- =============================================================================
-- 20261213200500 · Z1 LOT N3 (13.12.2026) — LE 1er RAPPEL TANKBELEG (J+3) COMPTE AUSSI AU SERVEUR.
-- =============================================================================
-- CONSTAT (banc du circuit e) : le rappel J+3 du Tankbeleg manquant partait en « normal », rangé « info » : il ne comptait
--  dans aucun badge. Le client passe J+3 en « wichtig » sous fix:ks_glocken_badge_1213 ; ici la règle serveur
--  (_ks_beleg_mahnungen_soll, corps de 20261130161000) dit la même chose — sinon le passage serveur rabaisserait la cloche.
-- CE QUI CHANGE, et rien d'autre : ① la ligne o_prio (étage 3) de _ks_beleg_mahnungen_soll lit la clé ; ② la priorité de
--  la cloche « Tankbeleg eingereicht » de la RPC tankbeleg_einreichen (mode tables) lit la même clé. Clé AUS = le corps d'hier dans ses effets.
--  Aucun délai, texte, id ni destinataire ne bouge ; aucune paie (les Lohnabzüge du Kraftstoff ne sont pas lus ici).
-- Pas de garde qui lève (un monde de banc peut rejouer 20261130161000 après ; sans sa forme, le ① est sauté). INVERSE :
--  supabase/rollback/20261213200500_n3_ks_badge_inverse.sql (le corps de 20261130161000, à l'octet).
-- Fiche : docs/schalter/fix-ks-glocken-badge-1213.md · Banc : src/__tests__/n3-circuits-1213/e-kraftstoff-n3-pglite.test.js
-- =============================================================================

-- Garde sans levée : le corps n'est posé que sur la forme de 20261130161000 (colonne o_daten). Un monde de banc qui
-- n'a pas posé 161000 garde son corps d'avant (sinon « cannot change return type »).
do $n3ks$
begin
  if coalesce(pg_catalog.pg_get_function_result(to_regprocedure('public._ks_beleg_mahnungen_soll(jsonb,timestamptz)')), '') like '%o_daten%' then
    execute $def$
create or replace function public._ks_beleg_mahnungen_soll(p_s jsonb, p_jetzt timestamptz default now())
returns table (o_an text, o_quelle text, o_prio text, o_titel text, o_text text, o_ziel jsonb, o_daten jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_n3 boolean := coalesce((select c.value ->> 'fix:ks_glocken_badge_1213' = 'an' from public.app_config c where c.key = 'read_from'), false);   -- Z1 N3 (13.12)
  a        jsonb;
  tx       jsonb;
  b        jsonb;
  v_tag    text;
  v_heute  text := to_char(p_jetzt at time zone 'Europe/Berlin', 'YYYY-MM-DD');
  v_m      text[];
  v_geld   numeric;
  v_ab     timestamptz;
  v_tage   int;
  v_stufe  int;
  v_key    text;
  v_seit   text;
  v_wahr   boolean;
  v_voll   boolean;   -- L6 v2 : k3Hinweise.js#belegVollVerrechnet
  v_ga     numeric;
  v_gg     numeric;
  v_abl    jsonb;     -- L6 v2 : le dernier refus du Beleg (kraftstoff:beleg_ablehnen)
  v_daten  jsonb;
  -- JS : une valeur « vraie » (true, nombre ≠ 0, chaîne non vide, objet, liste)
  liste    jsonb := case when jsonb_typeof(p_s -> 'anfragen') = 'array' then p_s -> 'anfragen' else '[]'::jsonb end;
  txs      jsonb := case when jsonb_typeof(p_s -> 'transaktionen') = 'array' then p_s -> 'transaktionen' else '[]'::jsonb end;
  bls      jsonb := case when jsonb_typeof(p_s -> 'belege') = 'array' then p_s -> 'belege' else '[]'::jsonb end;
  rzs      jsonb := case when jsonb_typeof(p_s -> 'rueckzahlungen') = 'array' then p_s -> 'rueckzahlungen' else '[]'::jsonb end;
begin
  for a in select x from jsonb_array_elements(liste) x where jsonb_typeof(x) = 'object' loop
    -- la transaktion de la demande : la DERNIÈRE de la liste (Map : le dernier gagne)
    select t into tx from jsonb_array_elements(txs) with ordinality z(t, n)
     where jsonb_typeof(t) = 'object' and (t ->> 'anfrageId') = (a ->> 'id')
     order by n desc limit 1;
    if tx is null then continue; end if;
    -- belegNochNichtFaellig : la Schicht est APRÈS aujourd'hui (Berlin)
    v_tag := btrim(coalesce(a #>> '{schichtInfo,datum}', ''));
    if v_tag ~ '^\d{4}-\d{2}-\d{2}' then
      v_tag := left(v_tag, 10);
    else
      v_m := regexp_match(v_tag, '^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)');
      v_tag := case when v_m is null then ''
                    else (case when length(v_m[3]) = 2 then (2000 + v_m[3]::int)::text else v_m[3] end)
                         || '-' || lpad(v_m[2], 2, '0') || '-' || lpad(v_m[1], 2, '0') end;
    end if;
    if v_tag <> '' and v_tag > v_heute then continue; end if;
    -- un versement de 0,00 € ne demande pas de Beleg ; un montant illisible n'est pas zéro
    v_geld := null;
    begin
      v_geld := case when tx -> 'betrag' is not null and jsonb_typeof(tx -> 'betrag') <> 'null' then (tx ->> 'betrag')::numeric
                     when a -> 'betragFreigegeben' is not null and jsonb_typeof(a -> 'betragFreigegeben') <> 'null' then (a ->> 'betragFreigegeben')::numeric end;
    exception when others then v_geld := null;
    end;
    if v_geld = 0 then continue; end if;
    -- Belegverlust, fehlendes Geld, Rückzahlung ouverte ou soldée : la chasse est close
    v_wahr := false;
    for b in select a -> k from unnest(array['belegVerlust', 'fehlendesGeld']) k loop
      if b is not null and not (b in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)) then v_wahr := true; end if;
    end loop;
    if v_wahr then continue; end if;
    if exists (select 1 from jsonb_array_elements(rzs) r
                where jsonb_typeof(r) = 'object' and (r ->> 'anfrageId') = (a ->> 'id')
                  and (r ->> 'status') in ('offen', 'erledigt')) then continue; end if;
    -- le Beleg de la transaktion (non supprimé, le dernier gagne) ; présent et pas « fehlt » : rien à relancer
    select x into b from jsonb_array_elements(bls) with ordinality z(x, n)
     where jsonb_typeof(x) = 'object' and (x ->> 'transaktionId') = (tx ->> 'id')
       and (x -> 'geloescht' is null or x -> 'geloescht' in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb))
     order by n desc limit 1;
    if b is not null and coalesce(b ->> 'status', '') <> 'fehlt' then continue; end if;
    -- depuis quand : l'envoi de l'argent, sinon le dépôt du Beleg
    v_ab := null;
    begin
      v_ab := nullif(coalesce(nullif(tx ->> 'gesendetAm', ''), nullif(b ->> 'createdAt', '')), '')::timestamptz;
    exception when others then v_ab := null;
    end;
    if v_ab is null then continue; end if;
    v_tage := greatest(0, floor(extract(epoch from (p_jetzt - v_ab)) / 86400)::int);
    v_stufe := case when v_tage >= 14 then 14 when v_tage >= 7 then 7 when v_tage >= 3 then 3 end;
    if v_stufe is null then continue; end if;
    v_key  := 'ks-beleg-mahnung:' || coalesce(nullif(b ->> 'id', ''), a ->> 'id') || ':' || v_stufe;
    v_seit := to_char(v_ab at time zone 'Europe/Berlin', 'DD.MM.YYYY');
    -- L6 v2 (30.11.2026) · parité avec tankbelegMahnungen d'aujourd'hui :
    --  ① mitVollHinweis (KS-08 · 10-K4) : la Freigabe entièrement compensée se dit, sur la relance du MA ;
    v_voll := false;
    if b is not null and coalesce(jsonb_typeof(b -> 'betragAusgezahlt'), 'null') <> 'null'
       and coalesce(jsonb_typeof(b -> 'betragGesendet'), 'null') <> 'null' then
      begin v_ga := round((b ->> 'betragAusgezahlt')::numeric, 2); exception when others then v_ga := 0; end;
      begin v_gg := round((b ->> 'betragGesendet')::numeric, 2); exception when others then v_gg := 0; end;
      v_voll := v_gg = 0 and round(v_ga - v_gg, 2) > 0;
    end if;
    --  ② après un refus, la relance du MÊME Beleg porte la date du refus (daten.abgelehntAm), comme le navigateur.
    v_abl := case when b is not null and jsonb_typeof(b -> 'ablehnungen') = 'array' and jsonb_array_length(b -> 'ablehnungen') > 0
                  then (b -> 'ablehnungen') -> (jsonb_array_length(b -> 'ablehnungen') - 1) end;
    v_daten := case when v_abl is not null and v_abl not in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)
                    then jsonb_build_object('abgelehntAm',
                           case when jsonb_typeof(v_abl) = 'object' and v_abl -> 'am' is not null
                                     and v_abl -> 'am' not in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)
                                then v_abl -> 'am' else 'null'::jsonb end) end;
    if coalesce(a ->> 'maId', '') <> '' then
      o_an := 'ma:' || (a ->> 'maId'); o_quelle := v_key;
      o_prio := case v_stufe when 14 then 'kritisch' when 7 then 'wichtig' else case when v_n3 then 'wichtig' else 'info' end end;   -- Z1 N3 (13.12) : fix:ks_glocken_badge_1213
      o_titel := case v_stufe when 14 then 'Tankbeleg seit zwei Wochen offen' when 7 then 'Tankbeleg seit einer Woche offen' else 'Tankbeleg fehlt noch' end;
      o_text := case v_stufe when 14 then 'Bitte umgehend hochladen oder mit dem Kraftstoff-Manager klären.'
                           when 7 then 'Ohne Beleg kann die Tankfüllung nicht abgerechnet werden.'
                           else 'Bitte lade den Beleg deiner letzten Tankfüllung hoch.' end || ' (offen seit ' || v_seit || ')';
      if v_voll then o_text := o_text || ' Vollständig mit offener Differenz verrechnet — der Tankbeleg ist trotzdem nötig.'; end if;
      o_daten := v_daten;
      o_ziel := '{"tab": "antr", "bereich": "kraftstoff"}'::jsonb;
      return next;
    end if;
    if v_stufe >= 14 then
      o_an := 'dispo:kraftstoff'; o_quelle := v_key || ':kf'; o_prio := 'wichtig';
      o_titel := 'Tankbeleg seit zwei Wochen offen';
      o_text := coalesce(nullif(a ->> 'name', ''), a ->> 'maId') || ': ohne Beleg seit ' || v_seit || ' — bitte klären.';
      o_ziel := '{"view": "fuel"}'::jsonb;
      o_daten := v_daten;
      return next;
    end if;
  end loop;
end $$;
$def$;
    execute 'revoke execute on function public._ks_beleg_mahnungen_soll(jsonb, timestamptz) from public, anon, authenticated, service_role';
  else
    raise notice '20261213200500 (%) : _ks_beleg_mahnungen_soll sans la forme de 20261130161000 — corps laissé tel quel', 'N3';
  end if;
end
$n3ks$;


-- ② MODE TABLES : la RPC tankbeleg_einreichen (corps de 20261111111200, à l'octet sauf une ligne) — la cloche
--  « Tankbeleg eingereicht — bitte prüfen » au rôle kraftstoff passe de info à wichtig sous la même clé (une Prüfung
--  à faire compte au badge). CREATE OR REPLACE garde les droits d'exécution existants. Différence/dette, statut,
--  relance : inchangés.
create or replace function public.tankbeleg_einreichen(p_transaktion_id uuid, p_datei_id uuid, p_beleg_betrag numeric, p_ocr_betrag numeric DEFAULT NULL::numeric, p_request_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  b record;
  v_ma   uuid := public.eigene_mitarbeiter_id();
  v_ev   bigint;
  v_diff numeric(12,2);
  v_neg  numeric(12,2);
begin
  if p_beleg_betrag is null or p_beleg_betrag < 0 then
    raise exception 'Beleg-Betrag fehlt oder ist negativ';
  end if;

  select tb.*, a.mitarbeiter_id, a.id as anfrage_id
    into b
    from public.tankbelege tb
    join public.kraftstoff_transaktionen t on t.id = tb.transaktion_id
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where tb.transaktion_id = p_transaktion_id
    for update of tb;
  if not found then
    raise exception 'Kein Tankbeleg zu Transaktion %', p_transaktion_id;
  end if;

  -- Propriétaire (le MA de l'Anfrage) ou gestionnaire ; le serveur (jwt null)
  -- passe (rejeu de migration §6).
  -- LOT L (11.11.2026) : le serveur = aucun utilisateur (auth.uid() null) ; un
  -- compte sans claim user_role n'est PAS le serveur.
  if (case when coalesce((select c.value ->> 'einreichen_garde_ohne_claim' from public.app_config c
                         where c.key = 'read_from'), '') = 'ein'
             then auth.uid() is not null
             else public.jwt_rolle() is not null end)
     and b.mitarbeiter_id is distinct from v_ma
     and not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Tankbeleg gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag, 'request_id', p_request_id),
      'rpc:tankbeleg_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', b.id, 'status', b.status);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag)
    );
  end if;

  if b.status <> 'fehlt' then
    raise exception 'Tankbeleg bereits eingereicht (Status %)', b.status;
  end if;

  v_diff := round(p_beleg_betrag - b.betrag_gesendet, 2);
  v_neg  := least(v_diff, 0);

  update public.tankbelege
    set datei_id = p_datei_id,
        beleg_betrag = round(p_beleg_betrag, 2),   -- la saisie du MA — l'OCR ne s'applique JAMAIS seul
        ocr_betrag = p_ocr_betrag,
        ocr_status = case when p_ocr_betrag is not null then 'vorschlag'::public.ocr_status end,
        status = 'eingereicht',
        verbucht_differenz = v_neg
    where id = b.id;

  -- Beleg < envoyé : la différence est portée au compte du MA (dette).
  if v_neg < 0 then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (b.mitarbeiter_id, v_neg, 'tankbeleg_differenz', 'tankbelege', b.id, auth.uid());
    perform public.benachrichtige_mitarbeiter(
      b.mitarbeiter_id, 'tankbeleg_differenz', 'wichtig',
      format('Tankbeleg-Differenz: %s €', v_neg),
      format('Beleg %s € < gesendet %s € — die Differenz wird Ihrem Konto belastet.',
             round(p_beleg_betrag, 2), b.betrag_gesendet),
      'tankbelege', b.id
    );
  end if;

  update public.kraftstoff_anfragen set status = 'beleg_erhalten' where id = b.anfrage_id;

  -- Relance terminée (le Beleg est là) ; la Prüfung reste à faire.
  update public.erinnerungen set aktiv = false
    where typ = 'tankbeleg' and ref_tabelle = 'tankbelege' and ref_id = b.id and aktiv;

  perform public.benachrichtige_rolle(
    'kraftstoff', 'tankbeleg_eingereicht', case when coalesce((select c.value ->> 'fix:ks_glocken_badge_1213' = 'an' from public.app_config c where c.key = 'read_from'), false) then 'wichtig'::public.notification_prioritaet else 'info'::public.notification_prioritaet end,   -- Z1 N3 (13.12) : fix:ks_glocken_badge_1213
    'Tankbeleg eingereicht — bitte prüfen',
    format('Beleg %s € (gesendet %s €)%s.', round(p_beleg_betrag, 2), b.betrag_gesendet,
           case when p_ocr_betrag is not null then format(' — OCR-Vorschlag %s €', p_ocr_betrag) else '' end),
    'tankbelege', b.id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'tankbeleg_id', b.id,
    'differenz', v_diff,
    'saldo_belastung', v_neg
  );
end $fn$
;
