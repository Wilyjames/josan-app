-- =============================================================================
-- INVERSE de 20261204200800_netz_signal_kanal.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) :
--   · tant que read_from["netz:signal_kanal_1204"] = "an" ;
--   · tant qu'une ligne de Sammelmeldung attend (netz_signal_kanal_zustellung, digest, non délivrée) : jouer d'abord
--     « select public.netz_signal_kanal_nachliefern(); » (délivre tout ce qui attend, clé AUS comprise) — aucun Hinweis perdu ;
--   · tant qu'un job pg_cron appelle netz_signal_kanal_ticken (le retirer d'abord : cron.unschedule('netz-signal-digest')).
--   · tant que netz_motor_ausfuehren porte une ligne « -- lot T17 » (20261204201950, posée APRÈS 200800 sur son corps, décision
--     M10 96) : jouer d'abord l'inverse de 201950, sinon sa ligne serait effacée sans bruit (M10-A16c, même mécanisme que R1 / R2).
-- ① netz_motor_ausfuehren reprend le corps de 20261202000400 À L'OCTET (copie exacte ci-dessous, sans les lignes « lot t6b ») ;
-- ② les fonctions neuves tombent ; les QUATRE TABLES RESTENT (état, historique « qui, quand, pourquoi », trace des Hinweise
--    non sonnés) et se relisent au re-aller (create table if not exists). Sans les lignes du moteur, aucune ligne de
--    netz_signal_kanaele n'a plus d'effet. 0 DELETE.
-- =============================================================================
do $inv$
declare
  v_n int;
begin
  if coalesce((select c.value ->> 'netz:signal_kanal_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200800 refusé : netz:signal_kanal_1204 est an' using errcode = '55000';
  end if;
  if to_regclass('public.netz_signal_kanal_zustellung') is not null then
    execute $q$select count(*)::int from public.netz_signal_kanal_zustellung z where z.kanal = 'digest' and z.zugestellt_am is null$q$ into v_n;
    if v_n > 0 then
      raise exception 'Inverse 20261204200800 refusé : % Hinweis(e) der Sammelmeldung noch nicht zugestellt — zuerst select public.netz_signal_kanal_nachliefern()', v_n using errcode = '55000';
    end if;
  end if;
  if to_regclass('cron.job') is not null then
    execute $q$select count(*)::int from cron.job j where j.command ilike '%netz_signal_kanal_ticken%'$q$ into v_n;
    if v_n > 0 then
      raise exception 'Inverse 20261204200800 refusé : un job pg_cron appelle encore netz_signal_kanal_ticken' using errcode = '55000';
    end if;
  end if;
  if strpos(coalesce((select p.prosrc from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_motor_ausfuehren(uuid,text)')), ''), '-- lot T17') > 0 then   -- M10-A16c (intégration 6)
    raise exception 'Inverse 20261204200800 refusé : netz_motor_ausfuehren porte encore la ligne « lot T17 » (jouer d''abord l''inverse de 20261204201950)' using errcode = '55000';
  end if;
end
$inv$;

-- ① le moteur exécute, tel que 20261202000400 le pose
create or replace function public.netz_motor_ausfuehren(p_id uuid, p_wer text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a public.netz_motor_aktionen;
  v public.netz_motor_vorgaenge;
  p public.tagesbericht_netz_vorschlaege;
  u public.netz_motor_uhr;
  v_heute date := public.netz_perf_heute();   -- M9 (02.12) netz-perf : le jour du PASSAGE (hier : tagesbericht_heute())
  v_name text;
  v_neu uuid;
  v_empf uuid[] := '{}'::uuid[];
  v_ergebnis text := 'ausgefuehrt';
  v_lage jsonb;
  v_stufe int;
  v_n int;   -- M9 (01.12) mineure : le nombre de cloches réellement posées (hier : ignoré)
begin
  select * into a from public.netz_motor_aktionen x where x.id = p_id for update;
  if a.id is null then return 'unbekannt'; end if;
  if a.zustand not in ('wartet', 'vorgeschlagen') then return a.zustand; end if;
  if public.netz_motor_testmodus() then return 'testmodus'; end if;   -- mode test : RIEN n'est exécuté
  -- le moteur seul : le niveau est rejugé au moment d'agir (clé stufen éteinte, niveau baissé, garde-fou ajouté)
  if p_wer = 'motor' then
    v_stufe := (public.netz_motor_stufe(a.aktion, a.ablauf_id, a.nr, a.signal) ->> 'stufe')::int;
    if v_stufe < 2 then
      update public.netz_motor_aktionen x
         set zustand = case when v_stufe = 0 then 'hinfaellig' else 'vorgeschlagen' end, stufe = v_stufe, faellig_ab = null,
             erledigt_am = case when v_stufe = 0 then public.netz_perf_jetzt() end,   -- M9 (02.12) netz-perf (hier : now())
             erledigt_von = case when v_stufe = 0 then 'motor' end
       where x.id = a.id;
      return case when v_stufe = 0 then 'hinfaellig' else 'vorgeschlagen' end;
    end if;
  end if;
  select coalesce(x.name, a.ablauf_id) into v_name from public.tagesbericht_ablaeufe x where x.id = a.ablauf_id;
  v_name := coalesce(v_name, a.ablauf_id);
  if a.vorgang_id is not null then
    select * into v from public.netz_motor_vorgaenge x where x.id = a.vorgang_id for update;
  end if;
  if a.vorschlag_id is not null then
    select * into p from public.tagesbericht_netz_vorschlaege x where x.id = a.vorschlag_id;
  end if;

  if a.aktion = 'schliessen' and a.vorgang_id is not null then
    if v.id is null or v.stand <> 'offen' then
      v_ergebnis := 'hinfaellig';
    else
      update public.netz_motor_vorgaenge x set stand = 'geschlossen', geschlossen_am = public.netz_perf_jetzt(), geschlossen_von = p_wer, grund = a.grund   -- M9 (02.12) netz-perf (hier : now())
      
       where x.id = v.id;
      -- RELAIS : seulement après un fait observé (pas quand la raison a disparu), et seulement pour une étape née après
      -- le départ réel (aucun arriéré rattrapé)
      select * into u from public.netz_motor_uhr where id = 1;
      if a.grund in ('erledigt', 'fakt_da') and u.echt_seit is not null and (v.eroeffnet_am >= u.echt_seit or v.herkunft = 'motor') and v.nr < 8 then   -- M9 (01.12) netz-motor-3 B : une étape née d'un départ ou d'un relais (herkunft motor : toujours en réel, jamais un arriéré) relaie même née avant un départ réel repris — sinon une chaîne sans dossier ne s'ouvre plus (hier : née après echt_seit seulement)
        perform public.netz_motor_aktion_anlegen('weitergeben:' || v.id::text || case when v.grund = 'wieder_offen' then ':' || floor(extract(epoch from v.eroeffnet_am))::bigint::text else '' end,   -- M9 (01.12) netz-motor-3 A : une étape rouverte relaie de nouveau (hier : 'weitergeben:<id>', une fois pour toujours)
                                                 'weitergeben', v.id, null, v.ablauf_id, v.nr + 1,
                                                 v.anlass, v.signal, null, null, false);
      end if;
    end if;
  elsif a.aktion = 'schliessen' then
    if p.id is null or p.stand <> 'offen' then v_ergebnis := 'hinfaellig'; end if;
    -- la proposition reste telle quelle (stand) ; tagesbericht_netz_vorschlaege_lesen ne la rend plus (20261201001200)
  elsif a.aktion = 'starten' then
    v_lage := jsonb_build_object('heute', v_heute, 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse());
    if p.id is null or p.stand <> 'offen' or public.netz_motor_fakt_da(p.quelle, p.anlass, v_lage) is false then
      v_ergebnis := 'hinfaellig';
    else
      v_neu := public.netz_motor_vorgang_oeffnen(a.ablauf_id, 1, a.anlass, p.quelle, 'motor', p.id);
      if v_neu is null then
        v_ergebnis := 'hinfaellig';
      else
        v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);
        update public.netz_motor_aktionen x set vorgang_id = v_neu where x.id = a.id;
      end if;
    end if;
  elsif a.aktion = 'weitergeben' then
    v_neu := public.netz_motor_vorgang_oeffnen(a.ablauf_id, a.nr, a.anlass, a.signal, coalesce(v.herkunft, 'motor'), v.vorschlag_id);
    if v_neu is null then
      v_ergebnis := 'hinfaellig';   -- pas d'étape suivante au modèle, ou déjà suivie (observée au dossier)
    else
      v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);
    end if;
  elsif a.aktion = 'erinnern' then
    if v.id is null or v.stand <> 'offen' then
      v_ergebnis := 'hinfaellig';
    else
      v_empf := public.netz_motor_empfaenger(a.palier, v.funktion_id, v_heute);
    end if;
  end if;

  if v_ergebnis = 'ausgefuehrt' and a.aktion in ('starten', 'weitergeben', 'erinnern') then
    if cardinality(v_empf) = 0 then
      v_ergebnis := 'kein_empfaenger';
    else
      v_n := public.netz_motor_glocke(v_empf, a.id,   -- M9 (01.12) mineure : le nombre est lu (hier : perform)
        'Ablauf „' || v_name || '“ · Schritt ' || coalesce(a.nr, 1)::text,
        case a.aktion
          when 'starten' then 'Das Netz hat diesen Ablauf gestartet — der erste Schritt liegt heute bei dir.'
          when 'weitergeben' then 'Der vorige Schritt ist erledigt — dieser Schritt liegt heute bei dir.'
          else case a.palier
            when 1 then 'Dieser Schritt ist überfällig — bitte erledigen.'
            when 2 then 'Dieser Schritt ist überfällig — du bist als Vertretung gefragt.'
            when 3 then 'Dieser Schritt ist überfällig — zur Kenntnis der Leitung.'
            else 'Dieser Schritt ist überfällig — zur Kenntnis der Geschäftsführung.' end
        end);
      if v_n = 0 then v_ergebnis := 'kein_empfaenger'; end if;   -- M9 (01.12) mineure : aucune cloche posée (porte absente) = pas faite, tracée grund ohne_glocke (hier : ausgefuehrt)
    end if;
  end if;
  update public.netz_motor_aktionen x
     set zustand = v_ergebnis, erledigt_am = public.netz_perf_jetzt(), erledigt_von = p_wer,   -- M9 (02.12) netz-perf (hier : now())
         grund = case when v_n = 0 then 'ohne_glocke' else x.grund end,   -- M9 (01.12) mineure (hier : grund inchangé)
         glocken_tag = case when v_n > 0 then v_heute else x.glocken_tag end,   -- M9 (01.12) netz-motor-3 C : le jour de Berlin des cloches posées (plafond par destinataire et par jour) (hier : non tenu)
         empfaenger = case when cardinality(v_empf) > 0 then v_empf end
   where x.id = a.id;
  return v_ergebnis;
end;
$$;
revoke all on function public.netz_motor_ausfuehren(uuid, text) from public, anon, authenticated;
grant execute on function public.netz_motor_ausfuehren(uuid, text) to service_role;

-- ② les fonctions neuves
drop function if exists public.netz_signal_kanal_lesen();
drop function if exists public.netz_signal_kanal_zurueck(int, text);
drop function if exists public.netz_signal_kanal_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_signal_kanal_form(text, jsonb);
drop function if exists public.netz_signal_kanal_nachliefern();
drop function if exists public.netz_signal_kanal_ticken();
drop function if exists public.netz_signal_kanal_zustellen(boolean);
drop function if exists public.netz_signal_kanal_ablegen(uuid[], uuid, text);
drop function if exists public.netz_signal_kanal_von(text);
drop function if exists public.netz_signal_kanal_ruhe_bis(jsonb, timestamptz);
drop function if exists public.netz_signal_kanal_ruhe_ende(int, int, timestamptz);
drop function if exists public.netz_signal_kanal_digest_bereit();
drop function if exists public.netz_signal_kanal_zeile(text);
drop function if exists public.netz_signal_kanal_leitung();
drop function if exists public.netz_signal_kanal_an();
