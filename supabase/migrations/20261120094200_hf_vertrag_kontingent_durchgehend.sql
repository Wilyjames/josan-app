-- =============================================================================
-- HOTFIX 20.11.2026 (ordre du propriétaire) — PLANUNG NACH VERTRAG, DURCHGEHEND.
--
-- « Où est l'écran où on peut régler tous les détails ? » — l'écran
-- « Planung nach Vertrag » des Stammdaten écrit par CE fichier :
--
--  ① LE RÉGLAGE : public.vertrag_kontingent_regelung_setzen(p_schluessel, p_wert)
--    security definer. Il n'écrit QUE deux clés de app_config.read_from :
--      · planung:vertrag_kontingent_sperre_1119 : « an » ou RETRAIT de la clé
--        (p_wert 'aus' ou null) ;
--      · planung:vertrag_kontingent_toleranz_1120 : un entier 0–100 en texte,
--        ou retrait (null = la tolérance par défaut, 15).
--    Toute autre clé : 22023. Sans le droit EXISTANT sonder.vollzugriff
--    (Administrator, Geschäftsführung ; aucun droit neuf) : 42501. Une entrée
--    au Verlauf (domaine « system »).
--  ② LA FREIGABE DURABLE : la table public.vertrag_kontingent_freigaben
--    (semaine, ma_ref, qui, quand, ist_min, soll_min), RLS, lue par les profils
--    Dispo ; écrite SEULEMENT par vertrag_kontingent_freigabe_setzen et
--    vertrag_kontingent_freigabe_zuruecknehmen (droit
--    sonder.vertrag_kontingent_freigabe, semé par 20261119142000). Le retrait
--    ne supprime rien : la ligne garde qui l'a retirée et quand. Une entrée au
--    Verlauf (domaine « plan ») pour chaque geste.
--  ③ LA LECTURE : vertrag_kontingent_freigaben_lesen(p_wochen text[]) — les
--    Freigaben actives de ces semaines (au plus 60), profils Dispo seulement.
--
-- INTERRUPTEUR : read_from["planung:vertrag_kontingent_durchgehend_1120"] = "an".
-- STANDARD AUS : chaque fonction rend sans rien lire ni écrire (garde T12,
-- première instruction). Poser ce fichier ne change aucune clé.
-- La garde d'écriture du PLAN reste côté client (porte du dépôt, data/
-- repositories/planung.js) : le quota se calcule de trois sources de la fiche
-- (Lohnbuchhaltung « gültig ab », Vertragsart, Wochenkontingent du plan) et les
-- heures de la semaine par la règle du client (weekAuslastung) ; les recopier
-- ici les ferait diverger.
--
-- Rejouable : create ... if not exists, create or replace, on conflict.
-- Aucun DELETE. Aucun droit semé ni retiré.
-- ROLLBACK : retirer la clé (AUS) suffit ; sinon drop des quatre fonctions
--   (la table, inerte, garde sa trace).
-- Banc : src/__tests__/t42-sql/hf-kontingent-durchgehend-pglite.test.js
-- =============================================================================

-- ② la table ---------------------------------------------------------------------
create table if not exists public.vertrag_kontingent_freigaben (
  id                        uuid primary key default gen_random_uuid(),
  woche                     text not null check (btrim(woche) <> '' and length(woche) <= 40),
  ma_ref                    text not null check (btrim(ma_ref) <> '' and length(ma_ref) <= 120),
  name                      text,
  ist_min                   integer check (ist_min is null or ist_min >= 0),
  soll_min                  integer check (soll_min is null or soll_min >= 0),
  von                       uuid,
  von_name                  text,
  von_drole                 text,
  angelegt_am               timestamptz not null default now(),
  zurueckgenommen_am        timestamptz,
  zurueckgenommen_von       uuid,
  zurueckgenommen_von_name  text
);
create unique index if not exists vertrag_kontingent_freigaben_aktiv_idx
  on public.vertrag_kontingent_freigaben (woche, ma_ref) where zurueckgenommen_am is null;
alter table public.vertrag_kontingent_freigaben enable row level security;
revoke all on table public.vertrag_kontingent_freigaben from public, anon, authenticated;
grant select on table public.vertrag_kontingent_freigaben to authenticated;
drop policy if exists vertrag_kontingent_freigaben_lesen on public.vertrag_kontingent_freigaben;
create policy vertrag_kontingent_freigaben_lesen on public.vertrag_kontingent_freigaben for select to authenticated
  using (public.app_state_drole() is not null);

do $do$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
    values ('vertrag_kontingent_freigaben', 'betrieb',
            'HF 20.11.2026 : Freigaben „Wochenkontingent überschreiten“ je Mitarbeiter und Woche ; nur die RPC schreiben, nichts wird gelöscht.',
            null)
    on conflict (tabelle) do nothing;
  end if;
end
$do$;

-- ① le réglage -------------------------------------------------------------------
create or replace function public.vertrag_kontingent_regelung_setzen(p_schluessel text, p_wert text)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_vorher text;
  v_nachher text;
  v_wert text := nullif(btrim(coalesce(p_wert, '')), '');
begin
  if not coalesce((select c.value ->> 'planung:vertrag_kontingent_durchgehend_1120' = 'an' from public.app_config c where c.key = 'read_from'), false) then return null; end if;
  if not coalesce(public.hat_recht('sonder.vollzugriff'), false) then
    raise exception 'Planung nach Vertrag: nur Administrator und Geschäftsführung können das einstellen (sonder.vollzugriff).' using errcode = '42501';
  end if;
  if p_schluessel is distinct from 'planung:vertrag_kontingent_sperre_1119'
     and p_schluessel is distinct from 'planung:vertrag_kontingent_toleranz_1120' then
    raise exception 'Planung nach Vertrag: diese Einstellung gibt es nicht (%).', coalesce(p_schluessel, 'null') using errcode = '22023';
  end if;
  if p_schluessel = 'planung:vertrag_kontingent_sperre_1119' then
    if v_wert is not null and v_wert not in ('an', 'aus') then
      raise exception 'Sperre: an oder aus angeben.' using errcode = '22023';
    end if;
    v_nachher := case when v_wert = 'an' then 'an' else null end;
  else
    if v_wert is not null and (v_wert !~ '^[0-9]{1,3}$' or v_wert::integer > 100) then
      raise exception 'Toleranz: eine ganze Zahl von 0 bis 100 angeben.' using errcode = '22023';
    end if;
    v_nachher := case when v_wert is null then null else (v_wert::integer)::text end;
  end if;

  select c.value ->> p_schluessel into v_vorher from public.app_config c where c.key = 'read_from';

  insert into public.app_config as c (key, value, geaendert_von, geaendert_am)
  values ('read_from', case when v_nachher is null then '{}'::jsonb else jsonb_build_object(p_schluessel, v_nachher) end, auth.uid(), now())
  on conflict (key) do update
     set value = case when v_nachher is null
                      then (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end) - p_schluessel
                      else (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end)
                           || jsonb_build_object(p_schluessel, v_nachher) end,
         geaendert_von = auth.uid(),
         geaendert_am = now();

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'vertrag-kontingent-regelung-' || replace(gen_random_uuid()::text, '-', ''),
    'domaene', 'system',
    'aktion', 'vertrag_kontingent_regelung',
    'ref', p_schluessel,
    'vorher', v_vorher,
    'nachher', v_nachher,
    'grund', 'Planung nach Vertrag: ' || p_schluessel || ' = ' || coalesce(v_nachher, '(Standard)'))));

  return jsonb_build_object('schluessel', p_schluessel, 'vorher', v_vorher, 'nachher', v_nachher);
end $$;
revoke all on function public.vertrag_kontingent_regelung_setzen(text, text) from public, anon;
grant execute on function public.vertrag_kontingent_regelung_setzen(text, text) to authenticated;
comment on function public.vertrag_kontingent_regelung_setzen(text, text) is
  'HF 20.11 : Planung nach Vertrag — schreibt NUR read_from[planung:vertrag_kontingent_sperre_1119] (an/weg) und [planung:vertrag_kontingent_toleranz_1120] (0–100/weg), Recht sonder.vollzugriff, Eintrag im Verlauf. AUS (planung:vertrag_kontingent_durchgehend_1120): nichts.';

-- ② la Freigabe : poser --------------------------------------------------------------
create or replace function public.vertrag_kontingent_freigabe_setzen(p_woche text, p_ma_ref text, p_name text,
  p_ist_min integer, p_soll_min integer, p_von_name text)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_woche text := btrim(coalesce(p_woche, ''));
  v_ref text := btrim(coalesce(p_ma_ref, ''));
  r public.vertrag_kontingent_freigaben;
begin
  if not coalesce((select c.value ->> 'planung:vertrag_kontingent_durchgehend_1120' = 'an' from public.app_config c where c.key = 'read_from'), false) then return null; end if;
  if not coalesce(public.hat_recht('sonder.vertrag_kontingent_freigabe'), false) then
    raise exception 'Freigabe: dazu fehlt das Recht „Wochenkontingent überschreiten freigeben“ (sonder.vertrag_kontingent_freigabe).' using errcode = '42501';
  end if;
  if v_woche = '' or length(v_woche) > 40 or v_ref = '' or length(v_ref) > 120 then
    raise exception 'Freigabe: Woche und Mitarbeiter angeben.' using errcode = '22023';
  end if;
  select * into r from public.vertrag_kontingent_freigaben f
   where f.woche = v_woche and f.ma_ref = v_ref and f.zurueckgenommen_am is null;
  if found then
    return to_jsonb(r) || jsonb_build_object('schon', true);
  end if;
  insert into public.vertrag_kontingent_freigaben (woche, ma_ref, name, ist_min, soll_min, von, von_name, von_drole)
  values (v_woche, v_ref, nullif(btrim(coalesce(p_name, '')), ''),
          case when p_ist_min >= 0 then p_ist_min end, case when p_soll_min >= 0 then p_soll_min end,
          auth.uid(), nullif(btrim(coalesce(p_von_name, '')), ''), public.app_state_drole())
  returning * into r;

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'vertrag-kontingent-freigabe-' || replace(r.id::text, '-', ''),
    'domaene', 'plan',
    'aktion', 'vertrag_kontingent_freigabe',
    'ref', v_woche,
    'vorher', null,
    'nachher', coalesce(r.name, v_ref),
    'details', jsonb_build_object('woche', v_woche, 'maId', v_ref, 'name', r.name, 'von', r.von_name,
                                  'am', r.angelegt_am, 'istMin', r.ist_min, 'sollMin', r.soll_min))));

  return to_jsonb(r) || jsonb_build_object('schon', false);
end $$;
revoke all on function public.vertrag_kontingent_freigabe_setzen(text, text, text, integer, integer, text) from public, anon;
grant execute on function public.vertrag_kontingent_freigabe_setzen(text, text, text, integer, integer, text) to authenticated;

-- ② la Freigabe : retirer (rien n'est supprimé) ------------------------------------------
create or replace function public.vertrag_kontingent_freigabe_zuruecknehmen(p_woche text, p_ma_ref text, p_von_name text)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  r public.vertrag_kontingent_freigaben;
begin
  if not coalesce((select c.value ->> 'planung:vertrag_kontingent_durchgehend_1120' = 'an' from public.app_config c where c.key = 'read_from'), false) then return null; end if;
  if not coalesce(public.hat_recht('sonder.vertrag_kontingent_freigabe'), false) then
    raise exception 'Freigabe zurücknehmen: dazu fehlt das Recht „Wochenkontingent überschreiten freigeben“ (sonder.vertrag_kontingent_freigabe).' using errcode = '42501';
  end if;
  update public.vertrag_kontingent_freigaben f
     set zurueckgenommen_am = now(), zurueckgenommen_von = auth.uid(),
         zurueckgenommen_von_name = nullif(btrim(coalesce(p_von_name, '')), '')
   where f.woche = btrim(coalesce(p_woche, '')) and f.ma_ref = btrim(coalesce(p_ma_ref, '')) and f.zurueckgenommen_am is null
  returning * into r;
  if not found then
    return jsonb_build_object('zurueckgenommen', false);
  end if;

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'vertrag-kontingent-freigabe-weg-' || replace(r.id::text, '-', ''),
    'domaene', 'plan',
    'aktion', 'vertrag_kontingent_freigabe_zurueck',
    'ref', r.woche,
    'vorher', coalesce(r.name, r.ma_ref),
    'nachher', null,
    'details', jsonb_build_object('woche', r.woche, 'maId', r.ma_ref, 'name', r.name, 'von', r.zurueckgenommen_von_name,
                                  'am', r.zurueckgenommen_am, 'freigegebenVon', r.von_name, 'freigegebenAm', r.angelegt_am))));

  return to_jsonb(r) || jsonb_build_object('zurueckgenommen', true);
end $$;
revoke all on function public.vertrag_kontingent_freigabe_zuruecknehmen(text, text, text) from public, anon;
grant execute on function public.vertrag_kontingent_freigabe_zuruecknehmen(text, text, text) to authenticated;

-- ③ la lecture ------------------------------------------------------------------------
create or replace function public.vertrag_kontingent_freigaben_lesen(p_wochen text[])
returns jsonb
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
begin
  if not coalesce((select c.value ->> 'planung:vertrag_kontingent_durchgehend_1120' = 'an' from public.app_config c where c.key = 'read_from'), false) then return '[]'::jsonb; end if;
  if public.app_state_drole() is null then
    raise exception 'Freigaben: nur für die Disposition.' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_wochen), 0) > 60 then
    raise exception 'Freigaben: höchstens 60 Wochen je Abfrage.' using errcode = '22023';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('woche', f.woche, 'ma_ref', f.ma_ref, 'name', f.name,
                     'ist_min', f.ist_min, 'soll_min', f.soll_min, 'von_name', f.von_name, 'von_drole', f.von_drole,
                     'angelegt_am', f.angelegt_am) order by f.woche, f.angelegt_am)
                     from public.vertrag_kontingent_freigaben f
                    where f.woche = any (coalesce(p_wochen, '{}'::text[])) and f.zurueckgenommen_am is null), '[]'::jsonb);
end $$;
revoke all on function public.vertrag_kontingent_freigaben_lesen(text[]) from public, anon;
grant execute on function public.vertrag_kontingent_freigaben_lesen(text[]) to authenticated;
