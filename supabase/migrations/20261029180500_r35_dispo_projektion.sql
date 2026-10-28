-- =============================================================================
-- Umbenannt 28.10.2026 (Zug 3.5, Koordination) : vorher 20261029130400 — hinter die 3.4-Migrationen, Reihenfolge der r35-Kette erhalten.
-- r35 · 27.10.2026 — A4 : NOTATION, FUHRPARK, VERWALTUNG GANZ NUR MIT MENÜ ;
-- OHNE MENÜ EINE BENANNTE DISPO-PROJEKTION (Koordination, Frage 1 genehmigt).
-- =============================================================================
-- INHABER : « Lesen folgt Recht und Menü ». Heute lesen alle 15 Dispo-Profile
-- die drei Schlüssel ganz (notation|fuhrpark|verwaltung.daten_lesen, 040150).
-- MESSUNG (b2271c3a) : eine reine Sperre nähme Profilen, was sie heute SEHEN
-- (Wochenplan-Sperren, TÜV-Glocken, Zuverlässigkeits-Wert, Kfz-Kosten in der
-- Statistik …) — und STILL : der Client fiele auf die MA-Projektion zurück.
--
-- WAS NEU IST.
--  ① KOORDINATION (27.10.2026, « Alternative ») : die Lesezeilen bleiben auf
--    notation|fuhrpark|verwaltung.daten_lesen ; die drei Rechte werden in
--    role_permissions auf die Inhaber des Menüs zurückgeschnitten (Admin und GF
--    behalten alles) — role_permissions bleibt die einzige Quelle, und im
--    Rechte-Schirm steht kein Recht, das nichts bewirkt. Menü des Schlüssels :
--      state:notation   ansicht.notation
--      state:fuhrpark   ansicht.fz* (11 Ansichten)
--      state:verwaltung ansicht.dokumente|schulungen|urlaubverw|psakleidung|kosten|medizinisch|stamm
--    KOPPLUNG (rechteModulKarte.js → ansicht_rechte, Saat 20261028030000) :
--    ein vergebenes Menü bringt daten_lesen mit (rechte_setzen) ; ein
--    entzogenes Menü nimmt es mit, wenn kein anderes Menü der Rolle es noch
--    koppelt (ansicht_rechte.folgt_menue, trg_50_menue_weg). GUARD : der
--    Rückschnitt läuft EINMAL — solange rechte_katalog.standard des Rechts leer
--    ist ; danach setzt der Administrator (ein Wiederholen nimmt nichts mehr).
--  ② app_state_eigen_spec.spec -> 'dispo' : die benannte Projektion für eine
--    Dispo-Sitzung (nicht app_state_ma_sitzung) ohne das ganze Lesen. Form :
--    der GANZE Wert MINUS benannte Felder (Regeln « ohne », keine « teile ») —
--    ein Feld, das kein gemessener Leser braucht, fällt weg ; ein unbekanntes
--    Feld bleibt (kein Schirm verliert still eine Zeile). Kosten nur mit einem
--    Statistik-/Cockpit-Menü ; Gesundheit maskiert (Datei, Notiz eines
--    medizinischen Dokuments ; medizinischZugriffe). Schreiben über die
--    Projektion : 42501 (keine « teile », kein « ganz »).
--  ③ « Quelle fehlt » statt stiller Leere : app_state_eigen_lesen setzt
--    `quelle_fehlt`, wenn die Projektion leer ist und der Schlüssel Daten trägt
--    (src/lib/kvEigen.js → OfflineLeiste).
--
-- BENANNTE AUSNAHMEN (Koordination 27.10.2026 : eng, am RECHT, nicht an einer
-- Rollenliste — sie gelten für jeden, dem der Administrator das Recht gibt).
-- Die Lesezeile nennt sie neben *.daten_lesen (« a|b », app_state_lese_recht) :
--  · schreiben.durchfuehrung → state:notation ganz : die Durchführung bucht
--    Bewertungen per Lesen-Ändern-Schreiben (« nicht durchgeführt » →
--    bewertungEinmalig, Rücknahme → bewertungZuruecknehmen), ebenso die
--    Check-in-Korrektur. Über die Projektion würde das abgewiesen.
--  · schreiben.abschluss → state:notation, state:fuhrpark, state:verwaltung
--    ganz : « Monatsabschluss archiviert alle Bücher » (dokumentation
--    monatArchivieren baut die Bücher ALLER Abteilungen endgültig aus den
--    Lesungen dessen, der schließt) ; das Wiederöffnen sichert per Backup.
-- Heute betrifft das über die Menü-Inhaber hinaus NUR lohn. Die serverseitige
-- Variante (RPC für Buchung und Archiv) ist als spätere Aufräum-Arbeit notiert.
--
-- Rejouable (create or replace, on conflict … do update ; der Schalter `scharf`
-- der Lesezeilen bleibt, wie er ist).
-- ROLLBACK :
--   update public.app_state_eigen_spec set spec = spec - 'dispo'
--    where grundschluessel in ('state:notation', 'state:fuhrpark', 'state:verwaltung');
--   update public.app_state_lesematrix set permission = split_part(permission, '|', 1)
--    where grundschluessel in ('state:notation', 'state:fuhrpark', 'state:verwaltung');
--   rejouer app_state_eigen_lesen et app_state_eigen_ohne de 20261027040820 ;
--   update public.ansicht_rechte set folgt_menue = false ; drop trigger if exists trg_50_menue_weg on public.role_permissions ;
--   die zurückgeschnittenen Rechte : insert … select rolle, '<recht>' für die 15 Dispo-Rollen (wie 040150).
-- =============================================================================

-- La spec qui vaut pour la session : la part Dispo (`dispo`) pour une session
-- Dispo, sinon la spec de la clé telle quelle (Mitarbeiter, QM-Akte …).
create or replace function public.app_state_eigen_spec_fuer(p_spec jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  return case when p_spec ? 'dispo' and not public.app_state_ma_sitzung()
              then p_spec -> 'dispo'
              else p_spec - 'dispo' end;
end;
$$;
revoke all on function public.app_state_eigen_spec_fuer(jsonb) from public, anon;
grant execute on function public.app_state_eigen_spec_fuer(jsonb) to authenticated, service_role;

-- Leer = rien de ce que la valeur porte : {} , [] , ou un objet dont chaque
-- partie est vide.
create or replace function public.app_state_wert_leer(p_wert jsonb)
returns boolean
language sql
immutable
as $$
  select p_wert is null
      or p_wert in ('{}'::jsonb, '[]'::jsonb, 'null'::jsonb)
      or (jsonb_typeof(p_wert) = 'object'
          and not exists (select 1 from jsonb_each(p_wert) e
                           where e.value not in ('{}'::jsonb, '[]'::jsonb, 'null'::jsonb, '""'::jsonb)));
$$;
revoke all on function public.app_state_wert_leer(jsonb) from public, anon;
grant execute on function public.app_state_wert_leer(jsonb) to authenticated, service_role;

create or replace function public.app_state_eigen_lesen(p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_spec jsonb;
  v_row  record;
  v_wert jsonb;
  v_teil jsonb;
  v_aus  jsonb;
begin
  if auth.uid() is null then return null; end if;
  select s.spec into v_spec from public.app_state_eigen_spec s
   where s.grundschluessel = public.app_state_grundschluessel(p_key);
  if v_spec is null then return null; end if;
  v_spec := public.app_state_eigen_spec_fuer(v_spec);   -- r35 : la part Dispo
  if v_spec ? 'lesen_mit' and not public.app_state_lese_recht(v_spec ->> 'lesen_mit') then return null; end if;
  select a.value, a.version into v_row from public.app_state a where a.key = p_key;
  if not found or v_row.value is null then return null; end if;
  begin v_wert := v_row.value::jsonb; exception when others then return null; end;
  v_teil := case when v_spec ? 'teile'
                      and not (v_spec ? 'ganz_mit' and public.app_state_lese_recht(v_spec ->> 'ganz_mit'))
                 then public.app_state_eigen_projektion(v_spec, v_wert, public.app_state_eigene_ids(), public.app_state_eigener_name())
                 else v_wert end;
  v_aus := public.app_state_eigen_ohne(v_spec || jsonb_build_object('_schluessel', p_key), v_teil, null, true);
  return jsonb_build_object('value', v_aus::text, 'version', v_row.version)
      -- r35 : « Quelle fehlt » — une part Dispo vide d'une clé qui a des données.
      || case when v_spec ? 'quelle_pflicht' and public.app_state_wert_leer(v_aus) and not public.app_state_wert_leer(v_wert)
              then jsonb_build_object('quelle_fehlt', true) else '{}'::jsonb end;
end;
$$;
revoke all on function public.app_state_eigen_lesen(text) from public, anon;
grant execute on function public.app_state_eigen_lesen(text) to authenticated, service_role;

-- app_state_eigen_schreiben bleibt (020700) : sie liest die spec der Clé ohne
-- `dispo`. Eine Dispo-Sitzung, die über ihre Projektion schreiben wollte,
-- schreibt damit nach den MA-Regeln — und wird abgewiesen (keine eigenen
-- Einträge, 42501). Kein gemessener Schreibweg geht so (Bank).

-- ① ---------------------------------------------------------------------------
alter table public.ansicht_rechte add column if not exists folgt_menue boolean not null default false;
comment on column public.ansicht_rechte.folgt_menue is
  'r35 : das Recht geht mit dem Menü (Menü entzogen und kein anderes Menü der Rolle koppelt es → Recht entzogen).';

insert into public.ansicht_rechte (ansicht, permission, folgt_menue)
select v, r, true from (values
  ('notation', 'notation.daten_lesen'),
  ('fzliste', 'fuhrpark.daten_lesen'), ('fzzuord', 'fuhrpark.daten_lesen'), ('fzprotokoll', 'fuhrpark.daten_lesen'),
  ('fzpostfach', 'fuhrpark.daten_lesen'), ('fzfuehrerschein', 'fuhrpark.daten_lesen'), ('fzadac', 'fuhrpark.daten_lesen'),
  ('fzwartung', 'fuhrpark.daten_lesen'), ('fzereignis', 'fuhrpark.daten_lesen'), ('fzfahrten', 'fuhrpark.daten_lesen'),
  ('fzversicherung', 'fuhrpark.daten_lesen'), ('fzkosten', 'fuhrpark.daten_lesen'),
  ('stamm', 'verwaltung.daten_lesen'), ('dokumente', 'verwaltung.daten_lesen'), ('schulungen', 'verwaltung.daten_lesen'),
  ('urlaubverw', 'verwaltung.daten_lesen'), ('kosten', 'verwaltung.daten_lesen'), ('psakleidung', 'verwaltung.daten_lesen'),
  ('medizinisch', 'verwaltung.daten_lesen')
) as t(v, r)
on conflict (ansicht, permission) do update set folgt_menue = true;

-- Menü weg → das gekoppelte Recht weg, wenn kein anderes Menü der Rolle es
-- koppelt. Trigger statt rechte_setzen : auch ein Entzug per SQL folgt.
create or replace function public.ansicht_rechte_menue_weg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.permission not like 'ansicht.%' or old.rolle = 'administrator' then return null; end if;
  delete from public.role_permissions rp
   where rp.rolle = old.rolle
     and rp.permission in (select a.permission from public.ansicht_rechte a
                            where a.folgt_menue and 'ansicht.' || a.ansicht = old.permission)
     and not exists (select 1 from public.ansicht_rechte a2
                       join public.role_permissions m on m.rolle = old.rolle and m.permission = 'ansicht.' || a2.ansicht
                      where a2.permission = rp.permission);
  return null;
end $$;
revoke all on function public.ansicht_rechte_menue_weg() from public, anon, authenticated;

drop trigger if exists trg_50_menue_weg on public.role_permissions;
create trigger trg_50_menue_weg after delete on public.role_permissions
  for each row execute function public.ansicht_rechte_menue_weg();

-- Der Rückschnitt, EINMAL (Guard : standard leer). Behalten : Administrator,
-- Geschäftsführung, wer ein koppelndes Menü hat. (Die Ausnahmen stehen in der
-- Lesezeile, nicht in role_permissions.)
do $$
declare
  r text;
begin
  foreach r in array array['notation.daten_lesen', 'fuhrpark.daten_lesen', 'verwaltung.daten_lesen'] loop
    if exists (select 1 from public.rechte_katalog k where k.recht = r and cardinality(k.standard) > 0) then
      continue;   -- schon zurückgeschnitten : der Administrator hat das Wort
    end if;
    delete from public.role_permissions rp
     where rp.permission = r
       and rp.rolle not in ('administrator', 'geschaeftsfuehrung')
       and not exists (select 1 from public.ansicht_rechte a
                         join public.role_permissions m on m.rolle = rp.rolle and m.permission = 'ansicht.' || a.ansicht
                        where a.permission = r);
    update public.rechte_katalog k
       set standard = coalesce((select array_agg(distinct public.drole_aus_rolle(rp.rolle) order by public.drole_aus_rolle(rp.rolle))
                                  from public.role_permissions rp
                                 where rp.permission = r and public.drole_aus_rolle(rp.rolle) is not null), '{}')
     where k.recht = r;
  end loop;
end $$;

update public.rechte_katalog
   set erklaerung = 'Liest die gesamte Notation (Bewertungen und Stellungnahmen). Geht mit dem Menü „Notation“; ohne es zeigt der Wochenplan die Dispo-Sicht (Zuverlässigkeit, offene Stellungnahmen). Ganz liest auch, wer Durchführung schreibt (bucht Bewertungen) oder den Monat abschließt (archiviert alle Bücher).'
 where recht = 'notation.daten_lesen';
update public.rechte_katalog
   set erklaerung = 'Liest alle Fuhrpark-Daten. Geht mit den Fuhrpark-Menüs; ohne sie die Dispo-Sicht (Fahrzeuge, Zuordnungen, Führerschein-Ablauf, TÜV). Ganz liest auch, wer den Monat abschließt (archiviert alle Bücher).'
 where recht = 'fuhrpark.daten_lesen';
update public.rechte_katalog
   set erklaerung = 'Liest alle Daten der Verwaltung. Geht mit den Verwaltungs-Menüs; ohne sie die Dispo-Sicht (Dokument-Abläufe, Schulungen, Funktionen; Gesundheit maskiert). Ganz liest auch, wer den Monat abschließt (archiviert alle Bücher).'
 where recht = 'verwaltung.daten_lesen';

-- Die Lesezeilen : *.daten_lesen und die benannten Ausnahmen (Kopf). Der
-- Schalter `scharf` bleibt, wie er ist.
update public.app_state_lesematrix set permission = 'notation.daten_lesen|schreiben.durchfuehrung|schreiben.abschluss',
       notiz = 'r35 27.10.2026 : ganz mit dem Menü Notation (notation.daten_lesen) ; Ausnahmen : schreiben.durchfuehrung (bucht Bewertungen), schreiben.abschluss (archiviert alle Bücher). Ohne : Dispo-Projektion.'
 where grundschluessel = 'state:notation';
update public.app_state_lesematrix set permission = 'fuhrpark.daten_lesen|schreiben.abschluss',
       notiz = 'r35 27.10.2026 : ganz mit einem Fuhrpark-Menü (fuhrpark.daten_lesen) ; Ausnahme : schreiben.abschluss (archiviert alle Bücher). Ohne : Dispo-Projektion.'
 where grundschluessel = 'state:fuhrpark';
update public.app_state_lesematrix set permission = 'verwaltung.daten_lesen|schreiben.abschluss',
       notiz = 'r35 27.10.2026 : ganz mit einem Verwaltungs-Menü (verwaltung.daten_lesen) ; Ausnahme : schreiben.abschluss (archiviert alle Bücher). Ohne : Dispo-Projektion.'
 where grundschluessel = 'state:verwaltung';

-- ② ---------------------------------------------------------------------------
-- Die Ids der maDokumente eines medizinischen Typs (Typ unbekannt = medizinisch,
-- wie app_state_akte_medizinisch, 040820).
create or replace function public.app_state_verwaltung_medizinisch(p_key text)
returns text[]
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_vw jsonb;
begin
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = p_key;
  exception when others then return '{}';
  end;
  if jsonb_typeof(v_vw -> 'maDokumente') <> 'array' then return '{}'; end if;
  return coalesce((
    select array_agg(x ->> 'id')
      from jsonb_array_elements(v_vw -> 'maDokumente') x
     where jsonb_typeof(x) = 'object' and x ? 'id'
       and not exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array' then v_vw -> 'dokumentTypen' else '[]' end) t
          where jsonb_typeof(t) = 'object' and t ->> 'id' = x ->> 'typId'
            and nullif(t ->> 'kategorie', '') is not null and t ->> 'kategorie' <> 'medizinisch')), '{}');
end;
$$;
revoke all on function public.app_state_verwaltung_medizinisch(text) from public, anon;
grant execute on function public.app_state_verwaltung_medizinisch(text) to authenticated, service_role;

-- « felder_ohne » : aus den Einträgen einer Liste, deren id getroffen ist, die
-- genannten Felder nehmen (der Eintrag bleibt — sein Datum steuert die Planbarkeit).
create or replace function public.app_state_felder_ohne(p_wert jsonb, p_regel jsonb, p_ids text[])
returns jsonb
language plpgsql
immutable
as $$
declare
  v_pfad text[] := array(select jsonb_array_elements_text(coalesce(p_regel -> 'pfad', '[]')));
  v_l    jsonb := p_wert #> v_pfad;
  v_weg  text[] := array(select jsonb_array_elements_text(coalesce(p_regel -> 'felder', '[]')));
begin
  if p_wert is null or jsonb_typeof(v_l) <> 'array' or coalesce(array_length(v_pfad, 1), 0) = 0 then return p_wert; end if;
  return jsonb_set(p_wert, v_pfad, coalesce((
    select jsonb_agg(case when jsonb_typeof(e) = 'object' and (e ->> 'id') = any(coalesce(p_ids, '{}')) then e - v_weg else e end order by n)
      from jsonb_array_elements(v_l) with ordinality x(e, n)), '[]'));
end;
$$;
revoke all on function public.app_state_felder_ohne(jsonb, jsonb, text[]) from public, anon;
grant execute on function public.app_state_felder_ohne(jsonb, jsonb, text[]) to authenticated, service_role;

-- app_state_eigen_ohne de 040820, plus « felder_ohne » (r35).
create or replace function public.app_state_eigen_ohne(p_spec jsonb, p_wert jsonb, p_alt jsonb, p_lesen boolean)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r  jsonb;
  pf jsonb;
  v  jsonb := p_wert;
  v_ids text[] := public.app_state_eigene_ids()
    || coalesce((select array['email:' || lower(btrim(p.email))] from public.profiles p
                  where p.id = auth.uid() and coalesce(btrim(p.email), '') <> ''), '{}');
  -- 27.10.2026 : le nom, replié comme les Anträge l'écrivent (« Anna  Muster »).
  v_name text := nullif(lower(btrim(regexp_replace(coalesce(public.app_state_eigener_name(), ''), '\s+', ' ', 'g'))), '');
begin
  for r in select x from jsonb_array_elements(coalesce(p_spec -> 'ohne', '[]')) x loop
    if public.app_state_lese_recht(r ->> 'recht') then continue; end if;
    -- 27.10.2026 (R3.2) : « entfernen » — des entrées ENTIÈRES (Personalakte : documents médicaux).
    if r ? 'entfernen' then
      v := public.app_state_eintraege_ohne(v, p_alt, r -> 'entfernen',
             case when r -> 'entfernen' ->> 'ids_quelle' = 'akte_medizinisch'
                  then public.app_state_akte_medizinisch(coalesce(p_spec ->> '_schluessel', ''))
                  else '{}'::text[] end);
    end if;
    -- r35 : « felder_ohne » — des CHAMPS d'entrées nommées (maDokumente médicaux : fichier, note).
    if r ? 'felder_ohne' then
      v := public.app_state_felder_ohne(v, r -> 'felder_ohne',
             case when r -> 'felder_ohne' ->> 'ids_quelle' = 'verwaltung_medizinisch'
                  then public.app_state_verwaltung_medizinisch(coalesce(p_spec ->> '_schluessel', ''))
                  else '{}'::text[] end);
    end if;
    for pf in select x from jsonb_array_elements(coalesce(r -> 'pfade', '[]')) x loop
      v := public.app_state_pfad_ohne(v, p_alt, array(select jsonb_array_elements_text(pf)), v_ids,
             (r - 'pfade' - 'recht') || jsonb_build_object('lesen', p_lesen)
               || case when v_name is null then '{}'::jsonb else jsonb_build_object('name', v_name) end);
    end loop;
  end loop;
  return v;
end;
$$;
revoke all on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb, boolean) from public, anon;
grant execute on function public.app_state_eigen_ohne(jsonb, jsonb, jsonb, boolean) to authenticated, service_role;

-- Die drei Dispo-Projektionen (Messung r35 : Leser je Profil, Datei:Zeile im
-- Bericht an die Koordination ; Bank r35-a4-dispo-projektion-pglite).
-- STATISTIK = die Menüs, die heute Kosten zeigen (Rentabilität, Statistik, Finanzen, Cockpit).
update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('dispo', '{"quelle_pflicht": true, "ohne": [
     {"pfade": [["notenVorschlaege"], ["regelnVerlauf"], ["stellungnahmen", "*", "antworten"],
                ["bewertungEreignisse", "*", "notiz"]]}]}'::jsonb)
 where grundschluessel = 'state:notation';

update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('dispo', '{"quelle_pflicht": true, "ohne": [
     {"pfade": [["fahrzeugAnfragen"]]},
     {"recht": "ansicht.rentab|ansicht.statkosten|ansicht.statzuord|ansicht.defizit|ansicht.finanzen|ansicht.cockpit|ansicht.gfcockpit",
      "pfade": [["kfzKosten"], ["versicherungen"], ["ereignisse"]]}]}'::jsonb)
 where grundschluessel = 'state:fuhrpark';

update public.app_state_eigen_spec
   set spec = spec || jsonb_build_object('dispo', '{"quelle_pflicht": true, "ohne": [
     {"pfade": [["urlaubKonto"], ["urlaubVorlage"], ["uebertragVerfallGebucht"], ["medizinischZugriffe"],
                ["psaArtikel"], ["psaBestellungen"], ["psaArtikelPapierkorb"], ["psaBestellungenPapierkorb"],
                ["dokumentTypenPapierkorb"], ["schulungenPapierkorb"], ["maDokumente", "*", "notiz"]]},
     {"felder_ohne": {"pfad": ["maDokumente"], "ids_quelle": "verwaltung_medizinisch",
                      "felder": ["dateiId", "fileId", "fname", "dateiName"]}},
     {"recht": "ansicht.rentab|ansicht.statkosten|ansicht.statzuord|ansicht.defizit|ansicht.finanzen|ansicht.cockpit|ansicht.gfcockpit",
      "pfade": [["kostenPositionen"], ["kostenPapierkorb"], ["schulungen", "*", "kosten"]]}]}'::jsonb)
 where grundschluessel = 'state:verwaltung';
