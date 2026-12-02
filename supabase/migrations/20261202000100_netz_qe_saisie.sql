-- =============================================================================
-- 20261202000100 · NETZ — LA FICHE Q-E ÉCRITE PAR CODE (lot « netz-qe-saisie », M9, 02.12). BROUILLON M9 — POSÉ PAR
-- M3 SEULEMENT, après son GO. Prérequis : 20261128900100 (ancre), 20261126120000 (Fristen), 20261125270000 (Abläufe).
--
-- DÉCISION ÉCRITE DE LA PROPRIÉTAIRE (02.12, par M3) : « Je ne veux pas saisir la fiche Q-E à la main. Fais-la créer par
-- code, exactement comme dans SAISIE-QE-QR.md, partie Q-E seulement, avec les ids qm_jahresbewertung,
-- projekt_wochenstatus, altfall_klaerung, ausschreibung_angebot, steuer_finanzamt. »
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:qe_saisie_1202. Garde canonique :
--   coalesce((select value->>'netz:qe_saisie_1202' from public.app_config where key='read_from'),'') = 'an'
-- La clé AUTORISE UNE ÉCRITURE : M3 l'allume, la propriétaire clique UNE FOIS « Q-E anlegen » (onglet Abläufe, son propre
-- compte : public.netz_qe_saisie_1202()), puis M3 la rend « aus ». Aucun appel au nom d'autrui.
-- Un second appel ne change rien (idempotent) ; clé AUS : 55000 avant toute autre lecture, rien lu ni écrit.
--
-- POURQUOI UNE FONCTION APPELÉE (et non un corps de migration qui écrit) : (a) poser la migration n'écrit RIEN, quel que
-- soit l'état de la clé au moment du db push ; (b) l'écriture passe par les PORTES DES ÉCRANS, qui exigent la Leitung
-- (tagesbericht_konto() = 'leitung', donc un auth.uid()) : un corps de migration n'a pas d'auth.uid() et devrait
-- recopier les contrôles en contournant les portes. Ici RIEN n'est recopié : la fonction APPELLE, telles qu'elles sont,
--   · public.tagesbericht_stamm_schreiben(jsonb)      — « Aufgabe anlegen » → « Speichern » (Stamm › Aufgaben), une op
--     `thema` par Aufgabe, id neuf, position = dernière + 1 (StammEditor : `naechste`), gültig ab 01.12.2026 ;
--   · public.tagesbericht_frist_schreiben(jsonb, int) — « Frist festlegen » → « Frist speichern » ({ thema_id, regel },
--     sans gueltig_ab : le jour du serveur, comme l'écran) ;
--   · public.tagesbericht_ablauf_schreiben(jsonb)     — « Neuer Ablauf » / « Bearbeiten » → « Speichern » (Abläufe),
--     avec ses refus, sa version (+1 à chaque modification, PT409 sur version périmée) et geaendert_von = la Leitung.
-- Les Abläufe EN COURS gardent leur copie figée (state:ketten, ablaufKopie) : aucune ligne de state n'est touchée.
--
-- CE QUI EST ÉCRIT (SAISIE-QE-QR.md §2, §3, §4 ; §5 Q-R ANNULÉ ; §6 liens : lot m9/netz-liens-qe) :
--   §2  12 Aufgaben : projekt_altlasten_steuer 7…12 (6 neuves), ausschreibung_qm 6…11 (6 neuves ; le titre « 11 Aufgaben
--       neuves » de la SAISIE §2 compte mal, son §9 donne bien 12 et 11 Aufgaben actuelles) ; Fristen : 5
--       (pas 9 monatlich 15 ; pas 10 wöchentlich Freitag ; aqm 6 wöchentlich Montag ; aqm 7 quartalsweise 1. Monat 15 ;
--       aqm 9 jährlich 15.01.) — SEULEMENT si tagesbericht:fristen est « an » (l'écran n'a le bouton qu'alors) ; sinon
--       comptées « fristen_aus » et rien n'est posé ; un appel suivant, clé fristen allumée, les pose.
--   §3  5 Abläufe neufs, sous ces ids EXACTS : E1 ausschreibung_angebot (6 Schritte), E2 qm_jahresbewertung (4),
--       E3 steuer_finanzamt (5), E4 altfall_klaerung (3), E5 projekt_wochenstatus (3) ; Name = le nom LONG de la SAISIE
--       (le détour « nom court puis nom long » de l'écran ne sert qu'à tirer l'id du nom : ici l'id est donné, version 1).
--   §4  X1 neue_baustelle Schritt 7, X2 jahresabschluss Schritt 6, X3 nichtkonformitaet Schritt 5 : ajoutés EN DERNIER,
--       étapes existantes recopiées à l'identique (ancres comprises) → une NOUVELLE VERSION du modèle (« Bearbeiten »).
-- RIEN D'AUTRE : aucune Abteilung (P2), aucune Frist pour l'Aufgabe 8 de projekt_altlasten_steuer (P5 : deux règles
-- proposées, aucune marquée principale), aucune fin pour l'Aufgabe 10 (P1), aucune ancre « fest » (étapes sans
-- aufgabe_id, comme un « Neuer Ablauf » de l'écran), aucun lien (catalogue du code).
--
-- IDEMPOTENT : Aufgabe présente par (funktion_id, titel) — même archivée — : sautée ; une Aufgabe qui a déjà une Frist
-- (active ou archivée) : sautée ; Ablauf présent par id : sauté (jamais réécrit) ; X déjà en dernière place (même
-- fonction, même titre) : sauté. Rejeu = zéro changement.
-- TOUT OU RIEN : une précondition fausse refuse (22023) et rien n'est écrit :
--   · les deux fonctions et les six fonctions des étapes existent et ne sont pas archivées ;
--   · Aufgaben actuelles de la fonction, hors celles de la liste = 6 (projekt_altlasten_steuer) et 5 (ausschreibung_qm)
--     (SAISIE §2 « Avant de commencer » : sinon les positions ne tombent plus juste) ;
--   · X : le modèle existe, n'est pas archivé, et compte 6 / 5 / 4 Schritte (SAISIE §4 : « ne pas enregistrer »).
-- Aucun DELETE, aucun DROP, aucun TRUNCATE, aucune table, aucune colonne, aucune fonction existante redéfinie, aucun
-- droit sur un objet existant. Aucun nom de personne, aucun uuid de personne (geaendert_von = auth.uid() de l'appelant,
-- posé par les portes elles-mêmes). PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel.
-- Inverse : supabase/rollback/20261202000100_netz_qe_saisie_inverse.sql (55000 tant que la clé est « an » ; retire les
-- deux fonctions ; ne touche aucune donnée — archivage documenté dans la fiche).
-- Fiche : docs/schalter/netz-qe-saisie-1202.md · Banc : src/lib/zwilling/__tests__/netz-qe-saisie-1202-pglite.test.js
-- =============================================================================

create or replace function public.netz_qe_saisie_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:qe_saisie_1202' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_qe_saisie_an() from public, anon, authenticated;
grant execute on function public.netz_qe_saisie_an() to service_role;

create or replace function public.netz_qe_saisie_1202()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  -- §2 : dans l'ordre de saisie (la position suit l'ordre) ; regel null = aucune Frist (7, 8 ⚑ P5, 11, 12 ; aqm 8, 10, 11)
  c_aufgaben constant jsonb := $j$[
    {"f":"projekt_altlasten_steuer","t":"Steuerbescheide prüfen und Einspruchsfristen überwachen","r":null},
    {"f":"projekt_altlasten_steuer","t":"Steuervorauszahlungen und Steuertermine überwachen","r":null},
    {"f":"projekt_altlasten_steuer","t":"Altfälle-Liste führen und nachverfolgen","r":{"art":"monatlich","tag":15}},
    {"f":"projekt_altlasten_steuer","t":"Projekt-Statusbericht an die Geschäftsführung","r":{"art":"woechentlich","wochentag":5}},
    {"f":"projekt_altlasten_steuer","t":"SPEZIALE AUFGABEN","r":null},
    {"f":"projekt_altlasten_steuer","t":"SONSTIGES","r":null},
    {"f":"ausschreibung_qm","t":"Vergabeportale und Ausschreibungen sichten","r":{"art":"woechentlich","wochentag":1}},
    {"f":"ausschreibung_qm","t":"Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten","r":{"art":"quartalsweise","monat":1,"tag":15}},
    {"f":"ausschreibung_qm","t":"Angebotsunterlagen zusammenstellen und Abgabefristen überwachen","r":null},
    {"f":"ausschreibung_qm","t":"Jährliche QM-Bewertung (Management-Review)","r":{"art":"jaehrlich","monat":1,"tag":15}},
    {"f":"ausschreibung_qm","t":"SPEZIALE AUFGABEN","r":null},
    {"f":"ausschreibung_qm","t":"SONSTIGES","r":null}
  ]$j$::jsonb;
  c_basis constant jsonb := '{"projekt_altlasten_steuer":6,"ausschreibung_qm":5}'::jsonb;
  c_ab constant date := date '2026-12-01';
  -- §3 : E1…E5 (ids donnés par la propriétaire ; Name long de la SAISIE)
  c_ablaeufe constant jsonb := $j$[
    {"id":"ausschreibung_angebot","name":"Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe","schritte":[
      {"nr":1,"funktion_id":"ausschreibung_qm","titel":"Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen","frist_werktage":2},
      {"nr":2,"funktion_id":"rechnungswesen","titel":"Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)","frist_werktage":3},
      {"nr":3,"funktion_id":"sicherung","titel":"Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren","frist_werktage":3},
      {"nr":4,"funktion_id":"rechnungswesen","titel":"Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen","frist_werktage":3},
      {"nr":5,"funktion_id":"ausschreibung_qm","titel":"Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen","frist_werktage":2},
      {"nr":6,"funktion_id":"ausschreibung_qm","titel":"Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben","frist_werktage":1}]},
    {"id":"qm_jahresbewertung","name":"QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen","schritte":[
      {"nr":1,"funktion_id":"ausschreibung_qm","titel":"Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)","frist_werktage":10},
      {"nr":2,"funktion_id":"qm","titel":"Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern","frist_werktage":5},
      {"nr":3,"funktion_id":"ausschreibung_qm","titel":"Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen","frist_werktage":5},
      {"nr":4,"funktion_id":"qm","titel":"QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren","frist_werktage":3}]},
    {"id":"steuer_finanzamt","name":"Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung","schritte":[
      {"nr":1,"funktion_id":"projekt_altlasten_steuer","titel":"Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen","frist_werktage":1},
      {"nr":2,"funktion_id":"buchhaltung","titel":"Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen","frist_werktage":3},
      {"nr":3,"funktion_id":"projekt_altlasten_steuer","titel":"Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF","frist_werktage":5},
      {"nr":4,"funktion_id":"projekt_altlasten_steuer","titel":"Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)","frist_werktage":3},
      {"nr":5,"funktion_id":"buchhaltung","titel":"Kontoführung: Steuerzahlung erfassen und abgleichen","frist_werktage":2}]},
    {"id":"altfall_klaerung","name":"Altfall: Klärung eines offenen Altfalls","schritte":[
      {"nr":1,"funktion_id":"projekt_altlasten_steuer","titel":"Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären","frist_werktage":5},
      {"nr":2,"funktion_id":"projekt_altlasten_steuer","titel":"Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen","frist_werktage":5},
      {"nr":3,"funktion_id":"projekt_altlasten_steuer","titel":"Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen","frist_werktage":10}]},
    {"id":"projekt_wochenstatus","name":"Großprojekt: Wochenstand und Steuerung","schritte":[
      {"nr":1,"funktion_id":"projekt_altlasten_steuer","titel":"Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)","frist_werktage":2},
      {"nr":2,"funktion_id":"rechnungswesen","titel":"Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern","frist_werktage":2},
      {"nr":3,"funktion_id":"projekt_altlasten_steuer","titel":"Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen","frist_werktage":1}]}
  ]$j$::jsonb;
  -- §4 : X1…X3, en DERNIÈRE place ; "vorher" = le nombre de Schritte attendu avant l'ajout
  c_zusaetze constant jsonb := $j$[
    {"id":"neue_baustelle","vorher":6,"schritt":{"funktion_id":"ausschreibung_qm","titel":"Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart","frist_werktage":5}},
    {"id":"jahresabschluss","vorher":5,"schritt":{"funktion_id":"projekt_altlasten_steuer","titel":"Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen","frist_werktage":10}},
    {"id":"nichtkonformitaet","vorher":4,"schritt":{"funktion_id":"ausschreibung_qm","titel":"Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten","frist_werktage":2}}
  ]$j$::jsonb;
  c_funktionen constant text[] := array['projekt_altlasten_steuer', 'ausschreibung_qm', 'rechnungswesen', 'sicherung', 'qm', 'buchhaltung'];
  v_fristen_an boolean;
  v_f text;
  v_n int;
  v_e jsonb;
  v_thema uuid;
  v_pos int;
  v_a public.tagesbericht_ablaeufe;
  v_letzt jsonb;
  n_aufg int := 0; n_aufg_da int := 0;
  n_frist int := 0; n_frist_da int := 0; n_frist_aus int := 0;
  n_abl int := 0; n_abl_da int := 0;
  n_zus int := 0; n_zus_da int := 0;
begin
  -- ① la clé, AVANT toute autre lecture (55000, rien lu ni écrit)
  if not public.netz_qe_saisie_an() then
    raise exception 'Die Q-E-Erfassung ist ausgeschaltet (netz:qe_saisie_1202)' using errcode = '55000';
  end if;
  -- ② la Leitung (tagesbericht:modul, tagesbericht:ablauf, sonder.vollzugriff ; sinon 42501) — la porte des écrans
  if public.tagesbericht_ablauf_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung — Abläufe pflegt die Geschäftsführung' using errcode = '42501';
  end if;
  v_fristen_an := public.tagesbericht_fristen_an();

  -- ③ préconditions (tout ou rien)
  foreach v_f in array c_funktionen loop
    perform 1 from public.tagesbericht_funktionen f where f.id = v_f and f.archiviert_am is null for update;
    if not found then
      raise exception 'Q-E: Funktion „%“ fehlt oder ist archiviert — nichts geschrieben', v_f using errcode = '22023';
    end if;
  end loop;
  for v_f in select jsonb_object_keys(c_basis) loop
    select count(*) into v_n
      from public.tagesbericht_themen t
     where t.funktion_id = v_f and t.archiviert_am is null
       and (t.gueltig_bis is null or t.gueltig_bis >= public.tagesbericht_heute())
       and not exists (select 1 from jsonb_array_elements(c_aufgaben) x where x ->> 'f' = v_f and x ->> 't' = t.titel);
    if v_n <> (c_basis ->> v_f)::int then
      raise exception 'Q-E: Funktion „%“ hat % aktuelle Aufgaben statt % — nichts geschrieben (SAISIE §2)', v_f, v_n, c_basis ->> v_f
        using errcode = '22023';
    end if;
  end loop;
  for v_e in select x from jsonb_array_elements(c_zusaetze) x loop
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_e ->> 'id' for update;
    if v_a.id is null or v_a.archiviert_am is not null then
      raise exception 'Q-E: Ablauf „%“ fehlt oder ist archiviert — nichts geschrieben (SAISIE §4)', v_e ->> 'id' using errcode = '22023';
    end if;
    v_letzt := v_a.schritte -> (jsonb_array_length(v_a.schritte) - 1);
    if not (jsonb_array_length(v_a.schritte) = (v_e ->> 'vorher')::int + 1
            and v_letzt ->> 'funktion_id' = v_e #>> '{schritt,funktion_id}' and v_letzt ->> 'titel' = v_e #>> '{schritt,titel}')
       and jsonb_array_length(v_a.schritte) <> (v_e ->> 'vorher')::int then
      raise exception 'Q-E: Ablauf „%“ hat % Schritte statt % — nichts geschrieben (SAISIE §4)', v_e ->> 'id',
        jsonb_array_length(v_a.schritte), v_e ->> 'vorher' using errcode = '22023';
    end if;
  end loop;

  -- ④ §2 Stamm › Aufgaben : « Aufgabe anlegen » → « Speichern », une op par Aufgabe, dans l'ordre
  for v_e in select x from jsonb_array_elements(c_aufgaben) with ordinality e(x, o) order by o loop
    if exists (select 1 from public.tagesbericht_themen t where t.funktion_id = v_e ->> 'f' and t.titel = v_e ->> 't') then
      n_aufg_da := n_aufg_da + 1;
    else
      select least(999, coalesce(max(t.position) + 1, 0)) into v_pos from public.tagesbericht_themen t where t.funktion_id = v_e ->> 'f';
      perform public.tagesbericht_stamm_schreiben(jsonb_build_array(jsonb_build_object(
        'art', 'thema', 'id', gen_random_uuid(), 'funktion_id', v_e ->> 'f', 'titel', v_e ->> 't', 'position', v_pos,
        'gueltig_ab', c_ab, 'gueltig_bis', null, 'archiviert', false)));
      n_aufg := n_aufg + 1;
    end if;
  end loop;

  -- ⑤ §2 Fristen : « Frist festlegen » → « Frist speichern » (seulement clé tagesbericht:fristen « an »)
  for v_e in select x from jsonb_array_elements(c_aufgaben) x where jsonb_typeof(x -> 'r') = 'object' loop
    if not v_fristen_an then
      n_frist_aus := n_frist_aus + 1;
      continue;
    end if;
    select t.id into v_thema from public.tagesbericht_themen t
     where t.funktion_id = v_e ->> 'f' and t.titel = v_e ->> 't' and t.archiviert_am is null
       and (t.gueltig_bis is null or t.gueltig_bis >= public.tagesbericht_heute())
     order by t.gueltig_ab desc, t.position desc limit 1;
    if v_thema is null or exists (select 1 from public.tagesbericht_fristen x where x.thema_id = v_thema) then
      n_frist_da := n_frist_da + 1;   -- Aufgabe close ou archivée, ou déjà une Frist (active ou retirée) : jamais réécrite
    else
      perform public.tagesbericht_frist_schreiben(jsonb_build_object('thema_id', v_thema, 'regel', v_e -> 'r'), null);
      n_frist := n_frist + 1;
    end if;
  end loop;

  -- ⑥ §3 E1…E5 : « Neuer Ablauf » → « Speichern » (id donné ; présent = sauté, jamais réécrit)
  for v_e in select x from jsonb_array_elements(c_ablaeufe) with ordinality e(x, o) order by o loop
    if exists (select 1 from public.tagesbericht_ablaeufe a where a.id = v_e ->> 'id') then
      n_abl_da := n_abl_da + 1;
    else
      perform public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', v_e ->> 'id', 'name', v_e ->> 'name',
        'version', null, 'schritte', v_e -> 'schritte', 'archiviert', false));
      n_abl := n_abl + 1;
    end if;
  end loop;

  -- ⑦ §4 X1…X3 : « Bearbeiten » → « Schritt hinzufügen » (en dernier) → « Speichern » = nouvelle version
  for v_e in select x from jsonb_array_elements(c_zusaetze) with ordinality e(x, o) order by o loop
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = v_e ->> 'id';
    if jsonb_array_length(v_a.schritte) = (v_e ->> 'vorher')::int + 1 then
      n_zus_da := n_zus_da + 1;
    else
      perform public.tagesbericht_ablauf_schreiben(jsonb_build_object('id', v_a.id, 'name', v_a.name, 'version', v_a.version,
        'schritte', v_a.schritte || jsonb_build_array(jsonb_build_object('nr', jsonb_array_length(v_a.schritte) + 1)
                                                      || (v_e -> 'schritt')),
        'archiviert', false));
      n_zus := n_zus + 1;
    end if;
  end loop;

  return jsonb_build_object(
    'aufgaben', jsonb_build_object('neu', n_aufg, 'schon_da', n_aufg_da),
    'fristen', jsonb_build_object('neu', n_frist, 'schon_da', n_frist_da, 'fristen_aus', n_frist_aus),
    'ablaeufe', jsonb_build_object('neu', n_abl, 'schon_da', n_abl_da),
    'ergaenzt', jsonb_build_object('neu', n_zus, 'schon_da', n_zus_da),
    'offen', jsonb_build_array('P1 Projektende (Aufgabe 10, QE2)', 'P2 Abteilung', 'P5 Frist Aufgabe 8', 'Anker fest steuer_finanzamt#5'));
end;
$$;
revoke all on function public.netz_qe_saisie_1202() from public, anon;
grant execute on function public.netz_qe_saisie_1202() to authenticated, service_role;
