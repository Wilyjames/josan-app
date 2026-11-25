-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125200000_tagesbericht_vertretung.sql (Tagesbericht,
-- étape D, lots D0 + D1). JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:vertretung"] = "aus"
-- (UPDATE ||) suffit à tout éteindre (RPC neuves 42501, lecture d'hier). Cet inverse en plus :
--  · remet les trois fonctions remplacées à leur corps précédent, MOT POUR MOT, mêmes droits :
--    tagesbericht_lesen et tagesbericht_stamm_lesen = 20261124210000_tagesbericht_basis.sql,
--    tagesbericht_stamm_schreiben = 20261125000000_tagesbericht_thema_garde.sql ;
--  · retire les 10 fonctions neuves (ordre inverse de leur pose).
-- Les TABLES tagesbericht_fenster et tagesbericht_absagen, les COLONNES tagesbericht_zuordnungen.rang /
-- .korrekturen et tagesbericht_funktionen.geteilt, la contrainte de rang et les index RESTENT avec leurs
-- valeurs (aucune donnée perdue : on archive, on ne supprime pas) et se relisent si la migration est
-- rejouée (re-aller). Le corps rendu ne lit ni n'écrit ces colonnes : la base d'hier marche telle quelle.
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

-- Le référentiel entier (pour l'écran de la GF).
create or replace function public.tagesbericht_stamm_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.tagesbericht_konto() <> 'leitung' then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'einstellungen', coalesce((select jsonb_object_agg(e.schluessel, e.wert) from public.tagesbericht_einstellungen e), '{}'::jsonb),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position,
                     'archiviert', f.archiviert_am is not null) order by f.position, f.id) from public.tagesbericht_funktionen f), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                 'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis,
                 'archiviert', t.archiviert_am is not null) order by t.funktion_id, t.position, t.gueltig_ab) from public.tagesbericht_themen t), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'profil_id', z.profil_id,
                      'email', (select p.email from public.profiles p where p.id = z.profil_id),
                      'funktion_id', z.funktion_id, 'art', z.art, 'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis,
                      'archiviert', z.archiviert_am is not null) order by z.funktion_id, z.art, z.gueltig_ab) from public.tagesbericht_zuordnungen z), '[]'::jsonb),
    'personen', coalesce((select jsonb_agg(jsonb_build_object('profil_id', x.profil_id,
                   'std_von', to_char(x.std_von, 'HH24:MI'), 'std_bis', to_char(x.std_bis, 'HH24:MI'), 'farbe', x.farbe)
                   order by x.profil_id) from public.tagesbericht_personen x), '[]'::jsonb),
    'signale', coalesce((select jsonb_agg(jsonb_build_object('typ', s.typ, 'funktion_id', s.funktion_id, 'thema_id', s.thema_id,
                  'aktiv', s.aktiv) order by s.typ) from public.tagesbericht_signale s), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_stamm_lesen() from public, anon;
grant execute on function public.tagesbericht_stamm_lesen() to authenticated, service_role;

-- Lire un rapport sur une période (≤ 400 jours) : le sien, ou celui d'un autre avec sonder.vollzugriff.
create or replace function public.tagesbericht_lesen(p_profil uuid, p_von date, p_bis date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_konto();
  v_wer uuid := coalesce(p_profil, auth.uid());
  v_funk text[];
  v_mit_eintrag uuid[];
begin
  if v_wer <> auth.uid() and v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — nur den eigenen Tagesbericht' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_bis < p_von or p_bis - p_von > 400 then
    raise exception 'Zeitraum ungültig (höchstens 400 Tage)' using errcode = '22023';
  end if;
  -- B1 (banc visuel TB.2) : ce qui est archivé (fonction, tâche, affectation) n'est plus rendu, comme dans
  -- tagesbericht_themen_am ; seule exception : une tâche (et sa fonction) qui porte déjà une ENTRÉE de la
  -- personne dans la période — le passé reste lisible avec son titre.
  select coalesce(array_agg(distinct z.funktion_id), '{}') into v_funk
    from public.tagesbericht_zuordnungen z
    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
   where z.profil_id = v_wer and z.archiviert_am is null
     and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von);
  select coalesce(array_agg(distinct e.thema_id), '{}') into v_mit_eintrag
    from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
   where g.profil_id = v_wer and g.archiviert_am is null and g.datum between p_von and p_bis;
  return jsonb_build_object(
    'profil_id', v_wer,
    'standard', (select e.wert from public.tagesbericht_einstellungen e where e.schluessel = 'standardzeit'),
    'person', (select jsonb_build_object('std_von', to_char(p.std_von, 'HH24:MI'), 'std_bis', to_char(p.std_bis, 'HH24:MI'), 'farbe', p.farbe)
                 from public.tagesbericht_personen p where p.profil_id = v_wer),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'position', f.position) order by f.position, f.id)
                              from public.tagesbericht_funktionen f
                             where f.id = any (v_funk)
                                or f.id in (select t.funktion_id from public.tagesbericht_themen t where t.id = any (v_mit_eintrag))), '[]'::jsonb),
    'zuordnungen', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', z.funktion_id, 'art', z.art,
                                'gueltig_ab', z.gueltig_ab, 'gueltig_bis', z.gueltig_bis) order by z.gueltig_ab, z.funktion_id)
                               from public.tagesbericht_zuordnungen z
                              where z.profil_id = v_wer and z.archiviert_am is null and z.funktion_id = any (v_funk)
                                and z.gueltig_ab <= p_bis and (z.gueltig_bis is null or z.gueltig_bis >= p_von)), '[]'::jsonb),
    'themen', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                           'position', t.position, 'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis)
                           order by t.funktion_id, t.position, t.gueltig_ab)
                          from public.tagesbericht_themen t
                         where (t.archiviert_am is null and t.funktion_id = any (v_funk)
                                and t.gueltig_ab <= p_bis and (t.gueltig_bis is null or t.gueltig_bis >= p_von))
                            or t.id = any (v_mit_eintrag)), '[]'::jsonb),
    'tage', coalesce((select jsonb_agg(public.tagesbericht_tag_json(g.id) order by g.datum)
                        from public.tagesbericht_tage g
                       where g.profil_id = v_wer and g.archiviert_am is null and g.datum between p_von and p_bis), '[]'::jsonb),
    -- les jours où la personne REMPLACE : TOUS les titulaires (haupt) en vigueur ce jour-là sont absents
    -- (urlaub / krank / frei) — Q6 (24.11) : une fonction peut avoir deux titulaires, un présent la couvre.
    -- Sans dire pourquoi (jamais le statut), bornés à [heute − 7 ; heute + 90] (Berlin) ∩ la période.
    'vertretung_aktiv', coalesce((select jsonb_agg(distinct jsonb_build_object('funktion_id', z.funktion_id, 'datum', g.datum))
                                    from public.tagesbericht_zuordnungen z
                                    join public.tagesbericht_funktionen f on f.id = z.funktion_id and f.archiviert_am is null
                                    join public.tagesbericht_zuordnungen h on h.funktion_id = z.funktion_id and h.art = 'haupt'
                                         and h.archiviert_am is null and h.profil_id <> v_wer
                                    join public.tagesbericht_tage g on g.profil_id = h.profil_id and g.archiviert_am is null
                                         and g.status in ('urlaub', 'krank', 'frei')
                                   where z.profil_id = v_wer and z.art = 'vertretung' and z.archiviert_am is null
                                     and g.datum between p_von and p_bis
                                     -- relecture TB.2 : jamais la carte annuelle des absences du titulaire
                                     and g.datum between public.tagesbericht_heute() - 7 and public.tagesbericht_heute() + 90
                                     and g.datum >= z.gueltig_ab and (z.gueltig_bis is null or g.datum <= z.gueltig_bis)
                                     and g.datum >= h.gueltig_ab and (h.gueltig_bis is null or g.datum <= h.gueltig_bis)
                                     -- Q6 : aucun AUTRE titulaire en vigueur ce jour-là n'est présent (sans jour écrit = présent)
                                     and not exists (
                                       select 1 from public.tagesbericht_zuordnungen h2
                                        where h2.funktion_id = z.funktion_id and h2.art = 'haupt' and h2.archiviert_am is null
                                          and h2.profil_id <> v_wer
                                          and h2.gueltig_ab <= g.datum and (h2.gueltig_bis is null or h2.gueltig_bis >= g.datum)
                                          and not exists (select 1 from public.tagesbericht_tage g2
                                                           where g2.profil_id = h2.profil_id and g2.datum = g.datum
                                                             and g2.archiviert_am is null and g2.status in ('urlaub', 'krank', 'frei')))), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.tagesbericht_lesen(uuid, date, date) from public, anon;
grant execute on function public.tagesbericht_lesen(uuid, date, date) to authenticated, service_role;

drop function if exists public.tagesbericht_vertretungsplan(date, date);
drop function if exists public.tagesbericht_kann_nicht(text, date, boolean);
drop function if exists public.tagesbericht_fenster_schreiben(jsonb, int);
drop function if exists public.tagesbericht_vertretung_lesen(date, date);
drop function if exists public.tagesbericht_fenster_json(uuid);
drop function if exists public.tagesbericht_zu_vertreten(uuid, date, date);
drop function if exists public.tagesbericht_traeger_am(text, date);
drop function if exists public.tagesbericht_abwesend_am(uuid, date);
drop function if exists public.tagesbericht_vertretung_konto();
drop function if exists public.tagesbericht_vertretung_an();
