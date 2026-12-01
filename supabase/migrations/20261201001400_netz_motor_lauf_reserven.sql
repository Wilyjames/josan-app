-- =============================================================================
-- 20261201001400 · NETZ — LE MOTEUR CÔTÉ SERVEUR, RÉSERVES M3 (lot « netz-motor-2 ») : R2 (simulation), R3 (escalade),
-- mineures (cloche sans destinataire, fermeture refusée). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
-- Prérequis : 20261201001000 … 001300.
--
-- AUCUNE CLÉ NEUVE : netz_motor_ticken rend toujours {lauf:'aus'} sans rien lire d'autre tant que netz:motor_1201 est
-- AUS ; les RPC restent 42501. Fonctions de B redéfinies (create or replace, MÊME signature, MÊMES droits), lignes
-- changées marquées « M9 (01.12) … (hier : …) ». Table : UNE colonne neuve (add column if not exists), aucune donnée
-- existante touchée, aucun DELETE.
--
--  R2  · netz_motor_ticken ⓒ/ⓑ/ⓕ : en mode test, l'étape suivie est fermée À BLANC — le geste « sim:schliessen:… »
--        (zustand simuliert) EST l'état simulé ; l'étape réelle reste « offen », aucune cloche, aucune écriture hors du
--        journal simulé (et de la tenue des étapes observées, comme B). Relais simulé : un « sim:weitergeben:… » avec les
--        destinataires calculés (porteur du jour de l'étape suivante) ; l'étape suivante d'un dossier est observée, et son
--        escalade simulée (rappels « simuliert » avec destinataires calculés).
--  R3a · départ réel (premier, ou repris après le mode test / une pause) : l'échelle repart de zéro à echt_seit ; les
--        gestes qui sonnent nés avant (wartet / vorgeschlagen : erinnern, starten, weitergeben) tombent « hinfaellig » ;
--        une fermeture SIMULÉE ne bloque plus l'escalade réelle.
--  R3b · le palier suivant se compte sur les rappels RÉELLEMENT faits (ausgefuehrt ; kein_empfaenger = personne à ce
--        palier, on monte) ; un rappel proposé ou en attente bloque la montée.
--  R3c · netz:stufen_1201 passe AN : netz_motor_uhr.stufen_seit (colonne neuve) = maintenant ; l'échelle repart du
--        palier 1 (les rappels en attente d'avant tombent « hinfaellig »). Clé AUS : stufen_seit = null.
--  R3d · un Einspruch ou un refus (nein) sur un rappel arrête l'échelle de cette étape.
--  R3e · max_glocken_pro_lauf borne les DESTINATAIRES par passage (comptés avant de sonner), plus les gestes.
--  mineure · netz_motor_ausfuehren : une cloche que la porte notification_upsert n'a pas posée (porte absente) →
--        kein_empfaenger, grund ohne_glocke ; ni « ausgefuehrt » ni comptée (hier : ausgefuehrt, comptée).
--  mineure · netz_motor_entscheiden : « nein » sur la fermeture d'une étape → l'étape est fermée, grund « abgelehnt »
--        (niveau 1) ou « eingespruch » (niveau 2), geschlossen_von = la Leitung ; le moteur ne la suit plus.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue (voir 001300 pour l'appel
-- de tagesbericht_abwesend_am au palier 2).
-- Inverse : supabase/rollback/20261201001400_netz_motor_lauf_reserven_inverse.sql (JAMAIS JOUÉ D'OFFICE ; corps de B à
-- l'octet ; refuse 55000 tant qu'une clé netz:* est "an" ; la colonne stufen_seit reste).
-- Banc : src/lib/zwilling/__tests__/netz-motor-2-1201-pglite.test.js
-- =============================================================================

alter table public.netz_motor_uhr add column if not exists stufen_seit timestamptz;   -- M9 (01.12) R3c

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
  v_heute date := public.tagesbericht_heute();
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
             erledigt_am = case when v_stufe = 0 then now() end, erledigt_von = case when v_stufe = 0 then 'motor' end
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
      update public.netz_motor_vorgaenge x set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = p_wer, grund = a.grund
       where x.id = v.id;
      -- RELAIS : seulement après un fait observé (pas quand la raison a disparu), et seulement pour une étape née après
      -- le départ réel (aucun arriéré rattrapé)
      select * into u from public.netz_motor_uhr where id = 1;
      if a.grund in ('erledigt', 'fakt_da') and u.echt_seit is not null and v.eroeffnet_am >= u.echt_seit and v.nr < 8 then
        perform public.netz_motor_aktion_anlegen('weitergeben:' || v.id::text, 'weitergeben', v.id, null, v.ablauf_id, v.nr + 1,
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
     set zustand = v_ergebnis, erledigt_am = now(), erledigt_von = p_wer,
         grund = case when v_n = 0 then 'ohne_glocke' else x.grund end,   -- M9 (01.12) mineure (hier : grund inchangé)
         empfaenger = case when cardinality(v_empf) > 0 then v_empf end
   where x.id = a.id;
  return v_ergebnis;
end;
$$;
revoke all on function public.netz_motor_ausfuehren(uuid, text) from public, anon, authenticated;
grant execute on function public.netz_motor_ausfuehren(uuid, text) to service_role;

create or replace function public.netz_motor_ticken()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.netz_motor_uhr;
  w jsonb;
  v_test boolean;
  v_jetzt timestamptz := now();
  v_heute date;
  v_start timestamptz;
  v_start_tag date;
  v_lage jsonb;
  v_max_a int;
  v_max_g int;
  n_neu int := 0;
  n_exec int := 0;
  n_glocken int := 0;
  n_beob int := 0;
  n_gekappt int := 0;
  v_res text;
  d jsonb;
  r record;
  v_grund text;
  v_ende jsonb;
  v_obj text;
  v_fd boolean;
  v_id uuid;
  v_palier int;
  v_letzt timestamptz;
  v_schwelle int;
  v_nr int;
  v_pass int;
  v_stufen boolean;   -- M9 (01.12) R3c
  v_neu_echt boolean := false;   -- M9 (01.12) R3a
  v_neu_stufen boolean := false;   -- M9 (01.12) R3c
  v_epoche timestamptz;   -- M9 (01.12) R3a/R3c : le début de l'échelle en cours
  v_folge jsonb;   -- M9 (01.12) R2 : l'étape suivante au modèle
  v_vorab uuid[];   -- M9 (01.12) R3e : les destinataires, comptés AVANT de sonner
begin
  if not public.netz_motor_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  select * into u from public.netz_motor_uhr where id = 1 for update;
  w := public.netz_motor_werte();
  v_test := public.netz_motor_testmodus();
  v_heute := public.tagesbericht_heute();
  v_max_a := case when jsonb_typeof(w -> 'max_aktionen_pro_lauf') = 'number' then greatest(0, least(500, (w ->> 'max_aktionen_pro_lauf')::numeric::int)) else 25 end;
  v_max_g := case when jsonb_typeof(w -> 'max_glocken_pro_lauf') = 'number' then greatest(0, least(200, (w ->> 'max_glocken_pro_lauf')::numeric::int)) else 10 end;
  v_stufen := public.netz_motor_schalter('netz:stufen_1201');   -- M9 (01.12) R3c

  -- ⓐ le point de départ
  if u.letzter_lauf is null or u.letzter_lauf < v_jetzt - interval '2 hours' then
    u.an_seit := v_jetzt; u.echt_seit := null;
  end if;
  if v_test then
    u.echt_seit := null;
  elsif u.echt_seit is null then
    u.echt_seit := v_jetzt;
    v_neu_echt := true;   -- M9 (01.12) R3a (hier : rien de plus)
  end if;
  v_neu_stufen := v_stufen and u.stufen_seit is null;   -- M9 (01.12) R3c : la clé stufen vient de passer AN
  u.stufen_seit := case when v_stufen then coalesce(u.stufen_seit, v_jetzt) end;   -- M9 (01.12) R3c (hier : non suivi)
  update public.netz_motor_uhr set an_seit = u.an_seit, echt_seit = u.echt_seit, stufen_seit = u.stufen_seit where id = 1;   -- M9 (01.12) R3c (hier : sans stufen_seit)
  -- M9 (01.12) R3a : départ réel (neuf ou repris) = l'échelle repart de zéro ; un geste qui SONNE né avant (wartet / vorgeschlagen)
  -- ne part plus (hinfaellig, tracé motor) ; R3c : la clé stufen passe AN = les rappels en attente d'avant tombent de même
  -- (hier : exécutés au premier passage réel, l'échelle reprenait au palier atteint)
  if not v_test and (v_neu_echt or v_neu_stufen) then
    update public.netz_motor_aktionen x
       set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = v_jetzt, erledigt_von = 'motor'
     where not x.simuliert and x.zustand in ('wartet', 'vorgeschlagen') and x.erstellt_am < v_jetzt
       and (x.aktion = 'erinnern' or (v_neu_echt and x.aktion in ('starten', 'weitergeben')));
  end if;
  v_start := case when v_test then u.an_seit else u.echt_seit end;
  v_start_tag := (v_start at time zone 'Europe/Berlin')::date;
  v_epoche := case when v_test then u.an_seit else greatest(u.echt_seit, u.stufen_seit) end;   -- M9 (01.12) R3a/R3c
  v_lage := jsonb_build_object('heute', v_heute, 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse());

  -- ⓑ observer les dossiers en cours (suivi seulement : aucune cloche, aucun geste)
  for d in select x from jsonb_array_elements(v_lage -> 'dossiers') x where not (x ->> 'abgebrochen')::boolean loop
    v_nr := (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    -- une étape précédente encore suivie ouverte, ou un relais en attente : c'est au relais d'ouvrir (et de sonner)
    if v_nr is not null and (d ->> 'anlass') ~ '^[a-z0-9_]{2,40}$'
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr < v_nr and x.stand = 'offen'
                          and not (v_test and exists (select 1 from public.netz_motor_aktionen s where s.schluessel = 'sim:schliessen:vorgang:' || x.id::text)))   -- M9 (01.12) R2 : fermée à blanc en mode test (hier : ouverte = bloque)
       and not exists (select 1 from public.netz_motor_aktionen a where a.aktion = 'weitergeben' and a.ablauf_id = d ->> 'modell'
                          and a.anlass = d ->> 'anlass' and a.nr = v_nr and a.zustand in ('wartet', 'vorgeschlagen'))
       and public.netz_motor_vorgang_oeffnen(d ->> 'modell', v_nr, d ->> 'anlass', null, 'dossier', null) is not null then
      n_beob := n_beob + 1;
    end if;
  end loop;

  -- ⓒ fermeture observée des étapes suivies
  for r in select * from public.netz_motor_vorgaenge x where x.stand = 'offen'
              and not (v_test and exists (select 1 from public.netz_motor_aktionen s where s.schluessel = 'sim:schliessen:vorgang:' || x.id::text))   -- M9 (01.12) R2 (hier : toutes les ouvertes)
            order by x.eroeffnet_am, x.id loop
    v_grund := null;
    if r.herkunft = 'dossier' then
      select x into d from jsonb_array_elements(v_lage -> 'dossiers') x
       where x ->> 'modell' = r.ablauf_id and x ->> 'anlass' = r.anlass limit 1;
      if d is not null then
        if (d ->> 'abgebrochen')::boolean then
          v_grund := 'abgebrochen';
        elsif exists (select 1 from jsonb_array_elements(d -> 'schritte') s where (s ->> 'nr')::int = r.nr and s ->> 'stand' = 'erledigt') then
          v_grund := 'erledigt';
        end if;
      end if;
    end if;
    v_ende := w #> array['schritt_ende', r.ablauf_id || '#' || r.nr::text];
    if v_grund is null and jsonb_typeof(v_ende) = 'object' and coalesce(v_ende ->> 'quelle', '') ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' then
      v_obj := case when r.signal is not null and starts_with(r.anlass, substr(r.signal, length(split_part(r.signal, ':', 1)) + 2) || ':')
                    then substr(r.anlass, length(substr(r.signal, length(split_part(r.signal, ':', 1)) + 2)) + 2) else r.anlass end;
      v_fd := public.netz_motor_fakt_da(v_ende ->> 'quelle',
                substr(v_ende ->> 'quelle', length(split_part(v_ende ->> 'quelle', ':', 1)) + 2) || ':' || v_obj, v_lage);
      if (coalesce(v_ende ->> 'wenn', 'da') = 'da' and v_fd is true) or (v_ende ->> 'wenn' = 'weg' and v_fd is false) then
        v_grund := 'fakt_da';
      end if;
    end if;
    if v_grund is null and r.signal is not null and public.netz_motor_fakt_da(r.signal, r.anlass, v_lage) is false then
      v_grund := 'signal_weg';
    end if;
    if v_grund is not null then
      if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
      if public.netz_motor_aktion_anlegen('schliessen:vorgang:' || r.id::text, 'schliessen', r.id, null, r.ablauf_id, r.nr, r.anlass,
                                          r.signal, null, v_grund, v_test) is not null then
        n_neu := n_neu + 1;
        -- M9 (01.12) R2 : mode test = fermeture À BLANC (le geste « simuliert » EST l'état simulé ; l'étape réelle reste « offen ») ;
        -- le relais est simulé comme ausfuehren le ferait (fait observé, étape née après le départ, étape suivante au modèle) :
        -- un « weitergeben » simuliert avec ses destinataires calculés, aucune cloche ; l'étape suivante d'un dossier est
        -- ensuite observée (ⓑ) et son escalade simulée (ⓕ) (hier : l'étape suivie n'était jamais fermée en mode test)
        if v_test and v_grund in ('erledigt', 'fakt_da') and r.eroeffnet_am >= u.an_seit and r.nr < 8 then
          v_folge := null;
          select s into v_folge from public.tagesbericht_ablaeufe a,
                 jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
           where a.id = r.ablauf_id and a.archiviert_am is null and (s ->> 'nr') = (r.nr + 1)::text
           limit 1;
          if v_folge is not null then
            v_id := public.netz_motor_aktion_anlegen('weitergeben:' || r.id::text, 'weitergeben', r.id, null, r.ablauf_id, r.nr + 1,
                                                     r.anlass, r.signal, null, null, true);
            if v_id is not null then
              n_neu := n_neu + 1;
              v_vorab := public.netz_motor_empfaenger(1, v_folge ->> 'funktion_id', v_heute);
              update public.netz_motor_aktionen x set empfaenger = case when cardinality(v_vorab) > 0 then v_vorab end where x.id = v_id;
            end if;
          end if;
        end if;
      end if;
    end if;
  end loop;

  -- ⓓ fermeture observée des propositions ouvertes (nées après le départ) ; ⓔ démarrages (niveau ≥ 2)
  if to_regclass('public.tagesbericht_netz_vorschlaege') is not null then
    for r in select * from public.tagesbericht_netz_vorschlaege x
              where x.stand = 'offen' and x.erstellt_am >= v_start
              order by x.erstellt_am, x.id loop
      v_fd := public.netz_motor_fakt_da(r.quelle, r.anlass, v_lage);
      if v_fd is false then
        if exists (select 1 from public.netz_motor_aktionen a
                    where a.schluessel = case when v_test then 'sim:' else '' end || 'schliessen:vorschlag:' || r.id::text) then continue; end if;
        if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
        if public.netz_motor_aktion_anlegen('schliessen:vorschlag:' || r.id::text, 'schliessen', null, r.id, r.ablauf_id, r.nr, r.anlass,
                                            r.quelle, null, 'signal_weg', v_test) is not null then
          n_neu := n_neu + 1;
        end if;
      elsif r.tun = 'starten'
            and (public.netz_motor_stufe('starten', r.ablauf_id, 1, r.quelle, v_test) ->> 'stufe')::int >= 2
            and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = r.ablauf_id and x.anlass = r.anlass and x.nr = 1)
            and not exists (select 1 from public.netz_motor_aktionen a
                             where a.schluessel = case when v_test then 'sim:' else '' end || 'starten:vorschlag:' || r.id::text) then
        if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
        if public.netz_motor_aktion_anlegen('starten:vorschlag:' || r.id::text, 'starten', null, r.id, r.ablauf_id, 1, r.anlass,
                                            r.quelle, null, null, v_test) is not null then
          n_neu := n_neu + 1;
        end if;
      end if;
    end loop;
  end if;

  -- ⓕ escalade : un palier par étape et par jour, compté à partir de max(échéance, début de l'échelle)
  -- M9 (01.12) R3 : (a) l'échelle commence à v_epoche (départ réel, ou passage AN de stufen : (c)) — rien d'avant ne compte ;
  -- (b) le palier suivant se compte sur les rappels RÉELLEMENT faits (ausgefuehrt ; kein_empfaenger = personne à ce palier,
  -- on monte) — un rappel proposé ou en attente bloque la montée ; (d) un Einspruch / refus d'un rappel arrête l'échelle ;
  -- simulation : les rappels simulés comptent comme faits (hier : max(palier) sur toutes les propositions, depuis toujours)
  for r in select * from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.frist is not null order by x.frist, x.id loop
    -- une fermeture déjà calculée pour cette étape : on ne relance pas
    if exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'schliessen'
                and (a.zustand in ('vorgeschlagen', 'wartet') or (v_test and a.zustand = 'simuliert'))) then continue; end if;   -- M9 (01.12) R3a : en réel, une fermeture SIMULÉE ne bloque pas (hier : simuliert bloquait aussi le réel)
    if exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'erinnern'
                and a.simuliert = v_test and a.erstellt_am >= v_epoche
                and a.zustand in ('vorgeschlagen', 'wartet', 'eingespruch', 'abgelehnt')) then continue; end if;   -- M9 (01.12) R3b/R3d (hier : sans)
    select max(a.palier), max(coalesce(a.erledigt_am, a.erstellt_am)) into v_palier, v_letzt from public.netz_motor_aktionen a
     where a.vorgang_id = r.id and a.aktion = 'erinnern' and a.simuliert = v_test
       and a.erstellt_am >= v_epoche and a.zustand in ('ausgefuehrt', 'kein_empfaenger', 'simuliert');   -- M9 (01.12) R3a/R3b (hier : toutes, depuis toujours)
    v_palier := coalesce(v_palier, 0) + 1;
    if v_palier > 4 then continue; end if;
    if v_letzt is not null and (v_letzt at time zone 'Europe/Berlin')::date >= v_heute then continue; end if;
    v_schwelle := case when jsonb_typeof(w #> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]]) = 'number'
                       then (w #>> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]])::numeric::int end;
    if v_schwelle is null or v_schwelle < 1 then continue; end if;
    if public.netz_motor_werktage_seit(greatest(r.frist, (v_epoche at time zone 'Europe/Berlin')::date), v_heute) < v_schwelle then continue; end if;   -- M9 (01.12) R3a/R3c (hier : depuis le jour du départ)
    if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
    v_id := public.netz_motor_aktion_anlegen('erinnern:' || r.id::text || ':' || v_palier::text || ':' || floor(extract(epoch from v_epoche))::bigint::text,
                                             'erinnern', r.id, null, r.ablauf_id, r.nr, r.anlass, r.signal, v_palier, null, v_test);   -- M9 (01.12) R3a/R3c : une clé par échelle (hier : 'erinnern:<id>:<palier>', une fois pour toujours)
    if v_id is not null then
      n_neu := n_neu + 1;
      if v_test then   -- M9 (01.12) R2 : escalade simulée = destinataires calculés, aucune cloche (hier : sans destinataires)
        v_vorab := public.netz_motor_empfaenger(v_palier, r.funktion_id, v_heute);
        update public.netz_motor_aktionen x set empfaenger = case when cardinality(v_vorab) > 0 then v_vorab end where x.id = v_id;
      end if;
    end if;
  end loop;

  -- ⓖ exécuter ce qui est dû (jamais en mode test) ; deux tours pour les relais nés au premier
  if not v_test then
    for v_pass in 1 .. 2 loop
      for r in select a.id, a.aktion, a.palier, a.vorgang_id, a.ablauf_id, a.nr from public.netz_motor_aktionen a   -- M9 (01.12) R3e (hier : id, aktion)
                where a.zustand = 'wartet' and a.faellig_ab <= v_jetzt
                order by a.faellig_ab, a.erstellt_am, a.id loop
        if n_exec >= v_max_a then n_gekappt := n_gekappt + 1; exit; end if;
        -- M9 (01.12) R3e : le plafond compte les DESTINATAIRES (le palier 4 sonne toute la GF), comptés avant de sonner ;
        -- un geste qui dépasserait attend le passage suivant (hier : un geste = une cloche)
        if r.aktion in ('starten', 'weitergeben', 'erinnern') then
          v_vorab := public.netz_motor_empfaenger(coalesce(r.palier, 1),
            case when r.aktion = 'erinnern' then (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = r.vorgang_id)
                 else (select s ->> 'funktion_id' from public.tagesbericht_ablaeufe a,
                              jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
                        where a.id = r.ablauf_id and (s ->> 'nr') = coalesce(r.nr, 1)::text limit 1) end, v_heute);
          if n_glocken + cardinality(v_vorab) > v_max_g then n_gekappt := n_gekappt + 1; continue; end if;
        end if;
        v_res := public.netz_motor_ausfuehren(r.id, 'motor');
        n_exec := n_exec + 1;
        if v_res = 'ausgefuehrt' and r.aktion in ('starten', 'weitergeben', 'erinnern') then
          n_glocken := n_glocken + coalesce(cardinality((select x.empfaenger from public.netz_motor_aktionen x where x.id = r.id)), 0);   -- M9 (01.12) R3e (hier : + 1)
        end if;
      end loop;
    end loop;
  end if;

  update public.netz_motor_uhr
     set letzter_lauf = v_jetzt, letzter_modus = case when v_test then 'test' else 'echt' end,
         letzte_zaehler = jsonb_build_object('beobachtet', n_beob, 'neu', n_neu, 'ausgefuehrt', n_exec, 'glocken', n_glocken, 'gekappt', n_gekappt)
   where id = 1;
  return jsonb_build_object('lauf', case when v_test then 'test' else 'echt' end, 'beobachtet', n_beob, 'neu', n_neu,
                            'ausgefuehrt', n_exec, 'glocken', n_glocken, 'gekappt', n_gekappt);
end;
$$;
revoke all on function public.netz_motor_ticken() from public, anon, authenticated;
grant execute on function public.netz_motor_ticken() to service_role;

create or replace function public.netz_motor_entscheiden(p_id uuid, p_wahl text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  a public.netz_motor_aktionen;
  v_res text;
begin
  if p_wahl is null or p_wahl not in ('ja', 'nein') then
    raise exception 'Entscheidung ungültig (ja, nein)' using errcode = '22023';
  end if;
  select * into a from public.netz_motor_aktionen x where x.id = p_id for update;
  if a.id is null then
    raise exception 'Aktion unbekannt' using errcode = '22023';
  end if;
  if p_wahl = 'nein' then
    if a.zustand in ('eingespruch', 'abgelehnt') then return jsonb_build_object('id', a.id, 'zustand', a.zustand); end if;
    if a.zustand not in ('vorgeschlagen', 'wartet') then
      raise exception 'Aktion schon erledigt' using errcode = '22023';
    end if;
    update public.netz_motor_aktionen x
       set zustand = case when a.zustand = 'wartet' then 'eingespruch' else 'abgelehnt' end, erledigt_am = now(), erledigt_von = v_wer::text
     where x.id = a.id;
    if a.aktion = 'schliessen' and a.vorgang_id is not null then   -- M9 (01.12) mineure : l'étape dont la fermeture est refusée est fermée « abgelehnt » / « eingespruch », au nom de la Leitung — le moteur ne la suit plus (hier : ouverte à vie)
      update public.netz_motor_vorgaenge x
         set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = v_wer::text,
             grund = case when a.zustand = 'wartet' then 'eingespruch' else 'abgelehnt' end
       where x.id = a.vorgang_id and x.stand = 'offen';
    end if;
    return jsonb_build_object('id', a.id, 'zustand', case when a.zustand = 'wartet' then 'eingespruch' else 'abgelehnt' end);
  end if;
  if a.zustand not in ('vorgeschlagen', 'wartet') then
    if a.zustand in ('ausgefuehrt', 'kein_empfaenger', 'hinfaellig') then return jsonb_build_object('id', a.id, 'zustand', a.zustand); end if;
    raise exception 'Aktion schon entschieden' using errcode = '22023';
  end if;
  if public.netz_motor_testmodus() then
    raise exception 'Testmodus: der Netz-Motor führt nichts aus' using errcode = '55000';
  end if;
  v_res := public.netz_motor_ausfuehren(a.id, v_wer::text);
  return jsonb_build_object('id', a.id, 'zustand', v_res);
end;
$$;
revoke all on function public.netz_motor_entscheiden(uuid, text) from public, anon;
grant execute on function public.netz_motor_entscheiden(uuid, text) to authenticated, service_role;
