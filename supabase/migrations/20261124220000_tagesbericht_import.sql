-- =============================================================================
-- 20261124220000 · TAGESBERICHT — LOT 4 : LA REPRISE DU CLASSEUR (import des jours passés).
-- ORDRE DIRECT DU PROPRIÉTAIRE (24.11.2026, SUIVI 1065n) : le Tagesbericht des bureaux quitte
-- le classeur Excel ; les jours déjà écrits dans le classeur entrent une fois dans l'app, sans
-- jamais écraser un jour que la personne a déjà écrit dans l'app.
-- =============================================================================
-- BEFUND : 20261124210000 pose les tables et les RPC du quotidien ; `tagesbericht_tag_schreiben`
-- n'écrit que le jour de l'APPELANT (auth.uid()), donc la Geschäftsführung ne peut pas reprendre
-- les jours d'une autre personne. Aucune colonne ne dit d'où vient un jour.
--
-- CE QUE CE FICHIER POSE (rejouable ; AUCUNE donnée existante touchée ; AUCUN droit neuf ou retiré) :
--  ① public.tagesbericht_tage.quelle text not null default 'app' check (quelle in ('app','classeur')) :
--    d'où vient le jour. Toute ligne existante et toute écriture du quotidien restent 'app'.
--  ② public.tagesbericht_import(p_profil uuid, p_tage jsonb) → { neu, schon, uebersprungen } :
--    · QUI : le droit EXISTANT sonder.vollzugriff (public.tagesbericht_konto() = 'leitung') ; même
--      interrupteur read_from["tagesbericht:modul"] = "an" (ABSENT = AUS : 42501, rien n'est écrit) ;
--      un compte bureau sans ce droit, un Mitarbeiter, anon : 42501 ;
--    · POUR QUI : p_profil doit être un compte BUREAU (profiles.role = 'disposition') ;
--    · QUOI : p_tage = [{ datum, status, von, bis, eintraege:[{ thema_id, erledigt, geplant, zielbezug }] }]
--      (1 à 400 jours), chaque jour jugé comme dans tagesbericht_tag_schreiben (statut de la liste,
--      HH:MM, von/bis ensemble et bis après von, 60 tâches au plus, 20000 caractères par champ (ordre du propriétaire 24.11 : saisie riche), une
--      tâche une fois par jour, date du 01.01.2026 à aujourd'hui (Berlin), une date une fois par appel) ;
--      une tâche doit EXISTER, ne pas être archivée, et appartenir à une fonction que la personne a
--      tenue un jour (haupt ou vertretung, affectation non archivée, à n'importe quelle date) :
--      la reprise du passé ne se juge pas au jour près ;
--    · un jour qui EXISTE déjà (non archivé) n'est JAMAIS écrasé : il est compté « schon » — aussi quand il
--      apparaît pendant l'appel (second import simultané, ou la personne dans l'app : l'unicité (profil, jour)
--      répond 23505, rattrapé ici, jamais rendu brut) ; un champ texte qui n'est pas une chaîne → 22023
--      « <feld>: Text erwartet », comme tagesbericht_tag_schreiben ;
--    · un jour vide (ni statut, ni heure, ni texte) n'est pas écrit : compté « uebersprungen » ;
--    · un jour neuf est écrit avec quelle = 'classeur', nachgetragen = false, version 1 ;
--    · tout ou rien : une saisie invalide (22023) n'écrit aucun jour de l'appel ;
--    · rejouable : le second passage rend { neu: 0, schon: n } et ne change rien ;
--    · jamais de DELETE, jamais d'UPDATE d'un jour existant.
--
-- PAIE : aucun lien. Aucune table ni fonction de Lohn, d'Urlaub, d'Abwesenheit, de Zeitbefund ou du
-- Stundenzettel n'est lue ni écrite. Les heures reprises ne vont dans aucun calcul.
-- DONNÉES : ce fichier ne porte AUCUNE donnée du classeur. Les jours arrivent par la RPC, préparés
-- hors dépôt par scripts/tagesbericht/classeur-ops.mjs (fichiers locaux, jamais versionnés).
--
-- ROLLBACK : la clé read_from["tagesbericht:modul"] = "aus" éteint tout (la RPC refuse, 42501).
-- Complet (jamais joué d'office) : supabase/rollback/20261124220000_tagesbericht_import_inverse.sql
-- (la fonction tombe ; la colonne `quelle` RESTE : aucune donnée perdue, re-aller sans effet).
-- Fiche : docs/schalter/tagesbericht-modul.md
-- Bancs : src/modules/tagesbericht/__tests__/import-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
alter table public.tagesbericht_tage
  add column if not exists quelle text not null default 'app' check (quelle in ('app', 'classeur'));
comment on column public.tagesbericht_tage.quelle is
  'Tagesbericht : Herkunft des Tages — app (Eingabe im Cockpit) oder classeur (einmalige Übernahme aus der Excel-Mappe, tagesbericht_import).';

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_import(p_profil uuid, p_tage jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date;
  v_t jsonb;
  v_e jsonb;
  v_datum date;
  v_status text;
  v_von time;
  v_bis time;
  v_thema uuid;
  v_ids uuid[];
  v_daten date[] := '{}';
  v_tag_id uuid;
  v_inhalt boolean;
  f text;
  n_neu int := 0;
  n_schon int := 0;
  n_leer int := 0;
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung — die Übernahme gehört der Geschäftsführung' using errcode = '42501';
  end if;
  if p_profil is null or not exists (select 1 from public.profiles p where p.id = p_profil and p.role = 'disposition') then
    raise exception 'Übernahme: nur für ein Büro-Konto' using errcode = '22023';
  end if;
  if p_tage is null or jsonb_typeof(p_tage) <> 'array' or jsonb_array_length(p_tage) = 0 or jsonb_array_length(p_tage) > 400 then
    raise exception 'Übernahme: 1 bis 400 Tage' using errcode = '22023';
  end if;
  v_heute := public.tagesbericht_heute();

  -- 1er passage : tout juger avant d'écrire (tout ou rien).
  for v_t in select * from jsonb_array_elements(p_tage) loop
    if jsonb_typeof(v_t) <> 'object' then
      raise exception 'Übernahme: Tag ungültig' using errcode = '22023';
    end if;
    begin
      v_datum := (v_t ->> 'datum')::date;
    exception when others then
      raise exception 'Übernahme: Datum ungültig' using errcode = '22023';
    end;
    if v_datum is null or v_datum < date '2026-01-01' or v_datum > v_heute then
      raise exception 'Datum ungültig — höchstens heute' using errcode = '22023';
    end if;
    if v_datum = any (v_daten) then
      raise exception 'Übernahme: Datum % doppelt', v_datum using errcode = '22023';
    end if;
    v_daten := v_daten || v_datum;
    v_status := nullif(btrim(coalesce(v_t ->> 'status', '')), '');
    if v_status is not null and v_status not in ('buero', 'einsatz', 'aussendienst', 'bereitschaft', 'schulung',
        'homeoffice', 'urlaub', 'krank', 'frei', 'feiertag') then
      raise exception 'Status: bitte aus der Liste wählen' using errcode = '22023';
    end if;
    v_von := public.tagesbericht_zeit(v_t ->> 'von', 'Von');
    v_bis := public.tagesbericht_zeit(v_t ->> 'bis', 'Bis');
    if (v_von is null) <> (v_bis is null) then
      raise exception 'Von und Bis gehören zusammen' using errcode = '22023';
    end if;
    if v_bis is not null and v_bis <= v_von then
      raise exception 'Bis muss nach Von liegen' using errcode = '22023';
    end if;
    if v_t ? 'eintraege' and (jsonb_typeof(v_t -> 'eintraege') <> 'array' or jsonb_array_length(v_t -> 'eintraege') > 60) then
      raise exception 'Einträge: höchstens 60 Aufgaben' using errcode = '22023';
    end if;
    v_ids := '{}';
    for v_e in select * from jsonb_array_elements(coalesce(v_t -> 'eintraege', '[]'::jsonb)) loop
      if jsonb_typeof(v_e) <> 'object' then
        raise exception 'Eintrag ungültig' using errcode = '22023';
      end if;
      begin
        v_thema := (v_e ->> 'thema_id')::uuid;
      exception when others then
        raise exception 'Eintrag ungültig — keine Aufgabe' using errcode = '22023';
      end;
      if v_thema is null or v_thema = any (v_ids) then
        raise exception 'Eintrag ungültig — Aufgabe fehlt oder doppelt' using errcode = '22023';
      end if;
      v_ids := v_ids || v_thema;
      foreach f in array array['erledigt', 'geplant', 'zielbezug'] loop
        if jsonb_typeof(v_e -> f) not in ('string', 'null') then
          raise exception '%: Text erwartet', f using errcode = '22023';
        end if;
        if length(coalesce(v_e ->> f, '')) > 20000 then
          raise exception '%: höchstens 20000 Zeichen', f using errcode = '22023';
        end if;
      end loop;
      if not exists (
        select 1 from public.tagesbericht_themen t
          join public.tagesbericht_zuordnungen z on z.funktion_id = t.funktion_id
                and z.profil_id = p_profil and z.archiviert_am is null
         where t.id = v_thema and t.archiviert_am is null) then
        raise exception 'Übernahme: Aufgabe % gehört zu keiner Funktion dieser Person', v_thema using errcode = '22023';
      end if;
    end loop;
  end loop;

  -- 2e passage : écrire les jours neufs ; un jour existant n'est jamais touché.
  for v_t in select * from jsonb_array_elements(p_tage) loop
    v_datum := (v_t ->> 'datum')::date;
    if exists (select 1 from public.tagesbericht_tage g
                where g.profil_id = p_profil and g.datum = v_datum and g.archiviert_am is null) then
      n_schon := n_schon + 1;
      continue;
    end if;
    v_status := nullif(btrim(coalesce(v_t ->> 'status', '')), '');
    v_von := public.tagesbericht_zeit(v_t ->> 'von', 'Von');
    v_bis := public.tagesbericht_zeit(v_t ->> 'bis', 'Bis');
    v_inhalt := v_status is not null or v_von is not null or exists (
      select 1 from jsonb_array_elements(coalesce(v_t -> 'eintraege', '[]'::jsonb)) x
       where nullif(btrim(coalesce(x ->> 'erledigt', '')), '') is not null
          or nullif(btrim(coalesce(x ->> 'geplant', '')), '') is not null
          or nullif(btrim(coalesce(x ->> 'zielbezug', '')), '') is not null);
    if not v_inhalt then
      n_leer := n_leer + 1;
      continue;
    end if;
    begin
      insert into public.tagesbericht_tage (profil_id, datum, status, von, bis, nachgetragen, quelle)
      values (p_profil, v_datum, v_status, v_von, v_bis, false, 'classeur')
      returning id into v_tag_id;
      insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt, geplant, zielbezug)
      select v_tag_id, (x ->> 'thema_id')::uuid,
             nullif(btrim(coalesce(x ->> 'erledigt', '')), ''),
             nullif(btrim(coalesce(x ->> 'geplant', '')), ''),
             nullif(btrim(coalesce(x ->> 'zielbezug', '')), '')
        from jsonb_array_elements(coalesce(v_t -> 'eintraege', '[]'::jsonb)) x
       where nullif(btrim(coalesce(x ->> 'erledigt', '')), '') is not null
          or nullif(btrim(coalesce(x ->> 'geplant', '')), '') is not null
          or nullif(btrim(coalesce(x ->> 'zielbezug', '')), '') is not null;
      n_neu := n_neu + 1;
    exception when unique_violation then
      -- le même jour vient d'être écrit par un autre appel (second import simultané, ou la personne dans
      -- l'app) : il EXISTE, il n'est pas écrasé — « schon », comme au rejeu. Ce jour seul est défait
      -- (sous-transaction) ; le reste de l'appel continue.
      n_schon := n_schon + 1;
    end;
  end loop;
  return jsonb_build_object('neu', n_neu, 'schon', n_schon, 'uebersprungen', n_leer);
end;
$$;
comment on function public.tagesbericht_import(uuid, jsonb) is
  'Tagesbericht : einmalige Übernahme aus der Excel-Mappe (sonder.vollzugriff, Schalter tagesbericht:modul). Ein bestehender Tag wird nie überschrieben (schon). quelle = classeur.';
revoke execute on function public.tagesbericht_import(uuid, jsonb) from public, anon;
grant execute on function public.tagesbericht_import(uuid, jsonb) to authenticated, service_role;
