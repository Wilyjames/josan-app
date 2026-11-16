-- =============================================================================
-- Umbenannt 28.10.2026 (Zug 3.5, Koordination) : vorher 20261029130300 — hinter die 3.4-Migrationen, Reihenfolge der r35-Kette erhalten.
-- r35 · 27.10.2026 — DER VERLAUF JE DOMÄNE NACH MENÜ (Koordination, Entscheid a,
-- Frage 2 genehmigt). Lesen folgt Recht und Menü (Inhaber).
-- =============================================================================
-- MESSUNG (b2271c3a, docs/BETRIEB-VERLAUF-TABELLE.md) : wird die Lesezeile
-- state:eventlog* scharf, zeigt verlauf_seite einem Dispo-Profil ohne den
-- ganzen Verlauf nur, was es SELBST schrieb (akteur) oder was eine Person
-- meint (MA-zentriert). Übernommene Altzeilen tragen akteur = null. Das
-- träfe sichtbar : lnb (LN-Verlauf), lohn (Zeiterfassung, Monatsabschluss-
-- Prüfung), statistiker (Rücksetz-Prüfung), einsatzleiter (Notation-
-- Regelverlauf), verwaltung (Stammdaten-Verlauf), alle Dispo (Plan-Verlauf,
-- Richtigstellungs-Marke, Glocken-Lots von vor der Umstellung).
--
-- WAS NEU IST.
--  · public.verlauf_domaene_recht (domaene, recht) : wer das Recht (meist das
--    Menü `ansicht.<vue>`) hat, liest die Zeilen DIESER Domäne ganz. Kein neues
--    Recht : nur vorhandene Namen aus role_permissions.
--  · public.verlauf_lesbare_domaenen() : die Domänen des angemeldeten Kontos.
--  · verlauf_seite : ohne den ganzen Verlauf zusätzlich (a) die Domänen nach
--    Menü und (b) die Zeilen, deren ref ein Profil des Kontos ist
--    (Glocken-Lots « dispo:<rolle> » / « ma:<id> », glocke_profile_des_kontos).
--  · Die Lesezeile state:eventlog* verlangt das MENÜ (`ansicht.verlauf`) statt
--    verlauf.alle_lesen, das alle 15 Dispo-Profile tragen (040150). Sie bleibt
--    UNSCHARF : scharf erst nach Schritt 2 der Betriebsanleitung
--    (docs/BETRIEB-VERLAUF-TABELLE.md : Übernahme aus dem KV, dann
--    read_from.verlauf = tables, dann scharf). Solange sie unscharf ist,
--    ändert diese Migration für niemanden, was er liest : app_state_lesbar
--    ('state:eventlog') bleibt wahr, v_alle = verlauf.alle_lesen wie bisher.
--
-- Rejouable (if not exists, create or replace, on conflict).
-- ROLLBACK :
--   verlauf_seite von 20261027040600 rejouer ;
--   update public.app_state_lesematrix set permission = 'verlauf.alle_lesen'
--    where grundschluessel = 'state:eventlog*';
--   drop function if exists public.verlauf_lesbare_domaenen();
--   drop table if exists public.verlauf_domaene_recht;
--   delete from public.tabellen_klassen where tabelle = 'verlauf_domaene_recht';
-- =============================================================================

create table if not exists public.verlauf_domaene_recht (
  domaene text not null check (domaene ~ '^[a-z_]{1,40}$'),
  recht   text not null check (recht ~ '^[a-z_]+\.[a-z_.]+$'),
  primary key (domaene, recht)
);
comment on table public.verlauf_domaene_recht is
  'r35 : wer das Recht hat (meist das Menü ansicht.<vue>), liest im Verlauf die Zeilen dieser Domäne ganz. Nur vorhandene Rechte aus role_permissions.';

alter table public.verlauf_domaene_recht enable row level security;
revoke all on table public.verlauf_domaene_recht from public, anon, authenticated;
grant select on table public.verlauf_domaene_recht to authenticated;
grant all on table public.verlauf_domaene_recht to service_role;
drop policy if exists verlauf_domaene_recht_select on public.verlauf_domaene_recht;
create policy verlauf_domaene_recht_select on public.verlauf_domaene_recht
  for select to authenticated using (true);

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('verlauf_domaene_recht', 'referenz',
  'r35 (27.10.2026) : Domäne des Verlaufs → Recht (Menü), das sie ganz lesen lässt. Konfiguration, keine Personendaten.',
  null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- Die gemessenen Leser (Domäne, die sie lesen) → das Menü, auf dem sie sitzen.
insert into public.verlauf_domaene_recht (domaene, recht)
select d, r from (values
  -- Wochenplan : PlanEdit, Menü-Sortierung, Bilanz, Richtigstellungs-Marke (alle Dispo).
  ('plan', 'ansicht.plan'), ('planung', 'ansicht.plan'), ('einsatzsteuerung', 'ansicht.plan'),
  ('bestaetigung', 'ansicht.plan'), ('bestaetigung', 'ansicht.bestaetigungen'),
  ('bestaetigungen', 'ansicht.plan'), ('bestaetigungen', 'ansicht.bestaetigungen'),
  -- Lohn : Büro- und Baustellen-Monatsabschluss (verlaufListe('lohn')) ; schließen
  -- darf nur, wer die Lohn-Menüs hat (ansicht.monat tragen alle 15 : zu weit).
  ('lohn', 'ansicht.lohn'), ('lohn', 'ansicht.lohnmonat'), ('lohn', 'ansicht.loehne'),
  ('lohn', 'ansicht.lohnauto'),
  -- Zeiterfassung : LN-Management, Lohnbereich, GF-Cockpit, Durchführung.
  ('zeitbefund', 'ansicht.lohn'), ('zeitbefund', 'ansicht.lohnmonat'), ('zeitbefund', 'ansicht.loehne'),
  ('zeitbefund', 'ansicht.lohnauto'), ('zeitbefund', 'ansicht.ln'), ('zeitbefund', 'ansicht.speicher'),
  ('zeitbefund', 'ansicht.gfcockpit'), ('zeitbefund', 'ansicht.durchfuehrung'),
  ('durchfuehrung', 'ansicht.durchfuehrung'), ('durchfuehrung', 'ansicht.unbest'),
  ('ln', 'ansicht.ln'), ('ln', 'ansicht.speicher'),
  ('notation', 'ansicht.notation'),
  ('statistik', 'ansicht.rentab'), ('statistik', 'ansicht.statzuord'), ('statistik', 'ansicht.statkosten'),
  ('statistik', 'ansicht.defizit'), ('statistik', 'ansicht.finanzen'),
  ('stammdaten', 'ansicht.stamm'),
  ('personalakte', 'personal.select'),
  ('verwaltung', 'ansicht.dokumente'), ('verwaltung', 'ansicht.schulungen'), ('verwaltung', 'ansicht.urlaubverw'),
  ('verwaltung', 'ansicht.psakleidung'), ('verwaltung', 'ansicht.kosten'),
  ('fuhrpark', 'ansicht.fzliste'), ('fuhrpark', 'ansicht.fzzuord'), ('fuhrpark', 'ansicht.fzprotokoll'),
  ('fuhrpark', 'ansicht.fzpostfach'), ('fuhrpark', 'ansicht.fzfuehrerschein'), ('fuhrpark', 'ansicht.fzadac'),
  ('fuhrpark', 'ansicht.fzwartung'), ('fuhrpark', 'ansicht.fzereignis'), ('fuhrpark', 'ansicht.fzfahrten'),
  ('fuhrpark', 'ansicht.fzversicherung'), ('fuhrpark', 'ansicht.fzkosten'),
  ('kraftstoff', 'ansicht.fuel'),
  ('material', 'ansicht.material'), ('material', 'ansicht.matverfolgung'),
  ('unterkunft', 'ansicht.unterkunft'),
  ('fahrgemeinschaft', 'ansicht.fahrgemeinschaft'),
  ('projekte', 'ansicht.projekte'),
  ('antraege', 'ansicht.antr'), ('antraege', 'ansicht.abwesenheiten'),
  ('koordination', 'ansicht.koord'), ('koordination', 'ansicht.todosall'), ('koordination', 'ansicht.ziele'),
  ('koordination', 'ansicht.ueberwachung'), ('koordination', 'ansicht.todos'),
  ('chat', 'ansicht.msgs'),
  ('dateien', 'ansicht.postfach'), ('dateien', 'ansicht.datencenter'), ('dateien', 'ansicht.dokumentation'),
  ('datencenter', 'ansicht.postfach'), ('datencenter', 'ansicht.datencenter'), ('datencenter', 'ansicht.dokumentation'),
  -- Sicherungen : letzteBackupSpur (verlaufListe('system')) sitzt in der Diagnose.
  ('system', 'ansicht.diagnose')
) as t(d, r)
on conflict do nothing;

create or replace function public.verlauf_lesbare_domaenen()
returns text[]
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(array_agg(distinct v.domaene), '{}'::text[])
    from public.verlauf_domaene_recht v
   where public.hat_recht(v.recht);
$$;
revoke all on function public.verlauf_lesbare_domaenen() from public, anon;
grant execute on function public.verlauf_lesbare_domaenen() to authenticated, service_role;
comment on function public.verlauf_lesbare_domaenen() is
  'r35 : die Verlauf-Domänen, die das angemeldete Konto nach Menü ganz liest (verlauf_domaene_recht).';

create or replace function public.verlauf_seite(p_domaene text DEFAULT NULL::text, p_von timestamp with time zone DEFAULT NULL::timestamp with time zone, p_bis timestamp with time zone DEFAULT NULL::timestamp with time zone, p_ref text DEFAULT NULL::text, p_vor_am timestamp with time zone DEFAULT NULL::timestamp with time zone, p_vor_id bigint DEFAULT NULL::bigint, p_limit integer DEFAULT 200)
 RETURNS TABLE(server_id bigint, id text, ts timestamp with time zone, domaene text, aktion text, akteur text, rolle text, ref text, vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_alle boolean;
  v_ids  text[];
  v_refs text[];
  v_name text;
  v_dom  text[];
  v_euro boolean := public.app_state_lese_recht('lohn.betraege_lesen');
begin
  if auth.uid() is null then
    raise exception 'verlauf_seite : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  -- W4 27.10.2026 : le journal entier pour qui lit le KV du journal ET n'est
  -- pas seulement Mitarbeiter ; sinon, ce qui me regarde.
  -- r35 27.10.2026 : « ce qui me regarde » = aussi les domaines de mes menus
  -- (verlauf_domaene_recht) et les lignes dont la ref est un de mes profils.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i)
                    || public.glocke_profile_des_kontos(auth.uid());
    v_name := public.app_state_eigener_name();
    v_dom  := public.verlauf_lesbare_domaenen();
  end if;
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text, l.vorher, l.nachher, l.grund,
           -- 27.10.2026 : les montants d'une Abrechnung pour lohn.betraege_lesen seul.
           case when v_euro then l.payload -> 'details'
                else (l.payload -> 'details') - array['abweichungCent', 'satzCentProStunde'] end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and (p_domaene is null or l.domaene = p_domaene or l.payload ->> 'domaene_roh' = p_domaene)
       and (p_von is null or l.am >= p_von)
       and (p_bis is null or l.am < p_bis)
       and (p_ref is null or l.ref_text = p_ref)
       and (p_vor_am is null or (l.am, l.id) < (p_vor_am, coalesce(p_vor_id, 9223372036854775807)))
       and (v_alle
            or coalesce(l.payload ->> 'domaene_roh', l.domaene) = any(v_dom)
            or l.akteur = auth.uid()
            or l.ref_text = any(v_refs)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any(v_ids)
                           or (v_name is not null and lower(btrim(l.payload -> 'details' ->> f)) = v_name)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce(p_limit, 200), 1), 500);
end;
$function$;

-- Die Lesezeile des Journals verlangt das MENÜ. UNSCHARF bis Schritt 3 der
-- Betriebsanleitung (docs/BETRIEB-VERLAUF-TABELLE.md).
insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:eventlog*', 'ansicht.verlauf', false,
   'r35 27.10.2026 : der Journal-KV ganz nur mit dem Menü Verlauf ; ohne Menü liest man per verlauf_seite (Domänen nach Menü, eigene Zeilen). UNSCHARF : scharf erst NACH verlauf_uebernahme_aus_kv und read_from.verlauf = tables (docs/BETRIEB-VERLAUF-TABELLE.md, Schritt 3). Im kv-Modus schreibt jede Sitzung den KV per Lesen-Ändern-Schreiben.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, notiz = excluded.notiz;
