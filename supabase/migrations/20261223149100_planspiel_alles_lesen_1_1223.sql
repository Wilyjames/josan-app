-- =============================================================================
-- 20261223149100 · PLANSPIEL, ALLES LESEN (Chef, 23.12.2026, 14:53 ; docs/plan-1217/planspiel-direkt-1223/RECHTE-PLANSPIEL-1223.md)
-- Wer « planspiel.lesen » hat, liest im Planspiel, was die Geschäftsführung dort liest : 28 lesende Funktionen, drei Tabellen ; vier Schlüssel kommen mit 20261223659100.
-- SCHALTER : app_config.read_from["planspiel:alles_lesen_1223"] = 'an'. Fehlt er : alles urteilt wie gestern.
-- NUR IM PLANSPIEL : die Anfrage muss sich als sein Rechner ausweisen (Kopfzeile x-client-info, direkt/arbeiter/klient.js). Kein Bildschirm der App zeigt dadurch mehr.
--   Die Kopfzeile ist KEIN Schutz (jeder kann sie schicken), sie grenzt nur ein. Der Schutz ist das Recht, und was unten zu bleibt.
-- DAS RECHT : planspiel_darf_fuer(…, 'planspiel.lesen') aus 20261223661000. Fehlt diese Funktion : zu.
-- KEINE gemeinsame Wache wird weiter (tagesbericht_konto, netz_motor_leitung, zwilling_regler_garde … : durch sie gehen auch Schreibwege) ;
--   die Bedingung steht in der lesenden Funktion selbst, und nur in einer, die nichts schreibt (STABLE, oder ihr Text enthält kein insert, update, delete).
-- WEITER ZU, wie gestern : Lohn und Kosten je Person, Lohnsumme je Baustelle (lohnkosten_je_baustelle), die Messung des Lohns, Verbandbuch, medizinische Dokumente,
--   geschützte Fakten, private Gründe einer Abwesenheit (state:antraege und Stammdaten kommen weiter gekürzt, der Verlauf mit seinen Masken).
-- MEDIZINISCHE NACHWEISE : die Schranke bleibt die KATEGORIE, hier am Server (20261106120500) ; keine solche Unterlage geht hinaus. Offen ist nur planbar_medizinisch :
--   je Person und Tag « planbar » oder « fehlt / abgelaufen / ungeprüft », ohne Art der Untersuchung und ohne Datum. Ohne diese Antwort rechnete das Planspiel jeden Nachweis als « nicht gelesen ».
-- Ein ausgeschalteter Bereich bleibt « ausgeschaltet ». Steht in einer Funktion etwas anderes als erwartet : Abbruch, nichts geändert. Wiederholbar.
-- UMKEHR : supabase/rollback/20261223149100_planspiel_alles_lesen_1_1223_inverse.sql
-- =============================================================================
create or replace function public.planspiel_alles_lesen()
returns boolean language plpgsql stable security definer set search_path = ''
as $f$
declare
  v boolean;
begin
  if strpos(coalesce(current_setting('request.headers', true), ''), 'josan-planspiel') = 0 then return false; end if;   -- der schnelle Weg jeder anderen Anfrage
  if auth.uid() is null or left(coalesce(current_setting('request.headers', true)::jsonb ->> 'x-client-info', ''), 15) <> 'josan-planspiel' then return false; end if;
  if coalesce((select c.value ->> 'planspiel:alles_lesen_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an' then return false; end if;
  if to_regprocedure('public.planspiel_darf_fuer(uuid, text)') is null then return false; end if;
  execute 'select public.planspiel_darf_fuer($1, $2)' into v using auth.uid(), 'planspiel.lesen'::text;
  return coalesce(v, false);
end
$f$;
revoke all on function public.planspiel_alles_lesen() from public, anon;
grant execute on function public.planspiel_alles_lesen() to authenticated;
comment on function public.planspiel_alles_lesen() is 'Darf diese Person das ganze Planspiel lesen? Nur zum Lesen: nie in einer Funktion prüfen, die schreibt.';

do $do$
declare
  z record; o oid; n int; d text; da text[] := '{}'; offen text[] := '{}';
begin
  for z in select * from (values
    ('tagesbericht_ablaeufe_lesen', $a$if public.tagesbericht_ablauf_konto() <> 'leitung' then$a$, $a$if public.tagesbericht_ablauf_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$),
    ('tagesbericht_konten_namen', $a$if public.tagesbericht_konto() <> 'leitung' then$a$, $a$if public.tagesbericht_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$),
    ('tagesbericht_stamm_lesen', $a$if public.tagesbericht_konto() <> 'leitung' then$a$, $a$if public.tagesbericht_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$),
    ('tagesbericht_team', $a$if public.tagesbericht_konto() <> 'leitung' then$a$, $a$if public.tagesbericht_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$),
    ('tagesbericht_vertretungsplan', $a$if public.tagesbericht_vertretung_konto() <> 'leitung' then$a$, $a$if public.tagesbericht_vertretung_konto() <> 'leitung' and not public.planspiel_alles_lesen() /* 149100 */ then$a$),
    ('tagesbericht_stand', $a$perform public.tagesbericht_erinnerung_konto();$a$, $a$if not (public.tagesbericht_an() and public.tagesbericht_erinnerung_an() and public.planspiel_alles_lesen()) /* 149100 */ then perform public.tagesbericht_erinnerung_konto(); end if;$a$),
    ('netz_profil_verteilung_lesen', $a$v_wer uuid := public.netz_profil_verteilung_leitung();$a$, $a$v_wer uuid := case when public.netz_profil_verteilung_an() and public.tagesbericht_ablauf_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_profil_verteilung_leitung() end;$a$),
    ('netz_schritt_ende_lesen', $a$perform public.netz_motor_leitung();$a$, $a$if not (public.netz_motor_an() and public.planspiel_alles_lesen()) /* 149100 */ then perform public.netz_motor_leitung(); end if;$a$),
    ('netz_leitung_lesen', $a$v_wer uuid := public.netz_leitung_wer();$a$, $a$v_wer uuid := case when public.netz_leitung_entscheid_an() and public.netz_motor_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_leitung_wer() end;$a$),
    ('netz_messung', $a$or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then$a$, $a$or (public.tagesbericht_ablauf_konto() is distinct from 'leitung' and not public.planspiel_alles_lesen()) /* 149100 */ then$a$),
    ('zwilling_dossier_lesen', $a$perform public.zwilling_concept_reste_garde();$a$, $a$if not (public.zwilling_concept_reste_an() and public.planspiel_alles_lesen()) /* 149100 */ then perform public.zwilling_concept_reste_garde(); end if;$a$),
    ('planspiel_regler_zahlen', $a$if ich is null or not public.zwilling_darf_regeln(ich) then$a$, $a$if ich is null or not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$),
    ('planspiel_signale_zahlen', $a$if ich is null or not public.zwilling_darf_regeln(ich) then$a$, $a$if ich is null or not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$),
    ('planspiel_gedaechtnis_zahlen', $a$if ich is null or not public.zwilling_darf_regeln(ich) then$a$, $a$if ich is null or not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$),
    ('zwilling_frist_wirkung', $a$if not public.zwilling_darf_regeln(ich) then$a$, $a$if not (public.zwilling_darf_regeln(ich) or public.planspiel_alles_lesen()) /* 149100 */ then$a$),
    ('planspiel_fassung_fakten', $a$not in ('chefin', 'master') then$a$, $a$not in ('chefin', 'master') and not public.planspiel_alles_lesen() /* 149100 */ then$a$),
    ('planspiel_motoren_lesen_1223', $a$if public.zwilling_regler_leitung(ich) is null then$a$, $a$if public.zwilling_regler_leitung(ich) is null and not public.planspiel_alles_lesen() /* 149100 */ then$a$),
    ('v2_erinnerungen_zurueckgezogen', $a$or public.zwilling_regler_leitung(auth.uid()) is null then$a$, $a$or (public.zwilling_regler_leitung(auth.uid()) is null and not public.planspiel_alles_lesen()) /* 149100 */ then$a$),
    ('v2_erinnerungen_zurueckgezogen', $a$if not public.hat_recht('ansicht.plan') then raise$a$, $a$if not public.hat_recht('ansicht.plan') and not public.planspiel_alles_lesen() /* 149100 */ then raise$a$),
    ('planspiel_kom_lesen', $a$v_leitung := public.zwilling_regler_leitung(ich) is not null;$a$, $a$v_leitung := public.zwilling_regler_leitung(ich) is not null or public.planspiel_alles_lesen() /* 149100 */;$a$),
    ('n3_ereignis_starts_lesen', $a$and p.drole in ('chefin', 'master', 'einsatzleiter'))$a$, $a$and (p.drole in ('chefin', 'master', 'einsatzleiter') or public.planspiel_alles_lesen()) /* 149100 */)$a$),
    ('netz_eskalation_lesen', $a$v_wer uuid := public.netz_eskalation_leitung();$a$, $a$v_wer uuid := case when public.netz_eskalation_an() and public.tagesbericht_ablauf_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_eskalation_leitung() end;$a$),
    ('netz_zwilling_verlauf', $a$v_wer uuid := public.netz_motor_leitung();$a$, $a$v_wer uuid := case when public.netz_motor_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_motor_leitung() end;$a$),
    ('zwilling_messung_lesen', $a$if not public.zwilling_messung_darf(p_profil) then$a$, $a$if not (public.zwilling_messung_darf(p_profil) or (p_profil <> 'lohn' and public.planspiel_alles_lesen())) /* 149100 */ then$a$),
    ('v2_selbst_faelle', $a$if (case when public.zwilling_selbst_recht_an()$a$, $a$if not public.planspiel_alles_lesen() /* 149100 */ and (case when public.zwilling_selbst_recht_an()$a$),
    ('client_fehler_uebersicht', $a$if auth.uid() is null or not public.authorize('config.write') then$a$, $a$if auth.uid() is null or not (public.authorize('config.write') or public.planspiel_alles_lesen()) /* 149100 */ then$a$),
    ('verlauf_seite', $a$v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');$a$, $a$v_alle := (public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen')) or public.planspiel_alles_lesen() /* 149100 */;$a$),
    ('planspiel_zeit_lesen_1223', $a$or coalesce(public.authorize('ln.select'), false);
  v_tank := coalesce(public.app_state_lesbar('state:fuelreq'), false);$a$, $a$or coalesce(public.authorize('ln.select'), false) or public.planspiel_alles_lesen() /* 149100 */;
  v_tank := coalesce(public.app_state_lesbar('state:fuelreq'), false) or public.planspiel_alles_lesen();$a$),
    ('planbar_medizinisch', $a$if not public.planbar_medizinisch_berechtigt() then$a$, $a$if not (public.planbar_medizinisch_berechtigt() or public.planspiel_alles_lesen()) /* 149100 */ then$a$)
  ) t(fn, alt, neu) loop
    select count(*), min(p.oid::bigint)::oid into n, o from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = z.fn
       and (position(z.alt in p.prosrc) > 0 or position('/* 149100 */' in p.prosrc) > 0);
    if n = 0 then
      if not exists (select 1 from pg_catalog.pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = z.fn) then raise notice 'Planspiel alles lesen : % fehlt hier', z.fn; continue; end if;
      offen := offen || z.fn; continue;   -- eine Funktion kann zwei Zeilen haben (alter und neuer Text): am Ende wird geprüft, dass eine gepasst hat
    end if;
    if n > 1 then raise exception 'Planspiel alles lesen : % gibt es %-mal ; nichts geändert', z.fn, n; end if;
    d := pg_catalog.pg_get_functiondef(o);
    if (select p.provolatile = 'v' and p.prosrc ~* '\m(insert\s+into|update\s+public|delete\s+from|merge\s+into|nextval|truncate)' from pg_catalog.pg_proc p where p.oid = o) then raise exception 'Planspiel alles lesen : % kann schreiben ; nichts geändert', z.fn; end if;
    if position('/* 149100 */' in d) > 0 then da := da || z.fn; continue; end if;   -- schon gesetzt
    if (length(d) - length(replace(d, z.alt, ''))) / length(z.alt) <> 1 then
      raise exception 'Planspiel alles lesen : in % steht die Wache nicht wie erwartet ; nichts geändert', z.fn;
    end if;
    execute replace(d, z.alt, z.neu); da := da || z.fn;
  end loop;
  select string_agg(distinct x, ', ') into d from unnest(offen) x where x <> all (da);
  if d is not null then raise exception 'Planspiel alles lesen : in % steht die Wache nicht wie erwartet ; nichts geändert', d; end if;
end
$do$;

-- Drei Tabellen, die die Zeilenregel (RLS) ganz schließt : nur ansehen. Jede Schreibregel bleibt, wie sie ist.
do $do$ declare t text; begin
  foreach t in array array['ln_mail_einstellungen', 'ist_zeiten', 'kraftstoff_wochen'] loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists %I on public.%I', t || '_planspiel', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select public.planspiel_alles_lesen()))', t || '_planspiel', t);
  end loop;
end $do$;
