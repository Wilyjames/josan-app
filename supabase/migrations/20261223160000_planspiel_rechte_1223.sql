-- =============================================================================
-- 20261223160000 · RECHTE-1223 — « Wer darf was im Planspiel » : die vier Rechte und die Wachen des Servers
-- (Auftrag des Chefs, 23.12.2026, 14:53 ; Vertrag : docs/plan-1217/planspiel-direkt-1223/RECHTE-PLANSPIEL-1223.md)
-- =============================================================================
-- SCHALTER : app_config.read_from["planspiel:rechte_1223"] = 'an'. Fehlt er : jede Funktion urteilt wie gestern.
--
-- ① vier Rechte im Katalog und in role_permissions (nur beim ersten Lauf gesät) :
--      planspiel.lesen        die 15 Rollen des Büros
--      planspiel.simulieren   administrator, geschaeftsfuehrung, einsatzleiter
--      planspiel.einstellen   administrator, geschaeftsfuehrung, einsatzleiter
--      planspiel.tief         administrator ; ein Auslöser auf role_permissions lehnt jede andere Rolle ab.
--    Der Mitarbeiter bekommt keines der vier (derselbe Auslöser).
-- ② planspiel_rechte() → {lesen, simulieren, einstellen, tief} der angemeldeten Person.
--    Der Administrator hat immer alle vier ; sein EIGENES Profil zählt, nie eine Vertretung.
-- ③ die Wachen : Soll, Abläufe (Stufen, Ketten, an / aus), Schutzregler und Motoren → planspiel.tief ;
--    Fristen, Vertretungen, Zuständigkeiten → planspiel.einstellen ; Szenarien übernehmen → planspiel.simulieren.
--    Mehrere dieser Funktionen nahmen bisher NUR die Geschäftsführung an : mit dem Schalter nehmen sie den Administrator.
-- NICHT GEÄNDERT : eine Sitzung ohne Person (service_role, Zeitaufgaben) läuft durch ; der Stopp eines Bereichs
--    bleibt der Geschäftsführung offen (er bremst nur) ; persönliche Entwicklungsziele ; Lohn, Gesundheit, Abwesenheitsgründe.
-- Der Text der Funktionen wird an genannten Stellen ersetzt ; steht dort etwas anderes als erwartet, bricht die
-- Migration ab und ändert nichts. Eigentümer, Rechte (GRANT) und Einstellungen der Funktionen bleiben. Wiederholbar.
-- UMKEHR : supabase/rollback/20261223160000_planspiel_rechte_1223_inverse.sql
-- =============================================================================

do $do$
declare
  v_erster boolean := not exists (select 1 from public.rechte_katalog where recht = 'planspiel.tief');
begin
  insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
    ('planspiel.lesen', 'sonder', 'Planspiel', 'Planspiel ansehen',
     'Sieht das ganze Planspiel: Häuser, Räume, Motoren, Kosten und Ergebnisse. Nur ansehen.',
     array['master','chefin','teamleiter','einsatzleiter','statistiker','kraftstoff','fuhrpark','verwaltung','lohn','material','lnb','unterkunft','fahrgemeinschaft','projektmanager','qm']::text[], array['master']::text[]),
    ('planspiel.simulieren', 'sonder', 'Planspiel', 'Planspiel: simulieren und übernehmen',
     'Probiert im Planspiel alles frei aus, übernimmt ein Ergebnis und beantwortet Vorschläge. Was dabei in der App geschieht, braucht weiter das eigene Recht dafür.',
     array['master','chefin','einsatzleiter']::text[], array['master']::text[]),
    ('planspiel.einstellen', 'sonder', 'Planspiel', 'Planspiel einstellen',
     'Stellt das Planspiel ein: Fristen, Vertretungen, Zuständigkeiten. Soll, Abläufe und Motoren gehören nicht dazu.',
     array['master','chefin','einsatzleiter']::text[], array['master']::text[]),
    ('planspiel.tief', 'sonder', 'Planspiel', 'Planspiel: Soll, Abläufe und Motoren einstellen',
     'Stellt Soll, Abläufe und Motoren ein. Das hat nur der Administrator, es lässt sich niemandem sonst geben.',
     array['master']::text[], array['master']::text[])
  on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label,
    erklaerung = excluded.erklaerung, standard = excluded.standard, unentziehbar = excluded.unentziehbar;
  if v_erster then
    insert into public.role_permissions (rolle, permission)
    select r, 'planspiel.lesen' from unnest(enum_range(null::public.rolle)) r where r::text not in ('mitarbeiter', 'einsatzplaner')
    on conflict do nothing;
    insert into public.role_permissions (rolle, permission)
    select r::public.rolle, p from unnest(array['administrator', 'geschaeftsfuehrung', 'einsatzleiter']) r,
                                   unnest(array['planspiel.simulieren', 'planspiel.einstellen']) p
    on conflict do nothing;
    insert into public.role_permissions (rolle, permission) values ('administrator', 'planspiel.tief') on conflict do nothing;
  end if;
end
$do$;

create or replace function public.planspiel_rechte_wache()
returns trigger language plpgsql security definer set search_path = ''
as $f$
begin
  if new.permission = 'planspiel.tief' and new.rolle::text <> 'administrator' then
    raise exception 'Soll, Abläufe und Motoren stellt nur der Administrator ein. Dieses Recht lässt sich niemandem sonst geben.' using errcode = '42501';
  end if;
  if new.permission like 'planspiel.%' and new.rolle::text = 'mitarbeiter' then
    raise exception 'Das Planspiel gehört zum Büro. Mitarbeiter bekommen dieses Recht nicht.' using errcode = '42501';
  end if;
  return new;
end
$f$;
revoke all on function public.planspiel_rechte_wache() from public, anon, authenticated;
drop trigger if exists trg_10_planspiel_rechte on public.role_permissions;
create trigger trg_10_planspiel_rechte before insert or update on public.role_permissions
  for each row when (new.permission like 'planspiel.%') execute function public.planspiel_rechte_wache();

create or replace function public.planspiel_rechte_an()
returns boolean language sql stable security definer set search_path = ''
as $f$
  select coalesce((select c.value ->> 'planspiel:rechte_1223' from public.app_config c where c.key = 'read_from'), '') = 'an';
$f$;

-- Schalter AUS : das Bild von heute (Leitung und Einsatzleitung, die anderen nur ansehen ; Soll und Abläufe : die Leitung)
create or replace function public.planspiel_darf_fuer(p_uid uuid, p_recht text)
returns boolean language plpgsql stable security definer set search_path = ''
as $f$
declare
  v_p text[] := public.zwilling_konto_profile(p_uid);
begin
  if p_uid is null or coalesce(cardinality(v_p), 0) = 0 then return false; end if;
  if 'master' = any (v_p) then return true; end if;
  if not public.planspiel_rechte_an() then
    return case p_recht when 'planspiel.lesen' then true
                        when 'planspiel.tief' then 'chefin' = any (v_p)
                        else v_p && array['chefin', 'einsatzleiter']::text[] end;
  end if;
  if p_recht = 'planspiel.tief' then return false; end if;
  return coalesce(public.hat_recht_fuer(p_uid, 'planspiel.lesen'), false)
     and coalesce(public.hat_recht_fuer(p_uid, p_recht), false);
end
$f$;

create or replace function public.planspiel_rechte()
returns jsonb language sql stable security definer set search_path = ''
as $f$
  select jsonb_build_object('lesen', public.planspiel_darf_fuer(auth.uid(), 'planspiel.lesen'),
                            'simulieren', public.planspiel_darf_fuer(auth.uid(), 'planspiel.simulieren'),
                            'einstellen', public.planspiel_darf_fuer(auth.uid(), 'planspiel.einstellen'),
                            'tief', public.planspiel_darf_fuer(auth.uid(), 'planspiel.tief'));
$f$;

-- die drei Wachen : ohne Person (service_role, Zeitaufgabe) und bei ausgeschaltetem Schalter gehen sie auf
create or replace function public.planspiel_tief_garde()
returns void language plpgsql stable security definer set search_path = ''
as $f$
begin
  if auth.uid() is not null and public.planspiel_rechte_an() and not public.planspiel_darf_fuer(auth.uid(), 'planspiel.tief') then
    raise exception 'Soll, Abläufe und Motoren stellt nur der Administrator ein.' using errcode = '42501';
  end if;
end
$f$;
-- dieselbe Wache für den Kopf einer Funktion (declare), vor der alten Wache dort
create or replace function public.planspiel_tief_ok()
returns boolean language plpgsql stable security definer set search_path = ''
as $f$ begin perform public.planspiel_tief_garde(); return true; end $f$;
create or replace function public.planspiel_einstellen_garde()
returns void language plpgsql stable security definer set search_path = ''
as $f$
begin
  if auth.uid() is not null and public.planspiel_rechte_an() and not public.planspiel_darf_fuer(auth.uid(), 'planspiel.einstellen') then
    raise exception 'Nur ansehen: Dein Profil darf hier nichts einstellen. Freigeben kann der Administrator.' using errcode = '42501';
  end if;
end
$f$;
create or replace function public.planspiel_simulieren_garde()
returns void language plpgsql stable security definer set search_path = ''
as $f$
begin
  if auth.uid() is not null and public.planspiel_rechte_an() and not public.planspiel_darf_fuer(auth.uid(), 'planspiel.simulieren') then
    raise exception 'Nur ansehen: Dein Profil darf hier nichts übernehmen. Freigeben kann der Administrator.' using errcode = '42501';
  end if;
end
$f$;

-- AN : hat die Person das tiefe Recht ? AUS : immer falsch (das Urteil von gestern gilt allein)
create or replace function public.planspiel_tief_hat(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $f$ select public.planspiel_rechte_an() and public.planspiel_darf_fuer(p_uid, 'planspiel.tief'); $f$;

-- « zu » : AUS wie gestern alles außer der Geschäftsführung ; AN alles außer dem Administrator
create or replace function public.planspiel_tief_zu(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $f$
  select case when public.planspiel_rechte_an() then not public.planspiel_darf_fuer(p_uid, 'planspiel.tief')
              else public.zwilling_regler_leitung(p_uid) is distinct from 'chefin' end;
$f$;

-- das Zeichen « darf » für ein Soll : AUS die Leitung (Geschäftsführung oder Administrator), AN nur der Administrator
create or replace function public.planspiel_soll_offen(p_uid uuid)
returns boolean language sql stable security definer set search_path = ''
as $f$
  select case when public.planspiel_rechte_an() then public.planspiel_darf_fuer(p_uid, 'planspiel.tief')
              else public.zwilling_regler_leitung(p_uid) is not null end;
$f$;

-- für Funktionen, die auch ein Zeitplan ruft : null = das Urteil von gestern gilt
create or replace function public.planspiel_tief_wer()
returns text language plpgsql stable security definer set search_path = ''
as $f$
begin
  if auth.uid() is null or not public.planspiel_rechte_an() then return null; end if;
  perform public.planspiel_tief_garde();
  return auth.uid()::text;
end
$f$;

-- das Profil, das im Verlauf steht ; null = darf nicht. AUS : wie gestern nur die Leitung
create or replace function public.planspiel_wer(p_uid uuid, p_recht text)
returns text language plpgsql stable security definer set search_path = ''
as $f$
declare
  v_p text[];
  v_d text;
begin
  if not public.planspiel_rechte_an() then return public.zwilling_regler_leitung(p_uid); end if;
  if not public.planspiel_darf_fuer(p_uid, p_recht) then return null; end if;
  v_p := public.zwilling_konto_profile(p_uid);
  select p.drole into v_d from public.profiles p where p.id = p_uid;
  return coalesce(public.zwilling_regler_leitung(p_uid), case when v_d = any (v_p) then v_d end, v_p[1]);
end
$f$;

revoke all on function public.planspiel_rechte_an(), public.planspiel_darf_fuer(uuid, text), public.planspiel_rechte(),
  public.planspiel_tief_garde(), public.planspiel_tief_ok(), public.planspiel_einstellen_garde(), public.planspiel_simulieren_garde(),
  public.planspiel_tief_hat(uuid), public.planspiel_tief_zu(uuid), public.planspiel_soll_offen(uuid), public.planspiel_tief_wer(), public.planspiel_wer(uuid, text)
  from public, anon, authenticated;
grant execute on function public.planspiel_rechte() to authenticated, service_role;

-- ③ die Wachen in den Funktionen, und das Zeichen « darf » ihrer Leser
do $do$
declare
  r record;
  v_oid oid;
  v_def text;
  v_n int;
begin
  for r in select * from (values
    (1, 'zwilling_soll_setzen(text,text,numeric,text,jsonb)', $r$  v_profil text;
begin
$r$, $r$  v_profil text;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (2, 'zwilling_leitstand_soll_setzen(text,text,numeric,text,jsonb)', $r$  v_glied int;
begin
$r$, $r$  v_glied int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (3, 'zwilling_profilziel_soll_setzen(text,text,integer)', $r$  v_alt int;
begin
$r$, $r$  v_alt int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (4, 'zwilling_regler_soll_setzen(text,numeric,text)', $r$  v_alt numeric;
begin
$r$, $r$  v_alt numeric;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (5, 'zwilling_ablauf_stufe_setzen(text,integer,text)', $r$  v_ziel int;
begin
$r$, $r$  v_ziel int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (6, 'zwilling_kette_stufe_setzen(text,integer,text)', $r$  v_paie int;
begin
$r$, $r$  v_paie int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (7, 'zwilling_schutz_regler_setzen(text,integer,text)', $r$  g text := btrim(coalesce(p_grund, ''));
begin
$r$, $r$  g text := btrim(coalesce(p_grund, ''));
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (8, 'zwilling_autonomie_setzen(text,integer,text)', $r$  v_erlaubt int;
begin
$r$, $r$  v_erlaubt int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (9, 'zwilling_stufe5_setzen(text,numeric,numeric,text)', $r$  v_kappe numeric;
begin
$r$, $r$  v_kappe numeric;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (10, 'zwilling_stufe5_rueckgaengig(bigint,text)', $r$  v_jetzt jsonb;
begin
$r$, $r$  v_jetzt jsonb;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (11, 'zwilling_selbststaendigkeit_setzen(integer,text,text)', $r$  v_v int;
begin
$r$, $r$  v_v int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (12, 'zwilling_selbststaendigkeit_zuruecknehmen(integer,text,integer)', $r$  v_ist int;
begin
$r$, $r$  v_ist int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (13, 'zwilling_bereich_stopp_aufheben(text,text)', $r$  v_n int;
begin
$r$, $r$  v_n int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (14, 'netz_motor_einstellungen_setzen(jsonb,text,integer)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (15, 'netz_motor_stufe_setzen(text,text,text,integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (16, 'netz_echt_fortsetzen()', $r$  v_neu int;
begin
$r$, $r$  v_neu int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (17, 'netz_pause_fragt_fortsetzen()', $r$  v_gleich boolean;
begin
$r$, $r$  v_gleich boolean;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (18, 'netz_eskalation_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (19, 'netz_eskalation_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (20, 'netz_funktion_last_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (21, 'netz_funktion_last_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (22, 'netz_profil_verteilung_uebernehmen(text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (23, 'netz_profil_verteilung_zurueck(integer)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (24, 'netz_reglage_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (25, 'netz_reglage_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (26, 'netz_schritt_steuerung_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (27, 'netz_schritt_steuerung_ende(text,integer,text,text,integer,uuid)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (28, 'netz_schritt_steuerung_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (29, 'netz_schutz_einstufen(text,text,text,integer,boolean,text)', $r$  v_fp text;   -- relecture M3 F2 : l'empreinte du modèle vivant
begin
$r$, $r$  v_fp text;   -- relecture M3 F2 : l'empreinte du modèle vivant
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (30, 'netz_signal_kanal_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (31, 'netz_signal_kanal_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (32, 'netz_signal_regler_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (33, 'netz_signal_regler_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (34, 'netz_signal_schwelle_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (35, 'netz_signal_schwelle_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (36, 'netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (37, 'netz_steuerung_zurueck(integer,text)', $r$AS $function$
begin
$r$, $r$AS $function$
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (38, 'netz_steuerung_zurueck(integer,text,uuid)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (39, 'netz_stufe3_vorschlag_uebernehmen(text,text,integer,uuid)', $r$  r jsonb;
begin
$r$, $r$  r jsonb;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (40, 'netz_stufe3_vorschlag_zuruecksetzen(text,integer)', $r$  v_neu int;
begin
$r$, $r$  v_neu int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (41, 'netz_verantwortung_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (42, 'netz_verantwortung_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (43, 'netz_verteilung_uebernehmen(jsonb,text,text,jsonb,boolean)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (44, 'netz_verteilung_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (45, 'netz_qe_saisie_1202()', $r$  n_zus int := 0; n_zus_da int := 0;
begin
$r$, $r$  n_zus int := 0; n_zus_da int := 0;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (46, 'tagesbericht_ablauf_schreiben(jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (47, 'zwilling_ablauf_stufe_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (48, 'zwilling_kette_stufe_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (49, 'zwilling_schutz_regler_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (50, 'zwilling_autonomie_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (51, 'zwilling_stufe5_setzen(text,numeric,numeric,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (52, 'zwilling_bereich_stopp_aufheben(text,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (53, 'zwilling_bereich_stopp_setzen(text,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$(public.zwilling_regler_leitung(ich) is distinct from 'chefin' and public.planspiel_tief_zu(ich))$r$, 1),
    (54, 'zwilling_ablauf_stufe_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (55, 'zwilling_kette_stufe_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (56, 'zwilling_schutz_regler_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (57, 'zwilling_autonomie_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (58, 'zwilling_stufe5_setzen(text,numeric,numeric,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (59, 'zwilling_bereich_stopp_aufheben(text,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (60, 'zwilling_bereich_stopp_setzen(text,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (61, 'zwilling_selbststaendigkeit_setzen(integer,text,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (62, 'zwilling_selbststaendigkeit_setzen(integer,text,text)', $r$not public.zwilling_selbst_darf(ich)$r$, $r$not (public.planspiel_tief_hat(ich) or public.zwilling_selbst_darf(ich))$r$, 1),
    (63, 'zwilling_selbststaendigkeit_zuruecknehmen(integer,text,integer)', $r$not public.zwilling_selbst_darf(public.zwilling_regler_garde())$r$, $r$not (public.planspiel_tief_hat(public.zwilling_regler_garde()) or public.zwilling_selbst_darf(public.zwilling_regler_garde()))$r$, 1),
    (64, 'zwilling_regler_soll_setzen(text,numeric,text)', $r$not public.zwilling_selbst_darf(ich)$r$, $r$not (public.planspiel_tief_hat(ich) or public.zwilling_selbst_darf(ich))$r$, 1),
    (65, 'netz_frist_mindest_anwenden(boolean)', $r$v_wer text := public.netz_frist_mindest_gf();$r$, $r$v_wer text := coalesce(public.planspiel_tief_wer(), public.netz_frist_mindest_gf());$r$, 1),
    (66, 'netz_frist_mindest_zurueck()', $r$v_wer text := public.netz_frist_mindest_gf();$r$, $r$v_wer text := coalesce(public.planspiel_tief_wer(), public.netz_frist_mindest_gf());$r$, 1),
    (67, 'netz_vorgang_eindeutig_zurueck(uuid)', $r$v_wer text := public.netz_vorgang_eindeutig_gf();$r$, $r$v_wer text := coalesce(public.planspiel_tief_wer(), public.netz_vorgang_eindeutig_gf());$r$, 1),
    (68, 'tagesbericht_ziele_schreiben(jsonb)', $r$      v_typ := coalesce(v_z.art, o ->> 'typ');
$r$, $r$      v_typ := coalesce(v_z.art, o ->> 'typ');
      if v_typ = 'funktion' then perform public.planspiel_tief_garde(); end if;   -- RECHTE-1223
$r$, 1),
    (69, 'tagesbericht_ziele_schreiben(jsonb)', $r$      if v_konto <> 'leitung' then raise exception 'Keine Berechtigung — Ziele setzt die Leitung'$r$, $r$      if o ->> 'typ' = 'funktion' then perform public.planspiel_tief_garde(); end if;   -- RECHTE-1223
      if v_konto <> 'leitung' then raise exception 'Keine Berechtigung — Ziele setzt die Leitung'$r$, 1),
    (70, 'zwilling_frist_setzen(text,text,text,text,numeric,text,text)', $r$  v_alt public.zwilling_frist%rowtype;
begin
$r$, $r$  v_alt public.zwilling_frist%rowtype;
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (71, 'zwilling_vertretung_setzen(text,text)', $r$  v_neu text := nullif(btrim(coalesce(p_vertretung, '')), '');
begin
$r$, $r$  v_neu text := nullif(btrim(coalesce(p_vertretung, '')), '');
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (72, 'zwilling_profil_traeger_setzen(text,uuid[])', $r$  v_alt uuid[];
begin
$r$, $r$  v_alt uuid[];
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (73, 'zwilling_vertretung_recht_entziehen(bigint,text)', $r$  ich uuid := auth.uid();
begin
$r$, $r$  ich uuid := auth.uid();
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (74, 'zwilling_katalog_setzen(text,text[],text)', $r$  v_von text;
begin
$r$, $r$  v_von text;
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (75, 'zwilling_frist_setzen(text,text,text,text,numeric,text,text)', $r$v_wer := public.zwilling_regler_leitung(ich);$r$, $r$v_wer := public.planspiel_wer(ich, 'planspiel.einstellen');$r$, 1),
    (76, 'zwilling_vertretung_setzen(text,text)', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (77, 'zwilling_vertretung_setzen(text,text)', $r$case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen'), 'master')$r$, 1),
    (78, 'zwilling_profil_traeger_setzen(text,uuid[])', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (79, 'zwilling_profil_traeger_setzen(text,uuid[])', $r$case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen'), 'master')$r$, 1),
    (80, 'zwilling_vertretung_recht_entziehen(bigint,text)', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (81, 'zwilling_katalog_setzen(text,text[],text)', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (82, 'zwilling_katalog_setzen(text,text[],text)', $r$case when v_von = 'inhaberin' then 'chefin' else 'master' end$r$, $r$case when v_von = 'inhaberin' then 'chefin' else coalesce(public.planspiel_wer(ich, 'planspiel.einstellen'), 'master') end$r$, 1),
    (83, 'zwilling_szenario_annehmen(uuid)', $r$  v_alt text;
begin
$r$, $r$  v_alt text;
begin
  perform public.planspiel_simulieren_garde();   -- RECHTE-1223
$r$, 1),
    (84, 'zwilling_szenario_annehmen(uuid)', $r$v_wer := public.zwilling_regler_leitung(ich);$r$, $r$v_wer := public.planspiel_wer(ich, 'planspiel.simulieren');$r$, 1),
    (85, 'zwilling_szenario_uebernehmen(uuid,boolean)', $r$  v_jetzt text;
begin
$r$, $r$  v_jetzt text;
begin
  perform public.planspiel_simulieren_garde();   -- RECHTE-1223
$r$, 1),
    (86, 'zwilling_szenario_uebernehmen(uuid,boolean)', $r$v_wer := public.zwilling_regler_leitung(ich);$r$, $r$v_wer := public.planspiel_wer(ich, 'planspiel.simulieren');$r$, 1),
    (87, 'zwilling_szenario_speichern(text,text,text,jsonb)', $r$  v_id uuid;
begin
$r$, $r$  v_id uuid;
begin
  perform public.planspiel_simulieren_garde();   -- RECHTE-1223
$r$, 1),
    (88, 'zwilling_szenario_speichern(text,text,text,jsonb)', $r$public.zwilling_regler_leitung(ich) is null$r$, $r$public.planspiel_wer(ich, 'planspiel.simulieren') is null$r$, 1),
    (89, 'zwilling_schutz_regler_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (90, 'zwilling_stufe5_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (91, 'zwilling_autonomie_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (92, 'zwilling_autonomie_lesen_1222()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (93, 'zwilling_ablauf_stufen_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (94, 'zwilling_regler_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (95, 'zwilling_regler_lesen_1222()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (96, 'zwilling_bereich_stopp_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$(public.zwilling_regler_leitung(ich) is not distinct from 'chefin' or not public.planspiel_tief_zu(ich))$r$, 1),
    (97, 'zwilling_regler_lesen()', $r$'darf_regeln', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (98, 'zwilling_regler_lesen_1222()', $r$'darf_regeln', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (99, 'zwilling_katalog_lesen()', $r$'darf_regeln', public.zwilling_darf_regeln(ich)$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (100, 'zwilling_traeger_lesen()', $r$'darf_regeln', public.zwilling_darf_regeln(ich)$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (101, 'zwilling_soll_lesen()', $r$'darf_regeln', public.zwilling_darf_regeln(ich)$r$, $r$'darf_regeln', public.planspiel_soll_offen(ich)$r$, 1),
    (102, 'zwilling_profilziel_soll_lesen()', $r$'darf_regeln', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_regeln', public.planspiel_soll_offen(ich)$r$, 1),
    (103, 'zwilling_stufe5_lesen()', $r$'darf_zurueck', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_zurueck', public.planspiel_soll_offen(ich)$r$, 1),
    (104, 'zwilling_selbststaendigkeit_lesen()', $r$'darf', public.zwilling_selbst_darf(ich)$r$, $r$'darf', case when public.planspiel_rechte_an() then public.planspiel_tief_hat(ich) else public.zwilling_selbst_darf(ich) end$r$, 2)
  ) as t(nr, name, alt, neu, anzahl) order by nr loop
    v_oid := ('public.' || r.name)::regprocedure;
    v_def := pg_get_functiondef(v_oid);
    if position(r.neu in v_def) > 0  then continue; end if;   -- schon gesetzt
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> r.anzahl then
      raise exception 'RECHTE-1223: % hat einen anderen Text als erwartet (Stelle % : % statt %)', r.name, r.nr, v_n, r.anzahl;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
