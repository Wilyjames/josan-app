-- =============================================================================
-- 20261201001100 · NETZ — LE MOTEUR CÔTÉ SERVEUR. PARTIE 2/3 : LE PASSAGE ET LES GESTES HUMAINS.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201001000_netz_motor_grund.
--
-- RIEN NE S'EXÉCUTE À LA POSE : aucune tâche planifiée n'est posée ici (cron = geste de M3, fiche
-- docs/schalter/netz-motor-1201.md) ; sans la clé netz:motor_1201 le passage rend {lauf:'aus'} sans rien lire d'autre
-- ni écrire ; avec la clé, le réglage testmodus (VRAI par défaut) ou la clé netz:testmodus_1201 = tout SIMULÉ.
--
-- CE QUE CE FICHIER POSE (fonctions seulement ; aucune table ; aucune donnée existante touchée ; aucun DELETE) :
--  ① netz_motor_ticken() — UN PASSAGE (service_role ; pour pg_cron toutes les 15 min) :
--     ⓐ LE POINT DE DÉPART (aucune rafale à l'allumage) : premier passage, ou plus de 2 h sans passage (clé éteinte
--       puis rallumée) → an_seit = maintenant ; premier passage RÉEL (testmodus éteint) → echt_seit = maintenant.
--       · une proposition (tagesbericht_netz_vorschlaege) née AVANT le départ n'est jamais fermée ni démarrée ;
--       · l'escalade compte les jours ouvrés à partir de max(échéance, jour du départ) : au plus tôt 1 jour ouvré
--         après l'allumage, et UN palier par étape et par jour au plus ;
--       · une étape suivie née avant le départ réel peut être fermée, mais SANS relais (pas de cloche) ;
--       · plafonds par passage : max_aktionen_pro_lauf (25) actions créées ou exécutées, max_glocken_pro_lauf (10)
--         gestes qui sonnent ; le reste attend le passage suivant.
--     ⓑ OBSERVER : chaque dossier funktion_folge en cours (state:ketten) → son étape ouverte est suivie (une ligne
--       netz_motor_vorgaenge ; porteur du jour par tagesbericht_traeger_am, échéance = jours ouvrés du modèle).
--     ⓒ FERMETURE OBSERVÉE d'une étape suivie : dossier abgebrochen (grund abgebrochen) ; étape faite au dossier
--       (erledigt) ; condition configurée schritt_ende remplie (fakt_da) ; signal qui l'a ouverte disparu (signal_weg).
--       On ne ferme JAMAIS sur un fait qu'on ne peut pas juger (groupe D2 éteint, source inconnue).
--     ⓓ FERMETURE OBSERVÉE d'une proposition ouverte dont le fait a disparu (Glocke retirée, fait D2 parti, période
--       du calendrier passée, étape du dossier avancée) : grund signal_weg.
--     ⓔ DÉMARRAGE d'un Ablauf proposé (tun = starten) : seulement au niveau ≥ 2 (au niveau 1, la proposition
--       existante EST le niveau 1) ; l'étape 1 devient suivie (herkunft motor) et son porteur du jour est sonné.
--     ⓕ ESCALADE par paliers (jours ouvrés de retard, réglables) : 1 rappel au porteur du jour → 2 au remplaçant
--       (D1 : remplaçant présent, sans « Kann nicht », plus petit rang) → 3 au porteur du jour de leitung_funktion → 4
--       à la Geschäftsführung (tagesbericht_schreibt = false) ; une cloche par palier, une seule fois.
--     ⓖ EXÉCUTER ce qui est dû (niveau 3 tout de suite ; niveau 2 après le délai d'Einspruch, s'il n'y a pas eu
--       d'Einspruch). Mode test : rien n'est exécuté, chaque geste est journalisé « simuliert ».
--     Chaque geste passe par le NIVEAU EFFECTIF (netz_motor_stufe) : 0 = rien ; 1 = vorgeschlagen (un humain
--     confirme) ; 2 = wartet (Einspruch possible jusqu'à faellig_ab) ; 3 = exécuté au passage.
--  ② netz_motor_ausfuehren(id, wer) — interne : exécute UN geste, après avoir revérifié qu'il vaut encore ; pour le
--     moteur, le NIVEAU est rejugé au moment d'agir (< 2 → rendu à « vorgeschlagen », 0 → hinfaellig).
--     RELAIS : à la fermeture d'une étape (erledigt / fakt_da), le geste « weitergeben » désigne le PORTEUR DU JOUR
--     de la fonction de l'étape suivante par tagesbericht_traeger_am (appelée, jamais réécrite) et le sonne.
--     CLOCHES : par la porte EXISTANTE public.notification_upsert (jamais modifiée), typ 'netz_motor', quelle_id
--     'netz:motor:<id du geste>' : une cloche par geste et par destinataire, rejouable sans doublon.
--  ③ RPC Leitung (tagesbericht_ablauf_konto() = 'leitung' ET clé netz:motor_1201 ; sinon 42501) :
--     netz_motor_lesen() ; netz_motor_entscheiden(id, 'ja' | 'nein') (nein = Einspruch au niveau 2, refus au
--     niveau 1 ; ja = exécuter maintenant, refusé 55000 en mode test) ; netz_motor_stufe_setzen(art, element,
--     aktion, stufe, grund) (un garde-fou au-dessus de 1 : 22023) ; netz_motor_einstellungen_setzen(werte, grund,
--     version) (versionné ; schutz_extra ne peut que grandir).
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261201001100_netz_motor_lauf_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Banc : src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js
-- =============================================================================

-- qui : la Leitung, et la clé --------------------------------------------------------
create or replace function public.netz_motor_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null
     or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — den Netz-Motor steuert die Geschäftsführung' using errcode = '42501';
  end if;
  if not public.netz_motor_an() then
    raise exception 'Der Netz-Motor ist ausgeschaltet' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_motor_leitung() from public, anon, authenticated;
grant execute on function public.netz_motor_leitung() to service_role;

-- le porteur du jour (LA règle de D1, appelée) ------------------------------------------
create or replace function public.netz_motor_traeger(p_funktion text, p_tag date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_funktion is null or to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null then return null; end if;
  return public.tagesbericht_traeger_am(p_funktion, p_tag);
end;
$$;
revoke all on function public.netz_motor_traeger(text, date) from public, anon, authenticated;
grant execute on function public.netz_motor_traeger(text, date) to service_role;

-- les destinataires d'un palier ------------------------------------------------------------
create or replace function public.netz_motor_empfaenger(p_palier int, p_funktion text, p_tag date)
returns uuid[]
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_t uuid := nullif(public.netz_motor_traeger(p_funktion, p_tag) ->> 'traeger', '')::uuid;
  v uuid;
begin
  if p_palier = 1 then
    return case when v_t is null then '{}'::uuid[] else array[v_t] end;
  elsif p_palier = 2 then
    -- le remplaçant (règle D1 : en vigueur, présent, sans « Kann nicht », plus petit rang) autre que le porteur du jour
    select z.profil_id into v from public.tagesbericht_zuordnungen z
     where z.funktion_id = p_funktion and z.art = 'vertretung' and z.archiviert_am is null
       and z.gueltig_ab <= p_tag and (z.gueltig_bis is null or z.gueltig_bis >= p_tag)
       and z.profil_id is distinct from v_t
       and not public.tagesbericht_abwesend_am(z.profil_id, p_tag)
       and not exists (select 1 from public.tagesbericht_absagen a where a.funktion_id = p_funktion and a.profil_id = z.profil_id
                          and a.datum = p_tag and a.archiviert_am is null)
     order by z.rang nulls last, z.gueltig_ab, z.profil_id
     limit 1;
    return case when v is null then '{}'::uuid[] else array[v] end;
  elsif p_palier = 3 then
    v := nullif(public.netz_motor_traeger(nullif(w ->> 'leitung_funktion', ''), p_tag) ->> 'traeger', '')::uuid;
    return case when v is null then '{}'::uuid[] else array[v] end;
  elsif p_palier = 4 then
    return coalesce((select array_agg(p.id order by p.id) from public.profiles p
                      where coalesce(p.aktiv, true) and not public.tagesbericht_schreibt(p.id)), '{}'::uuid[]);
  end if;
  return '{}'::uuid[];
end;
$$;
revoke all on function public.netz_motor_empfaenger(int, text, date) from public, anon, authenticated;
grant execute on function public.netz_motor_empfaenger(int, text, date) to service_role;

-- la cloche, par la porte existante -------------------------------------------------------
create or replace function public.netz_motor_glocke(p_empf uuid[], p_aktion uuid, p_titel text, p_text text)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  e uuid;
  n int := 0;
begin
  if to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is null then
    return 0;
  end if;
  for e in select distinct x from unnest(coalesce(p_empf, '{}'::uuid[])) x where x is not null loop
    perform public.notification_upsert(e, 'netz_motor', 'wichtig'::public.notification_prioritaet, left(p_titel, 160),
                                       left(p_text, 400), '{"view": "tagesbericht"}'::jsonb, 'netz:motor:' || p_aktion::text, null, false);
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.netz_motor_glocke(uuid[], uuid, text, text) from public, anon, authenticated;
grant execute on function public.netz_motor_glocke(uuid[], uuid, text, text) to service_role;

-- ouvrir une étape suivie (porteur du jour, échéance) ; rend l'id, ou null (pas d'étape au modèle, déjà suivie)
create or replace function public.netz_motor_vorgang_oeffnen(p_ablauf text, p_nr int, p_anlass text, p_signal text,
                                                             p_herkunft text, p_vorschlag uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_s jsonb;
  v_t jsonb;
  v_id uuid;
begin
  select s into v_s from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and a.archiviert_am is null and (s ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null then return null; end if;
  v_t := public.netz_motor_traeger(v_s ->> 'funktion_id', v_heute);
  insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, vorschlag_id)
  values (p_ablauf, p_nr, p_anlass, p_signal, p_herkunft, v_s ->> 'funktion_id', nullif(v_t ->> 'traeger', '')::uuid, v_t ->> 'art',
          public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric::int else 0 end),
          p_vorschlag)
  on conflict (ablauf_id, anlass, nr) do nothing
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;

-- créer un geste (une fois par clé) au niveau effectif ; rend l'id, ou null (niveau 0, ou déjà là)
create or replace function public.netz_motor_aktion_anlegen(p_schluessel text, p_aktion text, p_vorgang uuid, p_vorschlag uuid,
  p_ablauf text, p_nr int, p_anlass text, p_signal text, p_palier int, p_grund text, p_test boolean)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  st jsonb := public.netz_motor_stufe(p_aktion, p_ablauf, p_nr, p_signal, p_test);
  v_stufe int := (st ->> 'stufe')::int;
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  v_id uuid;
begin
  if v_stufe = 0 then return null; end if;
  insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, vorschlag_id, ablauf_id, nr, anlass, signal, palier, grund,
                                          stufe, gewollt, schutz, simuliert, zustand, faellig_ab)
  values (case when p_test then 'sim:' else '' end || p_schluessel, p_aktion, p_vorgang, p_vorschlag, p_ablauf, p_nr, p_anlass, p_signal,
          p_palier, p_grund, v_stufe, case when (st ->> 'gewollt')::int <> v_stufe then (st ->> 'gewollt')::int end, st ->> 'schutz',
          p_test,
          case when p_test then 'simuliert' when v_stufe = 1 then 'vorgeschlagen' else 'wartet' end,
          case when p_test or v_stufe = 1 then null when v_stufe = 2 then now() + make_interval(hours => v_h) else now() end)
  on conflict (schluessel) do nothing
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_aktion_anlegen(text, text, uuid, uuid, text, int, text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_aktion_anlegen(text, text, uuid, uuid, text, int, text, text, int, text, boolean) to service_role;

-- ② exécuter UN geste --------------------------------------------------------------------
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
      perform public.netz_motor_glocke(v_empf, a.id, 'Ablauf „' || v_name || '“ · Schritt ' || coalesce(a.nr, 1)::text,
        case a.aktion
          when 'starten' then 'Das Netz hat diesen Ablauf gestartet — der erste Schritt liegt heute bei dir.'
          when 'weitergeben' then 'Der vorige Schritt ist erledigt — dieser Schritt liegt heute bei dir.'
          else case a.palier
            when 1 then 'Dieser Schritt ist überfällig — bitte erledigen.'
            when 2 then 'Dieser Schritt ist überfällig — du bist als Vertretung gefragt.'
            when 3 then 'Dieser Schritt ist überfällig — zur Kenntnis der Leitung.'
            else 'Dieser Schritt ist überfällig — zur Kenntnis der Geschäftsführung.' end
        end);
    end if;
  end if;
  update public.netz_motor_aktionen x
     set zustand = v_ergebnis, erledigt_am = now(), erledigt_von = p_wer,
         empfaenger = case when cardinality(v_empf) > 0 then v_empf end
   where x.id = a.id;
  return v_ergebnis;
end;
$$;
revoke all on function public.netz_motor_ausfuehren(uuid, text) from public, anon, authenticated;
grant execute on function public.netz_motor_ausfuehren(uuid, text) to service_role;

-- ① UN PASSAGE --------------------------------------------------------------------------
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

  -- ⓐ le point de départ
  if u.letzter_lauf is null or u.letzter_lauf < v_jetzt - interval '2 hours' then
    u.an_seit := v_jetzt; u.echt_seit := null;
  end if;
  if v_test then
    u.echt_seit := null;
  elsif u.echt_seit is null then
    u.echt_seit := v_jetzt;
  end if;
  update public.netz_motor_uhr set an_seit = u.an_seit, echt_seit = u.echt_seit where id = 1;
  v_start := case when v_test then u.an_seit else u.echt_seit end;
  v_start_tag := (v_start at time zone 'Europe/Berlin')::date;
  v_lage := jsonb_build_object('heute', v_heute, 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse());

  -- ⓑ observer les dossiers en cours (suivi seulement : aucune cloche, aucun geste)
  for d in select x from jsonb_array_elements(v_lage -> 'dossiers') x where not (x ->> 'abgebrochen')::boolean loop
    v_nr := (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    -- une étape précédente encore suivie ouverte, ou un relais en attente : c'est au relais d'ouvrir (et de sonner)
    if v_nr is not null and (d ->> 'anlass') ~ '^[a-z0-9_]{2,40}$'
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr < v_nr and x.stand = 'offen')
       and not exists (select 1 from public.netz_motor_aktionen a where a.aktion = 'weitergeben' and a.ablauf_id = d ->> 'modell'
                          and a.anlass = d ->> 'anlass' and a.nr = v_nr and a.zustand in ('wartet', 'vorgeschlagen'))
       and public.netz_motor_vorgang_oeffnen(d ->> 'modell', v_nr, d ->> 'anlass', null, 'dossier', null) is not null then
      n_beob := n_beob + 1;
    end if;
  end loop;

  -- ⓒ fermeture observée des étapes suivies
  for r in select * from public.netz_motor_vorgaenge x where x.stand = 'offen' order by x.eroeffnet_am, x.id loop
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

  -- ⓕ escalade : un palier par étape et par jour, compté à partir de max(échéance, jour du départ)
  for r in select * from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.frist is not null order by x.frist, x.id loop
    select max(a.palier), max(a.erstellt_am) into v_palier, v_letzt from public.netz_motor_aktionen a
     where a.vorgang_id = r.id and a.aktion = 'erinnern' and a.simuliert = v_test;
    v_palier := coalesce(v_palier, 0) + 1;
    if v_palier > 4 then continue; end if;
    -- une fermeture déjà calculée pour cette étape : on ne relance pas
    if exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'schliessen'
                and a.zustand in ('vorgeschlagen', 'wartet', 'simuliert')) then continue; end if;
    if v_letzt is not null and (v_letzt at time zone 'Europe/Berlin')::date >= v_heute then continue; end if;
    v_schwelle := case when jsonb_typeof(w #> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]]) = 'number'
                       then (w #>> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]])::numeric::int end;
    if v_schwelle is null or v_schwelle < 1 then continue; end if;
    if public.netz_motor_werktage_seit(greatest(r.frist, v_start_tag), v_heute) < v_schwelle then continue; end if;
    if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
    if public.netz_motor_aktion_anlegen('erinnern:' || r.id::text || ':' || v_palier::text, 'erinnern', r.id, null, r.ablauf_id, r.nr,
                                        r.anlass, r.signal, v_palier, null, v_test) is not null then
      n_neu := n_neu + 1;
    end if;
  end loop;

  -- ⓖ exécuter ce qui est dû (jamais en mode test) ; deux tours pour les relais nés au premier
  if not v_test then
    for v_pass in 1 .. 2 loop
      for r in select a.id, a.aktion from public.netz_motor_aktionen a
                where a.zustand = 'wartet' and a.faellig_ab <= v_jetzt
                order by a.faellig_ab, a.erstellt_am, a.id loop
        if n_exec >= v_max_a then n_gekappt := n_gekappt + 1; exit; end if;
        if r.aktion in ('starten', 'weitergeben', 'erinnern') and n_glocken >= v_max_g then n_gekappt := n_gekappt + 1; continue; end if;
        v_res := public.netz_motor_ausfuehren(r.id, 'motor');
        n_exec := n_exec + 1;
        if v_res = 'ausgefuehrt' and r.aktion in ('starten', 'weitergeben', 'erinnern') then n_glocken := n_glocken + 1; end if;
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

-- ③ RPC de la Leitung --------------------------------------------------------------------
create or replace function public.netz_motor_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  u public.netz_motor_uhr;
begin
  perform public.netz_motor_leitung();
  select * into u from public.netz_motor_uhr where id = 1;
  return jsonb_build_object(
    'testmodus', public.netz_motor_testmodus(),
    'stufen_an', public.netz_motor_schalter('netz:stufen_1201'),
    'an_seit', u.an_seit, 'echt_seit', u.echt_seit, 'letzter_lauf', u.letzter_lauf, 'zaehler', coalesce(u.letzte_zaehler, '{}'::jsonb),
    'einstellungen', public.netz_motor_werte(),
    'vorgaenge_offen', (select count(*) from public.netz_motor_vorgaenge v where v.stand = 'offen'),
    'offen', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'aktion', a.aktion, 'ablauf_id', a.ablauf_id, 'nr', a.nr,
               'anlass', a.anlass, 'palier', a.palier, 'grund', a.grund, 'stufe', a.stufe, 'schutz', a.schutz, 'zustand', a.zustand,
               'faellig_ab', a.faellig_ab, 'erstellt_am', a.erstellt_am) order by a.erstellt_am desc, a.id)
               from public.netz_motor_aktionen a where a.zustand in ('vorgeschlagen', 'wartet')), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_motor_lesen() from public, anon;
grant execute on function public.netz_motor_lesen() to authenticated, service_role;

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

create or replace function public.netz_motor_stufe_setzen(p_art text, p_element text, p_aktion text, p_stufe int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_schutz text;
  s public.netz_motor_stufen;
begin
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal')
     or coalesce(p_element, '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
     or coalesce(p_aktion, 'alle') not in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')
     or p_stufe is null or p_stufe not between 0 and 3
     or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Stufe ungültig (art, element, aktion, stufe 0–3)' using errcode = '22023';
  end if;
  v_schutz := public.netz_motor_schutz_element(p_art, p_element);
  if v_schutz is not null and p_stufe > 1 then
    raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe 1 (Vorschlagen)', v_schutz using errcode = '22023';
  end if;
  insert into public.netz_motor_stufen (art, element, aktion, stufe, geaendert_am, geaendert_von, grund)
  values (p_art, p_element, coalesce(p_aktion, 'alle'), p_stufe, now(), v_wer, nullif(btrim(coalesce(p_grund, '')), ''))
  on conflict (art, element, aktion) do update
    set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von, grund = excluded.grund
  returning * into s;
  return jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz);
end;
$$;
revoke all on function public.netz_motor_stufe_setzen(text, text, text, int, text) from public, anon;
grant execute on function public.netz_motor_stufe_setzen(text, text, text, int, text) to authenticated, service_role;

create or replace function public.netz_motor_einstellungen_setzen(p_werte jsonb, p_grund text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  e public.netz_motor_einstellungen;
  d jsonb := public.netz_motor_standard();
  k text;
  v_alt jsonb;
begin
  if jsonb_typeof(p_werte) is distinct from 'object' or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_werte) loop
    if not (d ? k) then raise exception 'Einstellung unbekannt: %', k using errcode = '22023'; end if;
  end loop;
  if (p_werte ? 'testmodus' and jsonb_typeof(p_werte -> 'testmodus') <> 'boolean')
     or (p_werte ? 'einspruch_stunden' and not (jsonb_typeof(p_werte -> 'einspruch_stunden') = 'number' and (p_werte ->> 'einspruch_stunden')::numeric between 1 and 168))
     or (p_werte ? 'stufe_max' and not (jsonb_typeof(p_werte -> 'stufe_max') = 'number' and (p_werte ->> 'stufe_max')::numeric in (0, 1, 2, 3)))
     or (p_werte ? 'max_aktionen_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_aktionen_pro_lauf') = 'number' and (p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 500))
     or (p_werte ? 'max_glocken_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_glocken_pro_lauf') = 'number' and (p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 200))
     or (p_werte ? 'leitung_funktion' and coalesce(p_werte ->> 'leitung_funktion', '') !~ '^[a-z0-9_]{2,40}$')
     or (p_werte ? 'stufen_standard' and (jsonb_typeof(p_werte -> 'stufen_standard') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'stufen_standard') x
            where x.key not in ('schliessen', 'erinnern', 'starten', 'weitergeben') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not in (0, 1, 2, 3))))
     or (p_werte ? 'paliers' and (jsonb_typeof(p_werte -> 'paliers') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'paliers') x
            where x.key not in ('erinnerung', 'vertretung', 'leitung', 'gf') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not between 1 and 60)))
     or (p_werte ? 'schritt_ende' and (jsonb_typeof(p_werte -> 'schritt_ende') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'schritt_ende') x
            where x.key !~ '^[a-z0-9_]{2,40}#[1-8]$' or jsonb_typeof(x.value) <> 'object'
               or coalesce(x.value ->> 'quelle', '') !~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' or coalesce(x.value ->> 'wenn', 'da') not in ('da', 'weg'))))
     or (p_werte ? 'schutz_extra' and (jsonb_typeof(p_werte -> 'schutz_extra') <> 'array' or exists (
           select 1 from jsonb_array_elements(p_werte -> 'schutz_extra') x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^[A-Za-z0-9_:#./-]{2,160}$'))) then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  -- les garde-fous ajoutés ne se retirent pas par un réglage
  v_alt := coalesce(e.werte -> 'schutz_extra', '[]'::jsonb);
  if p_werte ? 'schutz_extra' and exists (select 1 from jsonb_array_elements(v_alt) x where not ((p_werte -> 'schutz_extra') @> jsonb_build_array(x))) then
    raise exception 'Schutz: ein Schutz-Element lässt sich nicht per Einstellung entfernen' using errcode = '22023';
  end if;
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || p_werte, version = e.version + 1, geaendert_am = now(), geaendert_von = v_wer,
         grund = nullif(btrim(coalesce(p_grund, '')), '')
   where id = 1;
  return jsonb_build_object('version', e.version + 1, 'werte', public.netz_motor_werte());
end;
$$;
revoke all on function public.netz_motor_einstellungen_setzen(jsonb, text, int) from public, anon;
grant execute on function public.netz_motor_einstellungen_setzen(jsonb, text, int) to authenticated, service_role;
