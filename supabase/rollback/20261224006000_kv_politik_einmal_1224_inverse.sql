-- INVERSE de 20261224006000_kv_politik_einmal_1224 : chaque règle redevient « app_state_lesbar(quelle) ». Rejouable.
do $do$
declare
  r record; v_ist text; v_soll text; v_name text;
begin
  for r in select * from (values
    ('anschlag_kv_eintraege', '{state:anschlaege,state:anschlag_lesungen,state:brett,state:brettack}'),
    ('antraege_kv_eintraege', '{state:antraege,state:sonstige_antraege}'),
    ('baustellen_kv_hinweise', '{state:hinweise}'),
    ('bestaetigung_kv_eintraege', '{state:conf,state:conf2}'),
    ('bestaetigung_kv_rueckmeldungen', '{state:warueck}'),
    ('chat_kv_nachrichten', '{state:dispomsgs,state:msgs}'),
    ('durchfuehrung_kv_eintraege', '{state:anwesen,state:durchfuehrung}'),
    ('fahrgemeinschaft_kv_eintraege', '{state:fahrgemeinschaft,state:fahrgemeinschaft_papierkorb,state:fahrgemeinschaft_probleme,state:fahrgemeinschaft_regeln,state:fahrgemeinschaft_vorschlaege,state:fahrgemeinschaften}'),
    ('fuhrpark_kv_eintraege', '{state:fuhrpark}'),
    ('kanal_kv_eintraege', '{state:chatindex,state:lnklaerung,state:sakrakanal}'),
    ('kaskade_kv_eintraege', '{state:kaskade_journal}'),
    ('koordination_kv_eintraege', '{state:koordination}'),
    ('kraftstoff_kv_eintraege', '{state:fuelreq,state:tankbelegzuordnung}'),
    ('lohn_kv_eintraege', '{state:azkeinstellungen,state:azkkorrektur,state:buero,state:bueroabschluss,state:buerokonfig,state:lohn,state:lohnexporte,state:lohnfreigabe,state:lohnkonditionen,state:lohnsonderfall,state:nachweis}'),
    ('lohnkosten_kv_perioden', '{state:lohnkosten}'),
    ('lohnsatz_kv_eintraege', '{state:lohnsaetze}'),
    ('ma_kv_qualis', '{state:qualis}'),
    ('material_kv_eintraege', '{state:material}'),
    ('monatsabschluss_kv_eintraege', '{state:monatsabschluss}'),
    ('notation_kv_eintraege', '{state:notation}'),
    ('personalakte_kv_dokumente', '{state:personalakte}'),
    ('plan_kv_index', '{plan:index}'),
    ('planung_kv_eintraege', '{state:aufgabenerinnerung,state:aufgabenerinnerung-zurueck,state:distanzmatrix,state:finanzen,state:ketten,state:lehren,state:planungsfaelle,state:smart-bilanz,state:steuerfaelle}'),
    ('rest_kv_eintraege', '{app:ui,state:abschluss,state:admin_reset_audit,state:baustelle_delete_audit,state:erloeszuordnung,state:showroom,state:woerterbuch}'),
    ('sentinelle_kv_eintraege', '{state:sentinelle}')
  ) w(t, k) loop
    if to_regclass('public.' || r.t) is null then raise notice '20261224006000 : % fehlt, nichts zu tun', r.t; continue; end if;
    v_name := r.t || '_lesen';
    select pg_get_expr(p.polqual, p.polrelid) into v_ist from pg_catalog.pg_policy p
     where p.polrelid = to_regclass('public.' || r.t) and p.polname = v_name and p.polcmd = 'r' and p.polpermissive;
    if v_ist is null or position('CASE quelle' in v_ist) = 0 then continue; end if;
    execute format('alter policy %I on public.%I using (public.app_state_lesbar(quelle))', v_name, r.t);
  end loop;
end
$do$;

do $do$
declare
  r record; v_ist text; v_neu text;
begin
  for r in select * from (values
    ('arbzg_ausnahmen', 'arbzg_ausnahmen_lesen', $q$(hat_recht('sonder.arbzg_ausnahme'::text) OR hat_recht('sonder.vollzugriff'::text))$q$,
     $q$(select public.hat_recht('sonder.arbzg_ausnahme') or public.hat_recht('sonder.vollzugriff'))$q$),
    ('vertrag_kontingent_freigaben', 'vertrag_kontingent_freigaben_lesen', $q$(app_state_drole() IS NOT NULL)$q$,
     $q$(select public.app_state_drole()) is not null$q$),
    ('n3_prognose_ist', 'n3_prognose_ist_lesen', $q$n3_prognose_ist_darf()$q$,
     $q$(select public.n3_prognose_ist_darf())$q$),
    ('v2_signal_marken', 'v2_signal_marken_lesen', $q$(hat_recht('ansicht.plan'::text) AND v2_signal_profil_meins(profil))$q$,
     $q$(select public.hat_recht('ansicht.plan')) and public.v2_signal_profil_meins(profil)$q$),
    ('v2_lektion', 'v2_lektion_lesen', $q$(v2_lernen_an() AND hat_recht('ansicht.plan'::text))$q$,
     $q$(select public.v2_lernen_an() and public.hat_recht('ansicht.plan'))$q$),
    ('v2_pilot_passage_validierung', 'v2_pilot_passage_lesen', $q$v2_pilot_passage_sieht()$q$,
     $q$(select public.v2_pilot_passage_sieht())$q$),
    ('v2_baustelle_sicht_1220', 'v2_baustelle_sicht_1220_lesen', $q$((user_id = auth.uid()) OR hat_recht('rechte.write'::text))$q$,
     $q$user_id = (select auth.uid()) or (select public.hat_recht('rechte.write'))$q$),
    ('v2_baustelle_sicht_1220', 'v2_baustelle_sicht_1220_schreiben', $q$hat_recht('rechte.write'::text)$q$,
     $q$(select public.hat_recht('rechte.write'))$q$),
    ('projekt_auftrag', 'projekt_auftrag_select', $q$(konzept_auftrag_daten_an() AND ( SELECT authorize('projekte.select'::text) AS authorize))$q$,
     $q$(select public.konzept_auftrag_daten_an()) and (select public.authorize('projekte.select'))$q$),
    ('projekt_auftrag', 'projekt_auftrag_schreiben', $q$(konzept_auftrag_daten_an() AND ( SELECT authorize('projekte.write'::text) AS authorize))$q$,
     $q$(select public.konzept_auftrag_daten_an()) and (select public.authorize('projekte.write'))$q$),
    ('v2_los_stand', 'v2_los_stand_lesen', $q$(konzept_auftrag_daten_an() AND konzept_los_entscheider())$q$,
     $q$(select public.konzept_auftrag_daten_an() and public.konzept_los_entscheider())$q$),
    ('v2_los_stand', 'v2_los_stand_setzen', $q$(konzept_auftrag_daten_an() AND konzept_los_entscheider())$q$,
     $q$(select public.konzept_auftrag_daten_an() and public.konzept_los_entscheider())$q$)
  ) w(t, n, alt, neu) loop
    if to_regclass('public.' || r.t) is null then raise notice '20261224006000 : % fehlt, nichts zu tun', r.t; continue; end if;
    select replace(pg_get_expr(p.polqual, p.polrelid), 'public.', '') into v_ist from pg_catalog.pg_policy p where p.polrelid = to_regclass('public.' || r.t) and p.polname = r.n and p.polpermissive;
    if v_ist is null or v_ist = r.alt then continue; end if;
    execute format('alter policy %I on public.%I using (%s)', r.n, r.t, r.alt);
  end loop;
end
$do$;
