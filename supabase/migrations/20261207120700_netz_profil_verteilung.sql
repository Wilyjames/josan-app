-- =============================================================================
-- 20261207120700 · NETZ — LOT 3 « PROFIL-VERTEILUNG v2 » (M3-P3, 07.12.2026 ; clé netz:profil_verteilung_1207).
-- BROUILLON M3-P3 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa relecture. Prérequis : 20261206120500 (lot 1,
-- champ `profil`) et 20261207070500 (lot 2, champ `teile`, garde Lohn par identité).
-- Ordre de la propriétaire (07.12) : « active la Verteilung des Abläufe selon le nouveau modèle, que tous les profils reçoivent
-- leur part d'Ablauf ». Règles : « rien en dur » (aucun modèle réécrit par migration) ; M3 n'agit jamais sous le compte d'une
-- personne. Donc, comme la Verteilung T16 (20261204200500) : une PROPOSITION fermée que la Leitung lit, puis applique EN UN
-- GESTE depuis son compte, avec trace et annulation.
--
-- LA PROPOSITION : src/modules/tagesbericht/profilVerteilungV2.json, recopiée À L'IDENTIQUE dans netz_profil_verteilung_liste()
-- (le banc netz-profil-verteilung-1207-pglite compare les deux). Tableau v2 (LOCAL-Z, 06.12) + décisions du 07.12. Chaque
-- étape est reconnue par son IDENTITÉ (funktion_id + titel — l'empreinte de la garde Lohn du lot 2), jamais par sa place ;
-- plusieurs identités connues par étape (catalogue 1204, export prod du 28.11, état après la Verteilung T16). Une étape reçoit
-- `profil` OU `teile`. Les lignes refusées d'avance (Lohn, quatre yeux) sont dans « nicht_anwendbar » : jamais écrites.
--
-- CLÉ read_from NEUVE `netz:profil_verteilung_1207`, AUS (absente) : chaque fonction lève 55000 AVANT toute lecture.
-- Aucune fonction existante n'est redéfinie ; aucun modèle n'est touché par cette migration.
--
-- CE QUE LE SERVEUR GARANTIT.
--  · Leitung seule (tagesbericht_ablauf_konto = 'leitung', le compte connecté, auth.uid()) : sinon 42501 ; clé AUS : 55000 d'abord ;
--  · un seul juge (netz_profil_verteilung_zustand) pour la lecture et l'écriture : anwendbar | schon | gesperrt (lohn) |
--    nicht_anwendbar (ablauf_fehlt, geaendert, mehrdeutig, belegt, profil_aus, teile_aus, ziel_fehlt) ; une étape qui porte
--    déjà un profil ou des parties posés à la main n'est PAS écrasée (« belegt ») ;
--  · garde Lohn : celle du lot 2 (netz_teile_lohn_schritt / netz_teile_lohn_darf, par identité) ; et l'écriture passe par la
--    PORTE inchangée tagesbericht_ablauf_schreiben (liste fermée des profils, garde Lohn, jamais `profil` + `teile`) ;
--    ceinture : hors `profil` / `teile`, chaque étape d'un Ablauf écrit est identique avant et après (sinon 22023) ;
--  · « Übernehmen » : tout ce qui est anwendbar, en une transaction ; état lu périmé → PT409 ; idempotent : s'il ne reste
--    rien d'anwendbar, AUCUNE version n'est écrite (deux clics = une seule version utile) ; après l'écriture le serveur
--    rejuge et exige que chaque élément appliqué soit « schon » (sinon tout est annulé) ;
--  · trace : netz_profil_verteilung_versionen (qui, quand, éléments, modèles avant / après, état lu) ;
--  · « Zurücknehmen » : la dernière version appliquée ET non reprise (les versions se reprennent en pile : v2, puis v1) ; refuse si un modèle touché a changé depuis (PT409) ; rend les
--    modèles d'avant par la même porte et VÉRIFIE l'égalité à l'octet (sinon tout est annulé).
-- 0 DELETE. Aucune donnée de paie lue ni écrite. Aucun niveau du moteur touché (netz_motor_stufe / netz_motor_schutz).
-- Inverse : supabase/rollback/20261207120700_netz_profil_verteilung_inverse.sql (jamais joué d'office ; 55000 sous la clé AN
-- ou tant qu'une version appliquée n'est pas reprise).
-- =============================================================================

create table if not exists public.netz_profil_verteilung_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  elemente       jsonb not null check (jsonb_typeof(elemente) = 'array'),
  vorher         jsonb not null check (jsonb_typeof(vorher) = 'object'),
  nachher        jsonb not null check (jsonb_typeof(nachher) = 'object'),
  zurueck_auf    int,
  stand          text,
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null))
);
alter table public.netz_profil_verteilung_versionen enable row level security;
revoke all on public.netz_profil_verteilung_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_profil_verteilung_versionen to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_profil_verteilung_versionen', 'system', 'Zwilling (07.12, Los Profil-Verteilung v2) : Versionen der übernommenen Profil-Verteilung (wer, wann, Elemente, Abläufe vorher/nachher), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- ① la clé, la garde ---------------------------------------------------------------------------------------------------------
create or replace function public.netz_profil_verteilung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'netz:profil_verteilung_1207' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_profil_verteilung_an() from public, anon, authenticated;
grant execute on function public.netz_profil_verteilung_an() to service_role;

create or replace function public.netz_profil_verteilung_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_profil_verteilung_an() then
    raise exception 'Die Profil-Verteilung ist ausgeschaltet (netz:profil_verteilung_1207)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — die Profil-Verteilung übernimmt die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_profil_verteilung_leitung() from public, anon, authenticated;
grant execute on function public.netz_profil_verteilung_leitung() to service_role;

-- ② LA PROPOSITION FERMÉE = src/modules/tagesbericht/profilVerteilungV2.json, à l'identique (le banc compare).
create or replace function public.netz_profil_verteilung_liste()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select $liste${
 "_quelle": "M3-P3 (07.12.2026) — Tableau v2 « Découpage par profil Cockpit » (LOCAL-Z, 06.12) + décisions de la propriétaire du 07.12 (Urlaub 1 et 3 = VW + TL ; Rechnung schreiben = LN + PM ; Neueinstellung + « Konto in der App einrichten » → Administrator ; Unterkunft-Problem 3 « Schaden oder Mangel dokumentieren » → VW). Étapes reconnues par leur IDENTITÉ (funktion_id + titel, l'empreinte de la garde Lohn du lot 2) : catalogue 1204 (verteilung-vorschlag-1204.json), export prod du 28.11, et l'état après la Verteilung T16 (titel_neu / nach). Profils = drole du lot 1 ; GF n'exécute aucune partie. Aucune personne, aucune donnée de paie. Ne pas éditer sans relancer le banc netz-profil-verteilung-1207-pglite (il compare ce fichier à la migration 20261207120700).",
 "version": "v2-1207",
 "codes": {"EL": "einsatzleiter", "TL": "teamleiter", "LN": "lnb", "KS": "kraftstoff", "UK": "unterkunft", "FG": "fahrgemeinschaft", "FP": "fuhrpark", "MW": "material", "VW": "verwaltung", "LB": "lohn", "PM": "projektmanager", "QM": "qm", "ST": "statistiker", "AD": "master"},
 "ablaeufe": [
  {"id": "abwesenheit_ersatz", "name": "Krankmeldung oder Absage: Ersatz und Folgen (Ergänzung zur Kette)", "schritte": [
   {"nr": 2, "titel": "Nachweise des Ersatzes prüfen (Führerschein, Schulungen)", "kennung": [{"funktion_id": "verwaltung", "titel": "Nachweise des Ersatzes prüfen (Führerschein, Schulungen)"}], "profil": "verwaltung"},
   {"nr": 3, "titel": "Kunden über den Personalwechsel informieren", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Kunden über den Personalwechsel informieren"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Abwesenheit für die Stundenprüfung vermerken", "kennung": [{"funktion_id": "personal_lohn", "titel": "Abwesenheit für die Stundenprüfung vermerken"}], "profil": "lohn"}
  ]},
  {"id": "arbeitsunfall", "name": "Arbeitsunfall eines Mitarbeiters", "schritte": [
   {"nr": 1, "titel": "Unfallmeldung aufnehmen, Baustelle und Ersatz sichern", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Unfallmeldung aufnehmen, Baustelle und Ersatz sichern"}], "teile": [{"profil": "teamleiter", "titel": "Unfall vor Ort melden", "frist_werktage": 0}, {"profil": "einsatzleiter", "titel": "Baustelle und Ersatz sichern", "frist_werktage": 0}]},
   {"nr": 2, "titel": "Baustelle koordinieren: Unfallort prüfen und Sicherung anpassen", "kennung": [{"funktion_id": "sicherung", "titel": "Baustelle koordinieren: Unfallort prüfen und Sicherung anpassen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Arbeitsunfall: Verbandbuch prüfen und Unfallanzeige an die BG senden", "kennung": [{"funktion_id": "verwaltung", "titel": "Arbeitsunfall: Verbandbuch prüfen und Unfallanzeige an die BG senden"}], "profil": "verwaltung"},
   {"nr": 4, "titel": "Unfall als Nichtkonformität bewerten und Maßnahme festlegen", "kennung": [{"funktion_id": "qm", "titel": "Unfall als Nichtkonformität bewerten und Maßnahme festlegen"}], "profil": "qm"},
   {"nr": 5, "titel": "Ausfallzeit für die Lohnabrechnung vermerken", "kennung": [{"funktion_id": "personal_lohn", "titel": "Ausfallzeit für die Lohnabrechnung vermerken"}], "profil": "lohn"}
  ]},
  {"id": "audit_probe", "name": "Audit-Probe und Nachweis-Paket (Ergänzung zur Kette)", "schritte": [
   {"nr": 1, "titel": "Fehlende LN zur Audit-Probe nachreichen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Fehlende LN zur Audit-Probe nachreichen"}], "teile": [{"profil": "lnb", "titel": "Fehlende LN nachreichen", "frist_werktage": 3}, {"profil": "qm", "titel": "Nachweis-Paket zusammenstellen", "frist_werktage": 3}]}
  ]},
  {"id": "auslagen", "name": "Auslagenerstattung eines Mitarbeiters", "schritte": [
   {"nr": 1, "titel": "Antrag und Beleg des Mitarbeiters aufnehmen", "kennung": [{"funktion_id": "verwaltung", "titel": "Antrag und Beleg des Mitarbeiters aufnehmen"}], "profil": "verwaltung"},
   {"nr": 2, "titel": "Auslage dem Einsatz zuordnen und bestätigen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Auslage dem Einsatz zuordnen und bestätigen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Auslagenerstattung prüfen und mit der Lohnabrechnung erstatten", "kennung": [{"funktion_id": "personal_lohn", "titel": "Auslagenerstattung prüfen und mit der Lohnabrechnung erstatten"}], "profil": "lohn"},
   {"nr": 4, "titel": "Beleg in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Beleg in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 5, "titel": "Zahlung erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung erfassen"}], "profil": "master"}
  ]},
  {"id": "austritt", "name": "Austritt eines Mitarbeiters", "schritte": [
   {"nr": 2, "titel": "Mitarbeiter aus der Einsatzplanung nehmen und Ersatz einplanen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Mitarbeiter aus der Einsatzplanung nehmen und Ersatz einplanen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Fahrzeugrückgabe prüfen (Rückgabeprotokoll)", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugrückgabe prüfen (Rückgabeprotokoll)"}], "profil": "fuhrpark"},
   {"nr": 4, "titel": "Material und PSA zurücknehmen", "kennung": [{"funktion_id": "material_logistik", "titel": "Material und PSA zurücknehmen"}], "profil": "material"},
   {"nr": 5, "titel": "Auszug aus der Unterkunft abwickeln", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Auszug aus der Unterkunft abwickeln"}], "profil": "unterkunft"},
   {"nr": 6, "titel": "Offene Tankbelege und Rückzahlungen klären", "kennung": [{"funktion_id": "tank_ln", "titel": "Offene Tankbelege und Rückzahlungen klären"}], "profil": "kraftstoff"},
   {"nr": 8, "titel": "Austritt: Endabrechnung und Arbeitspapiere", "kennung": [{"funktion_id": "personal_lohn", "titel": "Austritt: Endabrechnung und Arbeitspapiere"}], "profil": "lohn"}
  ]},
  {"id": "baustellenende", "name": "Baustellenende: Abschluss einer Baustelle (Ergänzung zur Kette)", "schritte": [
   {"nr": 1, "titel": "Baustellenende in der Einsatztabelle eintragen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Baustellenende in der Einsatztabelle eintragen"}], "profil": "einsatzleiter"},
   {"nr": 2, "titel": "Fahrzeugrückgabe der Baustelle prüfen (Protokoll)", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugrückgabe der Baustelle prüfen (Protokoll)"}], "profil": "fuhrpark"},
   {"nr": 3, "titel": "Schlussrechnung der Baustelle vorbereiten und schreiben", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Schlussrechnung der Baustelle vorbereiten und schreiben"}], "teile": [{"profil": "lnb", "titel": "Rechnung vorbereiten: LN und Ausgangsrechnungs-Tabelle", "frist_werktage": 3}, {"profil": "projektmanager", "titel": "Rechnung schreiben und prüfen", "frist_werktage": 3}]},
   {"nr": 4, "titel": "Baustellendokumentation prüfen und archivieren", "kennung": [{"funktion_id": "qm", "titel": "Baustellendokumentation prüfen und archivieren"}], "profil": "qm"}
  ]},
  {"id": "eingangsrechnung", "name": "Eingangsrechnung bis Zahlung", "schritte": [
   {"nr": 1, "titel": "Rechnungsprüfung, Eingangsrechnung in Lexoffice zuordnen und Partner pflegen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Rechnungsprüfung, Eingangsrechnung in Lexoffice zuordnen und Partner pflegen"}], "profil": "verwaltung"},
   {"nr": 2, "titel": "Rechnungsprüfung und Angaben in der Eingangsrechnungs-Übersicht", "kennung": [{"funktion_id": "steuer", "titel": "Rechnungsprüfung und Angaben in der Eingangsrechnungs-Übersicht"}], "profil": "verwaltung"},
   {"nr": 3, "titel": "Zahlung in der Eingangs- und Ausgangsrechnungs-Tabelle erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung in der Eingangs- und Ausgangsrechnungs-Tabelle erfassen"}], "profil": "master"}
  ]},
  {"id": "einsatz_zur_rechnung", "name": "Vom Einsatz zur Rechnung", "schritte": [
   {"nr": 1, "titel": "Einsatz abgeschlossen: Einsatztabelle aktualisieren", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Einsatz abgeschlossen: Einsatztabelle aktualisieren"}], "teile": [{"profil": "einsatzleiter", "titel": "Einsatz in der Einsatztabelle aktualisieren", "frist_werktage": 1}, {"profil": "lnb", "titel": "Schichtverfolgung abschließen", "frist_werktage": 1}]},
   {"nr": 2, "titel": "Schichtverfolgung abschließen und LN pflegen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Schichtverfolgung abschließen und LN pflegen"}], "profil": "lnb"},
   {"nr": 3, "titel": "Aktuelle Leistungsnachweise verarbeiten und Eingang in der Einsatztabelle eintragen", "kennung": [{"funktion_id": "tank_ln", "titel": "Aktuelle Leistungsnachweise verarbeiten und Eingang in der Einsatztabelle eintragen"}], "profil": "lnb"},
   {"nr": 4, "titel": "Rechnung vorbereiten und schreiben", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Rechnung vorbereiten und schreiben"}], "teile": [{"profil": "lnb", "titel": "Rechnung vorbereiten: LN und Ausgangsrechnungs-Tabelle", "frist_werktage": 2}, {"profil": "projektmanager", "titel": "Rechnung schreiben und prüfen", "frist_werktage": 2}]},
   {"nr": 5, "titel": "Ausgangsrechnungs-Tabelle pflegen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Ausgangsrechnungs-Tabelle pflegen"}], "profil": "lnb"},
   {"nr": 6, "titel": "Rechnung der Baustelle im Plan bestätigen (RE-Haken)", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Rechnung der Baustelle im Plan bestätigen (RE-Haken)"}], "profil": "lnb"},
   {"nr": 7, "titel": "Ausgangsrechnung in Lexoffice zuordnen (DB, Raten) und Zahlung verfolgen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Ausgangsrechnung in Lexoffice zuordnen (DB, Raten) und Zahlung verfolgen"}], "profil": "master"},
   {"nr": 8, "titel": "Steuerberater: Rechnungen übermitteln", "kennung": [{"funktion_id": "steuer", "titel": "Steuerberater: Rechnungen übermitteln"}], "profil": "verwaltung"}
  ]},
  {"id": "fahrgemeinschaft_ausfall", "name": "Fahrer einer Fahrgemeinschaft fällt aus", "schritte": [
   {"nr": 1, "titel": "Fahrgemeinschaften einteilen: neuen Fahrer bestimmen und Mitfahrer informieren", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrgemeinschaften einteilen: neuen Fahrer bestimmen und Mitfahrer informieren"}, {"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: neuen Fahrer bestimmen und Mitfahrer informieren"}], "teile": [{"profil": "fahrgemeinschaft", "titel": "Neuen Fahrer bestimmen und Mitfahrer informieren", "frist_werktage": 0}, {"profil": "fuhrpark", "titel": "Fahrzeug für den neuen Fahrer bereitstellen", "frist_werktage": 0}]},
   {"nr": 2, "titel": "Fahrzeug an den neuen Fahrer übergeben (Übernahmeprotokoll)", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeug an den neuen Fahrer übergeben (Übernahmeprotokoll)"}], "profil": "fuhrpark"},
   {"nr": 3, "titel": "Tankfreigabe auf den neuen Fahrer umstellen", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankfreigabe auf den neuen Fahrer umstellen"}], "profil": "kraftstoff"}
  ]},
  {"id": "fahrzeug", "name": "Fahrzeug: Anmeldung, TÜV, Wartung, Versicherung", "schritte": [
   {"nr": 1, "titel": "Fuhrpark: Anmeldung, TÜV oder Wartung terminieren", "kennung": [{"funktion_id": "lager_fuhrpark", "titel": "Fuhrpark: Anmeldung, TÜV oder Wartung terminieren"}], "profil": "fuhrpark"},
   {"nr": 2, "titel": "Autoversicherung prüfen und aktualisieren", "kennung": [{"funktion_id": "verwaltung", "titel": "Autoversicherung prüfen und aktualisieren"}, {"funktion_id": "lager_fuhrpark", "titel": "Autoversicherung prüfen und aktualisieren"}], "profil": "fuhrpark"},
   {"nr": 3, "titel": "Fahrten des Fahrzeugs bis zum TÜV absichern", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrten des Fahrzeugs bis zum TÜV absichern"}, {"funktion_id": "lager_fuhrpark", "titel": "Fuhrpark — Anmeldung, TÜV, Wartung: Fahrten des Fahrzeugs bis zum TÜV absichern"}], "profil": "fuhrpark"},
   {"nr": 4, "titel": "Kfz-Kosten des Fahrzeugs erfassen", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Kfz-Kosten des Fahrzeugs erfassen"}], "profil": "fuhrpark"},
   {"nr": 5, "titel": "Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 6, "titel": "Zahlung erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung erfassen"}], "profil": "master"}
  ]},
  {"id": "fahrzeug_nehmen", "name": "Fahrzeug nehmen: Übernahme durch einen Mitarbeiter", "schritte": [
   {"nr": 1, "titel": "Fahrzeuganfrage des Mitarbeiters bearbeiten und Fahrzeug zuordnen", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeuganfrage des Mitarbeiters bearbeiten und Fahrzeug zuordnen"}], "profil": "fuhrpark"},
   {"nr": 2, "titel": "Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden)", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden)"}], "profil": "fuhrpark"},
   {"nr": 3, "titel": "Fahrzeug in der Einsatzplanung vermerken", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrzeug in der Einsatzplanung vermerken"}, {"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)"}], "profil": "fuhrpark"},
   {"nr": 4, "titel": "Tankkarte und Tankfreigabe für Fahrer und Fahrzeug einrichten", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankkarte und Tankfreigabe für Fahrer und Fahrzeug einrichten"}], "profil": "kraftstoff"}
  ]},
  {"id": "fahrzeug_rueckgabe", "name": "Fahrzeug zurückgeben: Rückgabe durch einen Mitarbeiter", "schritte": [
   {"nr": 1, "titel": "Fahrzeugrückgabe prüfen (Protokoll, km, Schäden, Fotos)", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugrückgabe prüfen (Protokoll, km, Schäden, Fotos)"}], "profil": "fuhrpark"},
   {"nr": 2, "titel": "Tankstand und Tankverlauf bei der Rückgabe abgleichen", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankstand und Tankverlauf bei der Rückgabe abgleichen"}], "profil": "kraftstoff"},
   {"nr": 3, "titel": "Fahrzeug in der Einsatzplanung wieder freigeben", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrzeug in der Einsatzplanung wieder freigeben"}, {"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben"}], "profil": "fuhrpark"}
  ]},
  {"id": "fahrzeug_schaden", "name": "Panne, Schaden oder Unfall mit einem Fahrzeug", "schritte": [
   {"nr": 1, "titel": "Panne oder Schaden aufnehmen und Ersatzfahrzeug stellen", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Panne oder Schaden aufnehmen und Ersatzfahrzeug stellen"}], "profil": "fuhrpark"},
   {"nr": 2, "titel": "Fahrzeugausfall in der Einsatzplanung berücksichtigen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrzeugausfall in der Einsatzplanung berücksichtigen"}, {"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Autoversicherung: Schaden melden und Werkstatt beauftragen", "kennung": [{"funktion_id": "lager_fuhrpark", "titel": "Autoversicherung: Schaden melden und Werkstatt beauftragen"}], "profil": "fuhrpark"},
   {"nr": 4, "titel": "Schuldfrage klären und Kfz-Kosten erfassen", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Schuldfrage klären und Kfz-Kosten erfassen"}], "profil": "fuhrpark"},
   {"nr": 5, "titel": "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters", "kennung": [{"funktion_id": "personal_lohn", "titel": "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters"}], "profil": "lohn"},
   {"nr": 6, "titel": "Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 7, "titel": "Zahlung erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung erfassen"}], "profil": "master"}
  ]},
  {"id": "fuehrerschein_kontrolle", "name": "Führerschein: Kontrolle und Erneuerung", "schritte": [
   {"nr": 1, "titel": "Führerscheine der Fahrer kontrollieren (Ablauf, Klasse)", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Führerscheine der Fahrer kontrollieren (Ablauf, Klasse)"}], "profil": "fuhrpark"},
   {"nr": 2, "titel": "Führerschein & Schulung: Nachweis in der Personalakte erneuern", "kennung": [{"funktion_id": "verwaltung", "titel": "Führerschein & Schulung: Nachweis in der Personalakte erneuern"}], "profil": "verwaltung"},
   {"nr": 3, "titel": "Fahrer für die betroffenen Schichten absichern", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrer für die betroffenen Schichten absichern"}, {"funktion_id": "fuhrpark_uebergabe", "titel": "Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen"}], "teile": [{"profil": "fuhrpark", "titel": "Ersatzfahrer bestimmen", "frist_werktage": 1}, {"profil": "einsatzleiter", "titel": "Betroffene Schichten umplanen", "frist_werktage": 1}]}
  ]},
  {"id": "jahresabschluss", "name": "Jahresabschluss und Bilanz", "schritte": [
   {"nr": 1, "titel": "Inventur: Lagerbestand erfassen", "kennung": [{"funktion_id": "material_logistik", "titel": "Inventur: Lagerbestand erfassen"}], "profil": "material"},
   {"nr": 2, "titel": "Inventur: Fahrzeuge und Anlagen erfassen", "kennung": [{"funktion_id": "lager_fuhrpark", "titel": "Inventur: Fahrzeuge und Anlagen erfassen"}], "profil": "fuhrpark"},
   {"nr": 3, "titel": "Bilanz – Vorbereitung: Inventarliste und Unterlagen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Bilanz – Vorbereitung: Inventarliste und Unterlagen"}], "profil": "verwaltung"},
   {"nr": 4, "titel": "Konten abstimmen und offene Posten klären (Steuerberater)", "kennung": [{"funktion_id": "buchhaltung", "titel": "Konten abstimmen und offene Posten klären (Steuerberater)"}], "profil": "master"},
   {"nr": 5, "titel": "Bilanz vorbereiten und mit dem Steuerberater abgeben (Jahresabschluss)", "kennung": [{"funktion_id": "steuer", "titel": "Bilanz vorbereiten und mit dem Steuerberater abgeben (Jahresabschluss)"}], "profil": "verwaltung"},
   {"nr": 6, "titel": "Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen"}], "profil": "projektmanager"}
  ]},
  {"id": "ln_anforderung", "name": "Leistungsnachweis: Anforderung bis Eingang", "schritte": [
   {"nr": 1, "titel": "LN-Anforderungen an die Baustelle senden (Baustelle, Mitarbeiter)", "kennung": [{"funktion_id": "ln_ausgang", "titel": "LN-Anforderungen an die Baustelle senden (Baustelle, Mitarbeiter)"}, {"funktion_id": "ln_ausgang", "titel": "LN-Anforderungen an die Baustelle senden (Sakra, Mitarbeiter)"}], "profil": "lnb"},
   {"nr": 2, "titel": "LN anmahnen und Unterschrift des Kunden einholen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "LN anmahnen und Unterschrift des Kunden einholen"}], "profil": "lnb"},
   {"nr": 3, "titel": "Eingegangenen LN verarbeiten und Einsatztabelle mit dem Eingang aktualisieren", "kennung": [{"funktion_id": "tank_ln", "titel": "Eingegangenen LN verarbeiten und Einsatztabelle mit dem Eingang aktualisieren"}], "profil": "lnb"},
   {"nr": 4, "titel": "Abweichungen zwischen LN und Einsatztabelle klären", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Abweichungen zwischen LN und Einsatztabelle klären"}], "teile": [{"profil": "lnb", "titel": "Abweichungen klären: LN-Seite", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Abweichungen klären: Einsatz bestätigen", "frist_werktage": 2}]},
   {"nr": 5, "titel": "Alte Leistungsnachweise nachsuchen und ablegen", "kennung": [{"funktion_id": "tank_ln", "titel": "Alte Leistungsnachweise nachsuchen und ablegen"}], "profil": "lnb"}
  ]},
  {"id": "material_qr", "name": "Material per QR-Code nehmen und zurückgeben", "schritte": [
   {"nr": 1, "titel": "QR-Ausgabe des Mitarbeiters prüfen und Bestand buchen", "kennung": [{"funktion_id": "material_logistik", "titel": "QR-Ausgabe des Mitarbeiters prüfen und Bestand buchen"}], "profil": "material"},
   {"nr": 2, "titel": "QR-Rückgabe des Mitarbeiters prüfen und entscheiden (Zustand, Menge)", "kennung": [{"funktion_id": "material_logistik", "titel": "QR-Rückgabe des Mitarbeiters prüfen und entscheiden (Zustand, Menge)"}], "profil": "material"},
   {"nr": 3, "titel": "Lagerbestand verfolgen und Nachbestellung melden", "kennung": [{"funktion_id": "lager_fuhrpark", "titel": "Lagerbestand verfolgen und Nachbestellung melden"}], "profil": "material"}
  ]},
  {"id": "material_verlust", "name": "Material nicht erhalten, verloren oder defekt", "schritte": [
   {"nr": 1, "titel": "Nicht erhalten, Verlust und Defekt bearbeiten: Meldung prüfen", "kennung": [{"funktion_id": "material_logistik", "titel": "Nicht erhalten, Verlust und Defekt bearbeiten: Meldung prüfen"}], "profil": "material"},
   {"nr": 2, "titel": "Ersatzmaterial für die Baustelle sicherstellen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Ersatzmaterial für die Baustelle sicherstellen"}, {"funktion_id": "material_logistik", "titel": "Nicht erhalten, Verlust und Defekt bearbeiten: Ersatzmaterial für die Baustelle sicherstellen"}], "teile": [{"profil": "einsatzleiter", "titel": "Ersatzmaterial für die Baustelle anfordern", "frist_werktage": 1}, {"profil": "material", "titel": "Ersatzmaterial bereitstellen", "frist_werktage": 1}]},
   {"nr": 3, "titel": "Verlust buchen oder Defekt erledigen (Reparatur, Ersatz)", "kennung": [{"funktion_id": "material_logistik", "titel": "Verlust buchen oder Defekt erledigen (Reparatur, Ersatz)"}], "profil": "material"},
   {"nr": 4, "titel": "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters", "kennung": [{"funktion_id": "personal_lohn", "titel": "Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters"}], "profil": "lohn"},
   {"nr": 5, "titel": "Materialbestellung für den Ersatz auslösen", "kennung": [{"funktion_id": "qm", "titel": "Materialbestellung für den Ersatz auslösen"}, {"funktion_id": "lager_fuhrpark", "titel": "Lagerbestand verfolgen: Ersatzmaterial bestellen"}], "profil": "material"}
  ]},
  {"id": "materialbestellung", "name": "Material- und PSA-Bestellung", "schritte": [
   {"nr": 1, "titel": "Lagerbestand prüfen und Bedarf melden", "kennung": [{"funktion_id": "material_logistik", "titel": "Lagerbestand prüfen und Bedarf melden"}, {"funktion_id": "lager_fuhrpark", "titel": "Lagerbestand verfolgen: Bestand prüfen und Bedarf melden"}], "profil": "material"},
   {"nr": 2, "titel": "Materialbestellung auslösen", "kennung": [{"funktion_id": "qm", "titel": "Materialbestellung auslösen"}, {"funktion_id": "lager_fuhrpark", "titel": "Lagerbestand verfolgen: Material bestellen"}], "teile": [{"profil": "material", "titel": "Material bestellen", "frist_werktage": 2}, {"profil": "verwaltung", "titel": "PSA bestellen", "frist_werktage": 2}]},
   {"nr": 3, "titel": "Wareneingang prüfen und Lagerbestand verfolgen", "kennung": [{"funktion_id": "lager_fuhrpark", "titel": "Wareneingang prüfen und Lagerbestand verfolgen"}], "profil": "material"},
   {"nr": 4, "titel": "Lieferantenrechnung in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Lieferantenrechnung in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 5, "titel": "Rechnungsprüfung", "kennung": [{"funktion_id": "steuer", "titel": "Rechnungsprüfung"}], "profil": "verwaltung"},
   {"nr": 6, "titel": "Zahlung erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung erfassen"}], "profil": "master"}
  ]},
  {"id": "mietmaterial", "name": "Mietmaterial: Anmietung bis Rückgabe", "schritte": [
   {"nr": 1, "titel": "Bedarf an Mietmaterial melden (Baustelle, Zeitraum)", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Bedarf an Mietmaterial melden (Baustelle, Zeitraum)"}, {"funktion_id": "sicherung", "titel": "Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)"}], "profil": "einsatzleiter"},
   {"nr": 2, "titel": "Mietmaterial: anmieten, Preis und Kaution erfassen", "kennung": [{"funktion_id": "material_logistik", "titel": "Mietmaterial: anmieten, Preis und Kaution erfassen"}], "profil": "material"},
   {"nr": 3, "titel": "Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben", "kennung": [{"funktion_id": "lager_fuhrpark", "titel": "Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben"}, {"funktion_id": "material_logistik", "titel": "Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben"}], "profil": "material"},
   {"nr": 4, "titel": "Mietmaterial: Rückgabe bestätigen und Kosten verfolgen", "kennung": [{"funktion_id": "material_logistik", "titel": "Mietmaterial: Rückgabe bestätigen und Kosten verfolgen"}], "profil": "material"},
   {"nr": 5, "titel": "Mietrechnung in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Mietrechnung in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 6, "titel": "Kosten der Baustelle zuordnen und Zahlung erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Kosten der Baustelle zuordnen und Zahlung erfassen"}], "teile": [{"profil": "statistiker", "titel": "Kosten der Baustelle zuordnen", "frist_werktage": 2}, {"profil": "master", "titel": "Zahlung erfassen", "frist_werktage": 2}]}
  ]},
  {"id": "mitarbeitergespraech", "name": "Mitarbeitergespräch oder sonstiger Antrag", "schritte": [
   {"nr": 1, "titel": "Antrag aufnehmen und Termin mit der Geschäftsführung vereinbaren", "kennung": [{"funktion_id": "verwaltung", "titel": "Antrag aufnehmen und Termin mit der Geschäftsführung vereinbaren"}], "profil": "verwaltung"},
   {"nr": 2, "titel": "Termin mit dem Einsatz abstimmen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Termin mit dem Einsatz abstimmen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Ergebnis in der Personalakte dokumentieren und dem Mitarbeiter antworten", "kennung": [{"funktion_id": "verwaltung", "titel": "Ergebnis in der Personalakte dokumentieren und dem Mitarbeiter antworten"}], "profil": "verwaltung"}
  ]},
  {"id": "monatsabschluss_lohn", "name": "Monatsabschluss Stunden und Lohn", "schritte": [
   {"nr": 2, "titel": "Schichtverfolgung und LN des Monats abgleichen (Einsatz-T. – Pflege)", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Schichtverfolgung und LN des Monats abgleichen (Einsatz-T. – Pflege)"}], "profil": "lnb"},
   {"nr": 3, "titel": "Rückzahlungen und Lohnabzüge aus Tank des Monats melden", "kennung": [{"funktion_id": "tank_ln", "titel": "Rückzahlungen und Lohnabzüge aus Tank des Monats melden"}], "profil": "kraftstoff"},
   {"nr": 4, "titel": "Stundenprüfung mit den Mitarbeitern", "kennung": [{"funktion_id": "personal_lohn", "titel": "Stundenprüfung mit den Mitarbeitern"}], "profil": "lohn"},
   {"nr": 5, "titel": "Lohnabrechnung erstellen und Monatsabschluss schließen", "kennung": [{"funktion_id": "personal_lohn", "titel": "Lohnabrechnung erstellen und Monatsabschluss schließen"}, {"funktion_id": "personal_lohn", "titel": "Lohnabrechnung mit Niquelle erstellen und Monatsabschluss schließen"}], "profil": "lohn"},
   {"nr": 6, "titel": "Kontoführung: Lohnzahlungen anweisen und abgleichen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Kontoführung: Lohnzahlungen anweisen und abgleichen"}], "profil": "master"},
   {"nr": 7, "titel": "Steuerberater: Lohnjournal übermitteln", "kennung": [{"funktion_id": "steuer", "titel": "Steuerberater: Lohnjournal übermitteln"}], "profil": "verwaltung"}
  ]},
  {"id": "nachtrag", "name": "Nachtrag bei einem Projekt: vom Erkennen bis zur Abrechnung", "schritte": [
   {"nr": 1, "titel": "Mehrleistung auf der Baustelle melden (Menge, Fotos, LN)", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Mehrleistung auf der Baustelle melden (Menge, Fotos, LN)"}], "teile": [{"profil": "einsatzleiter", "titel": "Mehrleistung melden (Menge, Fotos)", "frist_werktage": 1}, {"profil": "lnb", "titel": "LN der Mehrleistung", "frist_werktage": 1}]},
   {"nr": 2, "titel": "Nachträge erfassen und prüfen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Nachträge erfassen und prüfen"}], "profil": "projektmanager"},
   {"nr": 3, "titel": "Brücke Einsatzleitung–Rechnungswesen: LN und Nachweise der Mehrleistung beifügen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Brücke Einsatzleitung–Rechnungswesen: LN und Nachweise der Mehrleistung beifügen"}], "teile": [{"profil": "lnb", "titel": "LN und Nachweise beifügen", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Mehrleistung bestätigen", "frist_werktage": 2}]},
   {"nr": 4, "titel": "Nachtrag beim Kunden einreichen und der Geschäftsführung zur Entscheidung vorlegen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Nachtrag beim Kunden einreichen und der Geschäftsführung zur Entscheidung vorlegen"}], "profil": "projektmanager"},
   {"nr": 5, "titel": "Verfolgung Nachträge: Entscheidung nachhalten und abrechnen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Verfolgung Nachträge: Entscheidung nachhalten und abrechnen"}], "profil": "projektmanager"},
   {"nr": 6, "titel": "Ausgangsrechnungs-Tabelle pflegen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Ausgangsrechnungs-Tabelle pflegen"}], "profil": "lnb"},
   {"nr": 7, "titel": "Nachtragsrechnung in Lexoffice zuordnen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Nachtragsrechnung in Lexoffice zuordnen"}], "profil": "master"}
  ]},
  {"id": "nachweis_ablauf", "name": "Ablauf eines Nachweises: Erneuerung", "schritte": [
   {"nr": 1, "titel": "Ablauf von Nachweisen überwachen: Dokument beim Mitarbeiter anfordern", "kennung": [{"funktion_id": "verwaltung", "titel": "Ablauf von Nachweisen überwachen: Dokument beim Mitarbeiter anfordern"}], "profil": "verwaltung"},
   {"nr": 2, "titel": "Betroffene Schichten bis zur Erneuerung absichern", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Betroffene Schichten bis zur Erneuerung absichern"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Eingereichtes Dokument prüfen und freigeben", "kennung": [{"funktion_id": "verwaltung", "titel": "Eingereichtes Dokument prüfen und freigeben"}], "profil": "verwaltung"},
   {"nr": 4, "titel": "Nachweis für Audit und Ecota ablegen", "kennung": [{"funktion_id": "qm", "titel": "Nachweis für Audit und Ecota ablegen"}], "profil": "qm"}
  ]},
  {"id": "neue_baustelle", "name": "Neuer Auftrag: vom Angebot bis zum Baustellenstart (Ergänzung zur Kette)", "schritte": [
   {"nr": 1, "titel": "Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen"}], "teile": [{"profil": "projektmanager", "titel": "Angebot erstellen und Auftrag bestätigen", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Machbarkeit: Personal", "frist_werktage": 2}]},
   {"nr": 2, "titel": "Sicherungspläne erstellen und Baustelle koordinieren", "kennung": [{"funktion_id": "sicherung", "titel": "Sicherungspläne erstellen und Baustelle koordinieren"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Fahrzeugbedarf der neuen Baustelle decken", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugbedarf der neuen Baustelle decken"}], "profil": "fuhrpark"},
   {"nr": 4, "titel": "Unterkunftsbedarf der neuen Baustelle prüfen und Unterkünfte buchen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Unterkunftsbedarf der neuen Baustelle prüfen und Unterkünfte buchen"}], "profil": "unterkunft"},
   {"nr": 5, "titel": "Baustellencheckliste und Qualitätsvorgaben prüfen", "kennung": [{"funktion_id": "qm", "titel": "Baustellencheckliste und Qualitätsvorgaben prüfen"}], "profil": "qm"},
   {"nr": 6, "titel": "Baustellenstart bestätigen und Baustelle verfolgen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Baustellenstart bestätigen und Baustelle verfolgen"}], "profil": "einsatzleiter"},
   {"nr": 7, "titel": "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart", "kennung": [{"funktion_id": "ausschreibung_qm", "titel": "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart"}], "profil": "qm"}
  ]},
  {"id": "neueinstellung", "name": "Neueinstellung eines Mitarbeiters (Ergänzung zur Kette)", "schritte": [
   {"nr": 1, "titel": "Personalwesen: Vertrag erstellen", "kennung": [{"funktion_id": "personal_lohn", "titel": "Personalwesen: Vertrag erstellen"}], "profil": "lohn"},
   {"nr": 3, "titel": "PSA & Materialbestellung: PSA bestellen", "kennung": [{"funktion_id": "personal_lohn", "titel": "PSA & Materialbestellung: PSA bestellen"}], "profil": "verwaltung"},
   {"nr": 4, "titel": "PSA und Arbeitsmaterial ausgeben", "kennung": [{"funktion_id": "material_logistik", "titel": "PSA und Arbeitsmaterial ausgeben"}], "profil": "material"},
   {"nr": 5, "titel": "Unterkunft organisieren, falls nötig", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Unterkunft organisieren, falls nötig"}], "profil": "unterkunft"}
  ], "neu": [{"nach_nr": 5, "funktion_id": "buchhaltung", "titel": "Konto in der App einrichten", "frist_werktage": 2, "profil": "master"}]},
  {"id": "nichtkonformitaet", "name": "Nichtkonformität: Bewertung bis Abschluss", "schritte": [
   {"nr": 1, "titel": "Nichtkonformitäten bewerten und Maßnahmen festlegen", "kennung": [{"funktion_id": "qm", "titel": "Nichtkonformitäten bewerten und Maßnahmen festlegen"}], "profil": "qm"},
   {"nr": 2, "titel": "Maßnahme auf der Baustelle umsetzen und melden", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Maßnahme auf der Baustelle umsetzen und melden"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Baustellencheck: Wirksamkeit der Maßnahme prüfen", "kennung": [{"funktion_id": "sicherung", "titel": "Baustellencheck: Wirksamkeit der Maßnahme prüfen"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Nichtkonformität zum Abschluss vorlegen und dokumentieren", "kennung": [{"funktion_id": "qm", "titel": "Nichtkonformität zum Abschluss vorlegen und dokumentieren"}], "profil": "qm"},
   {"nr": 5, "titel": "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten", "kennung": [{"funktion_id": "ausschreibung_qm", "titel": "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten"}], "profil": "qm"}
  ]},
  {"id": "problem_baustelle", "name": "Problem auf der Baustelle (Meldung eines Mitarbeiters)", "schritte": [
   {"nr": 1, "titel": "Problemmeldung des Mitarbeiters aufnehmen und klären", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Problemmeldung des Mitarbeiters aufnehmen und klären"}], "teile": [{"profil": "teamleiter", "titel": "Meldung aufnehmen", "frist_werktage": 0}, {"profil": "einsatzleiter", "titel": "Problem klären", "frist_werktage": 0}]},
   {"nr": 2, "titel": "Baustelle koordinieren: vor Ort klären und Sicherung anpassen", "kennung": [{"funktion_id": "sicherung", "titel": "Baustelle koordinieren: vor Ort klären und Sicherung anpassen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Lösung umsetzen und dem Mitarbeiter antworten", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Lösung umsetzen und dem Mitarbeiter antworten"}], "profil": "einsatzleiter"}
  ]},
  {"id": "projekt_controlling", "name": "Projekt-Controlling: Budget, Soll/Ist und Rentabilität", "schritte": [
   {"nr": 1, "titel": "Projekt-Budget und Soll/Ist pflegen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Projekt-Budget und Soll/Ist pflegen"}], "profil": "projektmanager"},
   {"nr": 3, "titel": "Kosten- und Erlös-Zuordnung je Baustelle prüfen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Kosten- und Erlös-Zuordnung je Baustelle prüfen"}], "profil": "statistiker"},
   {"nr": 4, "titel": "Abweichungen Soll/Ist und mögliche Nachträge erkennen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Abweichungen Soll/Ist und mögliche Nachträge erkennen"}], "profil": "projektmanager"},
   {"nr": 5, "titel": "Statistik: Rentabilität an die Geschäftsführung berichten", "kennung": [{"funktion_id": "buchhaltung", "titel": "Statistik: Rentabilität an die Geschäftsführung berichten"}], "profil": "statistiker"}
  ]},
  {"id": "prozess_verbesserung", "name": "Prozess verbessern (App, Tabellen, Vorlagen)", "schritte": [
   {"nr": 1, "titel": "Prozessautomatisierung: Verbesserung beschreiben", "kennung": [{"funktion_id": "qm", "titel": "Prozessautomatisierung: Verbesserung beschreiben"}], "profil": "qm"},
   {"nr": 2, "titel": "Optimierung der App und der Excel-Tabellen umsetzen (Verwaltungs-Cockpit)", "kennung": [{"funktion_id": "buchhaltung", "titel": "Optimierung der App und der Excel-Tabellen umsetzen (Verwaltungs-Cockpit)"}], "profil": "master"},
   {"nr": 3, "titel": "QM-Freigabe der Vorlagen, neuen Ablauf einführen und alle Beteiligten schulen", "kennung": [{"funktion_id": "qm", "titel": "QM-Freigabe der Vorlagen, neuen Ablauf einführen und alle Beteiligten schulen"}], "profil": "qm"}
  ]},
  {"id": "qualitaet_baustelle", "name": "Qualitätsprüfung und Ecota-Nachweis", "schritte": [
   {"nr": 1, "titel": "Baustellencheck planen (Ecota, Nachhaltigkeit)", "kennung": [{"funktion_id": "qm", "titel": "Baustellencheck planen (Ecota, Nachhaltigkeit)"}], "profil": "qm"},
   {"nr": 2, "titel": "Baustellencheck mit der Baustellencheckliste durchführen", "kennung": [{"funktion_id": "sicherung", "titel": "Baustellencheck mit der Baustellencheckliste durchführen"}], "teile": [{"profil": "einsatzleiter", "titel": "Baustellencheck durchführen", "frist_werktage": 2}, {"profil": "qm", "titel": "Baustellencheck begleiten und auswerten", "frist_werktage": 2}]},
   {"nr": 3, "titel": "Mängel aus dem Baustellencheck beheben", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Mängel aus dem Baustellencheck beheben"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Schulungsnachweise der Mitarbeiter prüfen", "kennung": [{"funktion_id": "verwaltung", "titel": "Schulungsnachweise der Mitarbeiter prüfen"}], "profil": "verwaltung"},
   {"nr": 5, "titel": "Ergebnis dokumentieren und Ecota-Zertifikat pflegen", "kennung": [{"funktion_id": "qm", "titel": "Ergebnis dokumentieren und Ecota-Zertifikat pflegen"}], "profil": "qm"}
  ]},
  {"id": "rechnung_verfolgung", "name": "Offene Ausgangsrechnung: Verfolgung und Mahnung", "schritte": [
   {"nr": 1, "titel": "Verfolgung Ausgangsrechnungen: offene Posten feststellen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Verfolgung Ausgangsrechnungen: offene Posten feststellen"}], "profil": "master"},
   {"nr": 2, "titel": "Ansprechpartner: Kunden wegen der offenen Rechnung kontaktieren", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Ansprechpartner: Kunden wegen der offenen Rechnung kontaktieren"}], "profil": "projektmanager"},
   {"nr": 3, "titel": "Brücke Einsatzleitung–Rechnungswesen: fehlende LN oder Unterschrift nachreichen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Brücke Einsatzleitung–Rechnungswesen: fehlende LN oder Unterschrift nachreichen"}], "teile": [{"profil": "lnb", "titel": "Fehlende LN nachreichen", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Fehlende Unterschrift der Baustelle einholen", "frist_werktage": 2}]},
   {"nr": 4, "titel": "Zahlung erfassen oder Mahnung vorbereiten und berichten", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung erfassen oder Mahnung vorbereiten und berichten"}], "profil": "master"}
  ]},
  {"id": "schicht_tausch", "name": "Schicht-Tausch zwischen zwei Mitarbeitern", "schritte": [
   {"nr": 1, "titel": "Tausch prüfen (Qualifikation, Fahrzeug, Unterkunft) und im Plan umsetzen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Tausch prüfen (Qualifikation, Fahrzeug, Unterkunft) und im Plan umsetzen"}], "profil": "einsatzleiter"},
   {"nr": 2, "titel": "Fahrzeugzuordnung nach dem Tausch anpassen", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugzuordnung nach dem Tausch anpassen"}], "teile": [{"profil": "fuhrpark", "titel": "Fahrzeugzuordnung anpassen", "frist_werktage": 1}, {"profil": "fahrgemeinschaft", "titel": "Fahrgemeinschaft anpassen", "frist_werktage": 1}]},
   {"nr": 3, "titel": "Belegung der Unterkunft nach dem Tausch anpassen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Belegung der Unterkunft nach dem Tausch anpassen"}], "profil": "unterkunft"},
   {"nr": 4, "titel": "Schichtverfolgung und LN-Zuordnung nach dem Tausch anpassen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Schichtverfolgung und LN-Zuordnung nach dem Tausch anpassen"}], "profil": "lnb"}
  ]},
  {"id": "sicherungsplan", "name": "Sicherungsplan: Planung, Vier-Augen-Prüfung und Betra", "schritte": [
   {"nr": 3, "titel": "Betra-Antrag stellen und verfolgen", "kennung": [{"funktion_id": "sicherung", "titel": "Betra-Antrag stellen und verfolgen"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Einweisung der Mitarbeiter für die Baustelle vorbereiten", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Einweisung der Mitarbeiter für die Baustelle vorbereiten"}, {"funktion_id": "sicherung", "titel": "Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten"}], "profil": "einsatzleiter"},
   {"nr": 5, "titel": "Geprüften Sicherungsplan im Nachweis-Paket ablegen", "kennung": [{"funktion_id": "qm", "titel": "Geprüften Sicherungsplan im Nachweis-Paket ablegen"}], "profil": "qm"}
  ]},
  {"id": "storno_ausgangsrechnung", "name": "Storno einer Ausgangsrechnung", "schritte": [
   {"nr": 1, "titel": "Storno prüfen und erstellen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Storno prüfen und erstellen"}], "profil": "projektmanager"},
   {"nr": 2, "titel": "Bearbeitung Storno in der Ausgangsrechnungs-Tabelle", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Bearbeitung Storno in der Ausgangsrechnungs-Tabelle"}], "profil": "lnb"},
   {"nr": 3, "titel": "LN und Einsatztabelle anpassen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "LN und Einsatztabelle anpassen"}], "teile": [{"profil": "lnb", "titel": "LN anpassen", "frist_werktage": 1}, {"profil": "einsatzleiter", "titel": "Einsatztabelle anpassen", "frist_werktage": 1}]},
   {"nr": 4, "titel": "Korrigierte Rechnung vorbereiten, schreiben und in der Ausgangsrechnungs-Tabelle eintragen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Korrigierte Rechnung vorbereiten, schreiben und in der Ausgangsrechnungs-Tabelle eintragen"}], "teile": [{"profil": "lnb", "titel": "Rechnung vorbereiten: LN und Ausgangsrechnungs-Tabelle", "frist_werktage": 2}, {"profil": "projektmanager", "titel": "Rechnung schreiben und prüfen", "frist_werktage": 2}]},
   {"nr": 5, "titel": "Storno in Lexoffice zuordnen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Storno in Lexoffice zuordnen"}], "profil": "master"},
   {"nr": 6, "titel": "Steuerberater informieren", "kennung": [{"funktion_id": "steuer", "titel": "Steuerberater informieren"}], "profil": "verwaltung"}
  ]},
  {"id": "strafzettel", "name": "Strafzettel bearbeiten", "schritte": [
   {"nr": 1, "titel": "Strafzettelbrief scannen und erfassen", "kennung": [{"funktion_id": "verwaltung", "titel": "Strafzettelbrief scannen und erfassen"}], "profil": "verwaltung"},
   {"nr": 2, "titel": "Fahrer zur Tatzeit aus Zuordnung und Protokollen ermitteln", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrer zur Tatzeit aus Zuordnung und Protokollen ermitteln"}], "profil": "fuhrpark"},
   {"nr": 3, "titel": "Fahrer am Tattag in der Einsatztabelle bestätigen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrer am Tattag in der Einsatztabelle bestätigen"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Anhörungsbogen beantworten", "kennung": [{"funktion_id": "verwaltung", "titel": "Anhörungsbogen beantworten"}], "profil": "verwaltung"},
   {"nr": 5, "titel": "Lohnabzüge prüfen: Bußgeld erstatten oder abziehen", "kennung": [{"funktion_id": "personal_lohn", "titel": "Lohnabzüge prüfen: Bußgeld erstatten oder abziehen"}], "profil": "lohn"},
   {"nr": 6, "titel": "Zahlung erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung erfassen"}], "profil": "master"}
  ]},
  {"id": "tank_beleg_fehlt", "name": "Tankbeleg fehlt: Rückfrage, Belegverlust und Rückzahlung", "schritte": [
   {"nr": 1, "titel": "Fehlenden Tankbeleg beim Mitarbeiter anmahnen", "kennung": [{"funktion_id": "tank_ln", "titel": "Fehlenden Tankbeleg beim Mitarbeiter anmahnen"}], "profil": "kraftstoff"},
   {"nr": 2, "titel": "Fahrten und Einsatz am Tanktag bestätigen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrten und Einsatz am Tanktag bestätigen"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Lohnabzüge prüfen: vorgeschlagenen Tank-Abzug entscheiden", "kennung": [{"funktion_id": "personal_lohn", "titel": "Lohnabzüge prüfen: vorgeschlagenen Tank-Abzug entscheiden"}], "profil": "lohn"},
   {"nr": 5, "titel": "Rückzahlung oder Abzug in der Kontoführung abgleichen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Rückzahlung oder Abzug in der Kontoführung abgleichen"}], "profil": "master"}
  ]},
  {"id": "tank_kontrolle", "name": "Monatliche Tankkontrolle: Verbrauch und Fahrtkosten", "schritte": [
   {"nr": 1, "titel": "Tankverlauf und Verbrauch je Fahrzeug kontrollieren", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankverlauf und Verbrauch je Fahrzeug kontrollieren"}], "profil": "kraftstoff"},
   {"nr": 2, "titel": "Kilometerstände der Übergabeprotokolle abgleichen", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Kilometerstände der Übergabeprotokolle abgleichen"}, {"funktion_id": "tank_ln", "titel": "Tankverlauf prüfen und freigeben: Kilometerstände der Übergabeprotokolle abgleichen"}], "teile": [{"profil": "kraftstoff", "titel": "Tankverlauf prüfen", "frist_werktage": 2}, {"profil": "fuhrpark", "titel": "Kilometerstände der Übergabeprotokolle liefern", "frist_werktage": 2}]},
   {"nr": 3, "titel": "Tankgeld oder Unterkunft: Fahrtkosten mit der Einsatzleitung abwägen", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankgeld oder Unterkunft: Fahrtkosten mit der Einsatzleitung abwägen"}], "teile": [{"profil": "kraftstoff", "titel": "Tankgeld oder Unterkunft: Tankkosten", "frist_werktage": 2}, {"profil": "unterkunft", "titel": "Tankgeld oder Unterkunft: Unterkunftskosten", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Tankgeld oder Unterkunft: Entscheidung für den Einsatz", "frist_werktage": 2}]},
   {"nr": 4, "titel": "Einsatzplanung nach den Fahrtkosten anpassen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Einsatzplanung nach den Fahrtkosten anpassen"}], "profil": "einsatzleiter"},
   {"nr": 5, "titel": "Statistik: Tankkosten je Baustelle prüfen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Statistik: Tankkosten je Baustelle prüfen"}], "profil": "statistiker"}
  ]},
  {"id": "tankbeleg", "name": "Tankanfrage eines Mitarbeiters bis zur Buchung", "schritte": [
   {"nr": 1, "titel": "Tankanfragen der Mitarbeiter prüfen und freigeben", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankanfragen der Mitarbeiter prüfen und freigeben"}], "profil": "kraftstoff"},
   {"nr": 2, "titel": "Tankbeleg prüfen (Betrag, OCR, Doppelbeleg) und für Lexoffice bereitstellen", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankbeleg prüfen (Betrag, OCR, Doppelbeleg) und für Lexoffice bereitstellen"}], "profil": "kraftstoff"},
   {"nr": 3, "titel": "Tankrechnung in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Tankrechnung in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 4, "titel": "Kontoführung: Zahlung abgleichen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Kontoführung: Zahlung abgleichen"}], "profil": "master"}
  ]},
  {"id": "unterkunft", "name": "Unterkunft für eine Baustelle", "schritte": [
   {"nr": 1, "titel": "Bedarf melden: Baustelle, Zeitraum, Anzahl Personen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Bedarf melden: Baustelle, Zeitraum, Anzahl Personen"}], "profil": "einsatzleiter"},
   {"nr": 2, "titel": "Tankgeld oder Unterkunft: Fahrtkosten abwägen", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankgeld oder Unterkunft: Fahrtkosten abwägen"}], "teile": [{"profil": "kraftstoff", "titel": "Tankgeld oder Unterkunft: Fahrtkosten", "frist_werktage": 1}, {"profil": "unterkunft", "titel": "Tankgeld oder Unterkunft: Unterkunftskosten", "frist_werktage": 1}]},
   {"nr": 3, "titel": "Unterkünfte suchen und buchen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Unterkünfte suchen und buchen"}], "profil": "unterkunft"},
   {"nr": 4, "titel": "Mietverträge, Kaution und Unterlagen ablegen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Mietverträge, Kaution und Unterlagen ablegen"}], "profil": "unterkunft"},
   {"nr": 5, "titel": "Mitarbeiter einer Unterkunft zuweisen (Belegung)", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Mitarbeiter einer Unterkunft zuweisen (Belegung)"}], "profil": "unterkunft"},
   {"nr": 6, "titel": "Mitarbeitern die Unterkunft mitteilen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Mitarbeitern die Unterkunft mitteilen"}, {"funktion_id": "rechnung_unterkunft", "titel": "Mitarbeiter einer Unterkunft zuweisen (Belegung): Mitarbeitern die Unterkunft mitteilen"}], "profil": "unterkunft"},
   {"nr": 7, "titel": "Rechnung der Unterkunft in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Rechnung der Unterkunft in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 8, "titel": "Zahlung erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Zahlung erfassen"}], "profil": "master"}
  ]},
  {"id": "unterkunft_auszug", "name": "Auszug aus einer Unterkunft und Kündigung", "schritte": [
   {"nr": 1, "titel": "Belegung beenden, Auszug terminieren und Leerstand prüfen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Belegung beenden, Auszug terminieren und Leerstand prüfen"}], "profil": "unterkunft"},
   {"nr": 2, "titel": "Auszug, Schlüssel und Schäden abwickeln", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Auszug, Schlüssel und Schäden abwickeln"}], "profil": "unterkunft"},
   {"nr": 3, "titel": "Unterkunft: Kündigung des Mietvertrags und Rückzahlung der Kaution", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Unterkunft: Kündigung des Mietvertrags und Rückzahlung der Kaution"}], "profil": "unterkunft"},
   {"nr": 4, "titel": "Schlussrechnung der Unterkunft in Lexoffice zuordnen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Schlussrechnung der Unterkunft in Lexoffice zuordnen"}], "profil": "verwaltung"},
   {"nr": 5, "titel": "Kaution und Zahlungen in der Kontoführung abgleichen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Kaution und Zahlungen in der Kontoführung abgleichen"}], "profil": "master"}
  ]},
  {"id": "unterkunft_einzug", "name": "Einzug eines Mitarbeiters in eine Unterkunft", "schritte": [
   {"nr": 1, "titel": "Freies Bett suchen und Mitarbeiter zuweisen (Belegung)", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Freies Bett suchen und Mitarbeiter zuweisen (Belegung)"}], "profil": "unterkunft"},
   {"nr": 2, "titel": "Adresse, Schlüssel und Hausregeln an den Mitarbeiter senden", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Adresse, Schlüssel und Hausregeln an den Mitarbeiter senden"}], "profil": "unterkunft"},
   {"nr": 3, "titel": "Fahrgemeinschaft ab der Unterkunft einteilen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Fahrgemeinschaft ab der Unterkunft einteilen"}, {"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: Fahrgemeinschaft ab der Unterkunft einteilen"}], "teile": [{"profil": "fahrgemeinschaft", "titel": "Fahrgemeinschaft ab der Unterkunft einteilen", "frist_werktage": 1}, {"profil": "fuhrpark", "titel": "Fahrzeug zuordnen", "frist_werktage": 1}]}
  ]},
  {"id": "unterkunft_problem", "name": "Problem in der Unterkunft (Meldung eines Mitarbeiters)", "schritte": [
   {"nr": 1, "titel": "Probleme in der Unterkunft bearbeiten: Meldung übernehmen und mit dem Vermieter klären", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Probleme in der Unterkunft bearbeiten: Meldung übernehmen und mit dem Vermieter klären"}], "profil": "unterkunft"},
   {"nr": 2, "titel": "Einsatz der betroffenen Mitarbeiter prüfen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Einsatz der betroffenen Mitarbeiter prüfen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Schaden oder Mangel dokumentieren", "kennung": [{"funktion_id": "verwaltung", "titel": "Schaden oder Mangel dokumentieren"}], "profil": "verwaltung"},
   {"nr": 4, "titel": "Problem erledigen und dem Mitarbeiter antworten", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Problem erledigen und dem Mitarbeiter antworten"}], "profil": "unterkunft"},
   {"nr": 5, "titel": "Lohnabzüge prüfen: Kostenbeteiligung bei verursachtem Schaden", "kennung": [{"funktion_id": "personal_lohn", "titel": "Lohnabzüge prüfen: Kostenbeteiligung bei verursachtem Schaden"}], "profil": "lohn"}
  ]},
  {"id": "unterweisung_schulung", "name": "Unterweisung und Schulung", "schritte": [
   {"nr": 1, "titel": "Schulungsbedarf feststellen (Ecota, Nachhaltigkeit)", "kennung": [{"funktion_id": "qm", "titel": "Schulungsbedarf feststellen (Ecota, Nachhaltigkeit)"}], "profil": "qm"},
   {"nr": 2, "titel": "Unterweisungen und Schulungen planen und ankündigen", "kennung": [{"funktion_id": "verwaltung", "titel": "Unterweisungen und Schulungen planen und ankündigen"}], "profil": "verwaltung"},
   {"nr": 3, "titel": "Teilnehmer in der Einsatzplanung freistellen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Teilnehmer in der Einsatzplanung freistellen"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Teilnahme und Zertifikat in der Personalakte ablegen", "kennung": [{"funktion_id": "verwaltung", "titel": "Teilnahme und Zertifikat in der Personalakte ablegen"}], "profil": "verwaltung"},
   {"nr": 5, "titel": "Wirksamkeit dokumentieren und Ecota-Nachweis pflegen", "kennung": [{"funktion_id": "qm", "titel": "Wirksamkeit dokumentieren und Ecota-Nachweis pflegen"}], "profil": "qm"}
  ]},
  {"id": "urlaub_antrag", "name": "Urlaubsantrag eines Mitarbeiters", "schritte": [
   {"nr": 1, "titel": "Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen", "kennung": [{"funktion_id": "verwaltung", "titel": "Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen"}], "teile": [{"profil": "verwaltung", "titel": "Urlaubsantrag prüfen und zur Entscheidung vorlegen", "frist_werktage": 1}, {"profil": "teamleiter", "titel": "Urlaubsantrag prüfen (Teamleitung)", "frist_werktage": 1}]},
   {"nr": 2, "titel": "Urlaub mit dem Wochenplan abgleichen und Ersatz einplanen", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Urlaub mit dem Wochenplan abgleichen und Ersatz einplanen"}], "profil": "einsatzleiter"},
   {"nr": 3, "titel": "Entscheidung im Antrag eintragen und den Mitarbeiter informieren", "kennung": [{"funktion_id": "verwaltung", "titel": "Entscheidung im Antrag eintragen und den Mitarbeiter informieren"}], "teile": [{"profil": "verwaltung", "titel": "Entscheidung im Antrag eintragen", "frist_werktage": 1}, {"profil": "teamleiter", "titel": "Mitarbeiter über die Entscheidung informieren", "frist_werktage": 1}]},
   {"nr": 4, "titel": "Urlaub für die Lohnabrechnung vermerken", "kennung": [{"funktion_id": "personal_lohn", "titel": "Urlaub für die Lohnabrechnung vermerken"}], "profil": "lohn"}
  ]},
  {"id": "ust_bwa", "name": "Monatliche Umsatzsteuer und BWA", "schritte": [
   {"nr": 1, "titel": "Tankbelege des Monats für Lexoffice bereitstellen", "kennung": [{"funktion_id": "tank_ln", "titel": "Tankbelege des Monats für Lexoffice bereitstellen"}], "profil": "kraftstoff"},
   {"nr": 2, "titel": "Eingangsrechnungen des Monats vollständig zuordnen und Umsatzsteuer-Voranmeldung vorprüfen", "kennung": [{"funktion_id": "bilanz_eingang", "titel": "Eingangsrechnungen des Monats vollständig zuordnen und Umsatzsteuer-Voranmeldung vorprüfen"}], "profil": "verwaltung"},
   {"nr": 3, "titel": "Ausgangsrechnungen des Monats in Lexoffice zuordnen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Ausgangsrechnungen des Monats in Lexoffice zuordnen"}], "profil": "master"},
   {"nr": 4, "titel": "Prüfung der Umsatzsteuer-Voranmeldung und BWA anfordern", "kennung": [{"funktion_id": "steuer", "titel": "Prüfung der Umsatzsteuer-Voranmeldung und BWA anfordern"}], "profil": "verwaltung"}
  ]},
  {"id": "vorschuss", "name": "Vorschussantrag eines Mitarbeiters", "schritte": [
   {"nr": 1, "titel": "Vorschussanträge bearbeiten: prüfen und entscheiden", "kennung": [{"funktion_id": "personal_lohn", "titel": "Vorschussanträge bearbeiten: prüfen und entscheiden"}], "profil": "lohn"},
   {"nr": 2, "titel": "Kontoführung: Vorschuss auszahlen und erfassen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Kontoführung: Vorschuss auszahlen und erfassen"}], "profil": "master"},
   {"nr": 3, "titel": "Vorschuss in der Lohnabrechnung verrechnen", "kennung": [{"funktion_id": "personal_lohn", "titel": "Vorschuss in der Lohnabrechnung verrechnen"}], "profil": "lohn"}
  ]},
  {"id": "wochenplan_bestaetigung", "name": "Wochenplan senden und Bestätigungen der Mitarbeiter", "schritte": [
   {"nr": 1, "titel": "Wochenplan senden und Bestätigungen nachhalten (Absagen, offene Antworten)", "kennung": [{"funktion_id": "einsatzleitung", "titel": "Wochenplan senden und Bestätigungen nachhalten (Absagen, offene Antworten)"}], "profil": "einsatzleiter"},
   {"nr": 2, "titel": "Fahrzeugbedarf aus dem Wochenplan decken (Spalte Auto)", "kennung": [{"funktion_id": "fuhrpark_uebergabe", "titel": "Fahrzeugbedarf aus dem Wochenplan decken (Spalte Auto)"}], "teile": [{"profil": "fuhrpark", "titel": "Fahrzeugbedarf decken", "frist_werktage": 1}, {"profil": "fahrgemeinschaft", "titel": "Fahrgemeinschaften einteilen", "frist_werktage": 1}]},
   {"nr": 3, "titel": "Unterkunftsbedarf aus dem Wochenplan prüfen und Mitarbeiter zuweisen", "kennung": [{"funktion_id": "rechnung_unterkunft", "titel": "Unterkunftsbedarf aus dem Wochenplan prüfen und Mitarbeiter zuweisen"}], "profil": "unterkunft"},
   {"nr": 4, "titel": "Materialvorbereitung der Woche je Baustelle", "kennung": [{"funktion_id": "lager_fuhrpark", "titel": "Materialvorbereitung der Woche je Baustelle"}, {"funktion_id": "material_logistik", "titel": "Materialvorbereitung der Woche je Baustelle"}], "profil": "material"},
   {"nr": 5, "titel": "Schichtverfolgung: jeden Morgen Anruf und Ankunft prüfen", "kennung": [{"funktion_id": "ln_ausgang", "titel": "Schichtverfolgung: jeden Morgen Anruf und Ankunft prüfen"}], "profil": "lnb"}
  ]},
  {"id": "ausschreibung_angebot", "name": "Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe", "schritte": [
   {"nr": 1, "titel": "Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen", "kennung": [{"funktion_id": "ausschreibung_qm", "titel": "Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen"}], "profil": "projektmanager"},
   {"nr": 2, "titel": "Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)"}], "teile": [{"profil": "projektmanager", "titel": "Machbarkeit: Zeitraum und Kalkulation", "frist_werktage": 3}, {"profil": "einsatzleiter", "titel": "Machbarkeit: Personal", "frist_werktage": 3}, {"profil": "fuhrpark", "titel": "Machbarkeit: Fahrzeuge", "frist_werktage": 3}]},
   {"nr": 3, "titel": "Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren", "kennung": [{"funktion_id": "sicherung", "titel": "Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren"}], "profil": "einsatzleiter"},
   {"nr": 4, "titel": "Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen"}], "profil": "projektmanager"},
   {"nr": 5, "titel": "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen", "kennung": [{"funktion_id": "ausschreibung_qm", "titel": "Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen"}], "profil": "qm"},
   {"nr": 6, "titel": "Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben", "kennung": [{"funktion_id": "ausschreibung_qm", "titel": "Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben"}], "profil": "projektmanager"}
  ]},
  {"id": "qm_jahresbewertung", "name": "QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen", "schritte": [
   {"nr": 1, "titel": "Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)", "kennung": [{"funktion_id": "ausschreibung_qm", "titel": "Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)"}], "profil": "qm"},
   {"nr": 2, "titel": "Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern", "kennung": [{"funktion_id": "qm", "titel": "Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern"}], "profil": "qm"},
   {"nr": 3, "titel": "Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen", "kennung": [{"funktion_id": "ausschreibung_qm", "titel": "Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen"}], "profil": "qm"},
   {"nr": 4, "titel": "QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren", "kennung": [{"funktion_id": "qm", "titel": "QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren"}], "profil": "qm"}
  ]},
  {"id": "steuer_finanzamt", "name": "Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung", "schritte": [
   {"nr": 1, "titel": "Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen"}], "profil": "projektmanager"},
   {"nr": 2, "titel": "Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen"}], "profil": "master"},
   {"nr": 3, "titel": "Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF"}], "profil": "projektmanager"},
   {"nr": 4, "titel": "Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)"}], "profil": "projektmanager"},
   {"nr": 5, "titel": "Kontoführung: Steuerzahlung erfassen und abgleichen", "kennung": [{"funktion_id": "buchhaltung", "titel": "Kontoführung: Steuerzahlung erfassen und abgleichen"}], "profil": "master"}
  ]},
  {"id": "altfall_klaerung", "name": "Altfall: Klärung eines offenen Altfalls", "schritte": [
   {"nr": 1, "titel": "Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären"}], "profil": "projektmanager"},
   {"nr": 2, "titel": "Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen"}], "profil": "projektmanager"},
   {"nr": 3, "titel": "Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen"}], "profil": "projektmanager"}
  ]},
  {"id": "projekt_wochenstatus", "name": "Großprojekt: Wochenstand und Steuerung", "schritte": [
   {"nr": 1, "titel": "Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)"}], "teile": [{"profil": "projektmanager", "titel": "Wochenstand erheben", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Termine und Mengen der Baustelle liefern", "frist_werktage": 2}]},
   {"nr": 2, "titel": "Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern", "kennung": [{"funktion_id": "rechnungswesen", "titel": "Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern"}], "profil": "projektmanager"},
   {"nr": 3, "titel": "Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen", "kennung": [{"funktion_id": "projekt_altlasten_steuer", "titel": "Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen"}], "profil": "projektmanager"}
  ]}
 ],
 "nicht_anwendbar": [
  {"id": "schritt:abwesenheit_ersatz#1", "ablauf_id": "abwesenheit_ersatz", "nr": 1, "titel": "Krankmeldung des Mitarbeiters erfassen und AU-Bescheinigung anfordern", "vorschlag": "TL + VW + EL", "teile": [{"profil": "teamleiter", "titel": "Krankmeldung aufnehmen", "frist_werktage": 1}, {"profil": "verwaltung", "titel": "Krankmeldung erfassen und AU anfordern", "frist_werktage": 1}, {"profil": "einsatzleiter", "titel": "Ersatz einplanen", "frist_werktage": 1}], "grund": "lohn", "text": "Lohn-Schritt: Teamleiter, Verwaltung, Einsatzleitung stehen nicht auf der festen Liste der Lohn-Wache — was zum Lohn geht, bleibt beim Lohn."},
  {"id": "schritt:austritt#1", "ablauf_id": "austritt", "nr": 1, "titel": "Personalwesen: Kündigung und Austrittsdatum erfassen", "vorschlag": "LB + VW", "teile": [{"profil": "lohn", "titel": "Kündigung und Austrittsdatum erfassen", "frist_werktage": 2}, {"profil": "verwaltung", "titel": "Personalakte", "frist_werktage": 2}], "grund": "lohn", "text": "Lohn-Schritt: Verwaltung steht nicht auf der festen Liste der Lohn-Wache — was zum Lohn geht, bleibt beim Lohn."},
  {"id": "schritt:austritt#7", "ablauf_id": "austritt", "nr": 7, "titel": "Austritt: Sozialversicherung abmelden und Personalakte archivieren", "vorschlag": "VW", "profil": "verwaltung", "grund": "lohn", "text": "Lohn-Schritt: Verwaltung steht nicht auf der festen Liste der Lohn-Wache — was zum Lohn geht, bleibt beim Lohn."},
  {"id": "schritt:monatsabschluss_lohn#1", "ablauf_id": "monatsabschluss_lohn", "nr": 1, "titel": "Einsatztabelle des Monats abschließen", "vorschlag": "LB + EL + LN", "teile": [{"profil": "lohn", "titel": "Einsätze und Ist-Stunden prüfen und abschließen", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Baustellen-Einträge des Monats vollständig", "frist_werktage": 2}, {"profil": "lnb", "titel": "LN-Eingang im Monat eingetragen", "frist_werktage": 2}], "grund": "lohn", "text": "Lohn-Schritt: Einsatzleitung, LN-Management stehen nicht auf der festen Liste der Lohn-Wache — was zum Lohn geht, bleibt beim Lohn."},
  {"id": "schritt:neueinstellung#2", "ablauf_id": "neueinstellung", "nr": 2, "titel": "Stammdaten anlegen und Sozialversicherung anmelden", "vorschlag": "VW", "profil": "verwaltung", "grund": "lohn", "text": "Lohn-Schritt: Verwaltung steht nicht auf der festen Liste der Lohn-Wache — was zum Lohn geht, bleibt beim Lohn."},
  {"id": "schritt:projekt_controlling#2", "ablauf_id": "projekt_controlling", "nr": 2, "titel": "Ist-Stunden und Einsätze je Projekt bestätigen", "vorschlag": "LB + EL", "teile": [{"profil": "lohn", "titel": "Ist-Stunden je Projekt", "frist_werktage": 2}, {"profil": "einsatzleiter", "titel": "Einsätze je Projekt", "frist_werktage": 2}], "grund": "lohn", "text": "Lohn-Schritt: Einsatzleitung steht nicht auf der festen Liste der Lohn-Wache — was zum Lohn geht, bleibt beim Lohn."},
  {"id": "schritt:sicherungsplan#1", "ablauf_id": "sicherungsplan", "nr": 1, "titel": "Sicherungspläne erstellen und das Dossier zur Prüfung geben", "vorschlag": "EL", "profil": "einsatzleiter", "grund": "vier_augen", "text": "Vier-Augen-Prüfung: ein Profil kann „eine andere Person als Schritt 1“ nicht ausdrücken — Schritt 1 und 2 bleiben bei ihren Funktionen."},
  {"id": "schritt:sicherungsplan#2", "ablauf_id": "sicherungsplan", "nr": 2, "titel": "Planprüfung der Sicherungspläne (Vier-Augen)", "vorschlag": "EL", "profil": "einsatzleiter", "grund": "vier_augen", "text": "Vier-Augen-Prüfung: ein Profil kann „eine andere Person als Schritt 1“ nicht ausdrücken — Schritt 1 und 2 bleiben bei ihren Funktionen."},
  {"id": "schritt:tank_beleg_fehlt#3", "ablauf_id": "tank_beleg_fehlt", "nr": 3, "titel": "Belegverlust erfassen oder Rückzahlung und Lohnabzug vorschlagen", "vorschlag": "KS", "profil": "kraftstoff", "grund": "lohn", "text": "Lohn-Schritt: Kraftstoff steht nicht auf der festen Liste der Lohn-Wache — was zum Lohn geht, bleibt beim Lohn."}
 ],
 "hinweise": [
  {"id": "hinweis:material_verlust_schutz", "ablauf_id": "material_verlust", "nr": 5, "titel": "Materialbestellung für den Ersatz auslösen", "text": "Tableau v2: Material nicht erhalten · 5 → Materialwirtschaft, mit der Notiz „heute QM, Schutz Lohn → Schutz Geld“. Diese Verteilung setzt nur das Profil; die Einstufung (Schutzklasse) des Schritts ändert sie nicht — das bleibt eine Entscheidung im Cockpit (Einstufung)."},
  {"id": "hinweis:sicherungsplan_nicht_blockierend", "ablauf_id": "neue_baustelle", "nr": 2, "titel": "Sicherungspläne erstellen und Baustelle koordinieren", "text": "Tableau v2: „Sicherungsplan blockiert die Planung nicht“ — das ist eine Abhängigkeit der Kette, kein Profil. Diese Verteilung setzt nur das Profil EL (neue_baustelle#2, sicherungsplan#3–4) ; die Abhängigkeit selbst ändert sie nicht."}
 ]
}$liste$::jsonb;
$$;
revoke all on function public.netz_profil_verteilung_liste() from public, anon, authenticated;
grant execute on function public.netz_profil_verteilung_liste() to service_role;

-- ③ L'ÉTAT VIVANT de chaque élément (UN SEUL juge pour lire et pour écrire). Les champs « _… » ne sortent jamais vers le
--   client (netz_profil_verteilung_lesen les retire) ; ils entrent dans l'empreinte « stand ».
create or replace function public.netz_profil_verteilung_zustand()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c jsonb := public.netz_profil_verteilung_liste();
  b jsonb;
  e jsonb;
  s jsonb;
  a public.tagesbericht_ablaeufe;
  v_out jsonb := '[]'::jsonb;
  v_ziel jsonb;
  v_vorher jsonb;
  v_zu text;
  v_gr text;
  v_n int;
  v_ok boolean;
  v_id text;
  v_neu jsonb;
begin
  for b in select x from jsonb_array_elements(c -> 'ablaeufe') with ordinality t(x, o) order by o loop
    select * into a from public.tagesbericht_ablaeufe x where x.id = b ->> 'id';
    -- les étapes : reconnues par leur identité (fonction + titre), jamais par leur place
    for e in select x from jsonb_array_elements(b -> 'schritte') with ordinality t(x, o) order by o loop
      v_zu := null; v_gr := null; s := null; v_n := 0;
      v_id := 'schritt:' || (b ->> 'id') || '#' || (e ->> 'nr');
      v_ziel := case when e ? 'teile' then jsonb_build_object('teile', e -> 'teile') else jsonb_build_object('profil', e -> 'profil') end;
      if a.id is not null and jsonb_typeof(a.schritte) = 'array' then
        select count(*)::int, (array_agg(x order by o))[1] into v_n, s
          from jsonb_array_elements(a.schritte) with ordinality q(x, o)
         where exists (select 1 from jsonb_array_elements(e -> 'kennung') k
                        where k ->> 'funktion_id' = x ->> 'funktion_id' and k ->> 'titel' = btrim(coalesce(x ->> 'titel', '')));
      end if;
      v_vorher := case when s is null then null
                       else jsonb_strip_nulls(jsonb_build_object('profil', s -> 'profil', 'teile', s -> 'teile')) end;
      if a.id is null or a.archiviert_am is not null then
        v_zu := 'nicht_anwendbar'; v_gr := 'ablauf_fehlt';
      elsif v_n = 0 then
        v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
      elsif v_n > 1 then
        v_zu := 'nicht_anwendbar'; v_gr := 'mehrdeutig'; s := null; v_vorher := null;
      elsif v_vorher = v_ziel then
        v_zu := 'schon';
      elsif v_vorher <> '{}'::jsonb then
        v_zu := 'nicht_anwendbar'; v_gr := 'belegt';
      else
        -- garde Lohn du lot 2, par identité : « was zum Lohn geht, bleibt beim Lohn »
        v_ok := true;
        if public.netz_teile_lohn_schritt(a.id, (s ->> 'nr')::int, s) then
          if v_ziel ? 'profil' then
            v_ok := (v_ziel ->> 'profil') = 'lohn' or public.netz_teile_lohn_darf(a.id, s, v_ziel ->> 'profil', false);
          else
            v_ok := not exists (select 1 from jsonb_array_elements(v_ziel -> 'teile') t
                                 where not ((t ->> 'profil') = 'lohn' or public.netz_teile_lohn_darf(a.id, s, t ->> 'profil', true)));
          end if;
        end if;
        if not v_ok then
          v_zu := 'gesperrt'; v_gr := 'lohn';
        elsif not public.netz_profil_empfang_an() then
          v_zu := 'nicht_anwendbar'; v_gr := 'profil_aus';
        elsif v_ziel ? 'teile' and not public.netz_teile_an() then
          v_zu := 'nicht_anwendbar'; v_gr := 'teile_aus';
        else
          v_zu := 'anwendbar';
        end if;
      end if;
      v_out := v_out || jsonb_build_array(jsonb_build_object('id', v_id, 'art', 'schritt', 'ablauf_id', b ->> 'id',
        'ablauf_name', coalesce(a.name, b ->> 'name'), 'nr', coalesce((s ->> 'nr')::int, (e ->> 'nr')::int),
        'titel', coalesce(s ->> 'titel', e ->> 'titel'), 'vorher', v_vorher, 'nachher', v_ziel, 'zustand', v_zu, 'grund', v_gr,
        '_nr', (s ->> 'nr')::int, '_av', a.version));
    end loop;
    -- l'étape NEUVE (décision du 07.12 : Neueinstellung + « Konto in der App einrichten » → Administrator), ajoutée à la fin
    for e in select x from jsonb_array_elements(coalesce(b -> 'neu', '[]'::jsonb)) with ordinality t(x, o) order by o loop
      v_zu := null; v_gr := null;
      v_id := 'neu:' || (b ->> 'id') || '#' || ((e ->> 'nach_nr')::int + 1);
      v_ziel := jsonb_build_object('profil', e -> 'profil');
      v_neu := jsonb_build_object('funktion_id', e ->> 'funktion_id', 'titel', e ->> 'titel',
        'frist_werktage', (e ->> 'frist_werktage')::int, 'profil', e ->> 'profil');
      select count(*)::int into v_n from jsonb_array_elements(coalesce(a.schritte, '[]'::jsonb)) x
       where x ->> 'funktion_id' = e ->> 'funktion_id' and btrim(coalesce(x ->> 'titel', '')) = e ->> 'titel';
      if a.id is null or a.archiviert_am is not null then
        v_zu := 'nicht_anwendbar'; v_gr := 'ablauf_fehlt';
      elsif v_n > 0 then
        if exists (select 1 from jsonb_array_elements(a.schritte) x
                    where x ->> 'funktion_id' = e ->> 'funktion_id' and btrim(coalesce(x ->> 'titel', '')) = e ->> 'titel'
                      and x ->> 'profil' = e ->> 'profil' and not (x ? 'teile')) then
          v_zu := 'schon';
        else
          v_zu := 'nicht_anwendbar'; v_gr := 'belegt';
        end if;
      elsif jsonb_array_length(a.schritte) <> (e ->> 'nach_nr')::int then
        v_zu := 'nicht_anwendbar'; v_gr := 'geaendert';
      elsif not exists (select 1 from public.tagesbericht_funktionen f where f.id = e ->> 'funktion_id' and f.archiviert_am is null) then
        v_zu := 'nicht_anwendbar'; v_gr := 'ziel_fehlt';
      elsif not public.netz_profil_empfang_an() then
        v_zu := 'nicht_anwendbar'; v_gr := 'profil_aus';
      else
        v_zu := 'anwendbar';
      end if;
      v_out := v_out || jsonb_build_array(jsonb_build_object('id', v_id, 'art', 'neu', 'ablauf_id', b ->> 'id',
        'ablauf_name', coalesce(a.name, b ->> 'name'), 'nr', (e ->> 'nach_nr')::int + 1, 'titel', e ->> 'titel',
        'vorher', null, 'nachher', v_ziel, 'zustand', v_zu, 'grund', v_gr, '_schritt', v_neu, '_av', a.version));
    end loop;
  end loop;
  return jsonb_build_object('elemente', v_out,
    '_version', coalesce((select max(v.version) from public.netz_profil_verteilung_versionen v), 0));
end;
$$;
revoke all on function public.netz_profil_verteilung_zustand() from public, anon, authenticated;
grant execute on function public.netz_profil_verteilung_zustand() to service_role;

-- ④ L'IMAGE des Abläufe touchés (« vorher », « nachher », contrôle de « Zurücknehmen ») : nom, étapes, archivé.
create or replace function public.netz_profil_verteilung_abbild(p_ids jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select jsonb_object_agg(x, (select jsonb_build_object('name', a.name, 'schritte', a.schritte,
                                                                         'archiviert', a.archiviert_am is not null)
                                                 from public.tagesbericht_ablaeufe a where a.id = x))
                     from jsonb_array_elements_text(coalesce(p_ids, '[]'::jsonb)) x), '{}'::jsonb);
$$;
revoke all on function public.netz_profil_verteilung_abbild(jsonb) from public, anon, authenticated;
grant execute on function public.netz_profil_verteilung_abbild(jsonb) to service_role;

-- ⑤ LIRE (Leitung) : les éléments avec l'état vivant, l'empreinte « stand », les compteurs, la liste fixe « nicht anwendbar »,
--   les versions. Aucun id interne, aucune personne.
create or replace function public.netz_profil_verteilung_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_profil_verteilung_leitung();   -- 55000 d'abord, puis 42501
  z jsonb := public.netz_profil_verteilung_zustand();
  c jsonb := public.netz_profil_verteilung_liste();
  v_el jsonb;
  v_letzte int;
begin
  select coalesce(jsonb_agg((select jsonb_object_agg(f.key, f.value) from jsonb_each(x) f where f.key !~ '^_') order by o), '[]'::jsonb)
    into v_el from jsonb_array_elements(z -> 'elemente') with ordinality t(x, o);
  select max(v.version) into v_letzte from public.netz_profil_verteilung_versionen v
   where v.art = 'anwenden' and not exists (select 1 from public.netz_profil_verteilung_versionen r where r.zurueck_auf = v.version);
  return jsonb_build_object('an', true, 'stand', md5(z::text), 'elemente', v_el,
    'nicht_anwendbar', coalesce(c -> 'nicht_anwendbar', '[]'::jsonb), 'hinweise', coalesce(c -> 'hinweise', '[]'::jsonb),
    'zaehler', jsonb_build_object(
      'ablaeufe', jsonb_array_length(c -> 'ablaeufe'),
      'profil', (select count(*) from jsonb_array_elements(v_el) x where x ->> 'art' = 'schritt' and x -> 'nachher' ? 'profil'),
      'teile', (select count(*) from jsonb_array_elements(v_el) x where x -> 'nachher' ? 'teile'),
      'neu', (select count(*) from jsonb_array_elements(v_el) x where x ->> 'art' = 'neu'),
      'anwendbar', (select count(*) from jsonb_array_elements(v_el) x where x ->> 'zustand' = 'anwendbar'),
      'schon', (select count(*) from jsonb_array_elements(v_el) x where x ->> 'zustand' = 'schon'),
      'gesperrt', (select count(*) from jsonb_array_elements(v_el) x where x ->> 'zustand' = 'gesperrt'),
      'nicht_anwendbar', (select count(*) from jsonb_array_elements(v_el) x where x ->> 'zustand' = 'nicht_anwendbar')
                         + jsonb_array_length(coalesce(c -> 'nicht_anwendbar', '[]'::jsonb))),
    'versionen', coalesce((select jsonb_agg(jsonb_build_object('version', v.version, 'art', v.art,
        'anzahl', jsonb_array_length(v.elemente), 'ablaeufe', (select count(*) from jsonb_object_keys(v.nachher)),
        'geaendert_am', v.geaendert_am, 'von_ich', v.geaendert_von is not distinct from v_wer, 'zurueck_auf', v.zurueck_auf,
        'gilt', v.art = 'anwenden' and not exists (select 1 from public.netz_profil_verteilung_versionen r where r.zurueck_auf = v.version),
        'zuruecknehmbar', coalesce(v.version = v_letzte, false))
        order by v.version desc)
      from (select * from public.netz_profil_verteilung_versionen order by version desc limit 20) v), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_profil_verteilung_lesen() from public, anon;
grant execute on function public.netz_profil_verteilung_lesen() to authenticated, service_role;

-- ⑥ ÜBERNEHMEN (Leitung) : tout ce qui est anwendbar, en une transaction, par la porte des Abläufe. Idempotent.
create or replace function public.netz_profil_verteilung_uebernehmen(p_stand text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_profil_verteilung_leitung();   -- 55000 d'abord, puis 42501
  z jsonb;
  z2 jsonb;
  v_wahl jsonb;
  v_ids jsonb;
  v_id text;
  a public.tagesbericht_ablaeufe;
  v_schritte jsonb;
  v_neu jsonb;
  v_vorher jsonb;
  v_nachher jsonb;
  v_version int;
  v_letzte int;
  v_alt_ohne jsonb;
  v_neu_ohne jsonb;
begin
  perform pg_advisory_xact_lock(hashtext('netz_profil_verteilung'));   -- deux clics en même temps : l'un après l'autre
  -- les lignes des Abläufe de la proposition sont verrouillées AVANT le jugement : aucune écriture ne passe entre les deux
  perform 1 from public.tagesbericht_ablaeufe x
   where x.id in (select b ->> 'id' from jsonb_array_elements(public.netz_profil_verteilung_liste() -> 'ablaeufe') b)
   order by x.id for update;
  z := public.netz_profil_verteilung_zustand();
  select coalesce(jsonb_agg(y order by o), '[]'::jsonb) into v_wahl
    from jsonb_array_elements(z -> 'elemente') with ordinality q(y, o) where y ->> 'zustand' = 'anwendbar';
  -- idempotent : plus rien à appliquer → AUCUNE version écrite ; la version qui vaut est rendue
  if jsonb_array_length(v_wahl) = 0 then
    select max(v.version) into v_letzte from public.netz_profil_verteilung_versionen v
     where v.art = 'anwenden' and not exists (select 1 from public.netz_profil_verteilung_versionen r where r.zurueck_auf = v.version);
    return jsonb_build_object('version', v_letzte, 'angewendet', 0, 'unveraendert', true);
  end if;
  if p_stand is null or md5(z::text) is distinct from p_stand then
    raise exception 'Inzwischen geändert — bitte den Vorschlag neu lesen' using errcode = 'PT409';
  end if;
  select coalesce(jsonb_agg(x order by x), '[]'::jsonb) into v_ids
    from (select distinct y ->> 'ablauf_id' x from jsonb_array_elements(v_wahl) y) d;
  v_vorher := public.netz_profil_verteilung_abbild(v_ids);

  for v_id in select x from jsonb_array_elements_text(v_ids) x loop
    select * into a from public.tagesbericht_ablaeufe x where x.id = v_id for update;
    -- ceinture : le modèle écrit est celui qui a été jugé (même version), sinon rien
    if exists (select 1 from jsonb_array_elements(v_wahl) y where y ->> 'ablauf_id' = v_id and (y ->> '_av')::int is distinct from a.version) then
      raise exception 'Inzwischen geändert — bitte den Vorschlag neu lesen' using errcode = 'PT409';
    end if;
    select coalesce(jsonb_agg(case when w.y is null then s else (s - 'profil' - 'teile') || (w.y -> 'nachher') end order by o), '[]'::jsonb)
      into v_schritte
      from jsonb_array_elements(a.schritte) with ordinality q(s, o)
      left join lateral (select y from jsonb_array_elements(v_wahl) y
                          where y ->> 'art' = 'schritt' and y ->> 'ablauf_id' = v_id and (y ->> '_nr')::int = (s ->> 'nr')::int limit 1) w on true;
    for v_neu in select y -> '_schritt' from jsonb_array_elements(v_wahl) with ordinality q(y, o)
                  where y ->> 'art' = 'neu' and y ->> 'ablauf_id' = v_id order by o loop
      v_schritte := v_schritte || jsonb_build_array(jsonb_build_object('nr', jsonb_array_length(v_schritte) + 1) || v_neu);
    end loop;
    -- ceinture : hors `profil` / `teile`, les étapes d'avant restent à l'octet (fonction, titre, délai, ancre, ordre)
    select coalesce(jsonb_agg(s - 'profil' - 'teile' order by o), '[]'::jsonb) into v_alt_ohne
      from jsonb_array_elements(a.schritte) with ordinality q(s, o);
    select coalesce(jsonb_agg(s - 'profil' - 'teile' order by o), '[]'::jsonb) into v_neu_ohne
      from jsonb_array_elements(v_schritte) with ordinality q(s, o) where o <= jsonb_array_length(a.schritte);
    if v_alt_ohne is distinct from v_neu_ohne then
      raise exception 'Abgelehnt: % — nur Profile und Teile dürfen sich ändern', v_id using errcode = '22023';
    end if;
    -- la PORTE des Abläufe, inchangée : liste fermée des profils, garde Lohn par identité, jamais profil + teile
    perform public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', a.id, 'name', a.name, 'version', a.version,
      'schritte', v_schritte, 'archiviert', false));
  end loop;

  -- la preuve, par le serveur lui-même : chaque élément appliqué est maintenant « schon » (sinon tout est annulé)
  z2 := public.netz_profil_verteilung_zustand();
  if exists (select 1 from jsonb_array_elements(v_wahl) y
              where not exists (select 1 from jsonb_array_elements(z2 -> 'elemente') n
                                 where n ->> 'id' = y ->> 'id' and n ->> 'zustand' = 'schon')) then
    raise exception 'Übernehmen abgebrochen — das Ergebnis entspricht nicht dem Vorschlag' using errcode = 'PT409';
  end if;
  v_nachher := public.netz_profil_verteilung_abbild(v_ids);
  select coalesce(max(v.version), 0) + 1 into v_version from public.netz_profil_verteilung_versionen v;
  insert into public.netz_profil_verteilung_versionen (version, art, elemente, vorher, nachher, stand, geaendert_von)
  values (v_version, 'anwenden', (select jsonb_agg(y ->> 'id' order by o) from jsonb_array_elements(v_wahl) with ordinality q(y, o)),
          v_vorher, v_nachher, p_stand, v_wer);
  return jsonb_build_object('version', v_version, 'angewendet', jsonb_array_length(v_wahl), 'ablaeufe', jsonb_array_length(v_ids));
end;
$$;
revoke all on function public.netz_profil_verteilung_uebernehmen(text) from public, anon;
grant execute on function public.netz_profil_verteilung_uebernehmen(text) to authenticated, service_role;

-- ⑦ ZURÜCKNEHMEN (Leitung) : la DERNIÈRE version appliquée, si rien n'a changé depuis. La fonction compare elle-même.
create or replace function public.netz_profil_verteilung_zurueck(p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_profil_verteilung_leitung();   -- 55000 d'abord, puis 42501
  v public.netz_profil_verteilung_versionen;
  v_ids jsonb;
  r record;
  a public.tagesbericht_ablaeufe;
  v_version int;
begin
  perform pg_advisory_xact_lock(hashtext('netz_profil_verteilung'));
  select * into v from public.netz_profil_verteilung_versionen x where x.version = p_version and x.art = 'anwenden';
  if v.version is null then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  if exists (select 1 from public.netz_profil_verteilung_versionen x where x.zurueck_auf = p_version) then
    raise exception 'Diese Version ist schon zurückgenommen' using errcode = '22023';
  end if;
  if exists (select 1 from public.netz_profil_verteilung_versionen x where x.art = 'anwenden' and x.version > p_version
              and not exists (select 1 from public.netz_profil_verteilung_versionen y where y.zurueck_auf = x.version)) then
    raise exception 'Nur die letzte übernommene Version lässt sich zurücknehmen' using errcode = '22023';
  end if;
  select coalesce(jsonb_agg(x order by x), '[]'::jsonb) into v_ids from jsonb_object_keys(v.nachher) x;
  -- les lignes touchées sont verrouillées AVANT la comparaison : aucune écriture ne passe entre les deux
  perform 1 from public.tagesbericht_ablaeufe x where x.id in (select jsonb_array_elements_text(v_ids)) order by x.id for update;
  -- ce qui a été appliqué doit valoir encore tel quel : sinon quelqu'un a changé depuis
  if public.netz_profil_verteilung_abbild(v_ids) is distinct from v.nachher then
    raise exception 'Inzwischen geändert — diese Version lässt sich nicht mehr im Ganzen zurücknehmen' using errcode = 'PT409';
  end if;
  for r in select x.key id, x.value w from jsonb_each(v.vorher) x order by x.key loop
    select * into a from public.tagesbericht_ablaeufe x where x.id = r.id for update;
    perform public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', a.id, 'name', r.w ->> 'name', 'version', a.version,
      'schritte', r.w -> 'schritte', 'archiviert', (r.w ->> 'archiviert')::boolean));
  end loop;
  -- la preuve : l'état rendu EST l'état d'avant, à l'octet (sinon tout est annulé)
  if public.netz_profil_verteilung_abbild(v_ids) is distinct from v.vorher then
    raise exception 'Zurücknehmen abgebrochen — der Stand davor lässt sich nicht genau herstellen' using errcode = 'PT409';
  end if;
  select coalesce(max(x.version), 0) + 1 into v_version from public.netz_profil_verteilung_versionen x;
  insert into public.netz_profil_verteilung_versionen (version, art, elemente, vorher, nachher, zurueck_auf, geaendert_von)
  values (v_version, 'zurueck', v.elemente, v.nachher, v.vorher, p_version, v_wer);
  return jsonb_build_object('version', v_version, 'zurueck_auf', p_version, 'zurueckgenommen', jsonb_array_length(v.elemente));
end;
$$;
revoke all on function public.netz_profil_verteilung_zurueck(int) from public, anon;
grant execute on function public.netz_profil_verteilung_zurueck(int) to authenticated, service_role;
