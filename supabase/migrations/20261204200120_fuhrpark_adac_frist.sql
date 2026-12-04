-- =============================================================================
-- 20261204200120 · M10 LOT T5a (04.12.2026) — LA FIN DU SCHUTZ ADAC DEVIENT UN SIGNAL (Glocke + fait du Netz).
-- =============================================================================
-- CONSTAT (audit concept, T5) : l'ADAC d'un véhicule (state:fuhrpark.fahrzeuge[].adac / adacNummer / adacBis, écran
--  « ADAC », fuhrpark/logic.js#maAdacZeile) n'est qu'AFFICHÉ : aucune Glocke, aucun fait du Netz, ni au navigateur ni
--  au serveur. La colonne public.fahrzeuge.adac_bis (20260912180000) n'est JAMAIS écrite par le double écrivain
--  (fuhrpark/repository.js#tSpeichern n'envoie pas les champs ADAC) : la lire dirait « pas d'ADAC » partout — un
--  « en ordre » qui n'a rien lu. La source lue ici est donc celle de l'écran : state:fuhrpark.
--
-- CE QUE POSE CETTE MIGRATION (rien ne change à la pose : clé absente = AUS) :
--  ① public._fz_adac_soll(p_s, p_jetzt) — la RÈGLE, pure : un véhicule NON stillgelegt dont `adac` est vrai (sens JS)
--    et dont `adacBis` se lit (« AAAA-MM-JJ », ou horodatage ISO → jour de BERLIN) sonne UNE fois par palier :
--      30 (8 à 30 jours, info) · 7 (1 à 7 jours, wichtig) · 0 (le jour même, wichtig) · abgelaufen (passé, wichtig).
--    Id du fait : fz-adac:<fzId>:<adacBis brut>:<30|7|0|abgelaufen> ; texte : plaque (· nom) et date, JAMAIS le numéro
--    ADAC ni un montant ; ziel {"view":"fzadac"}.
--  ② public.fuhrpark_adac_ticken(p_jetzt, p_morgens) — le TICK :
--    · read_from["fuhrpark:adac_frist_1204"] ≠ "an" → {lauf:"aus"} AVANT toute autre lecture ;
--    · p_morgens = true : 06:xx Berlin seulement ; waechter_uhr.aktiv = false → {lauf:"uhr_aus"} ;
--    · state:fuhrpark absent → {lauf:"ohne_fuhrpark"} ; illisible → {lauf:"nicht_gelesen"} (jamais « en ordre ») ;
--    · DESTINATAIRE : le PORTEUR DU JOUR de la fonction lager_fuhrpark (« Fuhrpark — Anmeldung, TÜV, Wartung »,
--      netz_motor_traeger → tagesbericht_traeger_am), adresse konto:<uuid> ; sans porteur (fonction non couverte,
--      Tagesbericht absent) : dispo:fuhrpark. quelle_id = <id du fait>:traeger, la MÊME quel que soit le porteur ;
--    · UN FAIT = UNE SONNERIE : un fait qui a déjà une cloche non retirée (quel qu'en soit le destinataire) ne
--      sonne plus — le porteur du lendemain n'en reçoit pas une seconde ; insert … on conflict do nothing (jamais une
--      résurrection) ; PLAFOND 500 cloches par passage ; dauer_ms.
--  ③ tagesbericht_netz_ereignisse_fuhrpark() REDÉFINIE : le corps EN VIGUEUR (20261129901500) recopié À L'OCTET, plus
--    les SEULES lignes marquées « -- lot T5 » : le fait D2 `fuhrpark:adac_faellig`, objet « <fzId>.<AAAAMMJJ> »
--    (adacBis dans les 30 jours, ou dépassé depuis 30 jours au plus ; véhicule non stillgelegt ; adac vrai), sous
--    la MÊME clé fuhrpark:adac_frist_1204 et tagesbericht:netz. Le lien S100 (drahtVorschlaege.js, clé client
--    identique) le relie à l'Ablauf « fahrzeug », schutz geld (niveau ≤ 1 : proposer, un humain décide).
--    Mêmes droits (service_role seul), même commentaire. Le banc prouve : corps moins les lignes « -- lot T5 » =
--    corps de 20261129901500.
--  ④ pg_cron « fuhrpark-adac » '39 4,5 * * *' (06:39 Berlin).
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune lecture de paie ; le navigateur ne change pas
--  (il n'avait aucune cloche ADAC) ; netz_reglage_* et netz_motor_stufe intouchées (lue seulement : netz_motor_traeger).
-- DROITS : ①② SECURITY DEFINER, search_path '' ; exécutables par PERSONNE ; seul le job appelle ②.
-- INVERSE : supabase/rollback/20261204200120_fuhrpark_adac_frist_inverse.sql (rend le corps de 20261129901500 à l'octet).
-- Fiche : docs/schalter/fuhrpark-adac-frist-1204.md
-- Banc : src/__tests__/m10-t45/t45-adac-frist-pglite.test.js
-- =============================================================================

do $t5a$
begin
  if to_regprocedure('public.tagesbericht_netz_ereignisse_fuhrpark()') is null then
    raise exception '20261204200120 : public.tagesbericht_netz_ereignisse_fuhrpark does not exist (20261129901500 doit être posée avant)' using errcode = '42883';
  end if;
end
$t5a$;

-- ① ---------------------------------------------------------------------------
create or replace function public._fz_adac_soll(p_s jsonb, p_jetzt timestamptz default now())
returns table (o_fakt text, o_stufe text, o_prio text, o_titel text, o_text text, o_ziel jsonb)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  f        jsonb;
  v_heute  date := (p_jetzt at time zone 'Europe/Berlin')::date;
  v_id     text;
  v_roh    text;
  v_bis    date;
  v_tage   int;
  v_bez    text;
  v_dat    text;
  v_fz     jsonb := case when jsonb_typeof(p_s) = 'array' then p_s
                         when jsonb_typeof(p_s -> 'fahrzeuge') = 'array' then p_s -> 'fahrzeuge' else '[]'::jsonb end;
begin
  for f in select x from jsonb_array_elements(v_fz) x where jsonb_typeof(x) = 'object' loop
    continue when jsonb_typeof(f -> 'status') = 'string' and f ->> 'status' = 'stillgelegt';
    continue when not public._uk_js_wahr(f -> 'adac');
    v_id := case when jsonb_typeof(f -> 'id') in ('string', 'number') then f ->> 'id' end;
    continue when coalesce(v_id, '') = '';
    v_roh := case when jsonb_typeof(f -> 'adacBis') = 'string' then f ->> 'adacBis' end;
    continue when coalesce(v_roh, '') = '';
    v_bis := null;
    begin
      if v_roh ~ '^\d{4}-\d{2}-\d{2}$' then
        v_bis := v_roh::date;
      elsif v_roh ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$' then
        v_bis := (v_roh::timestamptz at time zone 'Europe/Berlin')::date;
      end if;
    exception when others then v_bis := null;
    end;
    continue when v_bis is null;
    v_tage := v_bis - v_heute;
    continue when v_tage > 30;
    o_stufe := case when v_tage < 0 then 'abgelaufen' when v_tage = 0 then '0' when v_tage <= 7 then '7' else '30' end;
    v_bez := coalesce(nullif(case when jsonb_typeof(f -> 'kennzeichen') in ('string', 'number') then f ->> 'kennzeichen' end, ''), 'Fahrzeug')
          || case when jsonb_typeof(f -> 'name') = 'string' and f ->> 'name' <> '' then ' · ' || (f ->> 'name') else '' end;
    v_dat := to_char(v_bis, 'DD.MM.YYYY');
    o_fakt := left('fz-adac:' || v_id || ':' || v_roh || ':' || o_stufe, 150);
    o_prio := case when o_stufe = '30' then 'info' else 'wichtig' end;
    o_titel := case o_stufe when 'abgelaufen' then 'ADAC-Schutz ist ABGELAUFEN' when '0' then 'ADAC-Schutz läuft HEUTE ab' else 'ADAC-Schutz läuft ab' end;
    o_text := v_bez || ' — ' || case o_stufe
                when 'abgelaufen' then 'ADAC-Schutz ist ABGELAUFEN (' || v_dat || '). Pannenhilfe prüfen, Mitgliedschaft verlängern oder Eintrag berichtigen.'
                when '0' then 'ADAC-Schutz läuft HEUTE ab (' || v_dat || ').'
                when '7' then 'ADAC-Schutz läuft in weniger als 1 Woche ab (' || v_dat || ').'
                else 'ADAC-Schutz läuft in weniger als 1 Monat ab (' || v_dat || ').' end;
    o_ziel := '{"view": "fzadac"}'::jsonb;
    return next;
  end loop;
end $$;
revoke execute on function public._fz_adac_soll(jsonb, timestamptz) from public, anon, authenticated, service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.fuhrpark_adac_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_roh     text;
  v_s       jsonb;
  v_an      text;
  v_tr      uuid;
  v_quelle  text;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_schon   int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_max     constant int := 500;
begin
  if not coalesce((select c.value ->> 'fuhrpark:adac_frist_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  begin
    v_s := v_roh::jsonb;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if jsonb_typeof(v_s) not in ('object', 'array') then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;

  -- le porteur du jour de lager_fuhrpark (sans porteur : dispo:fuhrpark)
  begin
    if to_regprocedure('public.netz_motor_traeger(text, date)') is not null then
      v_tr := nullif(public.netz_motor_traeger('lager_fuhrpark', (p_jetzt at time zone 'Europe/Berlin')::date) ->> 'traeger', '')::uuid;
    end if;
  exception when others then v_tr := null;
  end;
  v_an := case when v_tr is null then 'dispo:fuhrpark' else 'konto:' || v_tr::text end;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._fz_adac_soll(v_s, p_jetzt) loop
    v_soll := v_soll + 1;
    v_quelle := m.o_fakt || ':traeger';
    if exists (select 1 from public.notifications n where n.quelle_id = v_quelle and n.zurueckgezogen_am is null) then
      v_schon := v_schon + 1; continue;   -- un fait = une sonnerie : il a déjà sonné (porteur d'hier compris)
    end if;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(v_an) loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, v_an, 'fz_adac', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, v_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'an', case when v_tr is null then 'dispo:fuhrpark' else 'traeger' end,
    'soll', v_soll, 'schon', v_schon, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne, 'gekappt', v_kappe,
    'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.fuhrpark_adac_ticken(timestamptz, boolean) is
  'M10 lot T5a (04.12.2026) : la fin du Schutz ADAC (30 / 7 / 0 / abgelaufen) sonne au porteur du jour de lager_fuhrpark (sinon dispo:fuhrpark) sous fuhrpark:adac_frist_1204. AUS = rien lu, rien écrit. Un fait = une sonnerie, plafond 500, dauer_ms. Job pg_cron fuhrpark-adac, 06:39 Berlin.';
revoke execute on function public.fuhrpark_adac_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_ereignisse_fuhrpark()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_fp jsonb;
  v_out jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') <> 'an'
     and coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') <> 'an' and coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') <> 'an'
     and coalesce(v_rf ->> 'fuhrpark:adac_frist_1204', '') <> 'an'   -- lot T5
     and coalesce(v_rf ->> 'tagesbericht:netz_rueckgabe_mangel', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_fp := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:fuhrpark'), ''), '{}')::jsonb;
  exception when others then
    v_fp := '{}'::jsonb;
  end;
  if jsonb_typeof(v_fp) is distinct from 'object' then return '[]'::jsonb; end if;

  with fz as (   -- véhicules présents : id, statut et (HU/TÜV) le jour d'échéance seulement
    select f.v ->> 'id' id, coalesce(f.v ->> 'status', '') status,
           case when left(coalesce(f.v ->> 'tuevBis', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(f.v ->> 'tuevBis', 10) end tuev
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(v)
     where jsonb_typeof(f.v) = 'object' and (f.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), er as (     -- Ereignisse : id, type, véhicule, jour
    select e.v ->> 'id' id, e.v ->> 'typ' typ, e.v ->> 'fahrzeugId' fz_id,
           case when left(coalesce(e.v ->> 'datum', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(e.v ->> 'datum', 10) end tag
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'ereignisse') = 'array' then v_fp -> 'ereignisse' else '[]'::jsonb end) e(v)
     where jsonb_typeof(e.v) = 'object' and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), vs as (     -- polices : id, véhicule, statut, fin
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, coalesce(nullif(p.v ->> 'status', ''), 'aktiv') status,
           case when left(coalesce(p.v ->> 'bis', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(p.v ->> 'bis', 10) end bis
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'versicherungen') = 'array' then v_fp -> 'versicherungen' else '[]'::jsonb end) p(v)
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
  ), pa as (     -- G9 (901300) + G10 (901400) : TOUS les protocoles non révoqués ; la SIGNATURE du Mangel (null = aucun), jamais le texte
    select p.v ->> 'id' id, p.v ->> 'fahrzeugId' fz_id, p.v ->> 'art' art, coalesce(p.v ->> 'ts', '') ts,
           case when left(coalesce(p.v ->> 'ts', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(p.v ->> 'ts', 10) end tag,
           case
             when jsonb_typeof(p.v -> 'formular') = 'object' then   -- formulaire Josan : les CASES décident ; le texte ne sert qu'à « neuf ou recopié »
               (select case when count(*) > 0 or j.sd
                            then 'j:' || coalesce(string_agg(z.key, ',' order by z.key), '') || case when j.sd then ':d' else '' end
                                 || case when n.t <> '' then ':' || md5(n.t) when n.fremd then ':' || md5(n.roh) else '' end end
                  from jsonb_each_text(case when jsonb_typeof(p.v -> 'formular' -> 'zustand') = 'object' then p.v -> 'formular' -> 'zustand' else '{}'::jsonb end) z
                 where z.value = 'mangel')
             when n.t = '' then case when n.fremd then 't:' || md5(n.roh) end   -- G10 : écriture non latine (ou emoji) = un Mangel
             when n.t in ('ok', 'o k', 'okay', 'i o', 'io', 'in ordnung', 'alles ok', 'alles okay', 'alles in ordnung', 'alles gut', 'alles i o', 'nein', 'nichts', 'nix', 'na', 'n a', '0', 'x', 'k a', 'ka', 'wie ubernommen', 'wie uebernommen', 'wie bei ubernahme', 'wie bei uebernahme', 'wie bei der ubernahme', 'wie bei der uebernahme', 'wie ubergeben', 'wie uebergeben', 'unverandert', 'unveraendert', 'ohne befund', 'ob', 'o b') or n.t ~ '^(kein|keine|keinen|keiner|keinerlei|ohne)( (neue|neuen|weitere|weiteren|sonstige|sonstigen|besondere|besonderen|sichtbare|sichtbaren|erkennbare|erkennbaren|bekannte|bekannten))*( (mangel|maengel|schaden|schaeden|vorschaden|vorschaeden|kratzer|delle|dellen|beschadigung|beschadigungen|beschaedigung|beschaedigungen|auffalligkeit|auffalligkeiten|auffaelligkeit|auffaelligkeiten|beanstandung|beanstandungen|befund|befunde|bemerkung|bemerkungen|problem|probleme|defekt|defekte|vorkommnis|vorkommnisse|angabe|angaben))?( (festgestellt|erkennbar|vorhanden|bekannt|gefunden|sichtbar))?$' then null
             else 't:' || md5(n.t)
           end sig
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'protokolle') = 'array' then v_fp -> 'protokolle' else '[]'::jsonb end) p(v)
      cross join lateral (select coalesce(p.v -> 'formular' ->> 'schaedenDokumentiert', '') = 'true' sd) j
      cross join lateral (   -- t : minuscules latines sans accent (NFD compris), tirets et espaces Unicode → espace ; fremd : reste-t-il
                             --  un signe non ASCII hors ponctuation (cyrillique, arabe, emoji…) ; roh : pour la signature seulement
        select btrim(regexp_replace(lower(translate(replace(replace(m.m, 'ß', 'ss'), 'ẞ', 'ss'), 'ÄÖÜäöüÀÁÂÃàáâãÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕóòôõÚÙÛúùûÇçÑñ–—‒−‐‑…„“”‚‘’«»·•   ​✓✔☑✅👍️🏻🏼🏽🏾🏿　              ⁠﻿̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡', 'aouaouaaaaaaaaeeeeeeeeiiiiiiiioooooooouuuuuuccnn                                                 ')), '[^a-z0-9]+', ' ', 'g')) t,
               btrim(regexp_replace(translate(m.m, '–—‒−‐‑…„“”‚‘’«»·•   ​✓✔☑✅👍️🏻🏼🏽🏾🏿　              ⁠﻿̴̵̶̷̸̡̢̧̨̛̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌̕̚ͅ͏͓͔͕͖͙͚͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ͘͜͟͢͝͞͠͡', '                                                 '), '[' || chr(1) || '-' || chr(127) || ']', '', 'g')) <> '' fremd,
               lower(btrim(m.m)) roh
          from (select coalesce(p.v ->> 'maengel', '') m) m) n
     where jsonb_typeof(p.v) = 'object' and (p.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
       and coalesce(p.v ->> 'widerrufen', 'false') <> 'true'
  ), pk as (     -- le Mangel du protocole PRÉCÉDENT du même véhicule (un défaut recopié n'est pas un fait neuf)
    select pa.id, pa.fz_id, pa.art, pa.tag, pa.sig, lag(pa.sig) over (partition by pa.fz_id order by pa.ts, pa.id) vorher
      from pa
  ), fz_adac as (   -- lot T5 · la fin du Schutz ADAC (20261204200120) : id, statut, jour de fin seulement (jamais le numéro)
    select f.v ->> 'id' id, coalesce(f.v ->> 'status', '') status,   -- lot T5
           case when left(coalesce(f.v ->> 'adacBis', ''), 10) ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then left(f.v ->> 'adacBis', 10) end bis   -- lot T5
      from jsonb_array_elements(case when jsonb_typeof(v_fp -> 'fahrzeuge') = 'array' then v_fp -> 'fahrzeuge' else '[]'::jsonb end) f(v)   -- lot T5
     where jsonb_typeof(f.v) = 'object' and (f.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$' and public._uk_js_wahr(f.v -> 'adac')   -- lot T5
       and coalesce(v_rf ->> 'fuhrpark:adac_frist_1204', '') = 'an'   -- lot T5
  ), fakten as (
    select 'fuhrpark:wartung_faellig' typ, er.id objekt
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_wartung', '') = 'an'
       and er.typ = 'wartung' and fz.status <> 'stillgelegt' and er.tag is not null
       and er.tag > to_char(v_heute, 'YYYY-MM-DD') and er.tag <= to_char(v_heute + 30, 'YYYY-MM-DD')
    union
    select 'fuhrpark:versicherung_faellig', vs.id
      from vs join fz on fz.id = vs.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_versicherung', '') = 'an'
       and vs.status = 'aktiv' and vs.bis is not null
       and vs.bis <= to_char(v_heute + 60, 'YYYY-MM-DD') and vs.bis >= to_char(v_heute - 30, 'YYYY-MM-DD')
       and not exists (select 1 from vs w where w.fz_id = vs.fz_id and w.id <> vs.id and w.status = 'aktiv'
                                             and w.bis is not null and w.bis > vs.bis)
    union
    select 'fuhrpark:bussgeld', er.id
      from er join fz on fz.id = er.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_bussgeld', '') = 'an'
       and er.typ = 'bussgeld' and er.tag is not null
       and er.tag <= to_char(v_heute, 'YYYY-MM-DD') and er.tag >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    -- HU/TÜV (20261129900200) : échéance dans les 30 jours, ou dépassée depuis 30 jours au plus ; objet = id du véhicule
    -- et jour d'échéance (« <id>.<AAAAMMJJ> ») : un nouveau cycle HU est un nouvel Anlass, proposé une fois.
    select 'fuhrpark:tuev_faellig', fz.id || '.' || replace(fz.tuev, '-', '')
      from fz
     where coalesce(v_rf ->> 'tagesbericht:netz_tuev', '') = 'an'
       and fz.status <> 'stillgelegt' and fz.tuev is not null and length(fz.id) <= 71
       and fz.tuev <= to_char(v_heute + 30, 'YYYY-MM-DD') and fz.tuev >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union
    -- Rückgabe mit Mangel (20261129901200, G9 20261129901300) : restitution non révoquée, ≤ 30 jours, Mangel NEUF ; objet = id du protocole
    select 'fuhrpark:rueckgabe_mangel', pk.id
      from pk join fz on fz.id = pk.fz_id
     where coalesce(v_rf ->> 'tagesbericht:netz_rueckgabe_mangel', '') = 'an'
       and pk.art = 'rueckgabe' and pk.sig is not null and pk.sig is distinct from pk.vorher and pk.tag is not null
       and pk.tag <= to_char(v_heute, 'YYYY-MM-DD') and pk.tag >= to_char(v_heute - 30, 'YYYY-MM-DD')
    union   -- lot T5
    -- lot T5 · ADAC (20261204200120) : fin du Schutz dans les 30 jours, ou dépassée depuis 30 jours au plus ; objet « <id>.<AAAAMMJJ> »
    select 'fuhrpark:adac_faellig', a.id || '.' || replace(a.bis, '-', '')   -- lot T5
      from fz_adac a   -- lot T5
     where a.status <> 'stillgelegt' and a.bis is not null and length(a.id) <= 71   -- lot T5
       and a.bis <= to_char(v_heute + 30, 'YYYY-MM-DD') and a.bis >= to_char(v_heute - 30, 'YYYY-MM-DD')   -- lot T5
  )
  select coalesce(jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.typ, f.objekt), '[]'::jsonb)
    into v_out from fakten f;
  return v_out;
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_fuhrpark() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_fuhrpark() to service_role;
comment on function public.tagesbericht_netz_ereignisse_fuhrpark() is
  'Netz D2 (Fuhrpark): Fakten Wartung / Versicherung / Bußgeld / HU-TÜV / Rückgabe mit Mangel als { typ, objekt } (nur Typ und Objekt-Id). Jeder Schalter read_from tagesbericht:netz_* fehlt = AUS.';

-- ④ ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('fuhrpark-adac', '39 4,5 * * *',
      $job$ select public.fuhrpark_adac_ticken(now(), true) $job$);
  else
    raise notice 'pg_cron absent — job "fuhrpark-adac" à planifier au staging/prod.';
  end if;
end $$;
