-- =============================================================================
-- 20261214160100 · AUTO-GELD (14.12.2026) — AUTOPILOT GELD, LOT 2 : ZUORDNUNG ET ARCHIVAGE SE FONT SEULS, LE ABGLEICH LEXOFFICE TOURNE CHAQUE JOUR.
-- =============================================================================
-- ORDRE : travail/Z1/AUTO-SYSTEME-1214.md, domaine AUTO-GELD (inventaire docs/ZWILLING-1213/AUTO-GELD-INVENTAR-1214.md,
--  lignes 4, 11 et 15). Même clé que le lot 1 : geld_autopilot_an() (autopilot:geld_1214 ET zwilling:autopilot_1214).
-- LE CONSTAT :
--  · Zuordnung Tankbeleg → Baustelle (« Vorschlag übernehmen ») et « Abgelaufene Wochen archivieren » sont des
--    écritures du MAGASIN de l'app (state:tankbelegzuordnung, state:fuelreq.wochenArchiv) dont le Vorschlag est
--    CALCULÉ DANS L'ÉCRAN.
--    (Leistungszeitraum et Kosten-Zuordnung : RETIRÉS sur décision de DOK, 14.12 — contrôle des doublons
--    travail/AUTO-GELD/DOUBLONS-1214.md : le Vorschlag compte déjà dans les montants ; Kosten figerait la Baustelle.) Les refaire en SQL serait un deuxième moteur : ils passent donc par la
--    porte existante de l'écran (même droit, même mois clos, même Verlauf), exécutée seule à l'ouverture de l'écran par
--    un profil qui a le droit (src/modules/kraftstoff/geldAutopilotLauf1214.js). Ce fichier leur donne la RÉSERVATION
--    serveur : une unité n'est prise qu'UNE fois par le pilote, jamais deux navigateurs à la fois, et JAMAIS reprise
--    après qu'un humain l'a défaite (aufheben / zurücksetzen : le pilote ne revient pas sur une décision humaine).
--  · « Mit Lexoffice abgleichen » (kraftstoff_lexoffice_abgleichen, 20261208032000) exige un humain connecté. Le
--    lot 1 attend ce Abgleich quand kraftstoff:lexoffice_schon_da_1208 est allumée : sans passage serveur, la file
--    attendrait toujours le clic. Le Abgleich est une LECTURE chez Lexware (la fonction Edge ne POSTe rien).
-- CE QUE POSE CETTE MIGRATION (objets NEUFS ; aucune fonction existante redéfinie, aucun droit existant touché) :
--  ① geld_autopilot_verlauf.art accepte cinq gestes de plus (contrainte élargie, rien retiré) :
--     lexoffice_abgleich, zuordnung_tankbeleg, woche_archiviert.
--  ② public.geld_autopilot_vormerkung (art, ref) : la réservation du pilote, une ligne par unité, jamais effacée.
--     RLS ; AUCUN droit client (les deux fonctions ci-dessous seulement) ; classe betrieb.
--  ③ public.geld_autopilot_vormerken(art, refs[]) — authenticated : clé AUS ou niveau geld < 4 (geld_autopilot_darf,
--     lecteur unique d'AUTO) → '{}' (rien, en silence) ; non connecté
--     → 42501 ; droit du geste (kraftstoff.bearbeiten ou sonder.vollzugriff) sinon 42501 ; au plus 25 refs par appel ; rend les refs RÉSERVÉES : neuves, ou réservées
--     sans succès depuis plus d'une heure (une panne passagère se rejoue). Une ref déjà menée à bien n'est JAMAIS rendue.
--  ④ public.geld_autopilot_erledigt(art, ref) — authenticated, mêmes gardes : marque la réservation de l'appelant
--     comme faite et écrit la trace « automatisch » au Verlauf, avec la raison fixée PAR LE SERVEUR (aucun texte client).
--     Pour une Zuordnung : UNE cloche groupée par profil et par jour (④b, « N Tankbelege zugeordnet », DOK risque C).
--  ⑤ public.geld_lexoffice_auto_abgleichen(p_jetzt) — le passage serveur (job pg_cron, propriétaire seul) : clé AUS →
--     {lauf:"aus"} avant toute autre lecture ; Lexoffice ou Abgleich AUS → {lauf:"abgleich_aus"} ; sinon le corps de
--     kraftstoff_lexoffice_abgleichen SANS l'exigence d'un humain connecté (même verrou de 2 min sur
--     kraftstoff_lexoffice_uhr, même URL, même secret du Vault, même appel à la fonction Edge). Une trace par jour.
--  ⑥ job pg_cron « geld-lexoffice-auto-abgleich », une fois par jour (04:52 UTC, avant le service).
-- RESTE HUMAIN : choisir une Baustelle à la main, aufheben, toutes les Kosten-Entscheidungen, tout Leistungszeitraum
--  (inchangés : le Vorschlag compte déjà) ; la paie (rien lu, rien changé).
-- Aucun DELETE. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261214160100_geld_autopilot_lot2_inverse.sql, à jouer AVANT celui du lot 1 (retire job et fonctions ; table et lignes
--  restent ; la contrainte élargie reste, des lignes du Verlauf portant déjà les gestes neufs).
-- BANC : src/__tests__/auto-geld-1214/geld-autopilot-lot2-pglite.test.js
-- =============================================================================

-- ① -------------------------------------------------------------------------------------------------------------
alter table public.geld_autopilot_verlauf drop constraint if exists geld_autopilot_verlauf_art_check;
alter table public.geld_autopilot_verlauf add constraint geld_autopilot_verlauf_art_check check (art in (
  'lexoffice_freigabe', 'einspruch', 'einspruch_aufgehoben',
  'lexoffice_abgleich', 'zuordnung_tankbeleg', 'woche_archiviert'));

-- ② -------------------------------------------------------------------------------------------------------------
create table if not exists public.geld_autopilot_vormerkung (
  art         text not null check (art in ('zuordnung_tankbeleg', 'woche_archiviert')),
  ref         text not null check (char_length(ref) between 1 and 420),
  von         uuid not null,
  am          timestamptz not null default now(),
  erledigt_am timestamptz,
  primary key (art, ref)
);
alter table public.geld_autopilot_vormerkung enable row level security;
revoke all on table public.geld_autopilot_vormerkung from public, anon, authenticated;
comment on table public.geld_autopilot_vormerkung is
  'AUTO-GELD (14.12.2026) : Reservierung des Geld-Autopiloten — jede Einheit wird höchstens einmal automatisch übernommen, nie nach einer menschlichen Rücknahme.';

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('geld_autopilot_vormerkung', 'betrieb', 'AUTO-GELD (14.12) : Reservierung des Geld-Autopiloten, eine Zeile je Einheit, nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

-- la porte commune de ③ et ④ : connecté, et le droit du geste ----------------------------------------------------
create or replace function public.geld_autopilot_recht(p_art text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    return false;
  end if;
  if public.authorize('sonder.vollzugriff') then
    return true;
  end if;
  if p_art in ('zuordnung_tankbeleg', 'woche_archiviert') then
    return public.authorize('kraftstoff.bearbeiten');
  end if;
  return false;
end;
$$;
revoke all on function public.geld_autopilot_recht(text) from public, anon, authenticated, service_role;

-- ③ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_autopilot_vormerken(p_art text, p_refs text[])
returns text[] language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ref text;
  v_out text[] := '{}';
  v_got text;
  v_n int := 0;
begin
  if not public.geld_autopilot_darf(4) then   -- niveau du domaine geld < 4 (ou lecteur d'AUTO absent) : rien d'automatique
    return '{}';
  end if;
  if p_art is null or p_art not in ('zuordnung_tankbeleg', 'woche_archiviert') then
    raise exception using errcode = '22023', message = 'Unbekannter Autopilot-Schritt';
  end if;
  if not public.geld_autopilot_recht(p_art) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung';
  end if;
  foreach v_ref in array coalesce(p_refs, '{}') loop
    exit when v_n >= 25;
    continue when v_ref is null or char_length(v_ref) not between 1 and 420;
    v_n := v_n + 1;
    v_got := null;
    insert into public.geld_autopilot_vormerkung as v (art, ref, von, am, erledigt_am)
    values (p_art, v_ref, auth.uid(), now(), null)
    on conflict (art, ref) do update set von = excluded.von, am = excluded.am
      where v.erledigt_am is null and v.am < now() - interval '1 hour'
    returning v.ref into v_got;
    if v_got is not null then
      v_out := v_out || v_got;
    end if;
  end loop;
  return v_out;
end;
$$;
revoke all on function public.geld_autopilot_vormerken(text, text[]) from public, anon, service_role;
grant execute on function public.geld_autopilot_vormerken(text, text[]) to authenticated;

-- ④b (DOK 14.12, risque C) — UNE cloche groupée par profil et par jour pour les Zuordnungen automatiques
--  (« N Tankbelege zugeordnet »), au lieu d'une par Tankbeleg : la première du jour passe sous le plafond G
--  (netz_motor_werte().max_glocken_pro_empfaenger_tag, via geld_autopilot_glocke) ; les suivantes METTENT À JOUR
--  le nombre de la même cloche (même quelle_id du jour), sans en poser une autre. Interne (propriétaire seul).
create or replace function public.geld_autopilot_zuordnung_glocke(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_ab timestamptz := (((p_jetzt at time zone 'Europe/Berlin')::date)::timestamp at time zone 'Europe/Berlin');
  v_quelle text := 'geld-auto-zuordnung:' || ((p_jetzt at time zone 'Europe/Berlin')::date)::text;
  v_n int;
  v_text text;
  v_neu int;
begin
  v_n := (select count(*)::int from public.geld_autopilot_vormerkung v
           where v.art = 'zuordnung_tankbeleg' and v.erledigt_am >= v_ab);
  if v_n < 1 then
    return 0;
  end if;
  v_text := v_n || ' Tankbeleg' || case when v_n = 1 then '' else 'e' end
            || ' heute automatisch der Schicht-Baustelle zugeordnet. Aufheben bleibt im Kraftstoff-Leitstand möglich.';
  perform set_config('josan.intern', 'on', true);
  update public.notifications n
     set titel = v_n || ' Tankbeleg' || case when v_n = 1 then '' else 'e' end || ' zugeordnet', text = v_text
   where n.quelle_id = v_quelle and n.typ = 'geld_autopilot_zuordnung';
  perform set_config('josan.intern', '', true);
  v_neu := public.geld_autopilot_glocke('geld_autopilot_zuordnung', v_quelle,
             v_n || ' Tankbeleg' || case when v_n = 1 then '' else 'e' end || ' zugeordnet', v_text, p_jetzt);
  return v_neu;
end;
$$;
revoke all on function public.geld_autopilot_zuordnung_glocke(timestamptz) from public, anon, authenticated, service_role;

-- ④ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_autopilot_erledigt(p_art text, p_ref text)
returns boolean language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.geld_autopilot_an() then
    return false;
  end if;
  if not public.geld_autopilot_recht(p_art) then
    raise exception using errcode = '42501', message = 'Keine Berechtigung';
  end if;
  update public.geld_autopilot_vormerkung set erledigt_am = now()
   where art = p_art and ref = p_ref and erledigt_am is null and von = auth.uid();
  if not found then
    return false;
  end if;
  insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
  values (p_art, p_ref, true, case p_art
    when 'zuordnung_tankbeleg' then 'Automatisch übernommen: Vorschlag der Schicht-Baustelle für diesen Tankbeleg.'
    else 'Automatisch archiviert: abgelaufene Kraftstoff-Woche.' end, auth.uid());
  if p_art = 'zuordnung_tankbeleg' then
    perform public.geld_autopilot_zuordnung_glocke(now());
  end if;
  return true;
end;
$$;
revoke all on function public.geld_autopilot_erledigt(text, text) from public, anon, service_role;
grant execute on function public.geld_autopilot_erledigt(text, text) to authenticated;

-- ⑤ -------------------------------------------------------------------------------------------------------------
create or replace function public.geld_lexoffice_auto_abgleichen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  u public.kraftstoff_lexoffice_uhr;
  v_offen int;
  v_schluessel text;
  v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date;
begin
  if not public.geld_autopilot_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not (public.kraftstoff_lexoffice_an() and public.kraftstoff_lexoffice_schon_da_an()) then
    return jsonb_build_object('lauf', 'abgleich_aus');
  end if;
  select count(*)::int into v_offen from public.kraftstoff_lexoffice_belege b where public.kraftstoff_lexoffice_abgleichbar(b);
  if v_offen = 0 then
    return jsonb_build_object('lauf', 'gelaufen', 'status', 'nichts', 'offen', 0);
  end if;
  select * into u from public.kraftstoff_lexoffice_uhr where id = 1 for update;
  if not found then
    return jsonb_build_object('lauf', 'gelaufen', 'status', 'uhr_fehlt', 'offen', v_offen);
  end if;
  if u.letzter_abgleich is not null and u.letzter_abgleich > now() - interval '2 minutes' then
    return jsonb_build_object('lauf', 'gelaufen', 'status', 'laeuft', 'offen', v_offen);
  end if;
  if u.edge_url is null then
    return jsonb_build_object('lauf', 'gelaufen', 'status', 'url_fehlt', 'offen', v_offen);
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    return jsonb_build_object('lauf', 'gelaufen', 'status', 'pg_net_fehlt', 'offen', v_offen);
  end if;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_schluessel
      using 'lexoffice_tankbeleg_schluessel';
  end if;
  if v_schluessel is null then
    return jsonb_build_object('lauf', 'gelaufen', 'status', 'schluessel_fehlt', 'offen', v_offen);
  end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    using u.edge_url, '{"aktion":"abgleichen"}'::jsonb,
          jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel),
          120000;
  update public.kraftstoff_lexoffice_uhr set letzter_abgleich = now() where id = 1;
  if not exists (select 1 from public.geld_autopilot_verlauf v where v.art = 'lexoffice_abgleich' and v.ref = 'tag:' || v_tag::text) then
    insert into public.geld_autopilot_verlauf (art, ref, automatisch, grund, von)
    values ('lexoffice_abgleich', 'tag:' || v_tag::text, true,
            'Automatisch mit Lexoffice abgeglichen (' || v_offen || ' offene Einheiten): nur Lesen bei Lexoffice, nichts gesendet.', null);
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'status', 'aufgerufen', 'offen', v_offen);
end;
$$;
comment on function public.geld_lexoffice_auto_abgleichen(timestamptz) is
  'AUTO-GELD (14.12.2026) : le Abgleich Lexoffice quotidien sans clic (lecture chez Lexware), clés autopilot:geld_1214 + zwilling:autopilot_1214. Job pg_cron geld-lexoffice-auto-abgleich.';
revoke all on function public.geld_lexoffice_auto_abgleichen(timestamptz) from public, anon, authenticated, service_role;

-- ⑥ -------------------------------------------------------------------------------------------------------------
do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('geld-lexoffice-auto-abgleich', '52 4 * * *', $c$ select public.geld_lexoffice_auto_abgleichen(now()) $c$);
  else
    raise notice 'pg_cron absent — job "geld-lexoffice-auto-abgleich" à planifier au staging/prod.';
  end if;
end
$job$;
