-- =============================================================================
-- 20261223143000 · C2-BLOCKADEN lot 6 (23.12.2026, décisions relayées par COORD2 à 13:26) — RIEN N'ATTEND SANS FIN. À poser par COORD2, après 142000.
--   ① zwilling_auftrag_frist(heure) : un ordre sans réponse depuis 14 jours est fermé (« abgelaufen », avec la raison). Il ne revient qu'après 7
--      jours, et seulement si son fait existe encore ; ses 14 jours repartent alors. La montée après 7 jours est déjà dans la cloche du jour.
--      Jamais : la paie, le niveau 4, un ordre d'un dossier ou d'un Ablauf (« ereignis: », « v2dossier: »).
--   ② zwilling_meldungen_ablegen(heure) : une cloche du bureau de plus de 14 jours qui ne fait qu'informer est retirée (jamais effacée), avec la
--      raison ; 5 000 par passage. Seulement les sortes nommées ici, jamais « kritisch », jamais la paie, jamais chez un Mitarbeiter.
--   ①② passent chaque heure par zwilling_stau_aufraeumen, sous leurs clés : zwilling:selbst_aufraeumen_1223 et zwilling:meldungen_ablegen_1223.
--   ③ zwilling_alte_dossiers_schliessen(ausfuehren) : les dossiers ouverts des Abläufe supprimés le 17.12. et leurs tâches, fermés avec la raison
--      « Ablauf entfernt am 17.12.2026 ». Cette migration NE LA LANCE PAS. false = compte seulement ; true = ferme, après copie de chaque ligne.
--      zwilling_alte_dossiers_zurueck() remet ce qui n'a pas changé depuis. Le Monatsabschluss (paie) n'est pas dans la liste.
-- Inverse : supabase/rollback/20261223143000_zwilling_frist_und_altes_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/
-- =============================================================================
create table if not exists public.zwilling_alte_dossiers_sicherung (
  art          text not null check (art in ('dossier', 'aufgabe')),
  id           text not null,
  vorher       jsonb not null,
  nachher      jsonb not null,
  gesichert_am timestamptz not null default now(),
  primary key (art, id)
);
comment on table public.zwilling_alte_dossiers_sicherung is 'C2-BLOCKADEN (23.12.2026) : Stand der Dossiers entfernter Abläufe vor dem Schließen, für die Rücknahme. Nur service_role.';
alter table public.zwilling_alte_dossiers_sicherung enable row level security;
revoke all on table public.zwilling_alte_dossiers_sicherung from public, anon, authenticated;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('zwilling_alte_dossiers_sicherung', 'betrieb', 'C2-BLOCKADEN (23.12.2026) : Sicherung geschlossener Dossiers entfernter Abläufe, für die Rücknahme.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;

alter table public.zwilling_auftrag_sicht add column if not exists frist_ab timestamptz;   -- l'ordre est revenu : ses 14 jours comptent d'ici

create or replace function public.zwilling_auftrag_frist(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  n int;
begin
  if not public.zwilling_blockaden_schalter('zwilling:selbst_aufraeumen_1223') then return 0; end if;
  update public.zwilling_auftraege a set status = 'verworfen', entschieden_am = p_jetzt, ergebnis = jsonb_build_object('selbst_zu', 'abgelaufen'),
         grund = 'Automatisch abgelaufen: 14 Tage ohne Antwort.'
   where a.status in ('vorschlag', 'wartet_ja') and a.stufe in (2, 3) and not public.zwilling_blockaden_lohn(a.ablauf)
     and a.schluessel !~ '^(ereignis|v2dossier):'
     and greatest(a.erstellt_am, (select s.frist_ab from public.zwilling_auftrag_sicht s where s.auftrag_id = a.id)) < p_jetzt - interval '14 days';
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.zwilling_auftrag_frist(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_auftrag_frist(timestamptz) to service_role;

-- 140000, une chose en plus : un ordre « abgelaufen » se repose 7 jours avant de revenir, et ses 14 jours repartent
create or replace function public.zwilling_auftraege_gesehen(p_schluessel text[])
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  n_g int;
  n_z int;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  perform public.zwilling_regler_garde();
  if coalesce(cardinality(p_schluessel), 0) > 1000 then raise exception 'Zu viele Schlüssel' using errcode = '22023'; end if;
  insert into public.zwilling_auftrag_sicht as s (auftrag_id)
    select a.id from public.zwilling_auftraege a
     where a.schluessel = any (p_schluessel)
       and (a.status in ('vorschlag', 'wartet_ja') or (a.status = 'verworfen' and a.entschieden_von is null and a.ergebnis ? 'selbst_zu'))
     order by a.id
  on conflict (auftrag_id) do update set zuletzt_am = now() where s.zuletzt_am < now() - interval '1 hour';
  get diagnostics n_g = row_count;
  with zurueck as (
    update public.zwilling_auftraege a set status = case a.stufe when 2 then 'vorschlag' else 'wartet_ja' end, entschieden_am = null, grund = null, ergebnis = null
     where a.schluessel = any (p_schluessel) and a.status = 'verworfen' and a.entschieden_von is null and a.ergebnis ? 'selbst_zu' and a.stufe in (2, 3)
       and (a.ergebnis ->> 'selbst_zu' <> 'abgelaufen' or a.entschieden_am < now() - interval '7 days')
    returning a.id
  ), frist as (
    update public.zwilling_auftrag_sicht s set frist_ab = now() from zurueck z where s.auftrag_id = z.id
  )
  select count(*) into n_z from zurueck;
  return jsonb_build_object('gesehen', n_g, 'zurueck', n_z);
end;
$$;
revoke all on function public.zwilling_auftraege_gesehen(text[]) from public, anon;
grant execute on function public.zwilling_auftraege_gesehen(text[]) to authenticated;

create or replace function public.zwilling_meldungen_ablegen(p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  n int;
  v_intern text := coalesce(current_setting('josan.intern', true), '');
begin
  if not public.zwilling_blockaden_schalter('zwilling:meldungen_ablegen_1223') then return 0; end if;
  perform set_config('josan.intern', 'on', true);
  update public.notifications n set zurueckgezogen_am = p_jetzt, daten = coalesce(n.daten, '{}'::jsonb) || jsonb_build_object('zurueck_grund', 'info_abgelegt')
   where n.id in (
     select x.id from public.notifications x join public.profiles p on p.id = x.empfaenger_id
      where x.zurueckgezogen_am is null and x.created_at < p_jetzt - interval '14 days' and p.role = 'disposition'
        and x.prioritaet <> 'kritisch' and coalesce(x.an, '') <> 'dispo:lohn'
        and x.typ = any (array['zuweisung_status', 'kraftstoff_freigabe', 'kraftstoff_freigabe_korrigiert', 'fz_protokoll',
          'unterkunft_zugewiesen', 'unterkunft_beendet', 'unterkunft_belegung_beendet', 'unterkunft_zuordnung_geaendert', 'unterkunft_zuordnung_beendet',
          'unterkunft_zuordnung_wieder_geoeffnet', 'unterkunft_entscheidung', 'unterkunft_problem_erledigt',
          'antrag_entschieden', 'antrag_entfallen', 'antrag_geloescht', 'antrag_wiederhergestellt',
          'statistik_entscheidung', 'statistik_kosten_zurueck', 'statistik_regeln', 'statistik_zeitraum_geaendert', 'statistik_zeitraum_zurueck',
          'statistik_zuordnungen_entschieden', 'statistik_zuordnungen_zurueck'])
      order by x.created_at limit 5000);
  get diagnostics n = row_count;
  perform set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.zwilling_meldungen_ablegen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_meldungen_ablegen(timestamptz) to service_role;

do $um$
begin
  if to_regprocedure('public.zwilling_stau_aufraeumen_basis(timestamptz)') is null then
    alter function public.zwilling_stau_aufraeumen(timestamptz) rename to zwilling_stau_aufraeumen_basis;
  end if;
end
$um$;
create or replace function public.zwilling_stau_aufraeumen(p_jetzt timestamptz default now())
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v jsonb := public.zwilling_stau_aufraeumen_basis(p_jetzt);
begin
  return v || jsonb_build_object('abgelaufen', public.zwilling_auftrag_frist(p_jetzt), 'abgelegt', public.zwilling_meldungen_ablegen(p_jetzt));
end;
$$;
revoke all on function public.zwilling_stau_aufraeumen(timestamptz) from public, anon, authenticated;
grant execute on function public.zwilling_stau_aufraeumen(timestamptz) to service_role;

create or replace function public.zwilling_alte_dossiers_schliessen(p_ausfuehren boolean default false)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_kr text;
  v_tr text;
  v_k jsonb;
  v_t jsonb;
  v_am text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_ids text[];
  n_d int;
  n_a int;
  v_offen int;
  grund constant text := 'Ablauf entfernt am 17.12.2026';
begin
  if not public.alt_ablauf_weg_an() then raise exception 'hotfix:alt_weg_1217 ist aus' using errcode = '55000'; end if;
  -- toujours dans cet ordre (comme 20261126230000) : d'abord les dossiers, puis les tâches
  select a.value into v_kr from public.app_state a where a.key = 'state:ketten' for update;
  select a.value into v_tr from public.app_state a where a.key = 'state:koordination' for update;
  v_k := coalesce(nullif(v_kr, ''), '[]')::jsonb;
  v_t := coalesce(nullif(v_tr, ''), '{}')::jsonb;
  if jsonb_typeof(v_k) <> 'array' or jsonb_typeof(coalesce(v_t -> 'todos', '[]'::jsonb)) <> 'array' then raise exception 'Bestand nicht lesbar' using errcode = '22023'; end if;
  select coalesce(array_agg(e ->> 'id'), '{}'::text[]) into v_ids from jsonb_array_elements(v_k) e
   where e ->> 'kette' = 'funktion_folge' and coalesce(jsonb_typeof(e -> 'abgebrochen'), 'null') = 'null' and coalesce(e ->> 'id', '') <> ''
     and public.alt_ablauf_weg(coalesce(nullif(e #>> '{kontext,folge,modell,id}', ''), split_part(e ->> 'id', ':', 2)));
  n_d := cardinality(v_ids);
  select count(*) into v_offen from jsonb_array_elements(v_k) e where e ->> 'kette' = 'funktion_folge' and coalesce(jsonb_typeof(e -> 'abgebrochen'), 'null') = 'null';
  create temporary table if not exists _alt_auf (id text primary key, vorher jsonb, nachher jsonb) on commit drop;
  delete from pg_temp._alt_auf where true;
  insert into pg_temp._alt_auf (id, vorher, nachher)
    select t ->> 'id', t, t || jsonb_build_object('status', 'storniert', 'stornoGrund', grund, 'updatedAt', v_am)
      from jsonb_array_elements(coalesce(v_t -> 'todos', '[]'::jsonb)) t
     where exists (select 1 from unnest(v_ids) i where starts_with(coalesce(t ->> 'id', ''), 'kette:' || i || ':folge_'))
       and coalesce(t ->> 'status', '') not in ('erledigt', 'geprueft', 'storniert', 'verworfen')
  on conflict (id) do nothing;
  select count(*) into n_a from pg_temp._alt_auf;
  if p_ausfuehren is not true or n_d = 0 then
    return jsonb_build_object('ausgefuehrt', false, 'dossiers', n_d, 'aufgaben', n_a, 'offen_vorher', v_offen);
  end if;
  insert into public.zwilling_alte_dossiers_sicherung as s (art, id, vorher, nachher)
    select distinct on (e ->> 'id') 'dossier', e ->> 'id', e,
           e || jsonb_build_object('geaendertAm', v_am, 'abgebrochen', jsonb_build_object('am', v_am, 'von', null, 'rolle', null, 'grund', grund, 'rang', null))
      from jsonb_array_elements(v_k) e where e ->> 'id' = any (v_ids)
  on conflict (art, id) do update set vorher = excluded.vorher, nachher = excluded.nachher, gesichert_am = now();
  insert into public.zwilling_alte_dossiers_sicherung as s (art, id, vorher, nachher)
    select 'aufgabe', x.id, x.vorher, x.nachher from pg_temp._alt_auf x
  on conflict (art, id) do update set vorher = excluded.vorher, nachher = excluded.nachher, gesichert_am = now();
  update public.app_state a set version = coalesce(a.version, 0) + 1, updated_at = now(),
         value = (select jsonb_agg(case when e.value ->> 'id' = any (v_ids) then s.nachher else e.value end order by e.ordinality)::text
                    from jsonb_array_elements(v_k) with ordinality e left join public.zwilling_alte_dossiers_sicherung s on s.art = 'dossier' and s.id = e.value ->> 'id')
   where a.key = 'state:ketten';
  if n_a > 0 then
    update public.app_state a set version = coalesce(a.version, 0) + 1, updated_at = now(),
           value = jsonb_set(v_t, '{todos}', (select jsonb_agg(coalesce(x.nachher, e.value) order by e.ordinality)
                    from jsonb_array_elements(v_t -> 'todos') with ordinality e left join pg_temp._alt_auf x on x.id = e.value ->> 'id'))::text
     where a.key = 'state:koordination';
  end if;
  return jsonb_build_object('ausgefuehrt', true, 'dossiers', n_d, 'aufgaben', n_a, 'offen_vorher', v_offen, 'offen_nachher', v_offen - n_d);
end;
$$;

create or replace function public.zwilling_alte_dossiers_zurueck()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_k jsonb;
  v_t jsonb;
  n_d int;
  n_a int;
begin
  select coalesce(nullif(a.value, ''), '[]')::jsonb into v_k from public.app_state a where a.key = 'state:ketten' for update;
  select coalesce(nullif(a.value, ''), '{}')::jsonb into v_t from public.app_state a where a.key = 'state:koordination' for update;
  -- seulement ce que personne n'a changé depuis
  select count(*) into n_d from jsonb_array_elements(coalesce(v_k, '[]'::jsonb)) e join public.zwilling_alte_dossiers_sicherung s on s.art = 'dossier' and s.id = e ->> 'id' and s.nachher = e;
  select count(*) into n_a from jsonb_array_elements(coalesce(v_t -> 'todos', '[]'::jsonb)) e join public.zwilling_alte_dossiers_sicherung s on s.art = 'aufgabe' and s.id = e ->> 'id' and s.nachher = e;
  if n_d > 0 then
    update public.app_state a set version = coalesce(a.version, 0) + 1, updated_at = now(),
           value = (select jsonb_agg(coalesce(s.vorher, e.value) order by e.ordinality)::text from jsonb_array_elements(v_k) with ordinality e
                      left join public.zwilling_alte_dossiers_sicherung s on s.art = 'dossier' and s.id = e.value ->> 'id' and s.nachher = e.value)
     where a.key = 'state:ketten';
  end if;
  if n_a > 0 then
    update public.app_state a set version = coalesce(a.version, 0) + 1, updated_at = now(),
           value = jsonb_set(v_t, '{todos}', (select jsonb_agg(coalesce(s.vorher, e.value) order by e.ordinality) from jsonb_array_elements(v_t -> 'todos') with ordinality e
                      left join public.zwilling_alte_dossiers_sicherung s on s.art = 'aufgabe' and s.id = e.value ->> 'id' and s.nachher = e.value))::text
     where a.key = 'state:koordination';
  end if;
  return jsonb_build_object('dossiers', n_d, 'aufgaben', n_a);
end;
$$;
revoke all on function public.zwilling_alte_dossiers_schliessen(boolean) from public, anon, authenticated;
revoke all on function public.zwilling_alte_dossiers_zurueck() from public, anon, authenticated;
grant execute on function public.zwilling_alte_dossiers_schliessen(boolean) to service_role;
grant execute on function public.zwilling_alte_dossiers_zurueck() to service_role;
