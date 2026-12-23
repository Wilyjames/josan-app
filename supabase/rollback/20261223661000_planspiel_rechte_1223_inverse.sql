-- UMKEHR von 20261223661000_planspiel_rechte_1223.sql : die Funktionen bekommen ihren Text von gestern zurück,
-- dann gehen Auslöser, Hilfsfunktionen und die vier Rechte. Mildere Umkehr : den Schalter planspiel:rechte_1223 wegnehmen.
do $do$
declare
  r record;
  v_oid oid;
  v_def text;
  v_n int;
begin
  for r in select * from (values
    (1, 'zwilling_selbststaendigkeit_lesen()', $r$'darf', public.zwilling_selbst_darf(ich)$r$, $r$'darf', case when public.planspiel_rechte_an() then public.planspiel_tief_hat(ich) else public.zwilling_selbst_darf(ich) end$r$, 2),
    (2, 'zwilling_stufe5_lesen()', $r$'darf_zurueck', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_zurueck', public.planspiel_soll_offen(ich)$r$, 1),
    (3, 'zwilling_profilziel_soll_lesen()', $r$'darf_regeln', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_regeln', public.planspiel_soll_offen(ich)$r$, 1),
    (4, 'zwilling_soll_lesen()', $r$'darf_regeln', public.zwilling_darf_regeln(ich)$r$, $r$'darf_regeln', public.planspiel_soll_offen(ich)$r$, 1),
    (5, 'zwilling_traeger_lesen()', $r$'darf_regeln', public.zwilling_darf_regeln(ich)$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (6, 'zwilling_katalog_lesen()', $r$'darf_regeln', public.zwilling_darf_regeln(ich)$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (7, 'zwilling_regler_lesen_1222()', $r$'darf_regeln', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (8, 'zwilling_regler_lesen()', $r$'darf_regeln', public.zwilling_regler_leitung(ich) is not null$r$, $r$'darf_regeln', public.planspiel_wer(ich, 'planspiel.einstellen') is not null$r$, 1),
    (9, 'zwilling_bereich_stopp_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$(public.zwilling_regler_leitung(ich) is not distinct from 'chefin' or not public.planspiel_tief_zu(ich))$r$, 1),
    (10, 'zwilling_regler_lesen_1222()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (11, 'zwilling_regler_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (12, 'zwilling_ablauf_stufen_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (13, 'zwilling_autonomie_lesen_1222()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (14, 'zwilling_autonomie_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (15, 'zwilling_stufe5_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (16, 'zwilling_schutz_regler_lesen()', $r$coalesce(public.zwilling_regler_leitung(ich) = 'chefin', false)$r$, $r$not public.planspiel_tief_zu(ich)$r$, 1),
    (17, 'zwilling_szenario_speichern(text,text,text,jsonb)', $r$public.zwilling_regler_leitung(ich) is null$r$, $r$public.planspiel_wer(ich, 'planspiel.simulieren') is null$r$, 1),
    (18, 'zwilling_szenario_speichern(text,text,text,jsonb)', $r$  v_id uuid;
begin
$r$, $r$  v_id uuid;
begin
  perform public.planspiel_simulieren_garde();   -- RECHTE-1223
$r$, 1),
    (19, 'zwilling_szenario_uebernehmen(uuid,boolean)', $r$v_wer := public.zwilling_regler_leitung(ich);$r$, $r$v_wer := public.planspiel_wer(ich, 'planspiel.simulieren');$r$, 1),
    (20, 'zwilling_szenario_uebernehmen(uuid,boolean)', $r$  v_jetzt text;
begin
$r$, $r$  v_jetzt text;
begin
  perform public.planspiel_simulieren_garde();   -- RECHTE-1223
$r$, 1),
    (21, 'zwilling_szenario_annehmen(uuid)', $r$v_wer := public.zwilling_regler_leitung(ich);$r$, $r$v_wer := public.planspiel_wer(ich, 'planspiel.simulieren');$r$, 1),
    (22, 'zwilling_szenario_annehmen(uuid)', $r$  v_alt text;
begin
$r$, $r$  v_alt text;
begin
  perform public.planspiel_simulieren_garde();   -- RECHTE-1223
$r$, 1),
    (23, 'zwilling_katalog_setzen(text,text[],text)', $r$case when v_von = 'inhaberin' then 'chefin' else 'master' end$r$, $r$case when v_von = 'inhaberin' then 'chefin' else coalesce(public.planspiel_wer(ich, 'planspiel.einstellen'), 'master') end$r$, 1),
    (24, 'zwilling_katalog_setzen(text,text[],text)', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (25, 'zwilling_vertretung_recht_entziehen(bigint,text)', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (26, 'zwilling_profil_traeger_setzen(text,uuid[])', $r$case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen'), 'master')$r$, 1),
    (27, 'zwilling_profil_traeger_setzen(text,uuid[])', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (28, 'zwilling_vertretung_setzen(text,text)', $r$case when 'chefin' = any (public.zwilling_konto_profile(ich)) then 'chefin' else 'master' end$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen'), 'master')$r$, 1),
    (29, 'zwilling_vertretung_setzen(text,text)', $r$public.zwilling_darf_regeln(ich)$r$, $r$coalesce(public.planspiel_wer(ich, 'planspiel.einstellen') is not null, false)$r$, 1),
    (30, 'zwilling_frist_setzen(text,text,text,text,numeric,text,text)', $r$v_wer := public.zwilling_regler_leitung(ich);$r$, $r$v_wer := public.planspiel_wer(ich, 'planspiel.einstellen');$r$, 1),
    (31, 'zwilling_katalog_setzen(text,text[],text)', $r$  v_von text;
begin
$r$, $r$  v_von text;
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (32, 'zwilling_vertretung_recht_entziehen(bigint,text)', $r$  ich uuid := auth.uid();
begin
$r$, $r$  ich uuid := auth.uid();
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (33, 'zwilling_profil_traeger_setzen(text,uuid[])', $r$  v_alt uuid[];
begin
$r$, $r$  v_alt uuid[];
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (34, 'zwilling_vertretung_setzen(text,text)', $r$  v_neu text := nullif(btrim(coalesce(p_vertretung, '')), '');
begin
$r$, $r$  v_neu text := nullif(btrim(coalesce(p_vertretung, '')), '');
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (35, 'zwilling_frist_setzen(text,text,text,text,numeric,text,text)', $r$  v_alt public.zwilling_frist%rowtype;
begin
$r$, $r$  v_alt public.zwilling_frist%rowtype;
begin
  perform public.planspiel_einstellen_garde();   -- RECHTE-1223
$r$, 1),
    (36, 'tagesbericht_ziele_schreiben(jsonb)', $r$      if v_konto <> 'leitung' then raise exception 'Keine Berechtigung — Ziele setzt die Leitung'$r$, $r$      if o ->> 'typ' = 'funktion' then perform public.planspiel_tief_garde(); end if;   -- RECHTE-1223
      if v_konto <> 'leitung' then raise exception 'Keine Berechtigung — Ziele setzt die Leitung'$r$, 1),
    (37, 'tagesbericht_ziele_schreiben(jsonb)', $r$      v_typ := coalesce(v_z.art, o ->> 'typ');
$r$, $r$      v_typ := coalesce(v_z.art, o ->> 'typ');
      if v_typ = 'funktion' then perform public.planspiel_tief_garde(); end if;   -- RECHTE-1223
$r$, 1),
    (38, 'netz_vorgang_eindeutig_zurueck(uuid)', $r$v_wer text := public.netz_vorgang_eindeutig_gf();$r$, $r$v_wer text := coalesce(public.planspiel_tief_wer(), public.netz_vorgang_eindeutig_gf());$r$, 1),
    (39, 'netz_frist_mindest_zurueck()', $r$v_wer text := public.netz_frist_mindest_gf();$r$, $r$v_wer text := coalesce(public.planspiel_tief_wer(), public.netz_frist_mindest_gf());$r$, 1),
    (40, 'netz_frist_mindest_anwenden(boolean)', $r$v_wer text := public.netz_frist_mindest_gf();$r$, $r$v_wer text := coalesce(public.planspiel_tief_wer(), public.netz_frist_mindest_gf());$r$, 1),
    (41, 'zwilling_regler_soll_setzen(text,numeric,text)', $r$not public.zwilling_selbst_darf(ich)$r$, $r$not (public.planspiel_tief_hat(ich) or public.zwilling_selbst_darf(ich))$r$, 1),
    (42, 'zwilling_selbststaendigkeit_zuruecknehmen(integer,text,integer)', $r$not public.zwilling_selbst_darf(public.zwilling_regler_garde())$r$, $r$not (public.planspiel_tief_hat(public.zwilling_regler_garde()) or public.zwilling_selbst_darf(public.zwilling_regler_garde()))$r$, 1),
    (43, 'zwilling_selbststaendigkeit_setzen(integer,text,text)', $r$not public.zwilling_selbst_darf(ich)$r$, $r$not (public.planspiel_tief_hat(ich) or public.zwilling_selbst_darf(ich))$r$, 1),
    (44, 'zwilling_selbststaendigkeit_setzen(integer,text,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (45, 'zwilling_bereich_stopp_setzen(text,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (46, 'zwilling_bereich_stopp_aufheben(text,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (47, 'zwilling_stufe5_setzen(text,numeric,numeric,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (48, 'zwilling_autonomie_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (49, 'zwilling_schutz_regler_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (50, 'zwilling_kette_stufe_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (51, 'zwilling_ablauf_stufe_setzen(text,integer,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, 1),
    (52, 'zwilling_bereich_stopp_setzen(text,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$(public.zwilling_regler_leitung(ich) is distinct from 'chefin' and public.planspiel_tief_zu(ich))$r$, 1),
    (53, 'zwilling_bereich_stopp_aufheben(text,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (54, 'zwilling_stufe5_setzen(text,numeric,numeric,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (55, 'zwilling_autonomie_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (56, 'zwilling_schutz_regler_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (57, 'zwilling_kette_stufe_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (58, 'zwilling_ablauf_stufe_setzen(text,integer,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$, 1),
    (59, 'tagesbericht_ablauf_schreiben(jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (60, 'netz_qe_saisie_1202()', $r$  n_zus int := 0; n_zus_da int := 0;
begin
$r$, $r$  n_zus int := 0; n_zus_da int := 0;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (61, 'netz_verteilung_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (62, 'netz_verteilung_uebernehmen(jsonb,text,text,jsonb,boolean)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (63, 'netz_verantwortung_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (64, 'netz_verantwortung_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (65, 'netz_stufe3_vorschlag_zuruecksetzen(text,integer)', $r$  v_neu int;
begin
$r$, $r$  v_neu int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (66, 'netz_stufe3_vorschlag_uebernehmen(text,text,integer,uuid)', $r$  r jsonb;
begin
$r$, $r$  r jsonb;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (67, 'netz_steuerung_zurueck(integer,text,uuid)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (68, 'netz_steuerung_zurueck(integer,text)', $r$AS $function$
begin
$r$, $r$AS $function$
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (69, 'netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (70, 'netz_signal_schwelle_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (71, 'netz_signal_schwelle_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (72, 'netz_signal_regler_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (73, 'netz_signal_regler_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (74, 'netz_signal_kanal_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (75, 'netz_signal_kanal_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (76, 'netz_schutz_einstufen(text,text,text,integer,boolean,text)', $r$  v_fp text;   -- relecture M3 F2 : l'empreinte du modèle vivant
begin
$r$, $r$  v_fp text;   -- relecture M3 F2 : l'empreinte du modèle vivant
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (77, 'netz_schritt_steuerung_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (78, 'netz_schritt_steuerung_ende(text,integer,text,text,integer,uuid)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (79, 'netz_schritt_steuerung_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (80, 'netz_reglage_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (81, 'netz_reglage_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (82, 'netz_profil_verteilung_zurueck(integer)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (83, 'netz_profil_verteilung_uebernehmen(text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (84, 'netz_funktion_last_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (85, 'netz_funktion_last_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (86, 'netz_eskalation_zurueck(integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (87, 'netz_eskalation_anwenden(jsonb,text,integer,jsonb)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (88, 'netz_pause_fragt_fortsetzen()', $r$  v_gleich boolean;
begin
$r$, $r$  v_gleich boolean;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (89, 'netz_echt_fortsetzen()', $r$  v_neu int;
begin
$r$, $r$  v_neu int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (90, 'netz_motor_stufe_setzen(text,text,text,integer,text)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (91, 'netz_motor_einstellungen_setzen(jsonb,text,integer)', $r$
AS $function$
declare
$r$, $r$
AS $function$
declare
  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223
$r$, 1),
    (92, 'zwilling_bereich_stopp_aufheben(text,text)', $r$  v_n int;
begin
$r$, $r$  v_n int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (93, 'zwilling_selbststaendigkeit_zuruecknehmen(integer,text,integer)', $r$  v_ist int;
begin
$r$, $r$  v_ist int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (94, 'zwilling_selbststaendigkeit_setzen(integer,text,text)', $r$  v_v int;
begin
$r$, $r$  v_v int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (95, 'zwilling_stufe5_rueckgaengig(bigint,text)', $r$  v_jetzt jsonb;
begin
$r$, $r$  v_jetzt jsonb;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (96, 'zwilling_stufe5_setzen(text,numeric,numeric,text)', $r$  v_kappe numeric;
begin
$r$, $r$  v_kappe numeric;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (97, 'zwilling_autonomie_setzen(text,integer,text)', $r$  v_erlaubt int;
begin
$r$, $r$  v_erlaubt int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (98, 'zwilling_schutz_regler_setzen(text,integer,text)', $r$  g text := btrim(coalesce(p_grund, ''));
begin
$r$, $r$  g text := btrim(coalesce(p_grund, ''));
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (99, 'zwilling_kette_stufe_setzen(text,integer,text)', $r$  v_paie int;
begin
$r$, $r$  v_paie int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (100, 'zwilling_ablauf_stufe_setzen(text,integer,text)', $r$  v_ziel int;
begin
$r$, $r$  v_ziel int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (101, 'zwilling_regler_soll_setzen(text,numeric,text)', $r$  v_alt numeric;
begin
$r$, $r$  v_alt numeric;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (102, 'zwilling_profilziel_soll_setzen(text,text,integer)', $r$  v_alt int;
begin
$r$, $r$  v_alt int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (103, 'zwilling_leitstand_soll_setzen(text,text,numeric,text,jsonb)', $r$  v_glied int;
begin
$r$, $r$  v_glied int;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1),
    (104, 'zwilling_soll_setzen(text,text,numeric,text,jsonb)', $r$  v_profil text;
begin
$r$, $r$  v_profil text;
begin
  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, 1)
  ) as t(nr, name, alt, neu, anzahl) order by nr loop
    v_oid := ('public.' || r.name)::regprocedure;
    v_def := pg_get_functiondef(v_oid);
    if position(r.alt in v_def) > 0 and position(r.neu in v_def) = 0 then continue; end if;   -- schon gesetzt
    v_n := (length(v_def) - length(replace(v_def, r.neu, ''))) / length(r.neu);
    if v_n <> r.anzahl then
      raise exception 'RECHTE-1223: % hat einen anderen Text als erwartet (Stelle % : % statt %)', r.name, r.nr, v_n, r.anzahl;
    end if;
    execute replace(v_def, r.neu, r.alt);
  end loop;
end
$do$;
drop trigger if exists trg_10_planspiel_rechte on public.role_permissions;
drop function if exists public.planspiel_rechte_wache(), public.planspiel_rechte(), public.planspiel_tief_garde(), public.planspiel_tief_ok(),
  public.planspiel_einstellen_garde(), public.planspiel_simulieren_garde(), public.planspiel_tief_hat(uuid), public.planspiel_tief_zu(uuid), public.planspiel_soll_offen(uuid),
  public.planspiel_tief_wer(), public.planspiel_wer(uuid, text), public.planspiel_darf_fuer(uuid, text), public.planspiel_rechte_an();
delete from public.role_permissions where permission in ('planspiel.lesen', 'planspiel.simulieren', 'planspiel.einstellen', 'planspiel.tief');
delete from public.rechte_katalog where recht in ('planspiel.lesen', 'planspiel.simulieren', 'planspiel.einstellen', 'planspiel.tief');
