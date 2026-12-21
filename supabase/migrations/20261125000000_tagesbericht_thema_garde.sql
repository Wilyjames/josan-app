-- =============================================================================
-- 20261125000000 · TAGESBERICHT — LA GARDE DE L'OP « thema » (constat TB.2, 25.11.2026).
-- POURQUOI UNE MIGRATION NEUVE : 20261124210000_tagesbericht_basis.sql est POSÉE en prod ; on ne
-- réécrit jamais une migration posée. Ce fichier remplace SEULEMENT public.tagesbericht_stamm_schreiben
-- (create or replace), avec le même corps que 20261124210000 plus une garde ; mêmes droits (revoke / grant).
--
-- LE DÉFAUT : l'op « thema » réécrivait funktion_id et titel d'une tâche EXISTANTE (même id). Une tâche
-- déplacée ou renommée réécrivait l'historique : les jours déjà écrits changeaient de fonction ou de titre.
-- (T-7 n'avait été corrigé que pour l'op « zuordnung ».)
-- LA RÈGLE, sur un id de tâche existant :
--  · funktion_id ne change jamais → 22023 « Änderung Nr. n ungültig — eine Aufgabe wechselt nie die
--    Funktion (neue Aufgabe anlegen) » ;
--  · titel ne change que si la tâche n'a encore AUCUNE entrée (une ligne de tagesbericht_eintraege, même
--    vidée depuis) → sinon 22023 « Änderung Nr. n ungültig — Aufgabe hat schon Einträge: ab einem Datum
--    neue Aufgabe anlegen » ;
--  · gueltig_ab, gueltig_bis, position et archivage restent modifiables.
-- Une op fautive annule tout le lot (tout ou rien, comme avant). Compatible avec stammOps.themaUmbenennen
-- (A8 : clôt l'ancienne tâche, en crée une neuve à la date). Aucune table, aucun droit, aucune donnée touchés.
--
-- ROLLBACK : supabase/rollback/20261125000000_tagesbericht_thema_garde_inverse.sql (remet le corps de
-- 20261124210000 mot pour mot). Banc : src/modules/tagesbericht/__tests__/tagesbericht-basis-pglite.test.js (⑳).
-- =============================================================================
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
      -- relecture TB.2 (DSGVO) : aucun écran de la Stufe A ne s'en sert ; un code libre (même de paie) ne
      -- doit pas entrer. Refusée entièrement ; la table reste vide jusqu'à la Stufe C.
      raise exception 'Änderung Nr. % ungültig — Signale kommen erst mit Stufe C', n + 1 using errcode = '22023';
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
