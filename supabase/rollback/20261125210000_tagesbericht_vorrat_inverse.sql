-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125210000_tagesbericht_vorrat.sql (Tagesbericht C1-a,
-- Wochenvorrat). JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:vorrat"] = "aus" (UPDATE ||)
-- suffit à tout éteindre. Cet inverse remet en plus public.tagesbericht_stamm_schreiben au corps de
-- 20261125200000_tagesbericht_vertretung.sql (D1), MOT POUR MOT (l'op « signal » refusée : « Signale kommen erst mit
-- Stufe C »), mêmes droits ; puis retire les 7 fonctions de C1-a. Les lignes de public.tagesbericht_signale RESTENT
-- (aucune donnée perdue) et se relisent si la migration est rejouée (re-aller). tagesbericht_traeger_am (D1)
-- n'est PAS touchée : elle appartient à 20261125200000.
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

drop function if exists public.tagesbericht_vorrat_lesen();
drop function if exists public.tagesbericht_signal_anwenden(jsonb, int, uuid);
drop function if exists public.tagesbericht_vorrat_standard();
drop function if exists public.tagesbericht_vorrat_ist_lohn(text);
drop function if exists public.tagesbericht_vorrat_lohn_wortteile();
drop function if exists public.tagesbericht_vorrat_lohn_regeln();
drop function if exists public.tagesbericht_vorrat_an();
