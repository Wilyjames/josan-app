-- =============================================================================
-- 20261214190000 · AUTO-KOMM (14.12.2026) — KOMMUNIKATION & SMART LAUFEN VON ALLEIN (sauf la paie).
-- Ordre de la propriétaire (14.12, 07:04 / 07:10) transmis par Z1 : « tout le système tourne seul, von allein, sauf la paie ».
-- Domaine : Glocken, Chat, Tagesbericht (rappels, Übergabe, Vertretung), Koordination.
-- =============================================================================
-- CLÉS : read_from["autopilot:komm_1214"] = "an" ET read_from["zwilling:autopilot_1214"] = "an" (clé maîtresse,
-- posée par AUTO). L'une absente ou autre valeur = AUS : le tic rend {"an": false} sans rien lire ni écrire, la lecture
-- rend {"an": false} — l'app d'aujourd'hui, bit pour bit. Les fonctions d'hier sont APPELÉES (tagesbericht_uebergabe_glocken,
-- tagesbericht_dialog_glocke, tagesbericht_dialog_glocke_weg, tagesbericht_abwesend_am, tagesbericht_themen_am) ; AUCUN
-- corps existant n'est redéfini (tagesbericht_auto_glocke_1128 reste intacte : relevé m02, décision DOK 14.12 soir) ; A4/A5
-- ont leur propre cloche « Übergabe offen ». Aucun deuxième moteur : le Netz reste le moteur des
-- Abläufe ; ce fichier ne fait que ranger les cloches qu'il laisse et lancer ce qui attendait un clic.
-- -----------------------------------------------------------------------------
-- CE QUE CE FICHIER POSE (additif, rejouable) :
--  ① public.komm_autopilot_1214_spur — la trace « automatisch » (quoi, pourquoi, combien, objet par son id technique ;
--     jamais un nom, jamais un texte de rapport). RLS, aucun accès direct, tabellen_klassen, jamais effacée.
--  ② public.komm_autopilot_1214_an() — les deux clés.
--  ③ A1 « Vertretung meldet sich von allein » : tagesbericht_uebergabe_glocken(true) n'était appelée par AUCUN cron
--     (la cloche « Funktion … heute zu vertreten » au porteur du jour, « … ungedeckt » à la Leitung, attendaient un
--     appel). Le tic l'appelle, sous les clés d'hier du module (modul, vertretung, uebergabe) EN PLUS des deux clés.
--     Destinataires : le porteur Vertretung (UN profil par fonction) ; ungedeckt : sonder.vollzugriff (la Leitung).
--     Plafond : une cloche par (fonction, jour, personne), par construction (quelle_id du jour).
--  ④ A2 « Glocke erlischt von allein » : la cloche d'une offre de Weitergabe décidée ou dont le jour est passé est retirée
--     (zurueckgezogen_am, jamais un DELETE). Les cloches netz:motor:<aktion> : leur retrait revient au moteur du Netz d'AUTO
--     (décision DOK 14.12, une seule main), plus rien ici.
--  ⑤ A3 « Weitergabe entschieden von allein » (délai décidé par la propriétaire le 14.12 : « 3 jours, avec plusieurs
--     cloches ») : une offre « angeboten » (Tagesbericht, Aufgabe abgeben) ne reste plus sans réponse. Si la personne qui
--     la reçoit est absente ce jour-là (tagesbericht_abwesend_am : fenêtre de Vertretung, jour Urlaub/Krank/Frei du
--     Tagesbericht — jamais le module RH des absences, jamais la paie) → refusée tout de suite (réversible : l'offrant la
--     redonne à une autre personne). Sinon : Erinnerung à +24 Std., dernière cloche à +48 Std. (« wird in 24 Std.
--     automatisch übernommen »), puis acceptée à 72 Std., comme si la personne avait dit oui. Toute réponse arrête la
--     chaîne. Qui a déjà la tâche ce jour-là → refusée. Chaque décision : cloche à l'offrant et à la personne si acceptée,
--     trace « automatisch » avec la raison. Plafond : 3 cloches de rappel par destinataire et par jour.
--  ②b Les règles : chaque automatisme porte un identifiant stable (komm:<geste>) ; niveau, délai et nombres lus dans
--     komm_autopilot_1214_regel() seulement (la future console d'autonomie n'aura qu'à remplacer ce corps).
--  ⑤b A4 (Übergabe « Gelesen und übernommen ») et A5 (Rückgabe-Notiz) : une cloche à soi, « Übergabe offen »
--     (komm_autopilot_1214_uebergabe_glocke, quelle komm:uebergabe-erinnerung), mêmes destinataires que le rappel du
--     Tagesbericht ; tagesbericht_auto_glocke_1128 n'est PAS touchée (décision DOK 14.12 soir). Une cloche vivante par
--     personne, relancée au plus une fois par jour, envoyée les jours ouvrés entre 07 et 19 h. L'accusé et le texte restent humains.
--  ⑥ public.komm_autopilot_1214_ticken() — le tic (service_role seulement), et le job pg_cron « komm-autopilot-1214 »
--     (toutes les 30 min). Clés AUS : le job tourne et ne fait rien.
--  ⑦ public.komm_autopilot_1214_heute() — l'écran : « Heute automatisch erledigt: n » (par sorte) et ce qui attend
--     vraiment la personne qui lit (ses offres de Weitergabe encore dans le délai). Un compte bureau ACTIF seulement.
-- PAIE : rien lu, rien changé (aucune table lohn*, aucune Abwesenheit côté paie, aucun Stundenzettel).
-- Clés interdites : aucune lue ni présumée. Aucun DELETE. search_path '' partout ; REVOKE public/anon.
-- INVERSE : supabase/rollback/20261214190000_komm_autopilot_1214_inverse.sql (retire le job, neutralise le tic ;
-- n'efface rien).
-- =============================================================================

-- ① la trace ---------------------------------------------------------------------------------------------------------------
create table if not exists public.komm_autopilot_1214_spur (
  id     bigint generated always as identity primary key,
  am     timestamptz not null default now(),
  tag    date not null default ((now() at time zone 'Europe/Berlin')::date),
  art    text not null check (art in ('vertretung_glocke', 'glocke_erloschen', 'weitergabe_angenommen',
                                      'weitergabe_abgelehnt', 'weitergabe_glocke_erloschen',
                                      'quittung_erinnerung', 'rueckgabe_erinnerung', 'erinnerung_erloschen',
                                      'weitergabe_erinnerung')),
  grund  text not null check (length(grund) between 1 and 300),
  anzahl int  not null default 1 check (anzahl between 0 and 100000),
  bezug  text check (bezug is null or bezug ~ '^[A-Za-z0-9_:#./-]{1,200}$')
);
comment on table public.komm_autopilot_1214_spur is
  'AUTO-KOMM (14.12.2026) : Spur « automatisch » der Kommunikation (Glocken, Vertretung, Weitergabe) — was, warum, wie viele; nie ein Name. Nur über RPC. Nie löschen.';
create index if not exists komm_autopilot_1214_spur_tag_idx on public.komm_autopilot_1214_spur (tag, art);
alter table public.komm_autopilot_1214_spur enable row level security;
revoke all on table public.komm_autopilot_1214_spur from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('komm_autopilot_1214_spur', 'system', 'AUTO-KOMM (14.12) : Spur jeder automatischen Handlung der Kommunikation (Glocke, Vertretung, Weitergabe), ohne Namen, nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- ② les deux clés ----------------------------------------------------------------------------------------------------------
create or replace function public.komm_autopilot_1214_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select (value ->> 'autopilot:komm_1214') = 'an' and (value ->> 'zwilling:autopilot_1214') = 'an'
                     from public.app_config where key = 'read_from'), false);
$$;
revoke all on function public.komm_autopilot_1214_an() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_an() to service_role;

create or replace function public.komm_autopilot_1214_spur_schreiben(p_art text, p_grund text, p_anzahl int, p_bezug text)
returns void language sql volatile security definer set search_path = '' as $$
  insert into public.komm_autopilot_1214_spur (art, grund, anzahl, bezug)
  select p_art, p_grund, coalesce(p_anzahl, 1), p_bezug where coalesce(p_anzahl, 1) > 0;
$$;
revoke all on function public.komm_autopilot_1214_spur_schreiben(text, text, int, text) from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_spur_schreiben(text, text, int, text) to service_role;

-- ②b LES RÈGLES : chaque automatisme a UN identifiant stable (komm:<geste>), sa classe, le NIVEAU REQUIS sur l'échelle unique
--     « Selbstständigkeit » 1–5 (AUTO, travail/AUTO/INTERFACE-1214.md : 1–2 proposer, 3 préparer et attendre un « Ja »,
--     4–5 agir seul avec le délai du geste) et son délai. Le NIVEAU RÉGLÉ se lit chez AUTO, par son lecteur unique
--     public.autopilot_darf('komm', niveau requis) — jamais ici. Les délais (72 Std., cadence 24 Std., 3 par jour, 168 Std.)
--     restent attachés aux gestes : ce ne sont pas des réglages de la page.
create or replace function public.komm_autopilot_1214_regel(p_id text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select (select jsonb_build_object('id', r.id, 'klasse', r.klasse, 'noetig', r.noetig, 'stunden', r.stunden) || r.extra
    from (values
      ('komm:vertretung_glocke',      'person', 2,   0, '{}'::jsonb),
      ('komm:glocke_erloeschen',      'person', 2,   0, '{}'::jsonb),
      ('komm:weitergabe_abwesend',    'plan',   4,   0, '{}'::jsonb),
      ('komm:weitergabe_erinnern',    'plan',   3,   0, '{"takt_stunden": 24, "glocken_pro_tag": 3}'::jsonb),
      ('komm:weitergabe_uebernehmen', 'plan',   4,  72, '{}'::jsonb),
      ('komm:quittung_erinnern',      'person', 2,   0, '{}'::jsonb),
      ('komm:rueckgabe_erinnern',     'person', 2, 168, '{}'::jsonb)
    ) r(id, klasse, noetig, stunden, extra) where r.id = p_id);
$$;
revoke all on function public.komm_autopilot_1214_regel(text) from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_regel(text) to service_role;

-- le geste peut-il partir ? Le lecteur unique d'AUTO décide (maîtresse ∧ autopilot:komm_1214 ∧ niveau réglé ≥ requis).
-- Sans le lecteur (base sans les migrations d'AUTO) : les deux clés seules (komm_autopilot_1214_an), comme hier soir.
-- Identifiant inconnu : jamais.
create or replace function public.komm_autopilot_1214_regel_an(p_id text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_noetig int := (public.komm_autopilot_1214_regel(p_id) ->> 'noetig')::int;
begin
  if v_noetig is null then return false; end if;
  if to_regprocedure('public.autopilot_darf(text,integer)') is not null then
    return coalesce(public.autopilot_darf('komm', v_noetig), false);
  end if;
  return public.komm_autopilot_1214_an();
end;
$$;
revoke all on function public.komm_autopilot_1214_regel_an(text) from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_regel_an(text) to service_role;

-- ③ A1 : les cloches de Vertretung, sans clic -------------------------------------------------------------------------------
create or replace function public.komm_autopilot_1214_vertretung()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  r jsonb;
  n int;
begin
  if to_regprocedure('public.tagesbericht_uebergabe_glocken(boolean)') is null or not public.komm_autopilot_1214_regel_an('komm:vertretung_glocke')
     or not (public.tagesbericht_an() and public.tagesbericht_vertretung_an() and public.tagesbericht_uebergabe_an()) then
    return jsonb_build_object('gelaufen', false);
  end if;
  r := public.tagesbericht_uebergabe_glocken(true);
  n := case when coalesce((r ->> 'ausgefuehrt')::boolean, false) then coalesce((r ->> 'senden')::int, 0) else 0 end;
  perform public.komm_autopilot_1214_spur_schreiben('vertretung_glocke',
    'Vertretung: Träger*in der Funktion heute bzw. Leitung bei ungedeckter Funktion automatisch benachrichtigt.', n, null);
  return jsonb_build_object('gelaufen', true, 'senden', n, 'zurueckziehen', coalesce((r ->> 'zurueckziehen')::int, 0));
end;
$$;
revoke all on function public.komm_autopilot_1214_vertretung() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_vertretung() to service_role;

-- ④ A2 : la cloche s'éteint quand son fait a disparu ------------------------------------------------------------------------
create or replace function public.komm_autopilot_1214_glocken_erloeschen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
-- Les cloches netz:motor:<aktion> NE SONT PLUS retirées ici (décision DOK 14.12, une seule main) : leur retrait revient au
-- moteur du Netz d'AUTO (netz_motor_ticken), demandé à AUTO par message. Ici : seulement les cloches d'une offre de
-- Weitergabe décidée ou dont le jour est passé (liées à A3). La clé « netz » de la réponse reste, à 0, pour l'écran.
declare
  n_wg int := 0;
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
begin
  if to_regclass('public.notifications') is null or not public.komm_autopilot_1214_regel_an('komm:glocke_erloeschen') then
    return jsonb_build_object('netz', 0, 'weitergabe', 0);
  end if;
  perform set_config('josan.intern', 'on', true);
  if to_regclass('public.tagesbericht_weitergaben') is not null then
    with zu as (
      update public.notifications n set zurueckgezogen_am = now()
       where n.zurueckgezogen_am is null
         and n.quelle_id like 'tb:wg:%'
         and exists (select 1 from public.tagesbericht_weitergaben w
                      where n.quelle_id like 'tb:wg:' || w.id::text || ':konto:%'
                        and (w.status <> 'angeboten' or w.datum < v_heute))
      returning 1)
    select count(*) into n_wg from zu;
  end if;
  perform set_config('josan.intern', '', true);
  perform public.komm_autopilot_1214_spur_schreiben('weitergabe_glocke_erloschen',
    'Glocke einer Weitergabe ausgeschaltet: das Angebot ist entschieden oder der Tag ist vorbei.', n_wg, null);
  return jsonb_build_object('netz', 0, 'weitergabe', n_wg);
end;
$$;
revoke all on function public.komm_autopilot_1214_glocken_erloeschen() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_glocken_erloeschen() to service_role;

-- ⑤ A3 : une offre de Weitergabe ne reste plus sans réponse -----------------------------------------------------------------
create or replace function public.komm_autopilot_1214_einspruch_stunden()
returns int language sql stable security definer set search_path = '' as $$
  select greatest(1, least(coalesce((public.komm_autopilot_1214_regel('komm:weitergabe_uebernehmen') ->> 'stunden')::int, 72), 168));
$$;
revoke all on function public.komm_autopilot_1214_einspruch_stunden() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_einspruch_stunden() to service_role;

-- A3 (décision de la propriétaire, 14.12 via DOK : « Le délai c'est 3 jours, avec plusieurs cloches ») :
--   règle komm:weitergabe_uebernehmen (niveau 2, 72 Std., cloches toutes les 24 Std.) ; absent → règle komm:weitergabe_abwesend.
--   La cloche de la remise existe déjà (tb:wg:<id>:konto:<an>, posée par le Tagesbericht). Puis, sans réponse :
--   à +24 Std. une Erinnerung, à +48 Std. la dernière « wird in 24 Std. automatisch übernommen » (une par palier, jamais
--   réémise ; un palier manqué n'est pas rattrapé : seul le palier en cours sonne) ; à 72 Std. acceptée, cloche à la personne
--   ET à l'offrant, trace « automatisch » avec la raison. Toute réponse (Annehmen / Ablehnen) sort l'offre de « angeboten » :
--   la chaîne s'arrête, ses cloches s'éteignent (tb:wg:<id>:konto:%, A2). Plafond : glocken_pro_tag cloches de rappel par
--   destinataire et par jour (Berlin) ; au-delà, le rappel attend le tic du lendemain. Plus d'acceptation « le jour même » :
--   seul le délai décide.
create or replace function public.komm_autopilot_1214_weitergaben()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_regel jsonb := public.komm_autopilot_1214_regel('komm:weitergabe_erinnern');
  v_allein boolean := public.komm_autopilot_1214_regel_an('komm:weitergabe_uebernehmen');   -- niveau 4–5 : acceptée seule
  v_erinnern boolean := public.komm_autopilot_1214_regel_an('komm:weitergabe_erinnern');    -- niveau 3 : rappels, le « Ja » reste à la personne
  v_h int := public.komm_autopilot_1214_einspruch_stunden();
  v_takt int := greatest(1, coalesce((v_regel ->> 'takt_stunden')::int, 24));
  v_max int := greatest(0, coalesce((v_regel ->> 'glocken_pro_tag')::int, 3));
  v_letzte int;
  v_stufe int;
  v_alter numeric;
  v_quelle text;
  w record;
  v_titel text;
  v_ziel text;
  v_grund text;
  n_ja int := 0;
  n_nein int := 0;
  n_er int := 0;
begin
  if to_regclass('public.tagesbericht_weitergaben') is null
     or to_regprocedure('public.tagesbericht_dialog_an()') is null or not public.tagesbericht_dialog_an() then
    return jsonb_build_object('gelaufen', false);
  end if;
  v_letzte := greatest(0, (v_h - 1) / v_takt);   -- 72/24 → paliers 1 et 2 (le dernier annonce l'acceptation)
  for w in select x.* from public.tagesbericht_weitergaben x
            where x.status = 'angeboten' and x.datum >= v_heute
            order by x.erstellt_am, x.id
            for update skip locked loop
    v_ziel := null;
    v_alter := extract(epoch from (now() - w.erstellt_am)) / 3600;
    if public.tagesbericht_abwesend_am(w.an, w.datum) then
      if public.komm_autopilot_1214_regel_an('komm:weitergabe_abwesend') then
        v_ziel := 'abgelehnt';
        v_grund := 'abwesend';
      end if;
    elsif v_alter >= v_h and v_allein then
      if exists (select 1 from public.tagesbericht_themen_am(w.an, w.datum) a where a.thema_id = w.thema_id) then
        v_ziel := 'abgelehnt';
        v_grund := 'schon_da';
      else
        v_ziel := 'angenommen';
        v_grund := 'frist_abgelaufen';
      end if;
    elsif v_alter < v_h and v_erinnern then
      -- la chaîne de cloches : le palier en cours, s'il n'a pas encore sonné, dans le plafond du jour
      v_stufe := least(floor(v_alter / v_takt)::int, v_letzte);
      v_quelle := 'tb:wg:' || w.id::text || ':konto:' || w.an::text || ':e' || v_stufe;
      if v_stufe >= 1
         and not exists (select 1 from public.notifications n where n.empfaenger_id = w.an and n.quelle_id = v_quelle)
         and (select count(*) from public.notifications n
               where n.empfaenger_id = w.an and n.quelle_id ~ '^tb:wg:.+:e[0-9]+$'
                 and (n.created_at at time zone 'Europe/Berlin')::date = (now() at time zone 'Europe/Berlin')::date) < v_max then
        select t.titel into v_titel from public.tagesbericht_themen t where t.id = w.thema_id;
        perform public.tagesbericht_dialog_glocke(w.an, 'tagesbericht_weitergabe', 'wichtig',
          case when v_stufe >= v_letzte and v_allein then 'Letzte Erinnerung: ' else 'Erinnerung: ' end
            || 'Aufgabe für dich · ' || left(coalesce(v_titel, ''), 80) || ' · ' || to_char(w.datum, 'DD.MM.'),
          case when not v_allein then 'Bitte annehmen oder ablehnen.'
               when v_stufe >= v_letzte
               then 'Ohne Antwort wird sie in ' || greatest(1, ceil(v_h - v_alter))::int || ' Std. automatisch übernommen. Annehmen oder ablehnen?'
               else 'Bitte annehmen oder ablehnen — ohne Antwort wird sie nach ' || v_h || ' Std. automatisch übernommen.' end,
          jsonb_build_object('view', 'tagesbericht', 'datum', w.datum),
          v_quelle, false);
        n_er := n_er + 1;
        perform public.komm_autopilot_1214_spur_schreiben('weitergabe_erinnerung',
          'Weitergabe ohne Antwort seit ' || (v_stufe * v_takt) || ' Std.: automatisch erinnert.', 1, w.id::text);
      end if;
    end if;
    continue when v_ziel is null;
    update public.tagesbericht_weitergaben x set status = v_ziel, entschieden_am = now()
     where x.id = w.id and x.status = 'angeboten';
    continue when not found;
    perform public.tagesbericht_dialog_glocke_weg('tb:wg:' || w.id::text || ':konto:%');
    select t.titel into v_titel from public.tagesbericht_themen t where t.id = w.thema_id;
    perform public.tagesbericht_dialog_glocke(w.von, 'tagesbericht_weitergabe_entschieden', 'info',
      case when v_ziel = 'angenommen' then 'Aufgabe automatisch übernommen: ' else 'Aufgabe automatisch nicht übernommen: ' end
        || left(coalesce(v_titel, ''), 80) || ' · ' || to_char(w.datum, 'DD.MM.'),
      case v_grund when 'abwesend' then 'Die Person ist an dem Tag nicht da — bitte jemand anderem geben.'
                   when 'schon_da' then 'Die Person hat die Aufgabe an dem Tag schon.'
                   else 'Ohne Antwort nach ' || v_h || ' Std. — automatisch übernommen.' end,
      jsonb_build_object('view', 'tagesbericht', 'datum', w.datum),
      'tb:wgd:' || w.id::text || ':konto:' || w.von::text, true);
    if v_ziel = 'angenommen' then
      perform public.tagesbericht_dialog_glocke(w.an, 'tagesbericht_weitergabe_entschieden', 'info',
        'Aufgabe automatisch übernommen: ' || left(coalesce(v_titel, ''), 80) || ' · ' || to_char(w.datum, 'DD.MM.'),
        'Ohne Antwort nach ' || v_h || ' Std. — sie steht jetzt in deinem Tagesbericht.',
        jsonb_build_object('view', 'tagesbericht', 'datum', w.datum),
        'tb:wga:' || w.id::text || ':konto:' || w.an::text, true);
      n_ja := n_ja + 1;
      perform public.komm_autopilot_1214_spur_schreiben('weitergabe_angenommen',
        'Weitergabe ohne Antwort nach ' || v_h || ' Std. und ' || v_letzte || ' Erinnerungen automatisch übernommen.', 1, w.id::text);
    else
      n_nein := n_nein + 1;
      perform public.komm_autopilot_1214_spur_schreiben('weitergabe_abgelehnt',
        case v_grund when 'abwesend' then 'Weitergabe automatisch abgelehnt: Person an dem Tag abwesend.'
                     else 'Weitergabe automatisch abgelehnt: Person hat die Aufgabe schon.' end, 1, w.id::text);
    end if;
  end loop;
  return jsonb_build_object('gelaufen', true, 'angenommen', n_ja, 'abgelehnt', n_nein, 'erinnert', n_er);
end;
$$;
revoke all on function public.komm_autopilot_1214_weitergaben() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_weitergaben() to service_role;

-- ⑤b A4 / A5 : LA CLOCHE « ÜBERGABE OFFEN » (décision DOK 14.12 soir : tagesbericht_auto_glocke_1128 reste intacte) ---------
--  Une cloche à soi (komm:uebergabe-erinnerung), posée par le tic les jours ouvrés entre 07 et 19 h, UNE par personne, aux
--  mêmes destinataires que le rappel du Tagesbericht ; elle porte, sous les deux clés de ce fichier, ce qui reste à faire de
--  l'Übergabe :
--  A4 komm:quittung_erinnern — la personne qui PORTE aujourd'hui une fonction par remplacement (tagesbericht_traeger_am, art
--     vertretung), note lisible aujourd'hui (tagesbericht_uebergabe_tage), pas quittiert dans sa version en cours → une ligne
--     « Übergabe von <Funktion> lesen und bestätigen » (sous tagesbericht:uebergabe_quittung).
--  A5 komm:rueckgabe_erinnern — fenêtre finie dans le délai de la règle (168 Std.), la personne a PORTÉ une fonction du/de la
--     titulaire par remplacement pendant la fenêtre (28 derniers jours au plus) et n'a pas écrit sa Rückgabe → une ligne
--     « Rückgabe-Notiz für <Funktion> schreiben (bis TT.MM.) » (sous tagesbericht:rueckgabe).
--  L'accusé et le texte restent humains. Fait → la ligne disparaît au passage suivant ; plus rien d'ouvert → la cloche se retire
--  (la voie d'hier). Clés AUS : komm_autopilot_1214_tb_zusatz rend '{}' et la cloche « Übergabe offen » ne se pose pas.
create or replace function public.komm_autopilot_1214_tb_zusatz(p_profil uuid, p_heute date)
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare
  v text[] := '{}'::text[];
  v_r5tage int := greatest(1, (public.komm_autopilot_1214_regel('komm:rueckgabe_erinnern') ->> 'stunden')::int / 24);
begin
  if p_profil is null or p_heute is null or not public.komm_autopilot_1214_an() then return v; end if;
  begin
    if public.komm_autopilot_1214_regel_an('komm:quittung_erinnern')
       and to_regprocedure('public.tagesbericht_uebergabe_quittung_an()') is not null and public.tagesbericht_uebergabe_quittung_an() then
      select v || coalesce(array_agg('Übergabe von ' || x.name || ' lesen und „Gelesen und übernommen“ bestätigen' order by x.name), '{}'::text[])
        into v
        from (select n.id, f.name, n.version
                from public.tagesbericht_uebergaben n
                join public.tagesbericht_funktionen f on f.id = n.funktion_id
               where n.archiviert_am is null and n.text is not null
                 and public.tagesbericht_traeger_am(n.funktion_id, p_heute) ->> 'art' = 'vertretung'
                 and (public.tagesbericht_traeger_am(n.funktion_id, p_heute) ->> 'traeger')::uuid = p_profil) x
       where p_heute = any (public.tagesbericht_uebergabe_tage(x.id, p_profil))
         and not exists (select 1 from public.tagesbericht_uebergabe_quittungen q
                          where q.uebergabe_id = x.id and q.profil_id = p_profil and q.notiz_version = x.version);
    end if;
    if public.komm_autopilot_1214_regel_an('komm:rueckgabe_erinnern')
       and to_regprocedure('public.tagesbericht_rueckgabe_an()') is not null and public.tagesbericht_rueckgabe_an() then
      select v || coalesce(array_agg(distinct 'Rückgabe-Notiz für ' || y.name || ' schreiben (bis ' || to_char(y.bis + v_r5tage, 'DD.MM.') || ')'), '{}'::text[])
        into v
        from (select w.id fenster_id, w.bis, f.id funktion_id, f.name
                from public.tagesbericht_fenster w
                join public.tagesbericht_zuordnungen h on h.profil_id = w.profil_id and h.art = 'haupt' and h.archiviert_am is null
                join public.tagesbericht_funktionen f on f.id = h.funktion_id and f.archiviert_am is null
                cross join lateral generate_series(greatest(w.von, w.bis - 27), w.bis, interval '1 day') d
                cross join lateral (select public.tagesbericht_traeger_am(f.id, d::date) t) t
               where w.archiviert_am is null and w.bis is not null and w.bis between p_heute - v_r5tage and p_heute - 1
                 and h.gueltig_ab <= d::date and (h.gueltig_bis is null or h.gueltig_bis >= d::date)
                 and t.t ->> 'art' = 'vertretung' and (t.t ->> 'traeger')::uuid = p_profil) y
       where not exists (select 1 from public.tagesbericht_rueckgaben r
                          where r.fenster_id = y.fenster_id and r.funktion_id = y.funktion_id and r.profil_id = p_profil
                            and r.archiviert_am is null and r.text is not null);
    end if;
  exception when others then
    return '{}'::text[];   -- le rappel d'hier ne tombe jamais à cause de ce complément
  end;
  return v;
end;
$$;
revoke all on function public.komm_autopilot_1214_tb_zusatz(uuid, date) from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_tb_zusatz(uuid, date) to service_role;

-- komm_autopilot_1214_uebergabe_glocke : UNE cloche à soi (quelle « komm:uebergabe-erinnerung »), distincte du rappel du
-- Tagesbericht. tagesbericht_auto_glocke_1128 (20261128430000) reste INTACTE (relevé m02 des écarts anciens, décision DOK
-- 14.12 soir : « laisse-la intacte ; passe par une fonction neuve »). Mêmes destinataires que le rappel d'hier (compte bureau
-- ACTIF qui écrit le Tagesbericht), mêmes lignes (le complément ci-dessus). Plus rien d'ouvert → la cloche se retire.
-- Plafond : une cloche vivante par personne ; relancée au plus une fois par jour, envoyée les jours ouvrés entre 07 et 19 h (Berlin).
create or replace function public.komm_autopilot_1214_uebergabe_glocke(p_profil uuid, p_heute date, p_senden boolean)
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  v_quelle constant text := 'komm:uebergabe-erinnerung';
  v_titel constant text := 'Übergabe offen';
  v_ziel constant jsonb := '{"view": "tagesbericht"}'::jsonb;
  v_zusatz text[] := '{}'::text[];
  v_text text;
  alt public.notifications;
begin
  if p_profil is null or p_heute is null then return 'nichts'; end if;
  select * into alt from public.notifications n where n.empfaenger_id = p_profil and n.quelle_id = v_quelle;
  if exists (select 1 from public.profiles p where p.id = p_profil and p.role = 'disposition' and coalesce(p.aktiv, true))
     and public.tagesbericht_schreibt(p_profil) then
    v_zusatz := public.komm_autopilot_1214_tb_zusatz(p_profil, p_heute);
  end if;
  if cardinality(v_zusatz) = 0 then
    if alt.id is not null and alt.zurueckgezogen_am is null then
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set zurueckgezogen_am = now() where n.id = alt.id and n.zurueckgezogen_am is null;
      perform set_config('josan.intern', '', true);
      return 'zurueckgezogen';
    end if;
    return 'nichts';
  end if;
  v_text := left('Übergabe: ' || array_to_string(v_zusatz, '; ') || '.', 360);
  if alt.id is not null and (alt.text = v_text or starts_with(coalesce(alt.text, ''), v_text || ' · erneut ')) and alt.titel = v_titel then
    if alt.zurueckgezogen_am is null and alt.gelesen_am is null then
      return 'unveraendert';   -- vivante, non lue, identique : rien
    end if;
    if alt.zurueckgezogen_am is null and (alt.gelesen_am at time zone 'Europe/Berlin')::date >= p_heute then
      return 'nichts';   -- déjà lue aujourd'hui : demain, au plus tôt
    end if;
    v_text := v_text || ' · erneut ' || to_char(now() at time zone 'Europe/Berlin', 'DD.MM. HH24:MI');
  end if;
  if not coalesce(p_senden, false) then
    -- hors des heures d'envoi : ni posée ni rallumée ; une cloche vivante suit seulement ce qui reste ouvert
    if alt.id is not null and alt.zurueckgezogen_am is null and alt.text is distinct from v_text
       and not starts_with(coalesce(alt.text, ''), v_text || ' · erneut ') then
      perform set_config('josan.intern', 'on', true);
      update public.notifications n set text = v_text where n.id = alt.id;
      perform set_config('josan.intern', '', true);
      return 'nachgezogen';
    end if;
    return 'nichts';
  end if;
  if to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is null then
    return 'fehlt';
  end if;
  perform public.notification_upsert(p_profil, 'tagesbericht_erinnerung', 'wichtig'::public.notification_prioritaet,
                                     v_titel, v_text, v_ziel, v_quelle, null, false);
  perform public.komm_autopilot_1214_spur_schreiben('quittung_erinnerung',
    'Übergabe-Notiz noch nicht bestätigt — eigene Erinnerung „Übergabe offen“.',
    (select count(*)::int from unnest(v_zusatz) z where z like 'Übergabe von %'), null);
  perform public.komm_autopilot_1214_spur_schreiben('rueckgabe_erinnerung',
    'Rückgabe-Notiz fehlt — eigene Erinnerung „Übergabe offen“.',
    (select count(*)::int from unnest(v_zusatz) z where z like 'Rückgabe-Notiz %'), null);
  return 'gesendet';
end;
$$;
revoke all on function public.komm_autopilot_1214_uebergabe_glocke(uuid, date, boolean) from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_uebergabe_glocke(uuid, date, boolean) to service_role;

-- komm_autopilot_1214_uebergabe_glocken : le passage du tic sur les comptes bureau actifs (et ceux qui ont encore une cloche).
create or replace function public.komm_autopilot_1214_uebergabe_glocken()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_senden boolean := extract(hour from now() at time zone 'Europe/Berlin') between 7 and 18
                      and extract(isodow from now() at time zone 'Europe/Berlin') < 6;
  v_r text;
  v jsonb := '{}'::jsonb;
  p record;
begin
  if not public.komm_autopilot_1214_an() then return '{}'::jsonb; end if;
  for p in select x.id from public.profiles x where x.role = 'disposition' and coalesce(x.aktiv, true)
           union
           select n.empfaenger_id from public.notifications n where n.quelle_id = 'komm:uebergabe-erinnerung' and n.zurueckgezogen_am is null loop
    v_r := public.komm_autopilot_1214_uebergabe_glocke(p.id, v_heute, v_senden);   -- jamais une cloche la nuit ni le week-end
    v := v || jsonb_build_object(v_r, coalesce((v ->> v_r)::int, 0) + 1);
  end loop;
  return v;
end;
$$;
revoke all on function public.komm_autopilot_1214_uebergabe_glocken() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_uebergabe_glocken() to service_role;

-- ⑥ le tic -----------------------------------------------------------------------------------------------------------------
create or replace function public.komm_autopilot_1214_ticken()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  a jsonb;
  b jsonb;
  c jsonb;
  d jsonb;
begin
  if not public.komm_autopilot_1214_an() then
    return jsonb_build_object('an', false);
  end if;
  -- l'ordre compte : décider les offres, puis ranger les cloches (celles des offres décidées comprises), puis Vertretung
  a := public.komm_autopilot_1214_weitergaben();
  b := public.komm_autopilot_1214_glocken_erloeschen();
  c := public.komm_autopilot_1214_vertretung();
  d := public.komm_autopilot_1214_uebergabe_glocken();   -- A4/A5 : la cloche « Übergabe offen »
  return jsonb_build_object('an', true, 'weitergaben', a, 'glocken', b, 'vertretung', c, 'uebergabe', d);
end;
$$;
revoke all on function public.komm_autopilot_1214_ticken() from public, anon, authenticated;
grant execute on function public.komm_autopilot_1214_ticken() to service_role;

-- ⑦ l'écran : ce qui s'est fait seul aujourd'hui, et ce qui attend vraiment la personne ------------------------------------
create or replace function public.komm_autopilot_1214_heute()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_arten jsonb;
  v_n int;
  v_wartet int := 0;
begin
  if ich is null then raise exception 'Nicht angemeldet' using errcode = '28000'; end if;
  if not exists (select 1 from public.profiles p where p.id = ich and p.role = 'disposition' and coalesce(p.aktiv, true)) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if not public.komm_autopilot_1214_an() then
    return jsonb_build_object('an', false);
  end if;
  select coalesce(jsonb_object_agg(s.art, s.n), '{}'::jsonb), coalesce(sum(s.n), 0)::int into v_arten, v_n
    from (select art, sum(anzahl)::int n from public.komm_autopilot_1214_spur where tag = v_tag group by art) s;
  if to_regclass('public.tagesbericht_weitergaben') is not null then
    select count(*)::int into v_wartet from public.tagesbericht_weitergaben w
     where w.an = ich and w.status = 'angeboten' and w.datum >= public.tagesbericht_heute();
  end if;
  return jsonb_build_object('an', true, 'tag', v_tag, 'automatisch_heute', v_n, 'arten', v_arten,
    'wartet', jsonb_build_object('weitergaben', v_wartet),
    'einspruch_stunden', public.komm_autopilot_1214_einspruch_stunden());
end;
$$;
revoke all on function public.komm_autopilot_1214_heute() from public, anon;
grant execute on function public.komm_autopilot_1214_heute() to authenticated, service_role;

-- le job : toutes les 30 minutes ; clés AUS, il ne fait rien --------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('komm-autopilot-1214', '11,41 * * * *', $job$ select public.komm_autopilot_1214_ticken() $job$);
  else
    raise notice 'pg_cron absent — job "komm-autopilot-1214" à activer au staging/prod.';
  end if;
end $$;
