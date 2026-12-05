-- =============================================================================
-- M10-A4 (04.12.2026) — lot T16 « VERTEILUNG » : la décharge de l'Einsatzleitung, APPLIQUÉE PAR LA LEITUNG.
-- Clé serveur NEUVE `netz:verteilung_1204` (read_from), AUS : chaque fonction lève 55000 AVANT toute lecture ; rien ne change.
--
-- POURQUOI. L'analyse (lecture seule, 04.12) propose 18 déplacements d'étapes, 9 Aufgaben, 17 Vertretungen et 2 Abteilungen.
-- Le lot R (netz_reglage_anwenden) refuse les 18 (22023 : seule une étape « frei » d'un Ablauf « frei » bouge). Ce lot ouvre
-- UN chemin, fermé : « Übernehmen » de la Leitung sur une LISTE FERMÉE (netz_verteilung_liste, constante de ce fichier).
-- Le jumeau n'écrit jamais : ces fonctions ne sont appelées que par un geste de la Leitung, après simulation.
--
-- CE QUE LE SERVEUR GARANTIT.
--  · liste fermée : un identifiant hors de la liste → 22023, rien n'est écrit ;
--  · Leitung seule (tagesbericht_ablauf_konto) : sinon 42501 ; clé AUS : 55000 en premier ;
--  · simulation obligatoire : p_ergebnis porte art = 'verteilung', l'état lu (stand) et le nombre d'éléments, sinon 55000 ;
--  · état lu périmé (un modèle, une Aufgabe, une Zuordnung, une Einstufung a changé depuis la lecture) → PT409 ;
--  · « tout ce qui va au Lohn reste au Lohn » : REFUS (22023, zustand « gesperrt », grund « lohn ») de toute étape dont la
--    classe enregistrée est « paie », dont le porteur de départ ou d'arrivée est une fonction Lohn, ou dont le nouveau titre
--    porte un mot de paie (netz_echt_alles_lohnwort) ; de toute Aufgabe et de toute Vertretung d'une fonction Lohn. En plus,
--    ceinture : dans chaque Ablauf écrit, les étapes Lohn doivent être identiques avant et après, sinon 22023 ;
--  · quatre yeux : une Vertretung dont la décision porte une exception par étape (« ausnahme ») n'est PAS écrite (22023,
--    grund « vier_augen ») : le modèle ne sait pas dire « sauf cette étape » — la Leitung la pose à la main ;
--  · tout ou rien, par les PORTES existantes, inchangées : tagesbericht_ablauf_schreiben (modèles), tagesbericht_stamm_schreiben
--    (Aufgaben « Entfällt ab », Zuordnungen), tagesbericht_auftrag_abteilung_setzen (Abteilung), netz_schutz_einstufen
--    (Einstufung transportée : MÊME catégorie, jamais plus haute ; « frei » seulement si la Leitung le confirme, sinon
--    l'étape reste « neu », donc au plus au niveau 1) ;
--  · trace versionnée (netz_verteilung_versionen : qui, quand, pourquoi, simulation, état d'avant et d'après) ;
--  · netz_verteilung_zurueck : rend l'état d'avant ; la fonction COMPARE elle-même l'état rendu à l'état d'avant et refuse
--    (tout est annulé) s'ils diffèrent. Les lignes créées (Aufgabe, Zuordnung) sont archivées : 0 DELETE.
-- Aucune fonction existante n'est redéfinie. Aucune donnée de paie n'est lue. Aucun niveau du moteur n'est changé.
-- Inverse : supabase/rollback/20261204200500_netz_verteilung_inverse.sql (jamais joué d'office).
-- =============================================================================

create table if not exists public.netz_verteilung_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  auswahl        jsonb not null check (jsonb_typeof(auswahl) = 'array'),
  vorher         jsonb not null check (jsonb_typeof(vorher) = 'object'),
  nachher        jsonb not null check (jsonb_typeof(nachher) = 'object'),
  zurueck_auf    int,
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
alter table public.netz_verteilung_versionen enable row level security;
revoke all on public.netz_verteilung_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_verteilung_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_verteilung_versionen', 'system', 'Zwilling (04.12, Los T16) : Versionen der übernommenen Verteilung (wer, wann, warum, Simulation, vorher/nachher), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la clé, la garde --------------------------------------------------------------------
create or replace function public.netz_verteilung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'netz:verteilung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_verteilung_an() from public, anon, authenticated;
grant execute on function public.netz_verteilung_an() to service_role;

create or replace function public.netz_verteilung_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_verteilung_an() then
    raise exception 'Die Verteilung ist ausgeschaltet (netz:verteilung_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — die Verteilung übernimmt die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_verteilung_leitung() from public, anon, authenticated;
grant execute on function public.netz_verteilung_leitung() to service_role;

-- LA LISTE FERMÉE (décisions M10 du 04.12 sous délégation de la propriétaire ; source : VERTEILUNG-VORSCHLAG-1204.json).
-- 18 étapes (les 19 de l'analyse moins ln_anforderung#4, qui reste à l'Einsatzleitung), 9 Aufgaben (2 déplacées, 7 doublons
-- « Entfällt ab »), 17 Vertretungen (fonction ← porteur principal de « traeger_von »), 2 Abteilungen. Ids et titres seulement.
create or replace function public.netz_verteilung_liste()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select $liste${
  "schritte": [
    {"id": "schritt:fahrgemeinschaft_ausfall#1", "ablauf_id": "fahrgemeinschaft_ausfall", "nr": 1, "von": "einsatzleitung", "nach": "fuhrpark_uebergabe", "titel_alt": "Fahrgemeinschaften einteilen: neuen Fahrer bestimmen und Mitfahrer informieren", "titel_neu": "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: neuen Fahrer bestimmen und Mitfahrer informieren"},
    {"id": "schritt:fahrzeug#2", "ablauf_id": "fahrzeug", "nr": 2, "von": "verwaltung", "nach": "lager_fuhrpark", "titel_alt": "Autoversicherung prüfen und aktualisieren", "titel_neu": "Autoversicherung prüfen und aktualisieren"},
    {"id": "schritt:fahrzeug#3", "ablauf_id": "fahrzeug", "nr": 3, "von": "einsatzleitung", "nach": "lager_fuhrpark", "titel_alt": "Fahrten des Fahrzeugs bis zum TÜV absichern", "titel_neu": "Fuhrpark — Anmeldung, TÜV, Wartung: Fahrten des Fahrzeugs bis zum TÜV absichern"},
    {"id": "schritt:fahrzeug_nehmen#3", "ablauf_id": "fahrzeug_nehmen", "nr": 3, "von": "einsatzleitung", "nach": "fuhrpark_uebergabe", "titel_alt": "Fahrzeug in der Einsatzplanung vermerken", "titel_neu": "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)"},
    {"id": "schritt:fahrzeug_rueckgabe#3", "ablauf_id": "fahrzeug_rueckgabe", "nr": 3, "von": "einsatzleitung", "nach": "fuhrpark_uebergabe", "titel_alt": "Fahrzeug in der Einsatzplanung wieder freigeben", "titel_neu": "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben"},
    {"id": "schritt:fahrzeug_schaden#2", "ablauf_id": "fahrzeug_schaden", "nr": 2, "von": "einsatzleitung", "nach": "fuhrpark_uebergabe", "titel_alt": "Fahrzeugausfall in der Einsatzplanung berücksichtigen", "titel_neu": "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen"},
    {"id": "schritt:fuehrerschein_kontrolle#3", "ablauf_id": "fuehrerschein_kontrolle", "nr": 3, "von": "einsatzleitung", "nach": "fuhrpark_uebergabe", "titel_alt": "Fahrer für die betroffenen Schichten absichern", "titel_neu": "Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen"},
    {"id": "schritt:material_verlust#2", "ablauf_id": "material_verlust", "nr": 2, "von": "einsatzleitung", "nach": "material_logistik", "titel_alt": "Ersatzmaterial für die Baustelle sicherstellen", "titel_neu": "Nicht erhalten, Verlust und Defekt bearbeiten: Ersatzmaterial für die Baustelle sicherstellen"},
    {"id": "schritt:material_verlust#5", "ablauf_id": "material_verlust", "nr": 5, "von": "qm", "nach": "lager_fuhrpark", "titel_alt": "Materialbestellung für den Ersatz auslösen", "titel_neu": "Lagerbestand verfolgen: Ersatzmaterial bestellen"},
    {"id": "schritt:materialbestellung#1", "ablauf_id": "materialbestellung", "nr": 1, "von": "material_logistik", "nach": "lager_fuhrpark", "titel_alt": "Lagerbestand prüfen und Bedarf melden", "titel_neu": "Lagerbestand verfolgen: Bestand prüfen und Bedarf melden"},
    {"id": "schritt:materialbestellung#2", "ablauf_id": "materialbestellung", "nr": 2, "von": "qm", "nach": "lager_fuhrpark", "titel_alt": "Materialbestellung auslösen", "titel_neu": "Lagerbestand verfolgen: Material bestellen"},
    {"id": "schritt:mietmaterial#1", "ablauf_id": "mietmaterial", "nr": 1, "von": "einsatzleitung", "nach": "sicherung", "titel_alt": "Bedarf an Mietmaterial melden (Baustelle, Zeitraum)", "titel_neu": "Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)"},
    {"id": "schritt:mietmaterial#3", "ablauf_id": "mietmaterial", "nr": 3, "von": "lager_fuhrpark", "nach": "material_logistik", "titel_alt": "Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben", "titel_neu": "Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben"},
    {"id": "schritt:sicherungsplan#4", "ablauf_id": "sicherungsplan", "nr": 4, "von": "einsatzleitung", "nach": "sicherung", "titel_alt": "Einweisung der Mitarbeiter für die Baustelle vorbereiten", "titel_neu": "Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten"},
    {"id": "schritt:tank_kontrolle#2", "ablauf_id": "tank_kontrolle", "nr": 2, "von": "fuhrpark_uebergabe", "nach": "tank_ln", "titel_alt": "Kilometerstände der Übergabeprotokolle abgleichen", "titel_neu": "Tankverlauf prüfen und freigeben: Kilometerstände der Übergabeprotokolle abgleichen"},
    {"id": "schritt:unterkunft#6", "ablauf_id": "unterkunft", "nr": 6, "von": "einsatzleitung", "nach": "rechnung_unterkunft", "titel_alt": "Mitarbeitern die Unterkunft mitteilen", "titel_neu": "Mitarbeiter einer Unterkunft zuweisen (Belegung): Mitarbeitern die Unterkunft mitteilen"},
    {"id": "schritt:unterkunft_einzug#3", "ablauf_id": "unterkunft_einzug", "nr": 3, "von": "einsatzleitung", "nach": "fuhrpark_uebergabe", "titel_alt": "Fahrgemeinschaft ab der Unterkunft einteilen", "titel_neu": "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: Fahrgemeinschaft ab der Unterkunft einteilen"},
    {"id": "schritt:wochenplan_bestaetigung#4", "ablauf_id": "wochenplan_bestaetigung", "nr": 4, "von": "lager_fuhrpark", "nach": "material_logistik", "titel_alt": "Materialvorbereitung der Woche je Baustelle", "titel_neu": "Materialvorbereitung der Woche je Baustelle"}
  ],
  "aufgaben": [
    {"id": "aufgabe:einsatzleitung#9", "funktion_id": "einsatzleitung", "titel": "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen", "aktion": "verschieben", "nach": "fuhrpark_uebergabe"},
    {"id": "aufgabe:qm#4", "funktion_id": "qm", "titel": "Materialbestellung", "aktion": "verschieben", "nach": "lager_fuhrpark"},
    {"id": "aufgabe:verwaltung#5", "funktion_id": "verwaltung", "titel": "Autoversicherung", "aktion": "entfaellt"},
    {"id": "aufgabe:lager_fuhrpark#2", "funktion_id": "lager_fuhrpark", "titel": "Materialvorbereitung", "aktion": "entfaellt"},
    {"id": "aufgabe:lager_fuhrpark#3", "funktion_id": "lager_fuhrpark", "titel": "Ausgabe & Rücknahme Baustellen", "aktion": "entfaellt"},
    {"id": "aufgabe:material_logistik#3", "funktion_id": "material_logistik", "titel": "Lagerbestand verfolgen", "aktion": "entfaellt"},
    {"id": "aufgabe:steuer#9", "funktion_id": "steuer", "titel": "Lexoffice – Zuordnung der Eingangsrechnungen · Tank usw.)", "aktion": "entfaellt"},
    {"id": "aufgabe:steuer#10", "funktion_id": "steuer", "titel": "Verwaltung der Partner in der Eingangsrechnungs-T.", "aktion": "entfaellt"},
    {"id": "aufgabe:rechnung_unterkunft#4", "funktion_id": "rechnung_unterkunft", "titel": "Steuerberater — Rechnungen", "aktion": "entfaellt", "pruefen": true}
  ],
  "vertretungen": [
    {"id": "vertretung:einsatzleitung", "funktion_id": "einsatzleitung", "traeger_von": "sicherung", "ausnahme": "sicherungsplan#2"},
    {"id": "vertretung:sicherung", "funktion_id": "sicherung", "traeger_von": "einsatzleitung"},
    {"id": "vertretung:fuhrpark_uebergabe", "funktion_id": "fuhrpark_uebergabe", "traeger_von": "lager_fuhrpark"},
    {"id": "vertretung:lager_fuhrpark", "funktion_id": "lager_fuhrpark", "traeger_von": "material_logistik"},
    {"id": "vertretung:material_logistik", "funktion_id": "material_logistik", "traeger_von": "lager_fuhrpark"},
    {"id": "vertretung:personal_lohn", "funktion_id": "personal_lohn", "traeger_von": "verwaltung"},
    {"id": "vertretung:verwaltung", "funktion_id": "verwaltung", "traeger_von": "personal_lohn"},
    {"id": "vertretung:buchhaltung", "funktion_id": "buchhaltung", "traeger_von": "bilanz_eingang", "ausnahme": "eingangsrechnung#3"},
    {"id": "vertretung:bilanz_eingang", "funktion_id": "bilanz_eingang", "traeger_von": "steuer"},
    {"id": "vertretung:steuer", "funktion_id": "steuer", "traeger_von": "bilanz_eingang"},
    {"id": "vertretung:ln_ausgang", "funktion_id": "ln_ausgang", "traeger_von": "tank_ln"},
    {"id": "vertretung:tank_ln", "funktion_id": "tank_ln", "traeger_von": "ln_ausgang"},
    {"id": "vertretung:rechnung_unterkunft", "funktion_id": "rechnung_unterkunft", "traeger_von": "tank_ln"},
    {"id": "vertretung:rechnungswesen", "funktion_id": "rechnungswesen", "traeger_von": "projekt_altlasten_steuer"},
    {"id": "vertretung:qm", "funktion_id": "qm", "traeger_von": "ausschreibung_qm"},
    {"id": "vertretung:ausschreibung_qm", "funktion_id": "ausschreibung_qm", "traeger_von": "qm"},
    {"id": "vertretung:projekt_altlasten_steuer", "funktion_id": "projekt_altlasten_steuer", "traeger_von": "steuer"}
  ],
  "abteilungen": [
    {"id": "abteilung:projekt_altlasten_steuer", "funktion_id": "projekt_altlasten_steuer", "rolle": "projektmanager"},
    {"id": "abteilung:ausschreibung_qm", "funktion_id": "ausschreibung_qm", "rolle": "qm"}
  ]
}$liste$::jsonb;
$$;
revoke all on function public.netz_verteilung_liste() from public, anon, authenticated;
grant execute on function public.netz_verteilung_liste() to service_role;

-- Une fonction LOHN : son identifiant ou son nom le dit (Lohn, Gehalt, Payroll, paie), ou le juge des mots de paie le dit.
create or replace function public.netz_verteilung_lohn_funktion(p_funktion text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_funktion, '') ~* '(lohn|gehalt|payroll|paie)'
      or exists (select 1 from public.tagesbericht_funktionen f
                  where f.id = p_funktion
                    and (f.name ~* '(lohn|gehalt|payroll|paie)' or public.netz_echt_alles_lohnwort(f.name)));
$$;
revoke all on function public.netz_verteilung_lohn_funktion(text) from public, anon, authenticated;
grant execute on function public.netz_verteilung_lohn_funktion(text) to service_role;

-- Les étapes LOHN d'un tableau d'étapes (classe enregistrée « paie » ou porteur Lohn), dans l'ordre : la ceinture compare
-- ce tableau avant et après l'écriture d'un Ablauf.
create or replace function public.netz_verteilung_lohn_schritte(p_ablauf text, p_schritte jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(s order by o), '[]'::jsonb)
    from jsonb_array_elements(case when jsonb_typeof(p_schritte) = 'array' then p_schritte else '[]'::jsonb end) with ordinality e(s, o)
   where public.netz_verteilung_lohn_funktion(s ->> 'funktion_id')
      or exists (select 1 from public.netz_schutz_klassen k
                  where k.art = 'schritt' and k.element = p_ablauf || '#' || (s ->> 'nr') and k.kategorie = 'paie');
$$;
revoke all on function public.netz_verteilung_lohn_schritte(text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_verteilung_lohn_schritte(text, jsonb) to service_role;

-- L'ÉTAT VIVANT de chaque élément de la liste : anwendbar | schon | gesperrt (lohn, vier_augen) | nicht_anwendbar (+ grund).
-- UN SEUL juge pour la lecture et pour l'écriture. Les champs « _… » (version du modèle, ids internes) ne sortent jamais
-- vers le client (netz_verteilung_lesen les retire) ; ils entrent dans l'empreinte « stand ».
create or replace function public.netz_verteilung_zustand()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c jsonb := public.netz_verteilung_liste();
  v_heute date := public.tagesbericht_heute();
  e jsonb;
  s jsonb;
  a public.tagesbericht_ablaeufe;
  k public.netz_schutz_klassen;
  v_s jsonb := '[]'::jsonb;
  v_a jsonb := '[]'::jsonb;
  v_v jsonb := '[]'::jsonb;
  v_d jsonb := '[]'::jsonb;
  v_zu text;
  v_gr text;
  v_x jsonb;
  v_n int;
  v_id uuid;
  v_ab date;
  v_p uuid;
  v_rolle text;
  v_el text;
begin
  -- ① les étapes
  for e in select x from jsonb_array_elements(c -> 'schritte') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null; s := null; v_x := '{}'::jsonb;
    v_el := (e ->> 'ablauf_id') || '#' || (e ->> 'nr');
    select * into a from public.tagesbericht_ablaeufe x where x.id = e ->> 'ablauf_id';
    select * into k from public.netz_schutz_klassen x where x.art = 'schritt' and x.element = v_el;
    if a.id is not null and jsonb_typeof(a.schritte) = 'array' then
      select x into s from jsonb_array_elements(a.schritte) x where (x ->> 'nr') = (e ->> 'nr') limit 1;
    end if;
    if k.kategorie = 'paie'
       or public.netz_verteilung_lohn_funktion(e ->> 'von') or public.netz_verteilung_lohn_funktion(e ->> 'nach')
       or (s is not null and public.netz_verteilung_lohn_funktion(s ->> 'funktion_id'))
       or public.netz_echt_alles_lohnwort(e ->> 'titel_neu') then
      v_zu := 'gesperrt'; v_gr := 'lohn';
    elsif a.id is null or a.archiviert_am is not null then
      v_zu := 'nicht_anwendbar'; v_gr := 'ablauf_fehlt';
    elsif s is null then
      v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
    elsif (s ->> 'funktion_id') = (e ->> 'nach') and (s ->> 'titel') = (e ->> 'titel_neu') then
      v_zu := 'schon';
    elsif (s ->> 'funktion_id') is distinct from (e ->> 'von') or (s ->> 'titel') is distinct from (e ->> 'titel_alt') then
      v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
    elsif not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'nach' and f.archiviert_am is null) then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt';
    else
      v_zu := 'anwendbar';
    end if;
    if s is not null and k.art is not null and k.fingerabdruck = md5((s ->> 'funktion_id') || '|' || (s ->> 'titel')) then
      v_x := jsonb_build_object('klasse', k.kategorie);
    else
      v_x := jsonb_build_object('klasse', 'neu');
    end if;
    v_s := v_s || jsonb_build_array(e || v_x || jsonb_build_object('zustand', v_zu, 'grund', v_gr,
      'ablauf_name', a.name, 'frist_werktage', case when s is null then null else (s ->> 'frist_werktage')::numeric::int end,
      '_version', a.version, '_klasse_version', k.version));
  end loop;

  -- ② les Aufgaben (reconnues par fonction + titre exact parmi les Aufgaben en cours aujourd'hui)
  for e in select x from jsonb_array_elements(c -> 'aufgaben') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null; v_id := null; v_x := '{}'::jsonb;
    select count(*), min(t.id::text)::uuid, min(t.gueltig_ab) into v_n, v_id, v_ab
      from public.tagesbericht_themen t
     where t.funktion_id = e ->> 'funktion_id' and t.titel = e ->> 'titel' and t.archiviert_am is null
       and t.gueltig_ab <= v_heute and (t.gueltig_bis is null or t.gueltig_bis >= v_heute);
    if public.netz_verteilung_lohn_funktion(e ->> 'funktion_id') or public.netz_verteilung_lohn_funktion(e ->> 'nach')
       or public.netz_echt_alles_lohnwort(e ->> 'titel') then
      v_zu := 'gesperrt'; v_gr := 'lohn'; v_id := null;
    elsif v_n = 0 then
      v_id := null;
      if exists (select 1 from public.tagesbericht_themen t
                  where t.funktion_id = e ->> 'funktion_id' and t.titel = e ->> 'titel' and t.archiviert_am is null
                    and t.gueltig_bis < v_heute) then
        v_zu := 'schon';
      else
        v_zu := 'nicht_anwendbar'; v_gr := 'nicht_gefunden';
      end if;
    elsif v_n > 1 then
      v_zu := 'nicht_anwendbar'; v_gr := 'mehrdeutig'; v_id := null;
    elsif v_ab >= v_heute then
      v_zu := 'nicht_anwendbar'; v_gr := 'beginnt_erst'; v_id := null;
    elsif e ? 'nach' and not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'nach' and f.archiviert_am is null) then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt'; v_id := null;
    else
      v_zu := 'anwendbar';
      if e ? 'nach' then
        v_x := jsonb_build_object('_ziel_vorhanden', exists (select 1 from public.tagesbericht_themen t
                  where t.funktion_id = e ->> 'nach' and t.titel = e ->> 'titel' and t.archiviert_am is null
                    and (t.gueltig_bis is null or t.gueltig_bis >= v_heute)));
      end if;
    end if;
    v_a := v_a || jsonb_build_array(e || v_x || jsonb_build_object('zustand', v_zu, 'grund', v_gr, '_thema', v_id));
  end loop;

  -- ③ les Vertretungen : la personne qui porte « traeger_von » en principal remplace la fonction
  for e in select x from jsonb_array_elements(c -> 'vertretungen') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null; v_p := null;
    select count(distinct z.profil_id), min(z.profil_id::text)::uuid into v_n, v_p
      from public.tagesbericht_zuordnungen z
      join public.profiles p on p.id = z.profil_id and p.role = 'disposition' and coalesce(p.aktiv, true)
     where z.funktion_id = e ->> 'traeger_von' and z.art = 'haupt' and z.archiviert_am is null
       and z.gueltig_ab <= v_heute and (z.gueltig_bis is null or z.gueltig_bis >= v_heute);
    if public.netz_verteilung_lohn_funktion(e ->> 'funktion_id') or public.netz_verteilung_lohn_funktion(e ->> 'traeger_von') then
      v_zu := 'gesperrt'; v_gr := 'lohn'; v_p := null;
    elsif e ? 'ausnahme' then
      v_zu := 'gesperrt'; v_gr := 'vier_augen'; v_p := null;
    elsif (select count(*) from public.tagesbericht_funktionen f
            where f.id in (e ->> 'funktion_id', e ->> 'traeger_von') and f.archiviert_am is null) <> 2 then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt'; v_p := null;
    elsif v_n = 0 then
      v_zu := 'nicht_anwendbar'; v_gr := 'kein_traeger'; v_p := null;
    elsif v_n > 1 then
      v_zu := 'nicht_anwendbar'; v_gr := 'mehrere_traeger'; v_p := null;
    elsif exists (select 1 from public.tagesbericht_zuordnungen z
                   where z.funktion_id = e ->> 'funktion_id' and z.profil_id = v_p and z.art = 'vertretung'
                     and z.archiviert_am is null and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)) then
      v_zu := 'schon';
    elsif exists (select 1 from public.tagesbericht_zuordnungen z
                   where z.funktion_id = e ->> 'funktion_id' and z.profil_id = v_p and z.art = 'haupt'
                     and z.archiviert_am is null and (z.gueltig_bis is null or z.gueltig_bis >= v_heute)) then
      v_zu := 'nicht_anwendbar'; v_gr := 'selbst'; v_p := null;
    else
      v_zu := 'anwendbar';
    end if;
    v_v := v_v || jsonb_build_array(e || jsonb_build_object('zustand', v_zu, 'grund', v_gr, '_profil', v_p));
  end loop;

  -- ④ les Abteilungen (jamais par-dessus une autre Abteilung déjà posée)
  for e in select x from jsonb_array_elements(c -> 'abteilungen') with ordinality t(x, o) order by o loop
    v_zu := null; v_gr := null;
    select x.rolle into v_rolle from public.tagesbericht_funktion_abteilungen x where x.funktion_id = e ->> 'funktion_id';
    if not found then v_rolle := null; end if;
    if public.netz_verteilung_lohn_funktion(e ->> 'funktion_id') then
      v_zu := 'gesperrt'; v_gr := 'lohn';
    elsif not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'funktion_id' and f.archiviert_am is null) then
      v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt';
    elsif v_rolle = e ->> 'rolle' then
      v_zu := 'schon';
    elsif v_rolle is not null then
      v_zu := 'nicht_anwendbar'; v_gr := 'andere_abteilung';
    else
      v_zu := 'anwendbar';
    end if;
    v_d := v_d || jsonb_build_array(e || jsonb_build_object('zustand', v_zu, 'grund', v_gr));
  end loop;

  return jsonb_build_object('heute', v_heute, 'schritte', v_s, 'aufgaben', v_a, 'vertretungen', v_v, 'abteilungen', v_d,
    '_version', coalesce((select max(v.version) from public.netz_verteilung_versionen v), 0));
end;
$$;
revoke all on function public.netz_verteilung_zustand() from public, anon, authenticated;
grant execute on function public.netz_verteilung_zustand() to service_role;

-- L'IMAGE des éléments touchés (pour « vorher », « nachher » et le contrôle de « Zurücksetzen »). Une Aufgabe ou une
-- Zuordnung absente OU archivée vaut null ; une Abteilung absente vaut null.
create or replace function public.netz_verteilung_abbild(p_el jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'ablaeufe', coalesce((select jsonb_object_agg(x, (select jsonb_build_object('name', a.name, 'schritte', a.schritte,
                                                                               'archiviert', a.archiviert_am is not null)
                                                        from public.tagesbericht_ablaeufe a where a.id = x))
                            from jsonb_array_elements_text(coalesce(p_el -> 'ablaeufe', '[]'::jsonb)) x), '{}'::jsonb),
    'klassen', coalesce((select jsonb_object_agg(x, (select jsonb_build_object('kategorie', k.kategorie, 'grund', k.grund,
                                                                              'fingerabdruck', k.fingerabdruck)
                                                       from public.netz_schutz_klassen k where k.art = 'schritt' and k.element = x))
                           from jsonb_array_elements_text(coalesce(p_el -> 'klassen', '[]'::jsonb)) x), '{}'::jsonb),
    'themen', coalesce((select jsonb_object_agg(x, (select jsonb_build_object('funktion_id', t.funktion_id, 'titel', t.titel,
                                                      'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis)
                                                      from public.tagesbericht_themen t where t.id::text = x and t.archiviert_am is null))
                          from jsonb_array_elements_text(coalesce(p_el -> 'themen', '[]'::jsonb)) x), '{}'::jsonb),
    'zuordnungen', coalesce((select jsonb_object_agg(x, (select jsonb_build_object('profil_id', z.profil_id, 'funktion_id', z.funktion_id,
                                                           'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis, 'rang', z.rang)
                                                           from public.tagesbericht_zuordnungen z where z.id::text = x and z.archiviert_am is null))
                               from jsonb_array_elements_text(coalesce(p_el -> 'zuordnungen', '[]'::jsonb)) x), '{}'::jsonb),
    'abteilungen', coalesce((select jsonb_object_agg(x, (select to_jsonb(d.rolle) from public.tagesbericht_funktion_abteilungen d
                                                          where d.funktion_id = x))
                               from jsonb_array_elements_text(coalesce(p_el -> 'abteilungen', '[]'::jsonb)) x), '{}'::jsonb));
$$;
revoke all on function public.netz_verteilung_abbild(jsonb) from public, anon, authenticated;
grant execute on function public.netz_verteilung_abbild(jsonb) to service_role;

-- LIRE (Leitung) : la liste fermée avec l'état vivant, l'empreinte « stand », les versions. Aucun id interne, aucune personne.
create or replace function public.netz_verteilung_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verteilung_leitung();   -- 55000 d'abord, puis 42501
  z jsonb := public.netz_verteilung_zustand();
  v_liste jsonb := '{}'::jsonb;
  v_teil text;
begin
  foreach v_teil in array array['schritte', 'aufgaben', 'vertretungen', 'abteilungen'] loop
    v_liste := v_liste || jsonb_build_object(v_teil, coalesce((
      select jsonb_agg((select jsonb_object_agg(f.key, f.value) from jsonb_each(x) f where f.key !~ '^_') order by o)
        from jsonb_array_elements(z -> v_teil) with ordinality t(x, o)), '[]'::jsonb));
  end loop;
  return jsonb_build_object('an', true, 'heute', z -> 'heute', 'stand', md5(z::text), 'liste', v_liste,
    'versionen', coalesce((select jsonb_agg(jsonb_build_object('version', v.version, 'art', v.art,
        'anzahl', jsonb_array_length(v.auswahl), 'grund', v.grund, 'geaendert_am', v.geaendert_am,
        'von_ich', v.geaendert_von is not distinct from v_wer, 'zurueck_auf', v.zurueck_auf,
        'gilt', v.art = 'anwenden' and not exists (select 1 from public.netz_verteilung_versionen r where r.zurueck_auf = v.version))
        order by v.version desc)
      from (select * from public.netz_verteilung_versionen order by version desc limit 20) v), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_verteilung_lesen() from public, anon;
grant execute on function public.netz_verteilung_lesen() to authenticated, service_role;

-- ÜBERNEHMEN (Leitung) : applique un choix d'éléments de la liste fermée. Tout ou rien.
create or replace function public.netz_verteilung_uebernehmen(p_auswahl jsonb, p_grund text, p_stand text, p_ergebnis jsonb,
  p_frei_bestaetigt boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verteilung_leitung();   -- 55000 d'abord, puis 42501
  v_grund text;
  z jsonb;
  v_alle jsonb;
  v_wahl jsonb;
  e jsonb;
  v_n int;
  v_heute date;
  v_ops jsonb := '[]'::jsonb;
  v_el jsonb;
  v_abl text[] := '{}';
  v_kl text[] := '{}';
  v_th text[] := '{}';
  v_zu text[] := '{}';
  v_ab text[] := '{}';
  v_neu uuid;
  v_vorher jsonb;
  v_nachher jsonb;
  t public.tagesbericht_themen;
  a public.tagesbericht_ablaeufe;
  k public.netz_schutz_klassen;
  v_schritte jsonb;
  v_id text;
  v_version int;
  v_eingestuft int := 0;
  v_ohne int := 0;
  v_schutz boolean;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  if p_auswahl is null or jsonb_typeof(p_auswahl) <> 'array' or jsonb_array_length(p_auswahl) not between 1 and 60
     or exists (select 1 from jsonb_array_elements(p_auswahl) x where jsonb_typeof(x) <> 'string')
     or (select count(distinct x) from jsonb_array_elements_text(p_auswahl) x) <> jsonb_array_length(p_auswahl) then
    raise exception 'Auswahl ungültig — 1 bis 60 verschiedene Elemente der Liste' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_verteilung'));   -- deux « Übernehmen » en même temps : l'un après l'autre
  z := public.netz_verteilung_zustand();
  v_heute := (z ->> 'heute')::date;
  v_alle := (z -> 'schritte') || (z -> 'aufgaben') || (z -> 'vertretungen') || (z -> 'abteilungen');
  -- la liste fermée : un identifiant inconnu → 22023
  select x into v_id from jsonb_array_elements_text(p_auswahl) x
   where not exists (select 1 from jsonb_array_elements(v_alle) y where y ->> 'id' = x) limit 1;
  if v_id is not null then
    raise exception 'Nicht in der Liste der Verteilung: %', left(v_id, 80) using errcode = '22023';
  end if;
  -- la simulation : faite sur CET état, pour CE nombre d'éléments
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from 'verteilung' or p_stand is null
     or p_ergebnis ->> 'stand' is distinct from p_stand
     or p_ergebnis ->> 'anzahl' is distinct from jsonb_array_length(p_auswahl)::text then
    raise exception 'Erst durchspielen — ohne Simulation wird nichts übernommen' using errcode = '55000';
  end if;
  if md5(z::text) is distinct from p_stand then
    raise exception 'Inzwischen geändert — bitte neu lesen und noch einmal durchspielen' using errcode = 'PT409';
  end if;
  select coalesce(jsonb_agg(y order by o), '[]'::jsonb) into v_wahl
    from jsonb_array_elements(v_alle) with ordinality q(y, o)
   where exists (select 1 from jsonb_array_elements_text(p_auswahl) x where x = y ->> 'id');
  -- le juge : seul « anwendbar » passe ; Lohn et quatre yeux refusés, nommés
  select y into e from jsonb_array_elements(v_wahl) y where y ->> 'zustand' <> 'anwendbar' limit 1;
  if e is not null then
    if e ->> 'grund' = 'lohn' then
      raise exception 'Abgelehnt: % — was zum Lohn geht, bleibt beim Lohn', e ->> 'id' using errcode = '22023';
    elsif e ->> 'grund' = 'vier_augen' then
      raise exception 'Abgelehnt: % — Vier-Augen-Ausnahme, bitte von Hand in Stamm › Zuordnungen', e ->> 'id' using errcode = '22023';
    end if;
    raise exception 'Nicht anwendbar: % (%)', e ->> 'id', coalesce(e ->> 'grund', e ->> 'zustand') using errcode = '22023';
  end if;

  -- les éléments touchés (les lignes neuves reçoivent leur id AVANT l'image d'avant : elles y valent null)
  for e in select y from jsonb_array_elements(v_wahl) y loop
    if e ->> 'id' like 'schritt:%' then
      if not (e ->> 'ablauf_id') = any (v_abl) then v_abl := v_abl || (e ->> 'ablauf_id'); end if;
      v_kl := v_kl || ((e ->> 'ablauf_id') || '#' || (e ->> 'nr'));
    elsif e ->> 'id' like 'aufgabe:%' then
      select * into t from public.tagesbericht_themen x where x.id = (e ->> '_thema')::uuid;
      v_th := v_th || t.id::text;
      v_ops := v_ops || jsonb_build_array(jsonb_build_object('art', 'thema', 'id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
        'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', v_heute - 1, 'archiviert', false));
      if e ? 'nach' and not coalesce((e ->> '_ziel_vorhanden')::boolean, false) then
        v_neu := gen_random_uuid();
        v_th := v_th || v_neu::text;
        select least(999, coalesce(max(x.position) + 1, 0)) into v_n from public.tagesbericht_themen x where x.funktion_id = e ->> 'nach';
        v_ops := v_ops || jsonb_build_array(jsonb_build_object('art', 'thema', 'id', v_neu, 'funktion_id', e ->> 'nach', 'titel', t.titel,
          'position', v_n, 'gueltig_ab', v_heute, 'gueltig_bis', null, 'archiviert', false));
      end if;
    elsif e ->> 'id' like 'vertretung:%' then
      v_neu := gen_random_uuid();
      v_zu := v_zu || v_neu::text;
      v_ops := v_ops || jsonb_build_array(jsonb_build_object('art', 'zuordnung', 'id', v_neu, 'profil_id', e ->> '_profil',
        'funktion_id', e ->> 'funktion_id', 'rolle', 'vertretung', 'gueltig_ab', v_heute, 'gueltig_bis', null, 'archiviert', false));
    else
      v_ab := v_ab || (e ->> 'funktion_id');
    end if;
  end loop;
  v_el := jsonb_build_object('ablaeufe', to_jsonb(v_abl), 'klassen', to_jsonb(v_kl), 'themen', to_jsonb(v_th),
    'zuordnungen', to_jsonb(v_zu), 'abteilungen', to_jsonb(v_ab));
  v_vorher := public.netz_verteilung_abbild(v_el);

  -- ① Aufgaben (« Entfällt ab » = fin la veille) et Zuordnungen, par la porte du Stamm
  if jsonb_array_length(v_ops) > 0 then
    perform public.tagesbericht_stamm_schreiben(v_ops);
  end if;
  -- ② Abteilungen, par leur porte
  for e in select y from jsonb_array_elements(v_wahl) y where y ->> 'id' like 'abteilung:%' loop
    perform public.tagesbericht_auftrag_abteilung_setzen(e ->> 'funktion_id', e ->> 'rolle');
  end loop;
  -- ③ les modèles : UNE écriture par Ablauf, par la porte des Abläufe (l'ancre d'Aufgabe d'une étape déplacée tombe : une
  --    ancre appartient à la fonction qui porte l'étape) ; ceinture Lohn avant d'écrire
  -- la porte de l'Einstufung (netz_schutz_einstufen) exige aussi le moteur et la Steuerung : sans eux, l'étape reste « neu » (≤ 1)
  v_schutz := coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false)
              and public.netz_motor_an() and public.netz_steuerung_an();
  foreach v_id in array v_abl loop
    select * into a from public.tagesbericht_ablaeufe x where x.id = v_id for update;
    select coalesce(jsonb_agg(case when w.y is null then s
                                   else jsonb_build_object('nr', (s ->> 'nr')::int, 'funktion_id', w.y ->> 'nach', 'titel', w.y ->> 'titel_neu',
                                                           'frist_werktage', (s ->> 'frist_werktage')::numeric::int) end order by o), '[]'::jsonb)
      into v_schritte
      from jsonb_array_elements(a.schritte) with ordinality q(s, o)
      left join lateral (select y from jsonb_array_elements(v_wahl) y
                          where y ->> 'id' like 'schritt:%' and y ->> 'ablauf_id' = v_id and y ->> 'nr' = s ->> 'nr' limit 1) w on true;
    if public.netz_verteilung_lohn_schritte(v_id, a.schritte) is distinct from public.netz_verteilung_lohn_schritte(v_id, v_schritte) then
      raise exception 'Abgelehnt: % — ein Lohn-Schritt würde sich ändern; was zum Lohn geht, bleibt beim Lohn', v_id using errcode = '22023';
    end if;
    perform public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', a.id, 'name', a.name, 'version', a.version,
      'schritte', v_schritte, 'archiviert', false));
  end loop;
  -- ④ l'Einstufung voyage avec l'étape : MÊME catégorie (jamais plus haute), seulement si elle valait avant le déplacement ;
  --    « frei » seulement avec la confirmation de la Leitung ; sinon l'étape reste « neu » (au plus niveau 1)
  for e in select y from jsonb_array_elements(v_wahl) y where y ->> 'id' like 'schritt:%' loop
    select * into k from public.netz_schutz_klassen x
     where x.art = 'schritt' and x.element = (e ->> 'ablauf_id') || '#' || (e ->> 'nr');
    if v_schutz and k.art is not null and k.fingerabdruck = md5((e ->> 'von') || '|' || (e ->> 'titel_alt'))
       and (k.kategorie <> 'frei' or p_frei_bestaetigt is true) then
      perform public.netz_schutz_einstufen('schritt', k.element, k.kategorie, k.version, k.kategorie = 'frei', k.grund);
      v_eingestuft := v_eingestuft + 1;
    else
      v_ohne := v_ohne + 1;
    end if;
  end loop;

  v_nachher := public.netz_verteilung_abbild(v_el);
  select coalesce(max(v.version), 0) + 1 into v_version from public.netz_verteilung_versionen v;
  insert into public.netz_verteilung_versionen (version, art, auswahl, vorher, nachher, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', (select jsonb_agg(y ->> 'id' order by o) from jsonb_array_elements(v_wahl) with ordinality q(y, o)),
          v_vorher, v_nachher, p_ergebnis, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'angewendet', jsonb_array_length(v_wahl),
    'eingestuft', v_eingestuft, 'neu_einzustufen', v_ohne);
end;
$$;
revoke all on function public.netz_verteilung_uebernehmen(jsonb, text, text, jsonb, boolean) from public, anon;
grant execute on function public.netz_verteilung_uebernehmen(jsonb, text, text, jsonb, boolean) to authenticated, service_role;

-- ZURÜCKSETZEN (Leitung) : rend l'état d'avant d'une version qui vaut encore. La fonction compare elle-même.
create or replace function public.netz_verteilung_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verteilung_leitung();   -- 55000 d'abord, puis 42501
  v_grund text;
  v public.netz_verteilung_versionen;
  v_el jsonb;
  v_ops jsonb := '[]'::jsonb;
  r record;
  a public.tagesbericht_ablaeufe;
  t public.tagesbericht_themen;
  zz public.tagesbericht_zuordnungen;
  k public.netz_schutz_klassen;
  v_version int;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  perform pg_advisory_xact_lock(hashtext('netz_verteilung'));
  select * into v from public.netz_verteilung_versionen x where x.version = p_version and x.art = 'anwenden';
  if v.version is null then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  if exists (select 1 from public.netz_verteilung_versionen x where x.zurueck_auf = p_version) then
    raise exception 'Diese Version ist schon zurückgesetzt' using errcode = '22023';
  end if;
  v_el := jsonb_build_object(
    'ablaeufe', coalesce((select jsonb_agg(x) from jsonb_object_keys(v.nachher -> 'ablaeufe') x), '[]'::jsonb),
    'klassen', coalesce((select jsonb_agg(x) from jsonb_object_keys(v.nachher -> 'klassen') x), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(x) from jsonb_object_keys(v.nachher -> 'themen') x), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(x) from jsonb_object_keys(v.nachher -> 'zuordnungen') x), '[]'::jsonb),
    'abteilungen', coalesce((select jsonb_agg(x) from jsonb_object_keys(v.nachher -> 'abteilungen') x), '[]'::jsonb));
  -- ce qui a été appliqué doit valoir encore tel quel : sinon quelqu'un a changé depuis
  if public.netz_verteilung_abbild(v_el) is distinct from v.nachher then
    raise exception 'Inzwischen geändert — diese Version lässt sich nicht mehr im Ganzen zurücksetzen' using errcode = 'PT409';
  end if;
  -- Lohn : rien de ce qui revient ne touche une étape Lohn
  for r in select x.key id, x.value w from jsonb_each(v.vorher -> 'ablaeufe') x loop
    if public.netz_verteilung_lohn_schritte(r.id, r.w -> 'schritte')
       is distinct from public.netz_verteilung_lohn_schritte(r.id, v.nachher -> 'ablaeufe' -> r.id -> 'schritte') then
      raise exception 'Abgelehnt: % — ein Lohn-Schritt würde sich ändern; was zum Lohn geht, bleibt beim Lohn', r.id using errcode = '22023';
    end if;
  end loop;

  -- ① Aufgaben et Zuordnungen : l'état d'avant ; une ligne créée par la version est ARCHIVÉE (jamais supprimée)
  for r in select x.key id, x.value w from jsonb_each(v.vorher -> 'themen') x loop
    select * into t from public.tagesbericht_themen x where x.id = r.id::uuid;
    v_ops := v_ops || jsonb_build_array(jsonb_build_object('art', 'thema', 'id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
      'position', t.position, 'gueltig_ab', t.gueltig_ab,
      'gueltig_bis', case when jsonb_typeof(r.w) = 'object' then r.w -> 'gueltig_bis' else to_jsonb(t.gueltig_bis) end,
      'archiviert', jsonb_typeof(r.w) <> 'object'));
  end loop;
  for r in select x.key id, x.value w from jsonb_each(v.vorher -> 'zuordnungen') x where jsonb_typeof(x.value) <> 'object' loop
    select * into zz from public.tagesbericht_zuordnungen x where x.id = r.id::uuid;
    v_ops := v_ops || jsonb_build_array(jsonb_build_object('art', 'zuordnung', 'id', zz.id, 'profil_id', zz.profil_id,
      'funktion_id', zz.funktion_id, 'rolle', zz.art, 'gueltig_ab', zz.gueltig_ab, 'gueltig_bis', zz.gueltig_bis, 'archiviert', true));
  end loop;
  if jsonb_array_length(v_ops) > 0 then
    perform public.tagesbericht_stamm_schreiben(v_ops);
  end if;
  -- ② Abteilungen
  for r in select x.key id, x.value w from jsonb_each(v.vorher -> 'abteilungen') x loop
    perform public.tagesbericht_auftrag_abteilung_setzen(r.id, r.w #>> '{}');
  end loop;
  -- ③ les modèles : les étapes d'avant, ancres comprises
  for r in select x.key id, x.value w from jsonb_each(v.vorher -> 'ablaeufe') x loop
    select * into a from public.tagesbericht_ablaeufe x where x.id = r.id for update;
    perform public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', a.id, 'name', a.name, 'version', a.version,
      'schritte', r.w -> 'schritte', 'archiviert', false));
  end loop;
  -- ④ l'Einstufung transportée revient avec l'étape (même catégorie, même motif ; l'empreinte se reprend du modèle rendu)
  if exists (select 1 from jsonb_each(v.vorher -> 'klassen') x
              where jsonb_typeof(x.value) = 'object' and x.value is distinct from (v.nachher -> 'klassen' -> x.key))
     and not (coalesce((select c.value ->> 'netz:schutz_erweitert_1202' = 'an' from public.app_config c where c.key = 'read_from'), false)
              and public.netz_motor_an() and public.netz_steuerung_an()) then
    raise exception 'Zurücksetzen braucht die Einstufung (Netz-Motor, Steuerung, Schutz erweitert) — bitte erst einschalten' using errcode = '55000';
  end if;
  for r in select x.key id, x.value w from jsonb_each(v.vorher -> 'klassen') x
            where jsonb_typeof(x.value) = 'object' and x.value is distinct from (v.nachher -> 'klassen' -> x.key) loop
    select * into k from public.netz_schutz_klassen x where x.art = 'schritt' and x.element = r.id;
    perform public.netz_schutz_einstufen('schritt', r.id, r.w ->> 'kategorie', k.version, (r.w ->> 'kategorie') = 'frei', r.w ->> 'grund');
  end loop;
  -- la preuve, par le serveur lui-même : l'état rendu EST l'état d'avant (sinon tout est annulé)
  if public.netz_verteilung_abbild(v_el) is distinct from v.vorher then
    raise exception 'Zurücksetzen abgebrochen — der Stand davor lässt sich nicht genau herstellen' using errcode = 'PT409';
  end if;
  select coalesce(max(x.version), 0) + 1 into v_version from public.netz_verteilung_versionen x;
  insert into public.netz_verteilung_versionen (version, art, auswahl, vorher, nachher, zurueck_auf, grund, geaendert_von)
  values (v_version, 'zurueck', v.auswahl, v.nachher, v.vorher, p_version, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'zurueck_auf', p_version, 'zurueckgesetzt', jsonb_array_length(v.auswahl));
end;
$$;
revoke all on function public.netz_verteilung_zurueck(int, text) from public, anon;
grant execute on function public.netz_verteilung_zurueck(int, text) to authenticated, service_role;
