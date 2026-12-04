-- =============================================================================
-- 20261204200500 · ZWILLING — DIE NEUE VERTEILUNG ÜBERNEHMEN (M10, 04.12, lot T16 ; clé SERVEUR netz:verteilung_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Prérequis : 20261125210000 (tagesbericht_stamm_schreiben),
-- 20261125260000 (Abteilungen), 20261125270000 + 20261128900100 (tagesbericht_ablauf_schreiben en vigueur), 20261202000480
-- (netz_schutz_klassen). AUCUNE fonction existante n'est redéfinie ; aucune fonction du moteur n'est touchée (T14, T1 ailleurs).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:verteilung_1204. Garde canonique :
--   coalesce((select value->>'netz:verteilung_1204' from public.app_config where key='read_from'),'') = 'an'
--   AUS = les trois RPC ci-dessous répondent 55000 AVANT toute autre lecture ; rien d'autre ne change : hier à l'octet.
--
-- LA DÉCISION (M10, 04.12, validation déléguée par la propriétaire, sur VERTEILUNG-ANALYSE-1204) — LISTE FERMÉE, ci-dessous
-- (netz_verteilung_liste(), égale à l'octet à VERTEILUNG_1204 du client) :
--   · 18 étapes changent de fonction (§4 ; ln_anforderung#4 reste à l'Einsatzleitung) ; titres du §4 ; Frist INCHANGÉE ;
--     aucune étape de Lohn ; les étapes « geld » changent de porteur, leur classe reste geld (niveau ≤ 1) ;
--   · l'Einstufung suit l'étape : même classe sur la nouvelle empreinte (md5(funktion|titel)), ou la classe validée de la U-liste
--     (§11 : material_verlust#2, mietmaterial#3, tank_kontrolle#2 → plan ; material_qr#3 → frei, sans déplacement) ;
--   · Aufgaben (§7) : EL 9 → Fuhrpark, QM 4 → Lager & Fuhrpark (nouvelle Aufgabe du même titre + fin de l'ancienne) ; 7 doublons
--     « Entfällt ab » (fin datée, JAMAIS de DELETE) — un doublon dont la jumelle (fonction, position) n'a pas EXACTEMENT le même
--     titre n'est pas fini : il est signalé (« uebersprungen ») ; les Aufgaben « à vérifier » ne sont pas touchées ;
--   · 17 Vertretungen (§9), par FONCTION : chaque titulaire (haupt) actif de la fonction qui remplace reçoit une Zuordnung
--     « vertretung » de la fonction remplacée, ab demain, sans fin ; les exceptions Vier-Augen (sicherungsplan#2,
--     eingangsrechnung#3 → GF) sont écrites dans la trace : la GF ne porte aucune Zuordnung (20261127110000) ;
--   · P2 : projekt_altlasten_steuer → Abteilung projektmanager ; ausschreibung_qm → qm.
--   Hors de ce lot : la fonction responsable de chaque Ablauf (§10, lot T17).
--
-- LE CHEMIN D'ÉCRITURE : le jumeau N'ÉCRIT JAMAIS ; seule l'action « Übernehmen » de la Leitung écrit, versionnée et annulable.
--  ① netz_verteilung_versionen — UNE LIGNE PAR GESTE (übernehmen | zurueck) : qui, quand, pourquoi (3–300), le résumé chiffré de
--     la simulation, l'état AVANT et APRÈS (netz_verteilung_zustand : modèles touchés, classes, Aufgaben et Zuordnungen des
--     fonctions concernées, Abteilungen — titres d'Aufgabe en md5, aucun nom) et la liste des changements. Jamais modifiée ni
--     effacée ; revenir en arrière AJOUTE une version. RLS, aucune policy, tout révoqué (service_role : select, insert) ; « system ».
--  ② netz_verteilung_uebernehmen(p_vorschlag, p_grund, p_stand, p_simulation)
--     · clé AUS : 55000 avant toute lecture ; Leitung seule (tagesbericht_ablauf_konto() = 'leitung', sinon 42501) ;
--     · motif 3–300 (22023) ; PAS D'ÉCRITURE SANS SIMULATION (objet art = verteilung, von, stichtag, stand = p_stand ; ≤ 4 000
--       signes ; sinon 55000) ;
--     · p_vorschlag = la liste entière, chaque entrée égale à celle du serveur : une étape de Lohn (classe paie de l'étape, titre
--       paie) ou une source / cible personal_lohn (étape, Einstufung, Aufgabe) → 22023 AVANT le contrôle d'appartenance ; une entrée
--       hors liste, une liste incomplète → 22023 ;
--     · p_stand = md5 de l'état lu (netz_verteilung_lesen) : changé depuis → PT409 ;
--     · préconditions TOUT OU RIEN (22023) : chaque étape encore dans son état d'avant, sa classe et son empreinte vivantes, la
--       fonction cible active, titre 1–120 ; chaque Aufgabe trouvée (fonction, position, début du titre ; une seule) et en cours ;
--       chaque fonction de Vertretung active ; tagesbericht:auftrag allumée (Abteilungen) ;
--     · écritures par les PORTES EXISTANTES, appelées telles quelles : tagesbericht_stamm_schreiben (Aufgaben : nouvelle + fin
--       datée « Entfällt ab » ; Zuordnungen), tagesbericht_ablauf_schreiben (une version + 1 par modèle ; l'ancre aufgabe_id d'une
--       étape déplacée tombe : elle appartenait à l'ancienne fonction), tagesbericht_auftrag_abteilung_setzen ; l'Einstufung : la
--       ligne de netz_schutz_klassen est mise à jour comme le fait netz_schutz_einstufen (kategorie, grund, geaendert_von,
--       fingerabdruck ; ses déclencheurs : version + 1 et une ligne de netz_schutz_klassen_verlauf « leitung ») ;
--     · contrôle final : chaque empreinte classée = l'étape vivante (une étape déplacée n'est JAMAIS « neu »).
--  ③ netz_verteilung_zurueck(p_version, p_grund) — la DERNIÈRE version (übernehmen) seulement, si l'état est encore exactement son
--     APRÈS (sinon PT409) : modèles, classes, Aufgaben (les neuves archivées, les finies rouvertes), Zuordnungen neuves archivées,
--     Abteilungen — puis contrôle : le contenu égal à l'AVANT (sinon 22023, rien d'écrit). Version neuve (art zurueck).
--     « À l'octet » = le contenu (schritte, nom, classe, empreinte, motif de classe, Aufgaben et Zuordnungen non archivées, Abteilung) ;
--     les compteurs de version, dates et lignes archivées (0 DELETE) gardent la trace des deux gestes, par construction.
--  ④ netz_verteilung_lesen() → { liste, stand, ab, eintraege (offen | uebernommen | abweichend), versionen (20, « gilt »),
--     ohne_inhaber (fonctions sans titulaire : aucune Vertretung possible), vertretung_rang }.
-- Les Abläufe EN COURS gardent leur copie (state:ketten) : aucune ligne de state n'est lue ni touchée.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; aucune étape paie ne bouge ; aucun niveau
-- du moteur n'est écrit (netz_motor_stufen intact) ; netz_reglage_schutz n'est ni appelé ni touché.
-- 0 DELETE. Inverse : supabase/rollback/20261204200500_netz_verteilung_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/zwilling-verteilung-1204.md · Bancs : src/modules/tagesbericht/__tests__/zwilling-verteilung-1204-*.test.js
-- =============================================================================

create table if not exists public.netz_verteilung_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('uebernehmen', 'zurueck')),
  zurueck_auf    int,
  vorher         jsonb not null check (jsonb_typeof(vorher) = 'object'),
  nachher        jsonb not null check (jsonb_typeof(nachher) = 'object'),
  aenderungen    jsonb not null check (jsonb_typeof(aenderungen) = 'object'),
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
      ('netz_verteilung_versionen', 'system', 'Zwilling (04.12, Los T16) : Versionen der übernommenen Verteilung (wer, wann, warum, vorher / nachher), nie geändert.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- la clé, la garde ------------------------------------------------------------------------
create or replace function public.netz_verteilung_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:verteilung_1204' from public.app_config where key='read_from'),'') = 'an';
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
    raise exception 'Die neue Verteilung ist ausgeschaltet (netz:verteilung_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Verteilung ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_verteilung_leitung() from public, anon, authenticated;
grant execute on function public.netz_verteilung_leitung() to service_role;

-- la liste FERMÉE (décision M10 du 04.12) -------------------------------------------------------
create or replace function public.netz_verteilung_liste()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select $j$[
    {"id":"S01","art":"schritt","ablauf_id":"fahrzeug","nr":3,"von":"einsatzleitung","nach":"lager_fuhrpark","titel_vorher":"Fahrten des Fahrzeugs bis zum TÜV absichern","titel_nachher":"Fuhrpark — Anmeldung, TÜV, Wartung: Fahrten des Fahrzeugs bis zum TÜV absichern","klasse":"plan","klasse_nachher":"plan","grund":"TÜV-Termin und Fahrten zum TÜV gehören zusammen: Lager & Fuhrpark legt den TÜV schon in Schritt 1 fest."},
    {"id":"S02","art":"schritt","ablauf_id":"fahrzeug_nehmen","nr":3,"von":"einsatzleitung","nach":"fuhrpark_uebergabe","titel_vorher":"Fahrzeug in der Einsatzplanung vermerken","titel_nachher":"Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)","klasse":"plan","klasse_nachher":"plan","grund":"Die Spalte Auto der Einsatzplanung führt schon der Fuhrpark; Schritte 1 und 2 liegen dort."},
    {"id":"S03","art":"schritt","ablauf_id":"fahrzeug_rueckgabe","nr":3,"von":"einsatzleitung","nach":"fuhrpark_uebergabe","titel_vorher":"Fahrzeug in der Einsatzplanung wieder freigeben","titel_nachher":"Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben","klasse":"plan","klasse_nachher":"plan","grund":"Gleiche Logik: Schritt 1 liegt schon beim Fuhrpark."},
    {"id":"S04","art":"schritt","ablauf_id":"fahrzeug_schaden","nr":2,"von":"einsatzleitung","nach":"fuhrpark_uebergabe","titel_vorher":"Fahrzeugausfall in der Einsatzplanung berücksichtigen","titel_nachher":"Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen","klasse":"plan","klasse_nachher":"plan","grund":"Der Fuhrpark stellt in Schritt 1 das Ersatzfahrzeug; die Einsatzleitung bleibt über das Signal informiert."},
    {"id":"S05","art":"schritt","ablauf_id":"fahrgemeinschaft_ausfall","nr":1,"von":"einsatzleitung","nach":"fuhrpark_uebergabe","titel_vorher":"Fahrgemeinschaften einteilen: neuen Fahrer bestimmen und Mitfahrer informieren","titel_nachher":"Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: neuen Fahrer bestimmen und Mitfahrer informieren","klasse":"plan","klasse_nachher":"plan","grund":"Fahrer und Fahrzeug sind Wissen des Fuhrparks; folgt der Aufgabe Fahrgemeinschaften. Nur die Fahrgemeinschaft, die Teams bleiben."},
    {"id":"S06","art":"schritt","ablauf_id":"fuehrerschein_kontrolle","nr":3,"von":"einsatzleitung","nach":"fuhrpark_uebergabe","titel_vorher":"Fahrer für die betroffenen Schichten absichern","titel_nachher":"Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen","klasse":"plan","klasse_nachher":"plan","grund":"Der Fuhrpark prüft in Schritt 1 den Führerschein und kennt die Fahrer."},
    {"id":"S07","art":"schritt","ablauf_id":"unterkunft_einzug","nr":3,"von":"einsatzleitung","nach":"fuhrpark_uebergabe","titel_vorher":"Fahrgemeinschaft ab der Unterkunft einteilen","titel_nachher":"Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: Fahrgemeinschaft ab der Unterkunft einteilen","klasse":"plan","klasse_nachher":"plan","grund":"Fahrgemeinschaft heißt Fahrzeug und Fahrer; folgt der Aufgabe Fahrgemeinschaften zum Fuhrpark."},
    {"id":"S08","art":"schritt","ablauf_id":"mietmaterial","nr":1,"von":"einsatzleitung","nach":"sicherung","titel_vorher":"Bedarf an Mietmaterial melden (Baustelle, Zeitraum)","titel_nachher":"Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)","klasse":"frei","klasse_nachher":"frei","grund":"Der Bedarf (Absperrung, Beschilderung) entsteht aus dem Sicherungsplan."},
    {"id":"S09","art":"schritt","ablauf_id":"sicherungsplan","nr":4,"von":"einsatzleitung","nach":"sicherung","titel_vorher":"Einweisung der Mitarbeiter für die Baustelle vorbereiten","titel_nachher":"Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten","klasse":"frei","klasse_nachher":"frei","grund":"Wer den Sicherungsplan schreibt, bereitet die Einweisung vor; die Einsatzleitung behält die Vier-Augen-Prüfung (Schritt 2)."},
    {"id":"S10","art":"schritt","ablauf_id":"material_verlust","nr":2,"von":"einsatzleitung","nach":"material_logistik","titel_vorher":"Ersatzmaterial für die Baustelle sicherstellen","titel_nachher":"Nicht erhalten, Verlust und Defekt bearbeiten: Ersatzmaterial für die Baustelle sicherstellen","klasse":"geld","klasse_nachher":"plan","grund":"Die Materiallogistik macht schon die Schritte 1 und 3; eine Weitergabe weniger. Kein Geldfluss: die Bestellung ist Schritt 5."},
    {"id":"S11","art":"schritt","ablauf_id":"unterkunft","nr":6,"von":"einsatzleitung","nach":"rechnung_unterkunft","titel_vorher":"Mitarbeitern die Unterkunft mitteilen","titel_nachher":"Mitarbeiter einer Unterkunft zuweisen (Belegung): Mitarbeitern die Unterkunft mitteilen","klasse":"plan","klasse_nachher":"plan","grund":"Rechnung & Unterkunft schickt schon die Adresse und verteilt die Betten."},
    {"id":"S12","art":"schritt","ablauf_id":"materialbestellung","nr":1,"von":"material_logistik","nach":"lager_fuhrpark","titel_vorher":"Lagerbestand prüfen und Bedarf melden","titel_nachher":"Lagerbestand verfolgen: Bestand prüfen und Bedarf melden","klasse":"frei","klasse_nachher":"frei","grund":"Der Lagerbestand ist Aufgabe von Lager & Fuhrpark; die Schritte 1 bis 3 in einer Hand."},
    {"id":"S13","art":"schritt","ablauf_id":"materialbestellung","nr":2,"von":"qm","nach":"lager_fuhrpark","titel_vorher":"Materialbestellung auslösen","titel_nachher":"Lagerbestand verfolgen: Material bestellen","klasse":"geld","klasse_nachher":"geld","grund":"Material bestellen ist Lagerarbeit, nicht QM. Geld: Stufe 1 bleibt."},
    {"id":"S14","art":"schritt","ablauf_id":"material_verlust","nr":5,"von":"qm","nach":"lager_fuhrpark","titel_vorher":"Materialbestellung für den Ersatz auslösen","titel_nachher":"Lagerbestand verfolgen: Ersatzmaterial bestellen","klasse":"geld","klasse_nachher":"geld","grund":"Wie die Materialbestellung. Geld: Stufe 1 bleibt."},
    {"id":"S15","art":"schritt","ablauf_id":"fahrzeug","nr":2,"von":"verwaltung","nach":"lager_fuhrpark","titel_vorher":"Autoversicherung prüfen und aktualisieren","titel_nachher":"Autoversicherung prüfen und aktualisieren","klasse":"geld","klasse_nachher":"geld","grund":"Die Autoversicherung stand doppelt; Lager & Fuhrpark meldet die Schäden schon an die Versicherung. Geld: Stufe 1 bleibt."},
    {"id":"S16","art":"schritt","ablauf_id":"wochenplan_bestaetigung","nr":4,"von":"lager_fuhrpark","nach":"material_logistik","titel_vorher":"Materialvorbereitung der Woche je Baustelle","titel_nachher":"Materialvorbereitung der Woche je Baustelle","klasse":"frei","klasse_nachher":"frei","grund":"Die Materialvorbereitung ist die Aufgabe der Materiallogistik; bei Lager & Fuhrpark stand sie doppelt."},
    {"id":"S17","art":"schritt","ablauf_id":"mietmaterial","nr":3,"von":"lager_fuhrpark","nach":"material_logistik","titel_vorher":"Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben","titel_nachher":"Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben","klasse":"geld","klasse_nachher":"plan","grund":"Die Materiallogistik macht die Schritte 2 und 4; Ausgabe & Rücknahme ist ihre Aufgabe. Kein Geldfluss: die Abrechnung folgt in Schritt 4."},
    {"id":"S18","art":"schritt","ablauf_id":"tank_kontrolle","nr":2,"von":"fuhrpark_uebergabe","nach":"tank_ln","titel_vorher":"Kilometerstände der Übergabeprotokolle abgleichen","titel_nachher":"Tankverlauf prüfen und freigeben: Kilometerstände der Übergabeprotokolle abgleichen","klasse":"geld","klasse_nachher":"plan","grund":"Die Verbrauchskontrolle macht Tank & LN schon in den Schritten 1 und 3; entlastet den Fuhrpark. Kein Geldfluss: ein Abgleich."},
    {"id":"E19","art":"einstufung","ablauf_id":"material_qr","nr":3,"funktion_id":"lager_fuhrpark","titel":"Lagerbestand verfolgen und Nachbestellung melden","klasse":"geld","klasse_nachher":"frei","grund":"Meldet nur den Bedarf zum Nachbestellen, kein Geldfluss (wie materialbestellung#1)."},
    {"id":"A01","art":"aufgabe","aktion":"verschieben","funktion_id":"einsatzleitung","position":9,"titel_anfang":"Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen","nach":"fuhrpark_uebergabe","grund":"Folgt den Schritten zu Fahrgemeinschaft und Fahrzeug zum Fuhrpark (verschieben, nicht teilen)."},
    {"id":"A02","art":"aufgabe","aktion":"verschieben","funktion_id":"qm","position":4,"titel_anfang":"Materialbestellung","nach":"lager_fuhrpark","grund":"Bestellen ist Lagerarbeit; folgt materialbestellung#2 und material_verlust#5."},
    {"id":"A03","art":"aufgabe","aktion":"entfaellt","funktion_id":"verwaltung","position":5,"titel_anfang":"Autoversicherung","bleibt":{"funktion_id":"lager_fuhrpark","position":5},"grund":"Doppelt: bleibt bei Lager & Fuhrpark (Aufgabe 5); folgt fahrzeug#2."},
    {"id":"A04","art":"aufgabe","aktion":"entfaellt","funktion_id":"lager_fuhrpark","position":2,"titel_anfang":"Materialvorbereitung","bleibt":{"funktion_id":"material_logistik","position":1},"grund":"Doppelt: bleibt bei der Materiallogistik (Aufgabe 1); folgt wochenplan_bestaetigung#4."},
    {"id":"A05","art":"aufgabe","aktion":"entfaellt","funktion_id":"lager_fuhrpark","position":3,"titel_anfang":"Ausgabe & Rücknahme Baustellen","bleibt":{"funktion_id":"material_logistik","position":2},"grund":"Doppelt: bleibt bei der Materiallogistik (Aufgabe 2); folgt mietmaterial#3."},
    {"id":"A06","art":"aufgabe","aktion":"entfaellt","funktion_id":"material_logistik","position":3,"titel_anfang":"Lagerbestand verfolgen","bleibt":{"funktion_id":"lager_fuhrpark","position":1},"grund":"Doppelt: bleibt bei Lager & Fuhrpark (Aufgabe 1); folgt materialbestellung#1."},
    {"id":"A07","art":"aufgabe","aktion":"entfaellt","funktion_id":"steuer","position":9,"titel_anfang":"Lexoffice – Zuordnung der Eingangsrechnungen","bleibt":{"funktion_id":"bilanz_eingang","position":4},"grund":"Doppelt: bleibt bei Bilanz & Eingangsrechnungen (Aufgabe 4), die alle passenden Schritte trägt."},
    {"id":"A08","art":"aufgabe","aktion":"entfaellt","funktion_id":"steuer","position":10,"titel_anfang":"Verwaltung der Partner in der Eingangsrechnungs-T.","bleibt":{"funktion_id":"bilanz_eingang","position":5},"grund":"Doppelt: bleibt bei Bilanz & Eingangsrechnungen (Aufgabe 5), die eingangsrechnung#1 trägt."},
    {"id":"A09","art":"aufgabe","aktion":"entfaellt","funktion_id":"rechnung_unterkunft","position":4,"titel_anfang":"Steuerberater — Rechnungen","bleibt":{"funktion_id":"steuer","position":1},"grund":"Doppelt: einsatz_zur_rechnung#8 liegt bei Steuer & Rechnungsprüfung (Aufgabe 1); kein Schritt bei Rechnung & Unterkunft."},
    {"id":"V01","art":"vertretung","funktion_id":"einsatzleitung","vertreten_durch":"sicherung","ausnahme":{"schritt":"sicherungsplan#2","an":"geschaeftsfuehrung","grund":"Vier Augen: die Sicherung schreibt den Plan selbst — in Vertretung prüft die Geschäftsführung."},"grund":"Gleiche Abteilung, kennt die Baustellen."},
    {"id":"V02","art":"vertretung","funktion_id":"sicherung","vertreten_durch":"einsatzleitung","grund":"Gleiche Abteilung, Wissen der Baustelle."},
    {"id":"V03","art":"vertretung","funktion_id":"fuhrpark_uebergabe","vertreten_durch":"lager_fuhrpark","grund":"Wissen des Fuhrparks (TÜV, Wartung, Versicherung, Fahrzeuge)."},
    {"id":"V04","art":"vertretung","funktion_id":"lager_fuhrpark","vertreten_durch":"material_logistik","grund":"Gleiche Abteilung (Material), Wissen von Lager und Material."},
    {"id":"V05","art":"vertretung","funktion_id":"material_logistik","vertreten_durch":"lager_fuhrpark","grund":"Gleiche Abteilung (Material)."},
    {"id":"V06","art":"vertretung","funktion_id":"personal_lohn","vertreten_durch":"verwaltung","grund":"Personalverwaltung (SV, Personalakte, Anträge); nicht die Buchhaltung (Vier Augen beim Lohn). Lohn bleibt Stufe 1."},
    {"id":"V07","art":"vertretung","funktion_id":"verwaltung","vertreten_durch":"personal_lohn","grund":"Wissen des Personals."},
    {"id":"V08","art":"vertretung","funktion_id":"buchhaltung","vertreten_durch":"bilanz_eingang","ausnahme":{"schritt":"eingangsrechnung#3","an":"geschaeftsfuehrung","grund":"Vier Augen: nicht dieselbe Person wie in Schritt 1 — in Vertretung prüft die Geschäftsführung."},"grund":"Wissen Lexoffice."},
    {"id":"V09","art":"vertretung","funktion_id":"bilanz_eingang","vertreten_durch":"steuer","grund":"Gleiche Abteilung, gleiche Aufgaben (Bilanz, UStVA, Eingangsrechnungen)."},
    {"id":"V10","art":"vertretung","funktion_id":"steuer","vertreten_durch":"bilanz_eingang","grund":"Gegenseitig, gleiche Abteilung."},
    {"id":"V11","art":"vertretung","funktion_id":"ln_ausgang","vertreten_durch":"tank_ln","grund":"Gleiche Abteilung, beide führen die LN."},
    {"id":"V12","art":"vertretung","funktion_id":"tank_ln","vertreten_durch":"ln_ausgang","grund":"Gegenseitig, gleiche Abteilung."},
    {"id":"V13","art":"vertretung","funktion_id":"rechnung_unterkunft","vertreten_durch":"tank_ln","grund":"Gleiche Abteilung; Tank & LN entscheidet schon Tankgeld oder Unterkunft."},
    {"id":"V14","art":"vertretung","funktion_id":"rechnungswesen","vertreten_durch":"projekt_altlasten_steuer","grund":"Projekt, Soll/Ist, Nachträge."},
    {"id":"V15","art":"vertretung","funktion_id":"qm","vertreten_durch":"ausschreibung_qm","grund":"Wissen QM (Qualitätsstandards, Kundenanforderungen)."},
    {"id":"V16","art":"vertretung","funktion_id":"ausschreibung_qm","vertreten_durch":"qm","grund":"Gegenseitig für die QM; Abgabefristen: das Rechnungswesen informieren."},
    {"id":"V17","art":"vertretung","funktion_id":"projekt_altlasten_steuer","vertreten_durch":"steuer","grund":"Die Einspruchsfrist (ein Monat) darf nicht verloren gehen."},
    {"id":"P01","art":"abteilung","funktion_id":"projekt_altlasten_steuer","rolle":"projektmanager","grund":"Abteilung der Funktion (P2): Projektmanagement."},
    {"id":"P02","art":"abteilung","funktion_id":"ausschreibung_qm","rolle":"qm","grund":"Abteilung der Funktion (P2): Qualitätsmanagement."}
  ]$j$::jsonb;
$$;
revoke all on function public.netz_verteilung_liste() from public, anon, authenticated;
grant execute on function public.netz_verteilung_liste() to service_role;

-- l'état touché par la liste : { inhalt (le contenu, comparé « à l'octet »), versionen (compteurs et dates : le « stand ») } --------
create or replace function public.netz_verteilung_zustand()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with l as (select e from jsonb_array_elements(public.netz_verteilung_liste()) e),
  abl as (select distinct e ->> 'ablauf_id' as id from l where e ->> 'art' in ('schritt', 'einstufung')),
  kl as (select distinct (e ->> 'ablauf_id') || '#' || (e ->> 'nr') as el from l where e ->> 'art' in ('schritt', 'einstufung')),
  tf as (select distinct f from l cross join lateral (values (e ->> 'funktion_id'), (e ->> 'nach'), (e -> 'bleibt' ->> 'funktion_id')) v(f)
          where e ->> 'art' = 'aufgabe' and f is not null),
  zf as (select distinct f from l cross join lateral (values (e ->> 'funktion_id'), (e ->> 'vertreten_durch')) v(f) where e ->> 'art' = 'vertretung'),
  af as (select e ->> 'funktion_id' as f from l where e ->> 'art' = 'abteilung')
  select jsonb_build_object(
    'inhalt', jsonb_build_object(
      'ablaeufe', (select coalesce(jsonb_agg(jsonb_build_object('id', abl.id, 'name', a.name, 'schritte', a.schritte,
                     'archiviert', a.archiviert_am is not null) order by abl.id), '[]'::jsonb)
                     from abl left join public.tagesbericht_ablaeufe a on a.id = abl.id),
      'klassen', (select coalesce(jsonb_agg(jsonb_build_object('element', kl.el, 'kategorie', k.kategorie, 'fingerabdruck', k.fingerabdruck,
                    'grund', k.grund) order by kl.el), '[]'::jsonb)
                    from kl left join public.netz_schutz_klassen k on k.art = 'schritt' and k.element = kl.el),
      'themen', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', md5(t.titel),
                   'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis) order by t.funktion_id, t.position, t.id), '[]'::jsonb)
                   from public.tagesbericht_themen t where t.funktion_id in (select f from tf) and t.archiviert_am is null),
      'zuordnungen', (select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'profil_id', z.profil_id, 'funktion_id', z.funktion_id, 'art', z.art,
                        'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis, 'rang', z.rang) order by z.funktion_id, z.id), '[]'::jsonb)
                        from public.tagesbericht_zuordnungen z where z.funktion_id in (select f from zf) and z.archiviert_am is null),
      'abteilungen', (select coalesce(jsonb_object_agg(af.f, x.rolle), '{}'::jsonb)
                        from af left join public.tagesbericht_funktion_abteilungen x on x.funktion_id = af.f)),
    'versionen', jsonb_build_object(
      'ablaeufe', (select coalesce(jsonb_object_agg(abl.id, a.version), '{}'::jsonb) from abl left join public.tagesbericht_ablaeufe a on a.id = abl.id),
      'klassen', (select coalesce(jsonb_object_agg(kl.el, k.version), '{}'::jsonb)
                    from kl left join public.netz_schutz_klassen k on k.art = 'schritt' and k.element = kl.el),
      'themen', (select md5(coalesce(string_agg(t.id::text || '|' || t.geaendert_am::text || '|' || coalesce(t.archiviert_am::text, ''), ';' order by t.id), ''))
                   from public.tagesbericht_themen t where t.funktion_id in (select f from tf)),
      'zuordnungen', (select md5(coalesce(string_agg(z.id::text || '|' || z.geaendert_am::text || '|' || coalesce(z.archiviert_am::text, ''), ';' order by z.id), ''))
                        from public.tagesbericht_zuordnungen z where z.funktion_id in (select f from zf)),
      'abteilungen', (select md5(coalesce(string_agg(x.funktion_id || '|' || x.geaendert_am::text, ';' order by x.funktion_id), ''))
                        from public.tagesbericht_funktion_abteilungen x where x.funktion_id in (select f from af))));
$$;
revoke all on function public.netz_verteilung_zustand() from public, anon, authenticated;
grant execute on function public.netz_verteilung_zustand() to service_role;

create or replace function public.netz_verteilung_grund(p_grund text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  return btrim(p_grund);
end;
$$;
revoke all on function public.netz_verteilung_grund(text) from public, anon, authenticated;
grant execute on function public.netz_verteilung_grund(text) to service_role;

-- une Aufgabe de la liste (fonction, position, début du titre ; non archivée) → la ligne, ou null -------------------------------
create or replace function public.netz_verteilung_aufgabe(p_funktion text, p_position int, p_anfang text)
returns public.tagesbericht_themen
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v public.tagesbericht_themen;
  n int;
begin
  select count(*) into n from public.tagesbericht_themen t
   where t.funktion_id = p_funktion and t.position = p_position and t.archiviert_am is null and starts_with(t.titel, p_anfang);
  if n <> 1 then return null; end if;
  select * into v from public.tagesbericht_themen t
   where t.funktion_id = p_funktion and t.position = p_position and t.archiviert_am is null and starts_with(t.titel, p_anfang);
  return v;
end;
$$;
revoke all on function public.netz_verteilung_aufgabe(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_verteilung_aufgabe(text, int, text) to service_role;

-- le juge Lohn d'une entrée (AVANT l'appartenance) : → texte du refus, ou null ------------------------------------------------
create or replace function public.netz_verteilung_lohn(e jsonb)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if e ->> 'art' in ('schritt', 'einstufung', 'aufgabe')
     and 'personal_lohn' in (coalesce(e ->> 'von', ''), coalesce(e ->> 'nach', ''), coalesce(e ->> 'funktion_id', ''), coalesce(e -> 'bleibt' ->> 'funktion_id', '')) then
    return 'Lohn: keine Quelle und kein Ziel „Personal & Lohn“';
  end if;
  if e ->> 'art' in ('schritt', 'einstufung') then
    if exists (select 1 from public.netz_schutz_klassen k
                where k.art = 'schritt' and k.element = (e ->> 'ablauf_id') || '#' || (e ->> 'nr') and k.kategorie = 'paie') then
      return 'Lohn: ein Schritt der Lohnabrechnung wechselt nie';
    end if;
    if public.netz_schutz_wortliste(coalesce(e ->> 'titel_nachher', e ->> 'titel', '')) = 'paie'
       or coalesce(e ->> 'klasse_nachher', '') = 'paie' or coalesce(e ->> 'klasse', '') = 'paie' then
      return 'Lohn: ein Schritt der Lohnabrechnung wechselt nie';
    end if;
  end if;
  return null;
end;
$$;
revoke all on function public.netz_verteilung_lohn(jsonb) from public, anon, authenticated;
grant execute on function public.netz_verteilung_lohn(jsonb) to service_role;

-- ④ lire ------------------------------------------------------------------------------------
create or replace function public.netz_verteilung_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verteilung_leitung();   -- 55000 (clé AUS) puis 42501
  v_ab date := public.tagesbericht_heute() + 1;
  v_z jsonb := public.netz_verteilung_zustand();
  v_e jsonb;
  v_s jsonb;
  v_t public.tagesbericht_themen;
  v_zust text;
  v_ein jsonb := '[]'::jsonb;
  v_ohne jsonb := '[]'::jsonb;
  v_n int;
begin
  for v_e in select e from jsonb_array_elements(public.netz_verteilung_liste()) e loop
    v_zust := 'abweichend';
    if v_e ->> 'art' in ('schritt', 'einstufung') then
      select s into v_s from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(a.schritte) s
       where a.id = v_e ->> 'ablauf_id' and a.archiviert_am is null and (s ->> 'nr') = (v_e ->> 'nr') limit 1;
      if v_e ->> 'art' = 'schritt' then
        if v_s ->> 'funktion_id' = v_e ->> 'von' and v_s ->> 'titel' = v_e ->> 'titel_vorher' then v_zust := 'offen';
        elsif v_s ->> 'funktion_id' = v_e ->> 'nach' and v_s ->> 'titel' = v_e ->> 'titel_nachher' then v_zust := 'uebernommen'; end if;
      else
        select case k.kategorie when v_e ->> 'klasse' then 'offen' when v_e ->> 'klasse_nachher' then 'uebernommen' else 'abweichend' end
          into v_zust from public.netz_schutz_klassen k where k.art = 'schritt' and k.element = (v_e ->> 'ablauf_id') || '#' || (v_e ->> 'nr');
        v_zust := coalesce(v_zust, 'abweichend');
      end if;
    elsif v_e ->> 'art' = 'aufgabe' then
      v_t := public.netz_verteilung_aufgabe(v_e ->> 'funktion_id', (v_e ->> 'position')::int, v_e ->> 'titel_anfang');
      v_zust := case when v_t.id is null then 'abweichend' when v_t.gueltig_bis is null or v_t.gueltig_bis >= v_ab then 'offen' else 'uebernommen' end;
    elsif v_e ->> 'art' = 'vertretung' then
      select count(*) into v_n from public.tagesbericht_zuordnungen z join public.profiles p on p.id = z.profil_id
       where z.funktion_id = v_e ->> 'vertreten_durch' and z.art = 'haupt' and z.archiviert_am is null
         and z.gueltig_ab <= v_ab and (z.gueltig_bis is null or z.gueltig_bis >= v_ab)
         and p.role = 'disposition' and coalesce(p.aktiv, true) and public.tagesbericht_schreibt(p.id);
      if v_n = 0 then
        v_zust := 'ohne_inhaber';
        v_ohne := v_ohne || to_jsonb(v_e ->> 'vertreten_durch');
      else
        select case when count(*) = 0 then 'uebernommen' else 'offen' end into v_zust
          from public.tagesbericht_zuordnungen z join public.profiles p on p.id = z.profil_id
         where z.funktion_id = v_e ->> 'vertreten_durch' and z.art = 'haupt' and z.archiviert_am is null
           and z.gueltig_ab <= v_ab and (z.gueltig_bis is null or z.gueltig_bis >= v_ab)
           and p.role = 'disposition' and coalesce(p.aktiv, true) and public.tagesbericht_schreibt(p.id)
           and not exists (select 1 from public.tagesbericht_zuordnungen x where x.profil_id = z.profil_id and x.funktion_id = v_e ->> 'funktion_id'
                             and x.archiviert_am is null and (x.gueltig_bis is null or x.gueltig_bis >= v_ab));
      end if;
    elsif v_e ->> 'art' = 'abteilung' then
      v_zust := case when (select x.rolle from public.tagesbericht_funktion_abteilungen x where x.funktion_id = v_e ->> 'funktion_id') = v_e ->> 'rolle'
                     then 'uebernommen' else 'offen' end;
    end if;
    v_ein := v_ein || jsonb_build_object('id', v_e ->> 'id', 'zustand', v_zust);
  end loop;
  return jsonb_build_object(
    'liste', public.netz_verteilung_liste(),
    'stand', md5(v_z::text),
    'ab', v_ab,
    'eintraege', v_ein,
    'ohne_inhaber', (select coalesce(jsonb_agg(distinct x), '[]'::jsonb) from jsonb_array_elements_text(v_ohne) x),
    'vertretung_rang', public.tagesbericht_vertretung_an(),
    'versionen', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'zurueck_auf', x.zurueck_auf, 'grund', x.grund,
                   'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer, 'ergebnis', x.ergebnis,
                   'zaehler', jsonb_build_object('ablaeufe', jsonb_array_length(coalesce(x.aenderungen -> 'ablaeufe', '[]'::jsonb)),
                                                 'klassen', jsonb_array_length(coalesce(x.aenderungen -> 'klassen', '[]'::jsonb)),
                                                 'aufgaben_neu', jsonb_array_length(coalesce(x.aenderungen -> 'themen_neu', '[]'::jsonb)),
                                                 'aufgaben_beendet', jsonb_array_length(coalesce(x.aenderungen -> 'themen_beendet', '[]'::jsonb)),
                                                 'vertretungen_neu', jsonb_array_length(coalesce(x.aenderungen -> 'zuordnungen_neu', '[]'::jsonb))),
                   'uebersprungen', coalesce(x.aenderungen -> 'uebersprungen', '[]'::jsonb),
                   -- « gilt » : la dernière version, un « übernehmen », et l'état est encore exactement son APRÈS : c'est là que « Zurücksetzen » est offert
                   'gilt', x.art = 'uebernehmen' and x.version = (select max(y.version) from public.netz_verteilung_versionen y)
                           and (x.nachher -> 'inhalt') = (v_z -> 'inhalt'))
                   order by x.version desc)
                 from (select * from public.netz_verteilung_versionen order by version desc limit 20) x), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_verteilung_lesen() from public, anon;
grant execute on function public.netz_verteilung_lesen() to authenticated, service_role;

-- ② Übernehmen ------------------------------------------------------------------------------
create or replace function public.netz_verteilung_uebernehmen(p_vorschlag jsonb, p_grund text, p_stand text, p_simulation jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verteilung_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text := public.netz_verteilung_grund(p_grund);
  v_liste jsonb := public.netz_verteilung_liste();
  v_ab date := public.tagesbericht_heute() + 1;
  v_vorher jsonb;
  v_nachher jsonb;
  v_e jsonb;
  v_s jsonb;
  v_lohn text;
  v_ids text[] := '{}';
  v_a public.tagesbericht_ablaeufe;
  v_t public.tagesbericht_themen;
  v_k public.netz_schutz_klassen;
  v_b public.tagesbericht_themen;
  v_ops jsonb := '[]'::jsonb;
  v_neu uuid;
  v_pos int;
  v_rang int;
  v_d boolean := public.tagesbericht_vertretung_an();
  v_p uuid;
  v_n int;
  v_schritte jsonb;
  v_abl jsonb := '[]'::jsonb;
  v_kl jsonb := '[]'::jsonb;
  v_th_neu jsonb := '[]'::jsonb;
  v_th_end jsonb := '[]'::jsonb;
  v_zu_neu jsonb := '[]'::jsonb;
  v_abt jsonb := '[]'::jsonb;
  v_skip jsonb := '[]'::jsonb;
  v_ohne jsonb := '[]'::jsonb;
  v_aus jsonb := '[]'::jsonb;
  v_version int;
  r jsonb;
  f text;
begin
  -- PAS D'ÉCRITURE SANS SIMULATION : le résumé chiffré, fait sur l'état lu (stand)
  if p_simulation is null or jsonb_typeof(p_simulation) <> 'object' or length(p_simulation::text) > 4000
     or p_simulation ->> 'art' is distinct from 'verteilung' or p_simulation ->> 'stand' is null or p_simulation ->> 'stand' is distinct from p_stand
     or coalesce(p_simulation ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_simulation ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  if p_vorschlag is null or jsonb_typeof(p_vorschlag) <> 'array' or jsonb_array_length(p_vorschlag) > 200 then
    raise exception 'Vorschlag ungültig' using errcode = '22023';
  end if;
  -- chaque entrée : la Lohn d'abord (une étape de paie n'est jamais déplacée, même si elle était dans la liste), puis l'appartenance
  for v_e in select e from jsonb_array_elements(p_vorschlag) e loop
    if jsonb_typeof(v_e) <> 'object' then
      raise exception 'Vorschlag ungültig: Eintrag' using errcode = '22023';
    end if;
    v_lohn := public.netz_verteilung_lohn(v_e);
    if v_lohn is not null then
      raise exception '%', v_lohn using errcode = '22023';
    end if;
    if not exists (select 1 from jsonb_array_elements(v_liste) x where x = v_e) then
      raise exception 'Vorschlag ungültig: „%“ steht nicht (so) in der beschlossenen Liste', coalesce(v_e ->> 'id', '—') using errcode = '22023';
    end if;
    if (v_e ->> 'id') = any (v_ids) then
      raise exception 'Vorschlag ungültig: „%“ doppelt', v_e ->> 'id' using errcode = '22023';
    end if;
    v_ids := v_ids || (v_e ->> 'id');
  end loop;
  if coalesce(array_length(v_ids, 1), 0) <> jsonb_array_length(v_liste) then
    raise exception 'Vorschlag unvollständig: die Liste wird nur als Ganzes übernommen' using errcode = '22023';
  end if;
  -- la liste du serveur aussi (garde de la décision : aucune entrée de Lohn n'y est)
  for v_e in select e from jsonb_array_elements(v_liste) e loop
    v_lohn := public.netz_verteilung_lohn(v_e);
    if v_lohn is not null then
      raise exception '%', v_lohn using errcode = '22023';
    end if;
  end loop;

  perform pg_advisory_xact_lock(hashtext('netz_verteilung'));
  v_vorher := public.netz_verteilung_zustand();
  if p_stand is null or p_stand is distinct from md5(v_vorher::text) then
    raise exception 'Inzwischen geändert — bitte neu laden und erneut simulieren' using errcode = 'PT409';
  end if;

  -- ③ préconditions, TOUT OU RIEN ----------------------------------------------------------------
  for v_e in select e from jsonb_array_elements(v_liste) e where e ->> 'art' in ('schritt', 'einstufung') loop
    select s into v_s from public.tagesbericht_ablaeufe a cross join lateral jsonb_array_elements(a.schritte) s
     where a.id = v_e ->> 'ablauf_id' and a.archiviert_am is null and (s ->> 'nr') = (v_e ->> 'nr') limit 1;
    if v_s is null or v_s ->> 'funktion_id' is distinct from coalesce(v_e ->> 'von', v_e ->> 'funktion_id')
       or v_s ->> 'titel' is distinct from coalesce(v_e ->> 'titel_vorher', v_e ->> 'titel') then
      raise exception 'Verteilung: Schritt %#% ist nicht mehr im Stand der Liste — nichts geändert', v_e ->> 'ablauf_id', v_e ->> 'nr' using errcode = '22023';
    end if;
    select * into v_k from public.netz_schutz_klassen k where k.art = 'schritt' and k.element = (v_e ->> 'ablauf_id') || '#' || (v_e ->> 'nr') for update;
    if v_k.art is null or v_k.kategorie is distinct from v_e ->> 'klasse'
       or v_k.fingerabdruck is distinct from md5((v_s ->> 'funktion_id') || '|' || (v_s ->> 'titel')) then
      raise exception 'Verteilung: die Einstufung von %#% passt nicht zur Liste — nichts geändert', v_e ->> 'ablauf_id', v_e ->> 'nr' using errcode = '22023';
    end if;
    if v_e ->> 'art' = 'schritt' then
      if not exists (select 1 from public.tagesbericht_funktionen x where x.id = v_e ->> 'nach' and x.archiviert_am is null) then
        raise exception 'Verteilung: Funktion „%“ unbekannt oder archiviert — nichts geändert', v_e ->> 'nach' using errcode = '22023';
      end if;
      if length(btrim(v_e ->> 'titel_nachher')) not between 1 and 120 then
        raise exception 'Verteilung: Titel von %#% (1–120 Zeichen)', v_e ->> 'ablauf_id', v_e ->> 'nr' using errcode = '22023';
      end if;
    end if;
  end loop;
  for v_e in select e from jsonb_array_elements(v_liste) e where e ->> 'art' = 'vertretung' loop
    foreach f in array array[v_e ->> 'funktion_id', v_e ->> 'vertreten_durch'] loop
      if not exists (select 1 from public.tagesbericht_funktionen x where x.id = f and x.archiviert_am is null) then
        raise exception 'Verteilung: Funktion „%“ unbekannt oder archiviert — nichts geändert', f using errcode = '22023';
      end if;
    end loop;
  end loop;
  if exists (select 1 from jsonb_array_elements(v_liste) e where e ->> 'art' = 'abteilung') and not public.tagesbericht_auftrag_an() then
    raise exception 'Verteilung: Abteilungen brauchen die Aufträge (tagesbericht:auftrag) — nichts geändert' using errcode = '22023';
  end if;

  -- ④ Aufgaben : nouvelle + « Entfällt ab » (fin datée, jamais de DELETE) ------------------------------------------
  for v_e in select e from jsonb_array_elements(v_liste) e where e ->> 'art' = 'aufgabe' order by e ->> 'id' loop
    v_t := public.netz_verteilung_aufgabe(v_e ->> 'funktion_id', (v_e ->> 'position')::int, v_e ->> 'titel_anfang');
    if v_t.id is null or (v_t.gueltig_bis is not null and v_t.gueltig_bis < v_ab) then
      raise exception 'Verteilung: Aufgabe % (Funktion %, Position %) nicht gefunden oder schon beendet — nichts geändert',
        v_e ->> 'id', v_e ->> 'funktion_id', v_e ->> 'position' using errcode = '22023';
    end if;
    if v_e ->> 'aktion' = 'entfaellt' then
      v_b := public.netz_verteilung_aufgabe(v_e -> 'bleibt' ->> 'funktion_id', (v_e -> 'bleibt' ->> 'position')::int, v_t.titel);
      if v_b.id is null or v_b.titel is distinct from v_t.titel or (v_b.gueltig_bis is not null and v_b.gueltig_bis < v_ab) then
        v_skip := v_skip || to_jsonb(v_e ->> 'id');   -- pas EXACTEMENT un doublon : laissée, signalée
        continue;
      end if;
    else
      if not exists (select 1 from public.tagesbericht_funktionen x where x.id = v_e ->> 'nach' and x.archiviert_am is null) then
        raise exception 'Verteilung: Funktion „%“ unbekannt oder archiviert — nichts geändert', v_e ->> 'nach' using errcode = '22023';
      end if;
      v_neu := gen_random_uuid();
      select coalesce(max(t.position), 0) + 1 into v_pos from public.tagesbericht_themen t where t.funktion_id = v_e ->> 'nach' and t.archiviert_am is null;
      v_ops := v_ops || jsonb_build_object('art', 'thema', 'id', v_neu, 'funktion_id', v_e ->> 'nach', 'titel', v_t.titel, 'position', v_pos,
                                           'gueltig_ab', v_ab, 'gueltig_bis', null, 'archiviert', false);
      v_th_neu := v_th_neu || jsonb_build_object('id', v_neu, 'eintrag', v_e ->> 'id', 'funktion_id', v_e ->> 'nach', 'position', v_pos);
    end if;
    -- « Entfällt ab » = schliessen (stammOps.js) : la veille de ab ; une Aufgabe qui ne commence qu'à ab ou après est archivée
    v_ops := v_ops || jsonb_build_object('art', 'thema', 'id', v_t.id, 'funktion_id', v_t.funktion_id, 'titel', v_t.titel, 'position', v_t.position,
                                         'gueltig_ab', v_t.gueltig_ab,
                                         'gueltig_bis', case when v_t.gueltig_ab >= v_ab then v_t.gueltig_bis else least(coalesce(v_t.gueltig_bis, v_ab - 1), v_ab - 1) end,
                                         'archiviert', v_t.gueltig_ab >= v_ab);
    v_th_end := v_th_end || jsonb_build_object('id', v_t.id, 'eintrag', v_e ->> 'id', 'gueltig_bis', v_t.gueltig_bis);
  end loop;

  -- ⑤ Vertretungen, par fonction : chaque titulaire actif de la fonction qui remplace, ab demain -----------------------
  for v_e in select e from jsonb_array_elements(v_liste) e where e ->> 'art' = 'vertretung' order by e ->> 'id' loop
    if v_e ? 'ausnahme' then
      v_aus := v_aus || jsonb_build_object('eintrag', v_e ->> 'id', 'schritt', v_e -> 'ausnahme' ->> 'schritt', 'an', v_e -> 'ausnahme' ->> 'an');
    end if;
    select count(*) into v_n from public.tagesbericht_zuordnungen z join public.profiles p on p.id = z.profil_id
     where z.funktion_id = v_e ->> 'vertreten_durch' and z.art = 'haupt' and z.archiviert_am is null
       and z.gueltig_ab <= v_ab and (z.gueltig_bis is null or z.gueltig_bis >= v_ab)
       and p.role = 'disposition' and coalesce(p.aktiv, true) and public.tagesbericht_schreibt(p.id);
    if v_n = 0 then
      v_ohne := v_ohne || jsonb_build_object('eintrag', v_e ->> 'id', 'funktion_id', v_e ->> 'vertreten_durch');
      continue;
    end if;
    select coalesce(max(z.rang), 0) into v_rang from public.tagesbericht_zuordnungen z
     where z.funktion_id = v_e ->> 'funktion_id' and z.art = 'vertretung' and z.archiviert_am is null
       and (z.gueltig_bis is null or z.gueltig_bis >= v_ab);
    for v_p in select distinct z.profil_id from public.tagesbericht_zuordnungen z join public.profiles p on p.id = z.profil_id
                where z.funktion_id = v_e ->> 'vertreten_durch' and z.art = 'haupt' and z.archiviert_am is null
                  and z.gueltig_ab <= v_ab and (z.gueltig_bis is null or z.gueltig_bis >= v_ab)
                  and p.role = 'disposition' and coalesce(p.aktiv, true) and public.tagesbericht_schreibt(p.id)
                  and not exists (select 1 from public.tagesbericht_zuordnungen x where x.profil_id = z.profil_id and x.funktion_id = v_e ->> 'funktion_id'
                                    and x.archiviert_am is null and (x.gueltig_bis is null or x.gueltig_bis >= v_ab))
                order by z.profil_id loop
      v_neu := gen_random_uuid();
      v_rang := v_rang + 1;
      v_ops := v_ops || (jsonb_build_object('art', 'zuordnung', 'id', v_neu, 'profil_id', v_p, 'funktion_id', v_e ->> 'funktion_id', 'rolle', 'vertretung',
                                            'gueltig_ab', v_ab, 'gueltig_bis', null, 'archiviert', false)
                         || case when v_d then jsonb_build_object('rang', case when v_rang <= 20 then v_rang end) else '{}'::jsonb end);
      v_zu_neu := v_zu_neu || jsonb_build_object('id', v_neu, 'eintrag', v_e ->> 'id', 'funktion_id', v_e ->> 'funktion_id');
    end loop;
  end loop;
  if jsonb_array_length(v_ops) > 0 then
    perform public.tagesbericht_stamm_schreiben(v_ops);   -- la porte du Stamm, telle quelle (ses gardes, tout ou rien)
  end if;

  -- ⑥ modèles : une version + 1 par Ablauf, par tagesbericht_ablauf_schreiben -------------------------------------------
  for v_a in select a.* from public.tagesbericht_ablaeufe a
              where a.id in (select e ->> 'ablauf_id' from jsonb_array_elements(v_liste) e where e ->> 'art' = 'schritt')
              order by a.id for update loop
    select coalesce(jsonb_agg(case when x.e is null then s
                                   else jsonb_build_object('nr', (s ->> 'nr')::int, 'funktion_id', x.e ->> 'nach', 'titel', x.e ->> 'titel_nachher',
                                                           'frist_werktage', (s ->> 'frist_werktage')::numeric::int) end order by o), '[]'::jsonb)
      into v_schritte
      from jsonb_array_elements(v_a.schritte) with ordinality q(s, o)
      left join lateral (select e from jsonb_array_elements(v_liste) e
                          where e ->> 'art' = 'schritt' and e ->> 'ablauf_id' = v_a.id and (e ->> 'nr') = (s ->> 'nr')) x(e) on true;
    r := public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', v_a.id, 'name', v_a.name, 'version', v_a.version,
                                                                  'schritte', v_schritte, 'archiviert', false));
    v_abl := v_abl || jsonb_build_object('id', v_a.id, 'version_vorher', v_a.version, 'version_nachher', (r ->> 'version')::int);
  end loop;

  -- ⑦ Abteilungen (P2), par la porte existante ------------------------------------------------------------------
  for v_e in select e from jsonb_array_elements(v_liste) e where e ->> 'art' = 'abteilung' order by e ->> 'id' loop
    v_abt := v_abt || jsonb_build_object('funktion_id', v_e ->> 'funktion_id', 'rolle', v_e ->> 'rolle',
                        'vorher', (select x.rolle from public.tagesbericht_funktion_abteilungen x where x.funktion_id = v_e ->> 'funktion_id'));
    perform public.tagesbericht_auftrag_abteilung_setzen(v_e ->> 'funktion_id', v_e ->> 'rolle');
  end loop;

  -- ⑧ l'Einstufung suit l'étape : même classe (ou celle de la U-liste) sur la nouvelle empreinte ------------------------
  for v_e in select e from jsonb_array_elements(v_liste) e where e ->> 'art' in ('schritt', 'einstufung') order by e ->> 'id' loop
    update public.netz_schutz_klassen k
       set kategorie = v_e ->> 'klasse_nachher',
           grund = left('Verteilung 04.12 (T16): ' || (v_e ->> 'grund'), 300),
           geaendert_von = v_wer,
           fingerabdruck = md5(coalesce(v_e ->> 'nach', v_e ->> 'funktion_id') || '|' || coalesce(v_e ->> 'titel_nachher', v_e ->> 'titel'))
     where k.art = 'schritt' and k.element = (v_e ->> 'ablauf_id') || '#' || (v_e ->> 'nr');
    v_kl := v_kl || jsonb_build_object('element', (v_e ->> 'ablauf_id') || '#' || (v_e ->> 'nr'), 'klasse', v_e ->> 'klasse', 'klasse_nachher', v_e ->> 'klasse_nachher');
  end loop;
  -- contrôle : chaque empreinte classée = l'étape vivante (une étape déplacée n'est jamais « neu »)
  if exists (select 1 from jsonb_array_elements(v_liste) e
              join public.netz_schutz_klassen k on k.art = 'schritt' and k.element = (e ->> 'ablauf_id') || '#' || (e ->> 'nr')
              join public.tagesbericht_ablaeufe a on a.id = e ->> 'ablauf_id'
              cross join lateral jsonb_array_elements(a.schritte) s
             where e ->> 'art' in ('schritt', 'einstufung') and (s ->> 'nr') = (e ->> 'nr')
               and k.fingerabdruck is distinct from md5((s ->> 'funktion_id') || '|' || (s ->> 'titel'))) then
    raise exception 'Verteilung: Einstufung und Schritt passen nicht zusammen — nichts geändert' using errcode = '22023';
  end if;

  v_nachher := public.netz_verteilung_zustand();
  select coalesce(max(version), 0) + 1 into v_version from public.netz_verteilung_versionen;
  insert into public.netz_verteilung_versionen (version, art, vorher, nachher, aenderungen, ergebnis, grund, geaendert_von)
  values (v_version, 'uebernehmen', v_vorher, v_nachher,
          jsonb_build_object('ab', v_ab, 'ablaeufe', v_abl, 'klassen', v_kl, 'themen_neu', v_th_neu, 'themen_beendet', v_th_end,
                             'zuordnungen_neu', v_zu_neu, 'abteilungen', v_abt, 'uebersprungen', v_skip, 'ohne_inhaber', v_ohne, 'ausnahmen', v_aus),
          p_simulation, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'ab', v_ab, 'stand', md5(v_nachher::text),
    'ablaeufe', jsonb_array_length(v_abl), 'klassen', jsonb_array_length(v_kl), 'aufgaben_neu', jsonb_array_length(v_th_neu),
    'aufgaben_beendet', jsonb_array_length(v_th_end), 'vertretungen_neu', jsonb_array_length(v_zu_neu),
    'abteilungen', jsonb_array_length(v_abt), 'uebersprungen', v_skip, 'ohne_inhaber', v_ohne, 'ausnahmen', v_aus);
end;
$$;
revoke all on function public.netz_verteilung_uebernehmen(jsonb, text, text, jsonb) from public, anon;
grant execute on function public.netz_verteilung_uebernehmen(jsonb, text, text, jsonb) to authenticated, service_role;

-- ③ Zurücksetzen ----------------------------------------------------------------------------
create or replace function public.netz_verteilung_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_verteilung_leitung();
  v_grund text := public.netz_verteilung_grund(p_grund);
  v public.netz_verteilung_versionen;
  v_jetzt jsonb;
  v_danach jsonb;
  v_ops jsonb := '[]'::jsonb;
  v_x jsonb;
  v_alt jsonb;
  v_t public.tagesbericht_themen;
  v_z public.tagesbericht_zuordnungen;
  v_a public.tagesbericht_ablaeufe;
  v_version int;
begin
  perform pg_advisory_xact_lock(hashtext('netz_verteilung'));
  select * into v from public.netz_verteilung_versionen x where x.version = p_version and x.art = 'uebernehmen';
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  if exists (select 1 from public.netz_verteilung_versionen y where y.version > v.version) then
    raise exception 'Diese Version gilt nicht mehr — bitte neu laden' using errcode = 'PT409';
  end if;
  v_jetzt := public.netz_verteilung_zustand();
  if (v_jetzt -> 'inhalt') is distinct from (v.nachher -> 'inhalt') then
    raise exception 'Inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  if jsonb_array_length(coalesce(v.aenderungen -> 'abteilungen', '[]'::jsonb)) > 0 and not public.tagesbericht_auftrag_an() then
    raise exception 'Zurücksetzen: Abteilungen brauchen die Aufträge (tagesbericht:auftrag) — nichts geändert' using errcode = '22023';
  end if;

  -- Aufgaben : les neuves archivées, les finies rouvertes (leur fin d'avant) ; Zuordnungen neuves archivées ------------------
  for v_x in select x from jsonb_array_elements(coalesce(v.aenderungen -> 'themen_neu', '[]'::jsonb)) x loop
    select * into v_t from public.tagesbericht_themen t where t.id = (v_x ->> 'id')::uuid;
    v_ops := v_ops || jsonb_build_object('art', 'thema', 'id', v_t.id, 'funktion_id', v_t.funktion_id, 'titel', v_t.titel, 'position', v_t.position,
                                         'gueltig_ab', v_t.gueltig_ab, 'gueltig_bis', v_t.gueltig_bis, 'archiviert', true);
  end loop;
  for v_x in select x from jsonb_array_elements(coalesce(v.aenderungen -> 'themen_beendet', '[]'::jsonb)) x loop
    select * into v_t from public.tagesbericht_themen t where t.id = (v_x ->> 'id')::uuid;
    v_ops := v_ops || jsonb_build_object('art', 'thema', 'id', v_t.id, 'funktion_id', v_t.funktion_id, 'titel', v_t.titel, 'position', v_t.position,
                                         'gueltig_ab', v_t.gueltig_ab, 'gueltig_bis', v_x -> 'gueltig_bis', 'archiviert', false);
  end loop;
  for v_x in select x from jsonb_array_elements(coalesce(v.aenderungen -> 'zuordnungen_neu', '[]'::jsonb)) x loop
    select * into v_z from public.tagesbericht_zuordnungen z where z.id = (v_x ->> 'id')::uuid;
    v_ops := v_ops || jsonb_build_object('art', 'zuordnung', 'id', v_z.id, 'profil_id', v_z.profil_id, 'funktion_id', v_z.funktion_id, 'rolle', v_z.art,
                                         'gueltig_ab', v_z.gueltig_ab, 'gueltig_bis', v_z.gueltig_bis, 'archiviert', true);
  end loop;
  if jsonb_array_length(v_ops) > 0 then
    perform public.tagesbericht_stamm_schreiben(v_ops);
  end if;

  -- modèles : les étapes d'avant, une version + 1 ---------------------------------------------------------------
  for v_x in select x from jsonb_array_elements(v.vorher -> 'inhalt' -> 'ablaeufe') x
              where x ->> 'id' in (select y ->> 'id' from jsonb_array_elements(coalesce(v.aenderungen -> 'ablaeufe', '[]'::jsonb)) y) loop
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_x ->> 'id' for update;
    perform public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', v_a.id, 'name', v_a.name, 'version', v_a.version,
                                                                     'schritte', v_x -> 'schritte', 'archiviert', false));
  end loop;

  -- Abteilungen d'avant ----------------------------------------------------------------------------------------
  for v_x in select x from jsonb_array_elements(coalesce(v.aenderungen -> 'abteilungen', '[]'::jsonb)) x loop
    perform public.tagesbericht_auftrag_abteilung_setzen(v_x ->> 'funktion_id', v_x ->> 'vorher');
  end loop;

  -- Einstufung d'avant (classe, empreinte, motif) ------------------------------------------------------------------
  for v_x in select x from jsonb_array_elements(v.vorher -> 'inhalt' -> 'klassen') x loop
    select x into v_alt from jsonb_array_elements(v_jetzt -> 'inhalt' -> 'klassen') x where x ->> 'element' = v_x ->> 'element';
    continue when v_alt is not distinct from v_x or v_x ->> 'kategorie' is null;
    update public.netz_schutz_klassen k
       set kategorie = v_x ->> 'kategorie', grund = v_x ->> 'grund', fingerabdruck = v_x ->> 'fingerabdruck', geaendert_von = v_wer
     where k.art = 'schritt' and k.element = v_x ->> 'element';
  end loop;

  v_danach := public.netz_verteilung_zustand();
  if (v_danach -> 'inhalt') is distinct from (v.vorher -> 'inhalt') then
    raise exception 'Zurücksetzen nicht exakt möglich — nichts geändert' using errcode = '22023';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_verteilung_versionen;
  insert into public.netz_verteilung_versionen (version, art, zurueck_auf, vorher, nachher, aenderungen, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.version, v_jetzt, v_danach, v.aenderungen, null, v_grund, v_wer);
  return jsonb_build_object('version', v_version, 'zurueck_auf', v.version, 'stand', md5(v_danach::text));
end;
$$;
revoke all on function public.netz_verteilung_zurueck(int, text) from public, anon;
grant execute on function public.netz_verteilung_zurueck(int, text) to authenticated, service_role;
