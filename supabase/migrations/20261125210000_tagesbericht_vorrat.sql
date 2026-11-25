-- =============================================================================
-- 20261125210000 · TAGESBERICHT — C1-a : LA RÉSERVE DE LA KW (Wochenvorrat), clé tagesbericht:vorrat.
-- Concept v7 §4 « C · Réserve de la KW » ; axe T2 (travail/TB.2/concept/T2-reserve-kw.md) §2, §4.1, §6 ;
-- décisions TB.2 (délégation, additif 25.11 ~00:05Z) : KW en cours seulement, pas de photo du lundi (C3).
-- Écrit par M3 (fenêtre M3-1). 20261124210000 (posée en prod) et 20261125000000 : INCHANGÉES.
-- =============================================================================
-- DÉPEND DE D1 (20261125200000_tagesbericht_vertretung, M8.ctrl ; bus 65a4) : « qui porte la fonction ce
-- jour-là » est public.tagesbericht_traeger_am(uuid, date), créée par D1 et JAMAIS définie ici (un create or
-- replace ici écraserait la vraie fonction à la pose). La garde ⓪ refuse de poser ce fichier sans elle.
-- CONTRAT SUPPOSÉ (à confirmer par VERTRAG-STUFE-A.md §D) : tagesbericht_traeger_am(p_profil uuid, p_datum date)
-- rend des LIGNES (set) qui portent au moins la colonne funktion_id (les fonctions que la personne porte ce
-- jour-là) ; une colonne art ('haupt' | 'vertretung') est lue si elle existe (to_jsonb), sinon null.
-- (Les funktion_id du Tagesbericht sont du texte : le seul uuid possible en premier paramètre est le profil.)
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré ;
-- AUCUN DELETE ; AUCUNE table ; AUCUNE écriture dans event_log ni app_state) :
--  ⓪ la garde D1 (to_regprocedure, puis la forme : un set avec funktion_id) → sinon exception, rien posé.
--  ① l'interrupteur PROPRE read_from["tagesbericht:vorrat"] = "an", EN PLUS de "tagesbericht:modul" (lu par
--    tagesbericht_konto). Absent, "aus" ou toute autre valeur = AUS = la Stufe A au bit près : l'op « signal »
--    refuse avec le MÊME message et le MÊME code qu'hier (22023 « Signale kommen erst mit Stufe C ») ;
--    tagesbericht_vorrat_lesen refuse (42501) ; tagesbericht_lesen n'est PAS touchée (sa forme reste celle d'hier).
--  ② LA GARDE PAIE (P3, concept v7 §6 ; liste FERMÉE relue par M8.ersatz-m3) — deux constantes, jumelles de
--    VORRAT_LOHN_REGELN / VORRAT_LOHN_WORTTEILE de src/modules/tagesbericht/vorrat.js (le banc prouve l'égalité) :
--    · tagesbericht_vorrat_lohn_regeln() : les 4 codes RÉELS de src/lib/entscheidungen.js qui touchent la paie :
--        abwesenheit_offen          (ziel « abwesenheiten » : Urlaub / Krank / AU d'un Mitarbeiter sur une Schicht)
--        lohn_abrechnung_ungesehen  (ziel « durchfuehrung » : écart du décompte du Lohn-Manager, Zeiterfassung)
--        lohn_ist_abweichung        (ziel « lohnmonat » : heures réelles vs plan non décomptées, Zeitbefund)
--        monat_nicht_abschliessbar  (ziel « lohnmonat » : clôture du mois de paie)
--      Les 29 autres règles (+ 2 à interrupteur) ne lisent ni n'écrivent la paie (LN, Kraftstoff, Material,
--      Fuhrpark, Nachweise, Plan, QM, Datencenter, Aufgaben) : le banc les pose toutes une par une.
--    · tagesbericht_vorrat_lohn_wortteile() : pour les codes À VENIR (C2 et au-delà), tout code qui CONTIENT
--      lohn, urlaub, abwesenheit, krank, arbeitsunfaehig, vorschuss, zeitbefund, zeitmeldung, stundenzettel,
--      ou le mot entier au (« _au_ » dans « _<code>_ ») est refusé lui aussi. Aucune des 35 règles d'aujourd'hui
--      hors des 4 ci-dessus n'en contient (banc).
--    · tagesbericht_vorrat_ist_lohn(typ) = l'une ou l'autre. Refus de l'op : 22023 (T2 §4.1-2 : une saisie que
--      le référentiel n'accepte pas, comme les autres refus de stamm_schreiben ; la GF a le droit d'écrire, c'est
--      la valeur qui est refusée) « Änderung Nr. n ungültig — Signal der Lohnabrechnung … nie im Wochenvorrat ».
--      La lecture filtre AUSSI (défense en profondeur) : un tel code ne sort jamais de tagesbericht_vorrat_lesen.
--  ③ l'op « signal » de tagesbericht_stamm_schreiben (leitung = sonder.vollzugriff, droit EXISTANT), clé AN :
--    typ ^[a-z0-9_]{2,60}$ ; garde paie ; fonction existante et non archivée ; thema_id facultatif, d'une tâche
--    NON archivée de CETTE fonction ; aktiv (défaut true) ; upsert sur typ (la clé primaire : un signal, une
--    fonction). Jamais de DELETE : on éteint par aktiv = false. Tout ou rien avec le lot (comme avant).
--    tagesbericht_stamm_schreiben est REDÉFINIE : corps de 20261125000000 MOT POUR MOT, sauf la branche
--    « signal », qui appelle tagesbericht_signal_anwenden (banc : seule cette branche diffère). Mêmes droits.
--    NOTE D'INTÉGRATION : si D1 (200000) redéfinit aussi tagesbericht_stamm_schreiben, ce fichier (posé après)
--    doit partir du corps de D1 et n'y remplacer QUE la branche « signal » (3 lignes) ; idem pour l'inverse.
--  ④ RPC tagesbericht_vorrat_lesen() (soi seul, AUCUN paramètre : la KW de Berlin EN COURS, lundi–dimanche) :
--    { von, bis, heute, traeger:[{funktion_id, datum, art}], signale:[{typ, funktion_id, thema_id}] } —
--    traeger = tagesbericht_traeger_am(soi, jour) pour les 7 jours ; signale = les signaux ACTIFS des fonctions
--    portées au moins un jour de la KW, d'une fonction non archivée, jamais un code de paie ; thema_id null si la
--    tâche est archivée. Aucun texte de personne, aucun statut, aucun id d'une autre personne.
--  ⑤ internes (EXECUTE service_role seul) : tagesbericht_vorrat_an(), tagesbericht_vorrat_lohn_regeln(),
--    tagesbericht_vorrat_lohn_wortteile(), tagesbericht_vorrat_ist_lohn(text),
--    tagesbericht_signal_anwenden(jsonb, int, uuid).
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite ; les mots de paie ci-dessus n'existent que comme LITTÉRAUX des deux listes
-- d'exclusion (le banc le vérifie sur le texte).
--
-- ROLLBACK : la clé read_from["tagesbericht:vorrat"] = "aus" (UPDATE ||) éteint tout. Complet (jamais joué
-- d'office) : supabase/rollback/20261125210000_tagesbericht_vorrat_inverse.sql (tagesbericht_stamm_schreiben
-- revient au corps de 20261125000000 mot pour mot ; les 6 fonctions tombent ; les lignes de tagesbericht_signale
-- RESTENT et se relisent au re-aller).
-- Fiche : docs/schalter/tagesbericht-vorrat.md
-- Bancs : src/modules/tagesbericht/__tests__/vorrat-pglite.test.js (serveur), vorrat.test.js (logique pure,
-- jumelles), wochen-vorrat.test.jsx (écrans)
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
do $garde$
declare
  f regprocedure := to_regprocedure('public.tagesbericht_traeger_am(uuid,date)');
begin
  if f is null then
    raise exception 'D1 (20261125200000) doit être posée avant';
  end if;
  if not exists (select 1 from pg_catalog.pg_proc p
                  where p.oid = f and p.proretset and 'funktion_id' = any (coalesce(p.proargnames, '{}'::text[]))) then
    raise exception 'D1 (20261125200000) : tagesbericht_traeger_am(uuid, date) doit rendre des lignes avec funktion_id';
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
               'zeitmeldung', 'stundenzettel']::text[]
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

-- tagesbericht_stamm_schreiben : le corps de 20261125000000 MOT POUR MOT, sauf la branche « signal ».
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
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if p_ops is null or jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) = 0 or jsonb_array_length(p_ops) > 500 then
    raise exception 'Eingabe ungültig — 1 bis 500 Änderungen' using errcode = '22023';
  end if;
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
      insert into public.tagesbericht_funktionen as f (id, name, position, geaendert_von, archiviert_am)
      values (o ->> 'id', btrim(o ->> 'name'), coalesce((o ->> 'position')::int, 0), ich,
              case when (o ->> 'archiviert')::boolean then now() end)
      on conflict (id) do update set name = excluded.name, position = excluded.position, geaendert_am = now(),
        geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(f.archiviert_am, now()) else null end;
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
      insert into public.tagesbericht_zuordnungen as z (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, geaendert_von, archiviert_am)
      values (v_id, (o ->> 'profil_id')::uuid, o ->> 'funktion_id', o ->> 'rolle', v_ab, v_bis, ich,
              case when v_arch then now() end)
      on conflict (id) do update set art = excluded.art,
        gueltig_ab = excluded.gueltig_ab, gueltig_bis = excluded.gueltig_bis, geaendert_am = now(), geaendert_von = ich,
        archiviert_am = case when (o ->> 'archiviert')::boolean then coalesce(z.archiviert_am, now()) else null end;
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
begin
  perform public.tagesbericht_konto();   -- module, anon, profil inactif, ni leitung ni compte bureau → 42501
  if not public.tagesbericht_vorrat_an() then
    raise exception 'Wochenvorrat ist ausgeschaltet' using errcode = '42501';
  end if;
  v_heute := public.tagesbericht_heute();
  v_von := v_heute - (extract(isodow from v_heute)::int - 1);
  -- qui porte quoi, jour par jour : la fonction de D1, rien d'autre (aucune règle recopiée ici)
  select coalesce(jsonb_agg(jsonb_build_object('funktion_id', x.funktion_id, 'datum', x.datum, 'art', x.art)
                            order by x.datum, x.funktion_id, x.art), '[]'::jsonb)
    into v_traeger
    from (select distinct q.t ->> 'funktion_id' as funktion_id, d.tag as datum, q.t ->> 'art' as art
            from (select (v_von + i) as tag from generate_series(0, 6) i) d
            cross join lateral (select to_jsonb(r) as t from public.tagesbericht_traeger_am(ich, d.tag) r) q) x
   where x.funktion_id is not null;
  return jsonb_build_object(
    'von', v_von, 'bis', v_von + 6, 'heute', v_heute,
    'traeger', v_traeger,
    'signale', coalesce((select jsonb_agg(jsonb_build_object('typ', s.typ, 'funktion_id', s.funktion_id,
                                  'thema_id', (select t.id from public.tagesbericht_themen t
                                                where t.id = s.thema_id and t.archiviert_am is null))
                                  order by s.funktion_id, s.typ)
                           from public.tagesbericht_signale s
                           join public.tagesbericht_funktionen f on f.id = s.funktion_id and f.archiviert_am is null
                          where s.aktiv
                            and not public.tagesbericht_vorrat_ist_lohn(s.typ)
                            and s.funktion_id in (select e ->> 'funktion_id' from jsonb_array_elements(v_traeger) e)), '[]'::jsonb));
end;
$$;
revoke execute on function public.tagesbericht_vorrat_lesen() from public, anon;
grant execute on function public.tagesbericht_vorrat_lesen() to authenticated, service_role;
