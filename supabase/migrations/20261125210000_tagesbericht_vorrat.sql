-- =============================================================================
-- 20261125210000 · TAGESBERICHT — C1-a : LA RÉSERVE DE LA KW (Wochenvorrat), clé tagesbericht:vorrat.
-- Concept v7 §4 « C · Réserve de la KW » ; axe T2 (travail/TB.2/concept/T2-reserve-kw.md) §2, §4, §6 ;
-- décisions TB.2 (délégation, additif 25.11 ~00:05Z) : KW en cours seulement, pas de photo du lundi (C3) ;
-- décision du propriétaire (bus ayfw) : la table signal → fonction → tâche de T2 §4.3 est VALIDÉE ;
-- décision M8.ctrl (bus kvfh) : le vrai contrat de D1. Écrit par M3 (fenêtre M3-1, reprise r1).
-- 20261124210000 (posée en prod), 20261125000000, 20261125120000 et 20261125200000 : INCHANGÉES.
-- =============================================================================
-- DÉPEND DE D1 (20261125200000_tagesbericht_vertretung, M8.ctrl) : « qui porte la fonction ce jour-là » est
-- public.tagesbericht_traeger_am(p_funktion text, p_datum date) returns jsonb { funktion_id, datum, traeger, art,
-- rang, geteilt, werktag, in_kraft, konflikt } (VERTRAG §D), créée par D1, EXECUTE service_role seul, JAMAIS
-- définie ici. La garde ⓪ refuse de poser ce fichier sans elle. D1 redéfinit aussi tagesbericht_stamm_schreiben
-- (rang, geteilt, trace D0) : ce fichier en reprend le corps MOT POUR MOT et n'y remplace QUE la branche « signal ».
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE table ; AUCUNE ligne écrite ; AUCUNE écriture dans event_log ni app_state ;
-- AUCUN 40001 — règle 20261021225500, PostgREST 14 le rejoue sans fin) :
--  ⓪ la garde D1 : to_regprocedure('public.tagesbericht_traeger_am(text,date)') → sinon exception, rien posé.
--  ① l'interrupteur PROPRE read_from["tagesbericht:vorrat"] = "an", EN PLUS de "tagesbericht:modul" (lu par
--    tagesbericht_konto). Absent, "aus" ou toute autre valeur = AUS = l'étape d'avant au bit près : l'op « signal »
--    refuse avec le MÊME message et le MÊME code qu'hier (22023 « Signale kommen erst mit Stufe C ») ;
--    tagesbericht_vorrat_lesen refuse (42501) ; tagesbericht_lesen n'est PAS touchée.
--  ② LA GARDE PAIE (P3, concept v7 §6 ; liste FERMÉE relue par M8.ersatz-m3) — deux constantes, jumelles de
--    VORRAT_LOHN_REGELN / VORRAT_LOHN_WORTTEILE de src/modules/tagesbericht/vorrat.js (le banc prouve l'égalité) :
--    · tagesbericht_vorrat_lohn_regeln() : les 4 codes RÉELS de src/lib/entscheidungen.js qui touchent la paie :
--        abwesenheit_offen          (ziel « abwesenheiten » : Urlaub / Krank / AU d'un Mitarbeiter sur une Schicht)
--        lohn_abrechnung_ungesehen  (ziel « durchfuehrung » : écart du décompte du Lohn-Manager, Zeiterfassung)
--        lohn_ist_abweichung        (ziel « lohnmonat » : heures réelles vs plan non décomptées, Zeitbefund)
--        monat_nicht_abschliessbar  (ziel « lohnmonat » : clôture du mois de paie)
--      Les 29 autres règles (+ 2 à interrupteur) ne lisent ni n'écrivent la paie : le banc les pose une par une.
--    · tagesbericht_vorrat_lohn_wortteile() : pour les codes À VENIR, tout code qui CONTIENT lohn, urlaub,
--      abwesenheit, krank, arbeitsunfaehig, vorschuss, zeitbefund, zeitmeldung, stundenzettel, le mot entier au
--      (« _au_ » dans « _<code>_ »), zeit_ (le préfixe de T2 §4.1-2 : « zeit_… », et tout mot qui finit par zeit),
--      zeiterfassung ou abzug (Fuhrpark-Abzug) est refusé lui aussi (r3, réserve R2 de M8.ersatz-m3, bus sf2r/l4wo ;
--      le banc vérifie une à une que les 31 règles réelles hors paie passent).
--    · tagesbericht_vorrat_ist_lohn(typ) = l'une ou l'autre. Refus de l'op : 22023 (T2 §4.1-2) « Änderung Nr. n
--      ungültig — Signal der Lohnabrechnung … nie im Wochenvorrat ». La lecture filtre AUSSI.
--  ②bis LA TABLE VALIDÉE (27 lignes, T2 §4.3) : tagesbericht_vorrat_standard(), une CONSTANTE jsonb (jumelle
--    VORRAT_STANDARD de vorrat.js). Pourquoi une constante et pas des lignes : les ids de fonction du référentiel sont
--    posés par la GF (une ligne de tagesbericht_signale exige une fonction existante, clé étrangère) ; une constante
--    ne crée rien, ne dépend d'aucune donnée, se relit d'un coup d'œil (liste fermée) et la GF garde la main : une
--    ligne de tagesbericht_signale pour un typ l'emporte, même éteinte. Elle ne sert que sous la clé.
--  ③ l'op « signal » de tagesbericht_stamm_schreiben (leitung = sonder.vollzugriff, droit EXISTANT), clé AN :
--    typ ^[a-z0-9_]{2,60}$ ; garde paie ; fonction existante et non archivée ; thema_id facultatif, d'une tâche
--    NON archivée de CETTE fonction ; aktiv (défaut true) ; upsert sur typ. Jamais de DELETE : aktiv = false.
--  ④ RPC tagesbericht_vorrat_lesen() (soi seul, AUCUN paramètre : la KW de Berlin EN COURS, lundi–dimanche) :
--    { von, bis, heute, traeger:[{funktion_id, datum, art, rang}], signale:[{typ, funktion_id, thema_id, standard}] }
--    · traeger : pour chaque jour d de la KW et chaque fonction f d'une affectation NON archivée du lecteur (haupt
--      ou vertretung) en vigueur ce jour, (f, d) est gardé quand tagesbericht_traeger_am(f, d) ->> 'traeger' = soi
--      ET in_kraft ; art et rang viennent du Traeger. Aucune règle de D recopiée ici. Jamais un statut, jamais
--      l'id d'une autre personne. R6 (r3, M8.ctrl, bus l4wo) : clé tagesbericht:vertretung AUS (ou absente) =
--      l'état d'avant, le remplacement ne se voit pas — seules les lignes art = 'haupt' sont gardées ; clé AN
--      (tagesbericht_vertretung_an() de D1) : la règle complète de D1 ;
--    · signale : les lignes ACTIVES de la GF, puis la table validée pour un typ que la GF n'a pas posé ; seulement
--      les fonctions portées au moins un jour, non archivées ; jamais un code de paie ; thema_id null si la tâche
--      est archivée (ou introuvable par son titre exact pour la table validée).
--  ⑤ internes (EXECUTE service_role seul) : tagesbericht_vorrat_an(), tagesbericht_vorrat_lohn_regeln(),
--    tagesbericht_vorrat_lohn_wortteile(), tagesbericht_vorrat_ist_lohn(text), tagesbericht_vorrat_standard(),
--    tagesbericht_signal_anwenden(jsonb, int, uuid).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite ; les mots de paie ci-dessus n'existent que comme LITTÉRAUX des deux listes
-- d'exclusion (le banc le vérifie sur le texte).
--
-- ROLLBACK : la clé read_from["tagesbericht:vorrat"] = "aus" (UPDATE ||) éteint tout. Complet (jamais joué
-- d'office) : supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql (tagesbericht_stamm_schreiben
-- revient au corps de D1 20261125200000 mot pour mot ; les 7 fonctions tombent ; les lignes de tagesbericht_signale
-- RESTENT et se relisent au re-aller ; tagesbericht_traeger_am n'est pas touchée).
-- Fiche : docs/schalter/tagesbericht-vorrat.md
-- Bancs : src/modules/tagesbericht/__tests__/vorrat-pglite.test.js (serveur, sur la VRAIE migration D1 en fixture),
-- vorrat.test.js (logique pure, jumelles), wochen-vorrat.test.jsx (écrans)
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
begin
  if to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null then
    raise exception 'D1 (20261125200000) doit être posée avant';
  end if;
end
$garde$;

-- ① ---------------------------------------------------------------------------
create or replace function public.tagesbericht_vorrat_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:vorrat' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
comment on function public.tagesbericht_vorrat_an() is
  'Tagesbericht C : read_from["tagesbericht:vorrat"] = "an" (zusätzlich zu tagesbericht:modul). Absent = AUS.';
revoke all on function public.tagesbericht_vorrat_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_an() to service_role;

-- ② ---------------------------------------------------------------------------
-- LISTE FERMÉE (P3) : les codes de règle de la paie, tels que src/lib/entscheidungen.js les écrit.
-- Jumelle : VORRAT_LOHN_REGELN (src/modules/tagesbericht/vorrat.js). Banc : égalité au caractère près.
create or replace function public.tagesbericht_vorrat_lohn_regeln()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array['abwesenheit_offen', 'lohn_abrechnung_ungesehen', 'lohn_ist_abweichung', 'monat_nicht_abschliessbar']::text[]
$$;
revoke all on function public.tagesbericht_vorrat_lohn_regeln() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_lohn_regeln() to service_role;

-- Les fragments qui excluent un code À VENIR. Jumelle : VORRAT_LOHN_WORTTEILE (vorrat.js).
create or replace function public.tagesbericht_vorrat_lohn_wortteile()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array['lohn', 'urlaub', 'abwesenheit', 'krank', 'arbeitsunfaehig', '_au_', 'vorschuss', 'zeitbefund',
               'zeitmeldung', 'stundenzettel', 'zeit_', 'zeiterfassung', 'abzug']::text[]
$$;
revoke all on function public.tagesbericht_vorrat_lohn_wortteile() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_lohn_wortteile() to service_role;

-- Un code de paie ? (un code null compte comme refusé : rien d'inconnu n'entre)
create or replace function public.tagesbericht_vorrat_ist_lohn(p_typ text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_typ is null
      or p_typ = any (public.tagesbericht_vorrat_lohn_regeln())
      or exists (select 1 from unnest(public.tagesbericht_vorrat_lohn_wortteile()) w
                  where position(w in '_' || p_typ || '_') > 0);
$$;
revoke all on function public.tagesbericht_vorrat_ist_lohn(text) from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_ist_lohn(text) to service_role;

-- ②bis ------------------------------------------------------------------------
-- LA TABLE signal → fonction → tâche, VALIDÉE par le propriétaire (bus ayfw ; proposition T2 §4.3), LISTE FERMÉE.
-- Une CONSTANTE (aucune ligne écrite, aucune table) : la GF reste maîtresse — une ligne de tagesbericht_signale pour un
-- typ (posée par l'op « signal ») l'emporte, même éteinte (aktiv = false). La fonction ne vaut que si une fonction
-- NON archivée porte cet id ; la tâche, si une tâche non archivée de cette fonction porte EXACTEMENT ce titre (sinon
-- « Ohne feste Aufgabe »). Aucune règle de paie (banc : aucun typ n'est tagesbericht_vorrat_ist_lohn), aucun nom de
-- personne, aucun uuid. Jumelle : VORRAT_STANDARD de src/modules/tagesbericht/vorrat.js (banc : égalité).
create or replace function public.tagesbericht_vorrat_standard()
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select '[
    {"typ": "schicht_problem", "funktion_id": "disposition", "aufgabe": "Schichten mit Problem klären"},
    {"typ": "schicht_unbestaetigt", "funktion_id": "disposition", "aufgabe": "Bestätigungen nachfassen"},
    {"typ": "einweisung_fehlt", "funktion_id": "disposition", "aufgabe": "Einweisungen vor Einsatz sichern"},
    {"typ": "fahrt_nach_planaenderung", "funktion_id": "disposition", "aufgabe": "Fahrgemeinschaften nach Planänderung"},
    {"typ": "unterkunft_fehlt", "funktion_id": "unterkunft", "aufgabe": "Unterkünfte buchen"},
    {"typ": "ln_fehlt", "funktion_id": "ln", "aufgabe": "LN der Woche einsammeln"},
    {"typ": "ln_abgelehnt", "funktion_id": "ln", "aufgabe": "Abgelehnte LN nachfassen"},
    {"typ": "ln_korrektur_angefordert", "funktion_id": "ln", "aufgabe": "Abgelehnte LN nachfassen"},
    {"typ": "ln_scan_ohne_zuordnung", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_freigabe_ohne_empfaenger", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_unterschrift_fehlt", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_ruecklauf_zu_pruefen", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "ln_zuordnung_abweichung", "funktion_id": "ln", "aufgabe": "LN-Postfach abarbeiten"},
    {"typ": "kraftstoff_offen", "funktion_id": "tank", "aufgabe": "Kraftstoff-Anfragen entscheiden"},
    {"typ": "beleg_fehlt", "funktion_id": "tank", "aufgabe": "Tankbelege nachfassen"},
    {"typ": "ma_nicht_planbar", "funktion_id": "verwaltung", "aufgabe": "Sperren wegen Nachweisen lösen"},
    {"typ": "pflicht_vor_einsatz", "funktion_id": "verwaltung", "aufgabe": "Sperren wegen Nachweisen lösen"},
    {"typ": "nachweis_laeuft_ab", "funktion_id": "verwaltung", "aufgabe": "Ablaufende Nachweise erneuern"},
    {"typ": "kontrolle_offen", "funktion_id": "verwaltung", "aufgabe": "Kontrollen vervollständigen"},
    {"typ": "material_nicht_bereit", "funktion_id": "material", "aufgabe": "Material bereitstellen"},
    {"typ": "material_rueckgabe_ueberfaellig", "funktion_id": "material", "aufgabe": "Rückgaben einfordern"},
    {"typ": "fahrzeug_tuev_laeuft_ab", "funktion_id": "fuhrpark", "aufgabe": "TÜV-Termine vereinbaren"},
    {"typ": "fuehrerschein_laeuft_ab", "funktion_id": "fuhrpark", "aufgabe": "Führerscheine prüfen"},
    {"typ": "nk_wirksamkeit_offen", "funktion_id": "qm", "aufgabe": "Abweichungen bearbeiten"},
    {"typ": "nk_frist_ueberschritten", "funktion_id": "qm", "aufgabe": "Abweichungen bearbeiten"},
    {"typ": "nk_bewertung_offen", "funktion_id": "qm", "aufgabe": "Abweichungen bearbeiten"},
    {"typ": "dokument_auffaelligkeit", "funktion_id": "verwaltung", "aufgabe": "Datencenter-Auffälligkeiten sichten"}
  ]'::jsonb
$$;
revoke all on function public.tagesbericht_vorrat_standard() from public, anon, authenticated;
grant execute on function public.tagesbericht_vorrat_standard() to service_role;

-- ③ ---------------------------------------------------------------------------
-- L'op « signal » (appelée par tagesbericht_stamm_schreiben, déjà gardée « leitung ») : clé AUS = le refus d'hier.
create or replace function public.tagesbericht_signal_anwenden(o jsonb, p_nr int, p_ich uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_typ text := o ->> 'typ';
  v_funk text := o ->> 'funktion_id';
  v_thema uuid;
  v_aktiv boolean;
begin
  if not public.tagesbericht_vorrat_an() then
    -- clé AUS : exactement la Stufe A (20261125000000), même message, même code
    raise exception 'Änderung Nr. % ungültig — Signale kommen erst mit Stufe C', p_nr using errcode = '22023';
  end if;
  if coalesce(v_typ, '') !~ '^[a-z0-9_]{2,60}$' then
    raise exception 'Änderung Nr. % ungültig — Signal: Kennung der Regel (a-z, 0-9, _) nötig', p_nr using errcode = '22023';
  end if;
  if public.tagesbericht_vorrat_ist_lohn(v_typ) then
    raise exception 'Änderung Nr. % ungültig — Signal der Lohnabrechnung (Lohn, Urlaub, Abwesenheit, AU, Vorschuss, Zeiterfassung): nie im Wochenvorrat', p_nr
      using errcode = '22023';
  end if;
  if not exists (select 1 from public.tagesbericht_funktionen f where f.id = v_funk and f.archiviert_am is null) then
    raise exception 'Änderung Nr. % ungültig — Signal: Funktion unbekannt oder archiviert', p_nr using errcode = '22023';
  end if;
  v_thema := nullif(o ->> 'thema_id', '')::uuid;
  if v_thema is not null and not exists (select 1 from public.tagesbericht_themen t
                                          where t.id = v_thema and t.funktion_id = v_funk and t.archiviert_am is null) then
    raise exception 'Änderung Nr. % ungültig — Signal: die Aufgabe gehört nicht zu dieser Funktion (oder ist archiviert)', p_nr
      using errcode = '22023';
  end if;
  v_aktiv := coalesce((o ->> 'aktiv')::boolean, true);
  insert into public.tagesbericht_signale as s (typ, funktion_id, thema_id, aktiv, geaendert_von)
  values (v_typ, v_funk, v_thema, v_aktiv, p_ich)
  on conflict (typ) do update set funktion_id = excluded.funktion_id, thema_id = excluded.thema_id,
    aktiv = excluded.aktiv, geaendert_am = now(), geaendert_von = excluded.geaendert_von;
end;
$$;
revoke all on function public.tagesbericht_signal_anwenden(jsonb, int, uuid) from public, anon, authenticated;
grant execute on function public.tagesbericht_signal_anwenden(jsonb, int, uuid) to service_role;

-- tagesbericht_stamm_schreiben : le corps de D1 (20261125200000) MOT POUR MOT, sauf la branche « signal ».
create or replace function public.tagesbericht_stamm_schreiben(p_ops jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  o jsonb;
  n int := 0;
  v_ab date;
  v_bis date;
  v_id uuid;
  v_von time;
  v_bis_t time;
  v_z public.tagesbericht_zuordnungen;
  v_t public.tagesbericht_themen;
  v_role text;
  v_aktiv boolean;
  v_arch boolean;
  v_d boolean;
  v_geteilt boolean;
  v_rang int;
  v_korr jsonb;
  v_breit boolean;
  v_pn int[] := '{}';
  v_pid uuid[] := '{}';
  v_pbreit boolean[] := '{}';
  v_prang boolean[] := '{}';
  v_gn int[] := '{}';
  v_gf text[] := '{}';
  v_neu public.tagesbericht_zuordnungen;
  i int;
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) = 0 or jsonb_array_length(p_ops) > 500 then
    raise exception 'Eingabe ungültig — 1 bis 500 Änderungen' using errcode = '22023';
  end if;
  v_d := public.tagesbericht_vertretung_an();
  -- tout le bloc dans une transaction : une op qui tombe annule les précédentes (tout ou rien) ;
  -- une valeur mal formée (uuid, date, nombre, booléen) ou hors des bornes des tables → 22023, en allemand.
  begin
  for o in select * from jsonb_array_elements(p_ops) loop
    if jsonb_typeof(o) <> 'object' then raise exception 'Änderung ungültig' using errcode = '22023'; end if;
    case o ->> 'art'
    when 'funktion' then
      if coalesce(o ->> 'id', '') !~ '^[a-z0-9_]{2,40}$' or length(btrim(coalesce(o ->> 'name', ''))) not between 1 and 80 then
        raise exception 'Funktion: Kennung (a-z, 0-9, _) und Name nötig' using errcode = '22023';
      end if;
      -- D (sous la clé) : la case « geteilte Funktion » ; absente = gardée
      v_geteilt := null;
      if v_d then
        v_geteilt := (o ->> 'geteilt')::boolean;
        if v_geteilt is false then
          v_gn := v_gn || (n + 1);
          v_gf := v_gf || (o ->> 'id');
        end if;
      end if;
      insert into public.tagesbericht_funktionen as f (id, name, position, geaendert_von, archiviert_am, geteilt)
      values (o ->> 'id', btrim(o ->> 'name'), coalesce((o ->> 'position')::int, 0), ich,
              case when (o ->> 'archiviert')::boolean then now() end, coalesce(v_geteilt, false))
      on conflict (id) do update set name = excluded.name, position = excluded.position, geaendert_am = now(),
        geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(f.archiviert_am, now()) else null end,
        geteilt = coalesce(v_geteilt, f.geteilt);
    when 'thema' then
      v_id := (o ->> 'id')::uuid;
      v_ab := (o ->> 'gueltig_ab')::date;
      v_bis := nullif(o ->> 'gueltig_bis', '')::date;
      if v_id is null or v_ab is null or length(btrim(coalesce(o ->> 'titel', ''))) not between 1 and 120
         or not exists (select 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id') then
        raise exception 'Aufgabe: Id, Funktion, Titel und gültig ab nötig' using errcode = '22023';
      end if;
      -- T-7 bis (constat TB.2) : l'historique d'une tâche n'est jamais réécrit. Sur un id existant, la fonction
      -- ne change jamais ; le titre seulement tant qu'aucune entrée n'est écrite (même vidée depuis) ;
      -- dates, position et archivage restent modifiables. Renommer : ab einem Datum neue Aufgabe anlegen.
      select * into v_t from public.tagesbericht_themen x where x.id = v_id for update;
      if v_t.id is not null then
        if v_t.funktion_id is distinct from o ->> 'funktion_id' then
          raise exception 'Änderung Nr. % ungültig — eine Aufgabe wechselt nie die Funktion (neue Aufgabe anlegen)', n + 1
            using errcode = '22023';
        end if;
        if v_t.titel is distinct from btrim(o ->> 'titel')
           and exists (select 1 from public.tagesbericht_eintraege e where e.thema_id = v_id) then
          raise exception 'Änderung Nr. % ungültig — Aufgabe hat schon Einträge: ab einem Datum neue Aufgabe anlegen', n + 1
            using errcode = '22023';
        end if;
      end if;
      insert into public.tagesbericht_themen as t (id, funktion_id, titel, position, gueltig_ab, gueltig_bis, geaendert_von, archiviert_am)
      values (v_id, o ->> 'funktion_id', btrim(o ->> 'titel'), coalesce((o ->> 'position')::int, 0), v_ab, v_bis, ich,
              case when (o ->> 'archiviert')::boolean then now() end)
      on conflict (id) do update set titel = excluded.titel, position = excluded.position,
        gueltig_ab = excluded.gueltig_ab, gueltig_bis = excluded.gueltig_bis, geaendert_am = now(), geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(t.archiviert_am, now()) else null end;
    when 'zuordnung' then
      v_id := (o ->> 'id')::uuid;
      v_ab := (o ->> 'gueltig_ab')::date;
      v_bis := nullif(o ->> 'gueltig_bis', '')::date;
      if v_id is null or v_ab is null or coalesce(o ->> 'rolle', '') not in ('haupt', 'vertretung')
         or not exists (select 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id') then
        raise exception 'Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig' using errcode = '22023';
      end if;
      v_arch := coalesce((o ->> 'archiviert')::boolean, false);
      -- T-7 (relecture TB.2) : une affectation existante ne change JAMAIS de personne ni de fonction
      -- (l'historique des jours écrits en dépend) ; seulement dates, rolle et archivage.
      select * into v_z from public.tagesbericht_zuordnungen x where x.id = v_id for update;
      if v_z.id is not null and (v_z.profil_id is distinct from (o ->> 'profil_id')::uuid
                                 or v_z.funktion_id is distinct from o ->> 'funktion_id') then
        raise exception 'Änderung Nr. % ungültig — eine Zuordnung wechselt nie Person oder Funktion (neue Zuordnung anlegen)', n + 1
          using errcode = '22023';
      end if;
      -- la personne visée : un compte bureau ACTIF. Pour une personne partie (inactive), seule l'affectation
      -- existante peut être close (gueltig_bis) ou archivée — même rolle, même début, jamais rouverte.
      v_role := null;
      v_aktiv := null;
      select p.role, coalesce(p.aktiv, true) into v_role, v_aktiv from public.profiles p where p.id = (o ->> 'profil_id')::uuid;
      if v_role is distinct from 'disposition' then
        raise exception 'Änderung Nr. % ungültig — Zuordnung: nur ein Büro-Konto', n + 1 using errcode = '22023';
      end if;
      if not v_aktiv and not (v_z.id is not null and o ->> 'rolle' = v_z.art and v_ab = v_z.gueltig_ab
                              and (v_arch or (v_bis is not null and v_z.archiviert_am is null))) then
        raise exception 'Änderung Nr. % ungültig — Zuordnung: nur ein aktives Büro-Konto (eine bestehende wird nur beendet oder archiviert)', n + 1
          using errcode = '22023';
      end if;
      -- D : le rang (1…20), seulement pour une vertretung. Clé AUS : celui de la ligne, tel quel (null pour une
      -- neuve ; un haupt n'en a jamais). Clé AN : donné ; null explicite = sans rang ; absent = gardé.
      if o ->> 'rolle' = 'vertretung' then v_rang := v_z.rang; else v_rang := null; end if;
      if v_d then
        perform 1 from public.tagesbericht_funktionen f where f.id = o ->> 'funktion_id' for update;
        if o ? 'rang' and jsonb_typeof(o -> 'rang') <> 'null' then
          if o ->> 'rolle' <> 'vertretung' then
            raise exception 'Änderung Nr. % ungültig — Rang: nur für eine Vertretung', n + 1 using errcode = '22023';
          end if;
          if jsonb_typeof(o -> 'rang') <> 'number' or (o ->> 'rang') !~ '^[0-9]{1,3}$'
             or (o ->> 'rang')::int not between 1 and 20 then
            raise exception 'Änderung Nr. % ungültig — Rang: ganze Zahl von 1 bis 20', n + 1 using errcode = '22023';
          end if;
          v_rang := (o ->> 'rang')::int;
        elsif o ? 'rang' then
          v_rang := null;
        end if;
        -- élargit-elle ? (neuve, autre rolle, début plus tôt, fin plus tard ou ouverte, désarchivée)
        v_breit := v_z.id is null or v_z.art is distinct from o ->> 'rolle' or v_ab < v_z.gueltig_ab
          or (v_bis is null and v_z.gueltig_bis is not null)
          or (v_bis is not null and v_z.gueltig_bis is not null and v_bis > v_z.gueltig_bis)
          or v_z.archiviert_am is not null;
        v_pn := v_pn || (n + 1);
        v_pid := v_pid || v_id;
        v_pbreit := v_pbreit || v_breit;
        v_prang := v_prang || (v_z.rang is distinct from v_rang);
      end if;
      -- D0 : ce qui change sur une affectation existante garde son ancienne valeur (jamais d'uuid, jamais de texte)
      v_korr := '[]'::jsonb;
      if v_z.id is not null then
        if v_z.art is distinct from o ->> 'rolle' then
          v_korr := v_korr || jsonb_build_object('feld', 'art', 'vorher', v_z.art, 'am', now());
        end if;
        if v_z.gueltig_ab is distinct from v_ab then
          v_korr := v_korr || jsonb_build_object('feld', 'gueltig_ab', 'vorher', v_z.gueltig_ab, 'am', now());
        end if;
        if v_z.gueltig_bis is distinct from v_bis then
          v_korr := v_korr || jsonb_build_object('feld', 'gueltig_bis', 'vorher', v_z.gueltig_bis, 'am', now());
        end if;
        if (v_z.archiviert_am is not null) is distinct from v_arch then
          v_korr := v_korr || jsonb_build_object('feld', 'archiviert', 'vorher', v_z.archiviert_am is not null, 'am', now());
        end if;
        if v_z.rang is distinct from v_rang then
          v_korr := v_korr || jsonb_build_object('feld', 'rang', 'vorher', v_z.rang, 'am', now());
        end if;
      end if;
      insert into public.tagesbericht_zuordnungen as z (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, geaendert_von, archiviert_am, rang)
      values (v_id, (o ->> 'profil_id')::uuid, o ->> 'funktion_id', o ->> 'rolle', v_ab, v_bis, ich,
              case when v_arch then now() end, v_rang)
      on conflict (id) do update set art = excluded.art,
        gueltig_ab = excluded.gueltig_ab, gueltig_bis = excluded.gueltig_bis, geaendert_am = now(), geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(z.archiviert_am, now()) else null end,
        rang = excluded.rang, korrekturen = z.korrekturen || v_korr;
    when 'person' then
      if not exists (select 1 from public.profiles p where p.id = (o ->> 'profil_id')::uuid and p.role = 'disposition') then
        raise exception 'Person: nur ein Büro-Konto' using errcode = '22023';
      end if;
      v_von := public.tagesbericht_zeit(o ->> 'std_von', 'Standard von');
      v_bis_t := public.tagesbericht_zeit(o ->> 'std_bis', 'Standard bis');
      if (v_von is null) <> (v_bis_t is null) or (v_bis_t is not null and v_bis_t <= v_von) then
        raise exception 'Person: Standardzeit von/bis ungültig' using errcode = '22023';
      end if;
      if o ->> 'farbe' is not null and (o ->> 'farbe') !~ '^[a-z_]{2,30}$' then
        raise exception 'Person: Farbe ungültig' using errcode = '22023';
      end if;
      insert into public.tagesbericht_personen as x (profil_id, std_von, std_bis, farbe, geaendert_von)
      values ((o ->> 'profil_id')::uuid, v_von, v_bis_t, o ->> 'farbe', ich)
      on conflict (profil_id) do update set std_von = excluded.std_von, std_bis = excluded.std_bis, farbe = excluded.farbe,
        geaendert_am = now(), geaendert_von = ich;
    when 'signal' then
      -- Stufe C (20261125210000) : clé tagesbericht:vorrat AUS = le refus d'hier (même message) ; AN = garde paie,
      -- fonction et tâche contrôlées, upsert sur typ. Toute la règle vit dans tagesbericht_signal_anwenden.
      perform public.tagesbericht_signal_anwenden(o, n + 1, ich);
    when 'einstellung' then
      if o ->> 'schluessel' is distinct from 'standardzeit' then
        raise exception 'Einstellung unbekannt' using errcode = '22023';
      end if;
      v_von := public.tagesbericht_zeit(o -> 'wert' ->> 'von', 'Standard von');
      v_bis_t := public.tagesbericht_zeit(o -> 'wert' ->> 'bis', 'Standard bis');
      if v_von is null or v_bis_t is null or v_bis_t <= v_von then
        raise exception 'Standardzeit: von und bis nötig, bis nach von' using errcode = '22023';
      end if;
      update public.tagesbericht_einstellungen e
         set wert = jsonb_build_object('von', to_char(v_von, 'HH24:MI'), 'bis', to_char(v_bis_t, 'HH24:MI')),
             geaendert_am = now(), geaendert_von = ich
       where e.schluessel = 'standardzeit';
    else
      raise exception 'Änderung unbekannt: %', coalesce(o ->> 'art', '—') using errcode = '22023';
    end case;
    n := n + 1;
  end loop;
  -- D (sous la clé) : les règles du référentiel, jugées sur l'état FINAL du lot (un lot qui ouvre avant de clore passe)
  for i in 1 .. coalesce(array_length(v_pn, 1), 0) loop
    select * into v_neu from public.tagesbericht_zuordnungen x where x.id = v_pid[i];
    continue when v_neu.archiviert_am is not null;
    if v_neu.art = 'vertretung' and v_neu.rang is not null and (v_pbreit[i] or v_prang[i])
       and exists (select 1 from public.tagesbericht_zuordnungen x
                    where x.funktion_id = v_neu.funktion_id and x.id <> v_neu.id and x.art = 'vertretung'
                      and x.archiviert_am is null and x.profil_id <> v_neu.profil_id and x.rang = v_neu.rang
                      and x.gueltig_ab <= coalesce(v_neu.gueltig_bis, 'infinity'::date)
                      and v_neu.gueltig_ab <= coalesce(x.gueltig_bis, 'infinity'::date)) then
      raise exception 'Änderung Nr. % ungültig — Rang schon vergeben', v_pn[i] using errcode = '22023';
    end if;
    if v_neu.art = 'haupt' and v_pbreit[i]
       and not coalesce((select f.geteilt from public.tagesbericht_funktionen f where f.id = v_neu.funktion_id), false)
       and exists (select 1 from public.profiles p where p.id = v_neu.profil_id and coalesce(p.aktiv, true))
       and exists (select 1 from public.tagesbericht_zuordnungen x
                    join public.profiles p on p.id = x.profil_id and coalesce(p.aktiv, true)
                   where x.funktion_id = v_neu.funktion_id and x.id <> v_neu.id and x.art = 'haupt'
                     and x.archiviert_am is null and x.profil_id <> v_neu.profil_id
                     and x.gueltig_ab <= coalesce(v_neu.gueltig_bis, 'infinity'::date)
                     and v_neu.gueltig_ab <= coalesce(x.gueltig_bis, 'infinity'::date)) then
      raise exception 'Änderung Nr. % ungültig — Zwei Hauptverantwortliche gleichzeitig nur bei geteilter Funktion', v_pn[i]
        using errcode = '22023';
    end if;
  end loop;
  for i in 1 .. coalesce(array_length(v_gn, 1), 0) loop
    if not coalesce((select f.geteilt from public.tagesbericht_funktionen f where f.id = v_gf[i]), false)
       and exists (select 1 from public.tagesbericht_zuordnungen a
                     join public.profiles pa on pa.id = a.profil_id and coalesce(pa.aktiv, true)
                     join public.tagesbericht_zuordnungen b on b.funktion_id = a.funktion_id and b.id > a.id
                     join public.profiles pb on pb.id = b.profil_id and coalesce(pb.aktiv, true)
                    where a.funktion_id = v_gf[i] and a.art = 'haupt' and b.art = 'haupt'
                      and a.archiviert_am is null and b.archiviert_am is null and a.profil_id <> b.profil_id
                      and a.gueltig_ab <= coalesce(b.gueltig_bis, 'infinity'::date)
                      and b.gueltig_ab <= coalesce(a.gueltig_bis, 'infinity'::date)) then
      raise exception 'Änderung Nr. % ungültig — Die Funktion hat zwei Hauptverantwortliche gleichzeitig — erst eine Zuordnung beenden', v_gn[i]
        using errcode = '22023';
    end if;
  end loop;
  exception
    when invalid_text_representation or invalid_datetime_format or datetime_field_overflow
      or numeric_value_out_of_range or check_violation or not_null_violation or foreign_key_violation then
      raise exception 'Änderung Nr. % ungültig — Kennung, Datum, Zahl oder Ja/Nein prüfen', n + 1 using errcode = '22023';
  end;
  return jsonb_build_object('angewendet', n);
end;
$$;
revoke execute on function public.tagesbericht_stamm_schreiben(jsonb) from public, anon;
grant execute on function public.tagesbericht_stamm_schreiben(jsonb) to authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
-- La réserve de SOI, pour la KW de Berlin en cours (lundi–dimanche). Aucun paramètre : ni profil, ni période.
create or replace function public.tagesbericht_vorrat_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  v_heute date;
  v_von date;
  v_traeger jsonb;
  v_funk text[];
begin
  perform public.tagesbericht_konto();   -- module, anon, profil inactif, ni leitung ni compte bureau → 42501
  if not public.tagesbericht_vorrat_an() then
    raise exception 'Wochenvorrat ist ausgeschaltet' using errcode = '42501';
  end if;
  v_heute := public.tagesbericht_heute();
  v_von := v_heute - (extract(isodow from v_heute)::int - 1);
  -- qui porte quoi, jour par jour : la règle de D1 (tagesbericht_traeger_am), rien d'autre
  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'datum', x.datum,
                              'art', x.t ->> 'art', 'rang', x.t -> 'rang') order by x.datum, x.funktion_id), '[]'::jsonb)
    into v_traeger
    from (select k.funktion_id, k.datum, public.tagesbericht_traeger_am(k.funktion_id, k.datum) as t
            from (select distinct z.funktion_id, (v_von + i) as datum
                    from generate_series(0, 6) i
                    join public.tagesbericht_zuordnungen z
                      on z.profil_id = ich and z.archiviert_am is null
                     and z.gueltig_ab <= v_von + i and (z.gueltig_bis is null or z.gueltig_bis >= v_von + i)) k) x
   where x.t ->> 'traeger' = ich::text and coalesce((x.t ->> 'in_kraft')::boolean, false)
     -- R6 : sans la clé de D (tagesbericht:vertretung), le remplacement ne se voit pas — titulaire seulement
     and (x.t ->> 'art' = 'haupt' or public.tagesbericht_vertretung_an());
  select coalesce(array_agg(distinct e ->> 'funktion_id'), '{}') into v_funk from jsonb_array_elements(v_traeger) e;
  return jsonb_build_object(
    'von', v_von, 'bis', v_von + 6, 'heute', v_heute,
    'traeger', v_traeger,
    'signale', coalesce((select jsonb_agg(jsonb_build_object('typ', s.typ, 'funktion_id', s.funktion_id,
                                  'thema_id', s.thema_id, 'standard', s.standard) order by s.funktion_id, s.typ)
                           from (select g.typ, g.funktion_id,
                                        (select t.id from public.tagesbericht_themen t
                                          where t.id = g.thema_id and t.archiviert_am is null) as thema_id,
                                        false as standard
                                   from public.tagesbericht_signale g
                                  where g.aktiv
                                 union all
                                 select d ->> 'typ', d ->> 'funktion_id',
                                        (select t.id from public.tagesbericht_themen t
                                          where t.funktion_id = d ->> 'funktion_id' and t.archiviert_am is null
                                            and btrim(t.titel) = d ->> 'aufgabe'
                                            and t.gueltig_ab <= v_von + 6 and (t.gueltig_bis is null or t.gueltig_bis >= v_von)
                                          order by t.position, t.gueltig_ab, t.id limit 1),
                                        true
                                   from jsonb_array_elements(public.tagesbericht_vorrat_standard()) d
                                  where not exists (select 1 from public.tagesbericht_signale g where g.typ = d ->> 'typ')) s
                           join public.tagesbericht_funktionen f on f.id = s.funktion_id and f.archiviert_am is null
                          where not public.tagesbericht_vorrat_ist_lohn(s.typ)
                            and s.funktion_id = any (v_funk)), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_vorrat_lesen() from public, anon;
grant execute on function public.tagesbericht_vorrat_lesen() to authenticated, service_role;
