-- =============================================================================
-- 20261128400200_kraftstoff_beleg_teilannahme.sql — M3, 28.11.2026
-- TEILANNAHME D'UN TANKBELEG À PLUSIEURS PIÈCES (décision du coordinateur Q1, 28.11,
-- dans le cadre de la propriétaire : « on doit pouvoir tout refuser ou accepter une
-- partie … c'est ce qui n'est pas comblé qui doit être comblé »).
-- SOUS INTERRUPTEUR AUS : app_config.read_from["kraftstoff:beleg_teilannahme_1128"] = "an".
-- AUS (défaut) : la porte refuse (55000) ; les trois fonctions redéfinies rendent
-- exactement ce qu'elles rendaient (corps de 20261128180000 et 20261111429400, vérifiés
-- identiques à la prod par md5 de pg_get_functiondef / prosrc, 28.11 lecture seule).
--
-- MODÈLE : une Anfrage → une Transaktion → UN Beleg, qui porte plusieurs pièces dont
-- les montants sont additionnés (aucun montant par pièce). Le manager (KM, GF, admin —
-- les droits du refus) coche les pièces acceptées et saisit le montant accepté
-- (> 0, ≤ montant du Beleg) ; les autres sont refusées avec un des 5 motifs.
--
-- CE QUE POSE CE FICHIER
--   ① kraftstoff_beleg_ablehnung.teilannahme (jsonb, NULL pour un refus entier) :
--      { angenommen[], abgelehnt[], betragAngenommen }. datei_ids = les pièces refusées.
--   ② public.kraftstoff_beleg_teilannahme_protokollieren(beleg, angenommen[], betrag,
--      grund, kommentar) : mêmes droits, motif, commentaire, statut, auto-validation,
--      garde de PAIE (55006), rejeu et unicité (une décision par dépôt) que le refus.
--   ③ kraftstoff_beleg_ablehnung_pruefen (trg_13) : tient sous l'une OU l'autre clé ;
--      une entrée `ablehnungen[]` NEUVE qui cite une ligne Teilannahme laisse le Beleg
--      « geprueft », sur les seules pièces acceptées, au montant accepté.
--   ④ kraftstoff_beleg_abl_datei_halten : les pièces refusées sont gardées sous l'une OU
--      l'autre clé.
--   ⑤ kraftstoff_beleg_geldfelder_pruefen (garde W-04, clé kraftstoff.beleg_geldfelder_fest
--      = ein en prod) : le Mitarbeiter peut NACHREICHEN sur un Beleg « geprueft » par
--      Teilannahme tant que le reste est ouvert (belegBetrag < base) — le Beleg repart
--      « eingereicht » (nouvelle Prüfung), les champs du manager restent, et l'écart suit
--      la règle du Nachreichen d'aujourd'hui (jamais plus bas que l'ancien).
--   ⑥ lohndroits_kraftstoff_konto_garde (trg_17, L-D3) : greffe — la Gutschrift du Mitarbeiter (rebooking exact
--      d'un Nachreichen, règle inchangée) est admise aussi sur ce même reste ouvert.
--   La règle de dette (tankbeleg_differenz) ne change pas.
-- CE QUE CE FICHIER NE TOUCHE PAS : aucune table ni fonction Lohn, Urlaub, Abwesenheit,
--   Zeitbefund, Stundenzettel ; aucun rôle, aucun droit.
-- Bancs : src/modules/kraftstoff/__tests__/beleg-teilannahme-pglite.test.js
-- Inverse exact : supabase/rollback/20261128400200_kraftstoff_beleg_teilannahme_inverse.sql
-- Rejouable.
-- =============================================================================

-- ① ---------------------------------------------------------------------------------
alter table public.kraftstoff_beleg_ablehnung add column if not exists teilannahme jsonb;
comment on column public.kraftstoff_beleg_ablehnung.teilannahme is
  '20261128400200 : NULL = refus entier ; sinon Teilannahme { angenommen[], abgelehnt[], betragAngenommen } (clé kraftstoff:beleg_teilannahme_1128).';

-- ② ---------------------------------------------------------------------------------
create or replace function public.kraftstoff_beleg_teilannahme_protokollieren(
  p_beleg_id   text,
  p_angenommen text[],
  p_betrag     numeric,
  p_grund      text,
  p_kommentar  text
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := auth.uid();
  v_rolle   text;
  s         jsonb;
  b         jsonb;
  tx        jsonb;
  an        jsonb;
  v_ma      text;
  v_seit    timestamptz;
  v_verbucht numeric;
  v_basis   numeric;
  v_dateien text[] := '{}';
  v_sha     text[] := '{}';
  v_alt     public.kraftstoff_beleg_ablehnung%rowtype;
  v_id      uuid;
  v_am      timestamptz;
  v_alle    text[] := '{}';
  v_weg     text[] := '{}';
  v_ang     text[] := '{}';
  v_bb      numeric;
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_teilannahme_1128') then
    raise exception using errcode = '55000', message = 'Teilannahme ist nicht eingeschaltet';
  end if;
  if v_uid is null then
    raise exception using errcode = '42501', message = 'Nicht angemeldet';
  end if;
  if not (public.authorize('kraftstoff.bearbeiten') or public.authorize('sonder.vollzugriff')) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung — nur der Kraftstoff-Manager (oder die Leitung) nimmt Tankbelege teilweise an';
  end if;
  select coalesce(nullif(p.drole, ''), p.role::text) into v_rolle from public.profiles p where p.id = v_uid;

  if p_grund is null or p_grund not in ('unleserlich', 'falsche Transaktion', 'Betrag oder Datum passt nicht', 'doppelt', 'Sonstiges') then
    raise exception using errcode = '22023', message = 'Grund ist Pflicht (unleserlich, falsche Transaktion, Betrag oder Datum passt nicht, doppelt, Sonstiges)';
  end if;
  if char_length(btrim(coalesce(p_kommentar, ''))) < 10 then
    raise exception using errcode = '22023', message = 'Kommentar ist Pflicht (mindestens 10 Zeichen)';
  end if;

  begin select value::jsonb into s from public.app_state where key = 'state:fuelreq';
  exception when others then s := null; end;
  if s is null or jsonb_typeof(s) <> 'object' then
    raise exception using errcode = 'P0002', message = 'Tankbeleg nicht gefunden';
  end if;
  select e into b from jsonb_array_elements(case when jsonb_typeof(s -> 'belege') = 'array' then s -> 'belege' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = p_beleg_id
     and coalesce(e ->> 'geloescht', 'false') <> 'true' limit 1;
  if b is null then
    raise exception using errcode = 'P0002', message = 'Tankbeleg nicht gefunden';
  end if;
  if coalesce(b ->> 'status', 'fehlt') <> 'eingereicht' then
    raise exception using errcode = '22023',
      message = 'Nur ein eingereichter, noch nicht geprüfter Tankbeleg kann teilweise angenommen werden (Status ' || coalesce(b ->> 'status', 'fehlt') || ')';
  end if;
  -- les pièces : au moins deux ; les acceptées, une partie propre et non vide de celles du Beleg
  select coalesce(array_agg(distinct x), '{}') into v_alle
    from jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateien') = 'array' and jsonb_array_length(b -> 'dateien') > 0 then b -> 'dateien'
                                        else jsonb_build_array(b ->> 'dateiId') end) x
   where x is not null and x <> '';
  select coalesce(array_agg(distinct x), '{}') into v_ang from unnest(coalesce(p_angenommen, '{}')) x where x is not null and x <> '';
  if cardinality(v_alle) < 2 then
    raise exception using errcode = '22023', message = 'Teilannahme nur für einen Beleg mit mehreren Dateien — sonst „Beleg ablehnen“';
  end if;
  if cardinality(v_ang) = 0 or not (v_ang <@ v_alle) or cardinality(v_ang) >= cardinality(v_alle) then
    raise exception using errcode = '22023', message = 'Angenommene Dateien: mindestens eine, nicht alle, nur Dateien dieses Belegs';
  end if;
  select coalesce(array_agg(x), '{}') into v_weg from unnest(v_alle) x where not (x = any (v_ang));
  begin v_bb := nullif(b ->> 'belegBetrag', '')::numeric; exception when others then v_bb := null; end;
  if p_betrag is null or p_betrag = 'NaN'::numeric or p_betrag <= 0 or v_bb is null or p_betrag > v_bb then
    raise exception using errcode = '22023', message = 'Angenommener Betrag ist Pflicht (größer als 0, höchstens der Betrag des Belegs)';
  end if;
  select e into tx from jsonb_array_elements(case when jsonb_typeof(s -> 'transaktionen') = 'array' then s -> 'transaktionen' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = b ->> 'transaktionId' limit 1;
  if tx is null then
    raise exception using errcode = '22023', message = 'Tankbeleg ohne Transaktion — Ablehnen nur für Belege einer Kraftstoff-Anfrage';
  end if;
  select e into an from jsonb_array_elements(case when jsonb_typeof(s -> 'anfragen') = 'array' then s -> 'anfragen' else '[]'::jsonb end) e
   where jsonb_typeof(e) = 'object' and e ->> 'id' = tx ->> 'anfrageId' limit 1;
  v_ma := coalesce(nullif(tx ->> 'maId', ''), nullif(an ->> 'maId', ''));
  if v_ma is null then
    raise exception using errcode = 'P0002', message = 'Mitarbeiter der Transaktion nicht gefunden';
  end if;
  if public.kraftstoff_beleg_abl_ist_eigen(v_ma, public.kraftstoff_beleg_abl_eigene_ids()) then
    raise exception using errcode = '42501',
      message = 'Eigene Tankbelege lehnt nicht der Kraftstoff-Manager ab — das macht eine andere Person';
  end if;

  -- le même dépôt déjà refusé : le rejeu du même auteur rend sa ligne, sinon 23505
  select * into v_alt from public.kraftstoff_beleg_ablehnung
   where beleg_id = p_beleg_id and beleg_eingereicht_am = coalesce(b ->> 'createdAt', '') limit 1;
  if found then
    if v_alt.akteur = v_uid and v_alt.grund = p_grund and v_alt.kommentar = btrim(p_kommentar) then
      if v_alt.teilannahme is not null and v_alt.teilannahme -> 'angenommen' @> to_jsonb(v_ang) and to_jsonb(v_ang) @> (v_alt.teilannahme -> 'angenommen')
         and abs((v_alt.teilannahme ->> 'betragAngenommen')::numeric - round(p_betrag, 2)) <= 0.005 then
        return jsonb_build_object('id', v_alt.id, 'am', v_alt.am, 'mitarbeiterId', v_alt.mitarbeiter_id, 'rolle', v_alt.akteur_rolle,
                                  'grund', v_alt.grund, 'verbuchtDifferenz', v_alt.verbucht_differenz, 'teilannahme', v_alt.teilannahme, 'schon', true);
      end if;
    end if;
    raise exception using errcode = '23505', message = 'Über diesen Tankbeleg wurde bereits entschieden (abgelehnt oder teilweise angenommen)';
  end if;

  -- PAIE : la différence de ce Beleg est-elle déjà passée dans une retenue ou une Aufrechnung ?
  begin v_basis := coalesce(nullif(b ->> 'betragAusgezahlt', '')::numeric, nullif(b ->> 'betragGesendet', '')::numeric, 0);
  exception when others then v_basis := 0; end;
  begin v_verbucht := coalesce(nullif(b ->> 'verbuchtDifferenz', '')::numeric,
                               least(coalesce(nullif(b ->> 'belegBetrag', '')::numeric, 0) - v_basis, 0));
  exception when others then v_verbucht := 0; end;
  if v_verbucht < 0 then
    v_seit := public.kraftstoff_beleg_abl_ts(b ->> 'createdAt');
    if exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(s -> 'lohnabzuege') = 'array' then s -> 'lohnabzuege' else '[]'::jsonb end) l
          where jsonb_typeof(l) = 'object' and l ->> 'maId' = v_ma and l ->> 'status' in ('vorgeschlagen', 'bestaetigt')
            and (v_seit is null or public.kraftstoff_beleg_abl_ts(coalesce(l ->> 'vorgeschlagenAm', l ->> 'createdAt')) is null
                 or public.kraftstoff_beleg_abl_ts(coalesce(l ->> 'vorgeschlagenAm', l ->> 'createdAt')) >= v_seit))
       or exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(s -> 'bewegungen') = 'array' then s -> 'bewegungen' else '[]'::jsonb end) w
          where jsonb_typeof(w) = 'object' and w ->> 'maId' = v_ma and w ->> 'grund' in ('aufrechnung', 'lohnabzug')
            and (v_seit is null or public.kraftstoff_beleg_abl_ts(w ->> 'createdAt') is null
                 or public.kraftstoff_beleg_abl_ts(w ->> 'createdAt') >= v_seit)) then
      raise exception using errcode = '55006',
        message = 'Die Differenz dieses Belegs ist bereits in einem Lohnabzug oder einer Aufrechnung — Ablehnen erst nach Klärung mit der Lohnbuchhaltung';
    end if;
  end if;

  v_dateien := v_weg;   -- au protocole : les pièces NON retenues (gardées par trg_13_datei_beleg_ablehnung)
  select coalesce(array_agg(x), '{}') into v_sha
    from jsonb_array_elements_text(case when jsonb_typeof(b -> 'dateienSha256') = 'array' then b -> 'dateienSha256' else '[]'::jsonb end) x
   where x is not null and x <> '';

  insert into public.kraftstoff_beleg_ablehnung (
    akteur, akteur_rolle, mitarbeiter_id, transaktion_id, beleg_id, beleg_eingereicht_am, grund, kommentar,
    datei_ids, sha256, beleg_betrag, verbucht_differenz, vorher, teilannahme)
  values (
    v_uid, v_rolle, v_ma, b ->> 'transaktionId', p_beleg_id, coalesce(b ->> 'createdAt', ''), p_grund, btrim(p_kommentar),
    v_dateien, v_sha,
    case when nullif(b ->> 'belegBetrag', '') ~ '^-?[0-9]+(\.[0-9]+)?$' then (b ->> 'belegBetrag')::numeric end,
    v_verbucht, b, jsonb_build_object('angenommen', to_jsonb(v_ang), 'abgelehnt', to_jsonb(v_weg), 'betragAngenommen', round(p_betrag, 2)))
  returning id, am into v_id, v_am;

  return jsonb_build_object('id', v_id, 'am', v_am, 'mitarbeiterId', v_ma, 'rolle', v_rolle, 'grund', p_grund,
                            'verbuchtDifferenz', v_verbucht, 'teilannahme', jsonb_build_object('angenommen', to_jsonb(v_ang), 'abgelehnt', to_jsonb(v_weg), 'betragAngenommen', round(p_betrag, 2)), 'schon', false);
end
$$;
revoke all on function public.kraftstoff_beleg_teilannahme_protokollieren(text, text[], numeric, text, text) from public, anon;
grant execute on function public.kraftstoff_beleg_teilannahme_protokollieren(text, text[], numeric, text, text) to authenticated;

-- ③ la garde de state:fuelreq (corps de 20261128180000, deux changements marqués 20261128400200) ----------
create or replace function public.kraftstoff_beleg_ablehnung_pruefen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  neu jsonb; alt jsonb := null;
  a jsonb; r jsonb; e jsonb; ab jsonb; v_ok boolean;
begin
  if not (public.app_state_schalter_an('kraftstoff:beleg_ablehnen')
          or public.app_state_schalter_an('kraftstoff:beleg_teilannahme_1128')) then return new; end if;   -- 20261128400200 : la garde tient aussi sous la seule clé Teilannahme
  begin neu := new.value::jsonb; exception when others then return new; end;
  if neu is null or jsonb_typeof(neu) <> 'object' then return new; end if;
  begin select value::jsonb into alt from public.app_state where key = new.key;
  exception when others then alt := null; end;

  -- (1) une Ablehnung en place ne s'efface ni ne change ; son Beleg ne disparaît pas
  if alt is not null and jsonb_typeof(alt) = 'object' and jsonb_typeof(alt -> 'belege') = 'array' then
    for a in select x from jsonb_array_elements(alt -> 'belege') x
              where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'ablehnungen') = 'array'
                and jsonb_array_length(x -> 'ablehnungen') > 0 loop
      r := null;
      select x into r from jsonb_array_elements(case when jsonb_typeof(neu -> 'belege') = 'array' then neu -> 'belege' else '[]'::jsonb end) x
       where jsonb_typeof(x) = 'object' and x ->> 'id' = a ->> 'id' limit 1;
      if r is null then
        raise exception using errcode = 'check_violation',
          message = 'Abgelehnter Tankbeleg bleibt erhalten (wird nie gelöscht)', detail = coalesce(a ->> 'id', '?');
      end if;
      for e in select z from jsonb_array_elements(a -> 'ablehnungen') z loop
        if not exists (select 1 from jsonb_array_elements(case when jsonb_typeof(r -> 'ablehnungen') = 'array' then r -> 'ablehnungen' else '[]'::jsonb end) y
                        where y = e) then
          raise exception using errcode = 'check_violation',
            message = 'Ablehnung eines Tankbelegs wird nie geändert oder entfernt', detail = coalesce(e ->> 'protokollId', '?');
        end if;
      end loop;
    end loop;
  end if;

  -- (2) une Ablehnung NOUVELLE cite sa ligne du protocole et laisse le Beleg « fehlt »
  if jsonb_typeof(neu -> 'belege') = 'array' then
    for r in select x from jsonb_array_elements(neu -> 'belege') x
              where jsonb_typeof(x) = 'object' and jsonb_typeof(x -> 'ablehnungen') = 'array'
                and jsonb_array_length(x -> 'ablehnungen') > 0 loop
      a := null;
      if alt is not null and jsonb_typeof(alt -> 'belege') = 'array' then
        select x into a from jsonb_array_elements(alt -> 'belege') x
         where jsonb_typeof(x) = 'object' and x ->> 'id' = r ->> 'id' limit 1;
      end if;
      for e in select z from jsonb_array_elements(r -> 'ablehnungen') z loop
        if a is not null and jsonb_typeof(a -> 'ablehnungen') = 'array'
           and exists (select 1 from jsonb_array_elements(a -> 'ablehnungen') y where y = e) then
          continue;
        end if;
        select exists (
          select 1 from public.kraftstoff_beleg_ablehnung p
           where p.id::text = e ->> 'protokollId'
             and p.beleg_id = r ->> 'id'
             and p.transaktion_id = r ->> 'transaktionId'
             and p.grund = e ->> 'grund'
             and (auth.uid() is null or p.akteur = auth.uid())
             and a is not null and a ->> 'status' = 'eingereicht'
             and coalesce(a ->> 'createdAt', '') = p.beleg_eingereicht_am
             and ((p.teilannahme is null and coalesce(r ->> 'status', '') = 'fehlt')
                  -- 20261128400200 : une Teilannahme laisse le Beleg « geprueft », sur les SEULES pièces acceptées, au montant accepté
                  or (p.teilannahme is not null and public.app_state_schalter_an('kraftstoff:beleg_teilannahme_1128')
                      and coalesce(r ->> 'status', '') = 'geprueft'
                      and jsonb_typeof(r -> 'dateien') = 'array'
                      and (r -> 'dateien') @> (p.teilannahme -> 'angenommen') and (p.teilannahme -> 'angenommen') @> (r -> 'dateien')
                      and abs(coalesce(public.tankbeleg_doppel_zahl(r -> 'belegBetrag'), -1) - (p.teilannahme ->> 'betragAngenommen')::numeric) <= 0.005))) into v_ok;
        if not coalesce(v_ok, false) then
          raise exception using errcode = 'check_violation',
            message = 'Abgelehnter Tankbeleg ohne Protokolleintrag — bitte über „Beleg ablehnen“',
            detail = coalesce(r ->> 'id', '?');
        end if;
      end loop;
    end loop;
  end if;
  return new;
end
$$;

-- ④ les pièces d'un Beleg refusé (corps de 20261128180000, un changement marqué) ------------------------
create or replace function public.kraftstoff_beleg_abl_datei_halten()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key text := case when tg_op = 'DELETE' then old.key else new.key end;
  v_id  text := regexp_replace(v_key, '^(demo:)?file:', '');
begin
  if not (public.app_state_schalter_an('kraftstoff:beleg_ablehnen')
          or public.app_state_schalter_an('kraftstoff:beleg_teilannahme_1128')) then   -- 20261128400200
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if exists (select 1 from public.kraftstoff_beleg_ablehnung p where v_id = any (p.datei_ids)) then
    if tg_op = 'DELETE' then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines abgelehnten Tankbelegs wird nie gelöscht', detail = v_key;
    end if;
    if tg_op = 'UPDATE' and new.value is distinct from old.value then
      raise exception using errcode = 'check_violation',
        message = 'Datei eines abgelehnten Tankbelegs wird nie überschrieben', detail = v_key;
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end
$$;

-- ⑤ (aide) : ce Nachreichen sur un Beleg « geprueft » est-il celui du reste ouvert d'une Teilannahme ?
create or replace function public.kraftstoff_beleg_teil_nachreichen(p_ob jsonb, p_nb jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  l jsonb; v_basis numeric; v_alt numeric; v_neu numeric;
begin
  if not public.app_state_schalter_an('kraftstoff:beleg_teilannahme_1128') then return false; end if;
  if coalesce(p_ob ->> 'status', '') <> 'geprueft' or coalesce(p_nb ->> 'status', '') <> 'eingereicht' then return false; end if;
  if jsonb_typeof(p_ob -> 'ablehnungen') is distinct from 'array' or jsonb_array_length(p_ob -> 'ablehnungen') = 0 then return false; end if;
  l := (p_ob -> 'ablehnungen') -> (jsonb_array_length(p_ob -> 'ablehnungen') - 1);
  if not exists (select 1 from public.kraftstoff_beleg_ablehnung p
                  where p.id::text = l ->> 'protokollId' and p.beleg_id = p_ob ->> 'id' and p.teilannahme is not null) then
    return false;
  end if;
  v_basis := coalesce(public.tankbeleg_doppel_zahl(p_ob -> 'betragAusgezahlt'), public.tankbeleg_doppel_zahl(p_ob -> 'betragGesendet'), 0);
  v_alt := coalesce(public.tankbeleg_doppel_zahl(p_ob -> 'belegBetrag'), 0);
  v_neu := coalesce(public.tankbeleg_doppel_zahl(p_nb -> 'belegBetrag'), 0);
  return v_alt < v_basis - 0.005 and v_neu > v_alt + 0.005;
end
$$;
revoke all on function public.kraftstoff_beleg_teil_nachreichen(jsonb, jsonb) from public, anon, authenticated;

-- ⑤ la garde W-04 (corps de 20261111429400, un changement marqué) ; attributs et droits inchangés --------
create or replace function public.kraftstoff_beleg_geldfelder_pruefen(p_alt jsonb, p_neu jsonb)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  c_msg constant text := 'Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felder der Prüfung setzt nur die Kraftstoff-Verwaltung';
  -- die Felder des Kraftstoff-Managers (kraftstoff/repository.js, siehe Kopf)
  c_km constant text[] := array['betragGesendet', 'betragAusgezahlt', 'geprueftVon', 'geprueftAm',
    'differenzGesperrt', 'erinnerungsStufe', 'letzteErinnerungAm', 'erinnerungRufId', 'erinnerungRufIds',
    'revisionen', 'geloescht', 'deletedAt', 'geloeschtVon', 'loeschGrund', 'wiederhergestelltAm',
    'wiederhergestelltVon', 'dateiPapierkorb', 'dateiGeloescht'];
  nb jsonb; ob jsonb; t jsonb; a jsonb; f text;
  v_basis numeric; v_ges numeric; v_soll numeric; v_verb numeric; v_alt_verb numeric; v_bw numeric;
begin
  if not public.kraftstoff_beleg_geldfelder_fest_an() then return; end if;
  if not public.app_state_ma_sitzung() then return; end if;
  if p_neu is null or jsonb_typeof(p_neu -> 'belege') is distinct from 'array' then return; end if;
  for nb in select x from jsonb_array_elements(p_neu -> 'belege') x where jsonb_typeof(x) = 'object' loop
    ob := null;
    if jsonb_typeof(p_alt -> 'belege') = 'array' then
      select y into ob from jsonb_array_elements(p_alt -> 'belege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = nb ->> 'id' limit 1;
    end if;
    if ob is not null and ob = nb then continue; end if;

    if ob is not null and coalesce(ob ->> 'status', '') <> 'fehlt' then
      -- ① ein bestehender Beleg
      if coalesce(ob ->> 'status', '') <> 'eingereicht'
         and not public.kraftstoff_beleg_teil_nachreichen(ob, nb) then   -- 20261128400200 : le reste ouvert d'une Teilannahme se nachreicht après la Prüfung
        raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : status ' || coalesce(ob ->> 'status', '');
      end if;
      foreach f in array c_km loop
        if (nb -> f) is distinct from (ob -> f) then
          raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : ' || f;
        end if;
      end loop;
      if (nb -> 'verbuchtDifferenz') is distinct from (ob -> 'verbuchtDifferenz') then
        v_basis := coalesce(public.tankbeleg_doppel_zahl(ob -> 'betragAusgezahlt'), public.tankbeleg_doppel_zahl(ob -> 'betragGesendet'), 0);
        v_alt_verb := coalesce(public.tankbeleg_doppel_zahl(ob -> 'verbuchtDifferenz'),
                               least(round(coalesce(public.tankbeleg_doppel_zahl(ob -> 'belegBetrag'), 0) - v_basis, 2), 0));
        v_soll := least(round(coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0) - v_basis, 2), 0);
        v_verb := public.tankbeleg_doppel_zahl(nb -> 'verbuchtDifferenz');
        if v_verb is null or v_verb < v_alt_verb - 0.005
           or (abs(v_verb - v_soll) > 0.005 and abs(v_verb - v_alt_verb) > 0.005) then
          raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : verbuchtDifferenz';
        end if;
      end if;
      continue;
    end if;

    -- ② Einreichen : ein neuer Beleg, oder die Kachel « fehlt »
    t := null; a := null;
    if jsonb_typeof(p_alt -> 'transaktionen') = 'array' then
      select y into t from jsonb_array_elements(p_alt -> 'transaktionen') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = nb ->> 'transaktionId' limit 1;
    end if;
    if t is null then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : Transaktion';
    end if;
    if jsonb_typeof(p_alt -> 'anfragen') = 'array' then
      select y into a from jsonb_array_elements(p_alt -> 'anfragen') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = t ->> 'anfrageId' limit 1;
    end if;
    v_ges := public.tankbeleg_doppel_zahl(t -> 'betrag');
    v_basis := coalesce(round(public.tankbeleg_doppel_zahl(a -> 'betragFreigegeben'), 2), v_ges);
    if (public.tankbeleg_doppel_zahl(nb -> 'betragGesendet') is null) <> (v_ges is null)
       or abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'betragGesendet'), 0) - coalesce(v_ges, 0)) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : betragGesendet';
    end if;
    if (public.tankbeleg_doppel_zahl(nb -> 'betragAusgezahlt') is null) <> (v_basis is null)
       or abs(coalesce(public.tankbeleg_doppel_zahl(nb -> 'betragAusgezahlt'), 0) - coalesce(v_basis, 0)) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : betragAusgezahlt';
    end if;
    v_soll := least(round(coalesce(public.tankbeleg_doppel_zahl(nb -> 'belegBetrag'), 0) - coalesce(v_basis, 0), 2), 0);
    v_verb := public.tankbeleg_doppel_zahl(nb -> 'verbuchtDifferenz');
    if v_verb is null or (abs(v_verb - v_soll) > 0.005 and abs(v_verb) > 0.005) then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : verbuchtDifferenz';
    end if;
    select coalesce(sum(coalesce(public.tankbeleg_doppel_zahl(z -> 'betrag'), 0)), 0) into v_bw
      from jsonb_array_elements(case when jsonb_typeof(p_neu -> 'bewegungen') = 'array' then p_neu -> 'bewegungen' else '[]'::jsonb end) z
     where jsonb_typeof(z) = 'object' and z ->> 'refId' = nb ->> 'id'
       and not (jsonb_typeof(p_alt -> 'bewegungen') = 'array' and exists (
             select 1 from jsonb_array_elements(p_alt -> 'bewegungen') w
              where jsonb_typeof(w) = 'object' and w ->> 'id' = z ->> 'id'));
    if abs(v_bw - v_verb) > 0.005 then
      raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : bewegungen ≠ verbuchtDifferenz';
    end if;
    foreach f in array c_km loop
      if f in ('betragGesendet', 'betragAusgezahlt', 'differenzGesperrt') then continue; end if;
      if (nb -> f) is not null and (ob is null or (nb -> f) is distinct from (ob -> f)) then
        raise exception '%', c_msg using errcode = '42501', detail = coalesce(nb ->> 'id', '') || ' : ' || f;
      end if;
    end loop;
  end loop;
end;
$$;
revoke all on function public.kraftstoff_beleg_geldfelder_pruefen(jsonb, jsonb) from public, anon, authenticated;

-- ⑥ la garde L-D3 (trg_17, lohndroits_kraftstoff_konto_garde — greffée par 429400 : on greffe sur le corps EN PLACE,
--    pg_get_functiondef + replace, motif exactement une fois, marque déjà là → rien) : la Gutschrift du Mitarbeiter
--    reste le rebooking exact d'un Nachreichen ; elle est admise aussi sur le reste ouvert d'une Teilannahme.
do $greffe$
declare
  v_marke constant text := '/* 400200 teilannahme */';
  v_fn    constant text := 'public.lohndroits_kraftstoff_konto_garde()';
  v_motiv constant text := 'if ob is null or nb is null or coalesce(ob ->> ''status'', '''') <> ''eingereicht'' then';
  v_neu   constant text := 'if ob is null or nb is null or (coalesce(ob ->> ''status'', '''') <> ''eingereicht'' and not public.kraftstoff_beleg_teil_nachreichen(ob, nb)) then ';
  v_def text;
  v_n   int;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '400200 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv);
  if v_n <> 1 then
    raise exception '400200 : Motiv « % » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_motiv, v_fn, v_n;
  end if;
  execute replace(v_def, v_motiv, v_neu || v_marke);
end
$greffe$;
