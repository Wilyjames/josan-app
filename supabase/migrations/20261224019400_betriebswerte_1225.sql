-- =============================================================================
-- 20261224019400 · CSS-BUERO (25.12.2026, compte 4) — LES DÉLAIS DE L'ENTREPRISE SE RÈGLENT DANS L'APP (REGLER-100 n° 4).
-- ÉCRITE SEULEMENT : COORD la pose. Numéro donné par COORD, 25.12.2026.
-- CONSTAT : la Frist de confirmation, l'intervalle des rappels et le seuil des LN refusés vivent dans app_config sans champ dans l'app, et l'app
--   comptait avec ses propres constantes (24 h, 2 refus). Les quatre rappels avant le départ (96, 48, 24, 8 h) n'étaient que dans le code.
-- CE QU'ELLE FAIT : betriebswerte_lesen() et betriebswert_setzen(clé, valeur, valeur vue). Liste FERMÉE de sept clés, chacune avec son standard et
--   ses bornes (betriebswerte_liste). La valeur reste dans app_config, là où le serveur la lit déjà ; l'app lit la même (src/lib/betriebswerte1225.js).
--   Chaque changement : avant, après, qui, quand (betriebswerte_verlauf). « Rückgängig » = la même porte avec la valeur d'avant.
-- DEHORS, exprès : pauses, Übertrag du congé, heures visées (paie) ; Ruhezeit et heures par jour (la loi, jugée ailleurs) ; Lexoffice ; autopilote.
-- DROITS : planspiel.einstellen, relu ici. Le bureau lit. Aucune donnée existante n'est modifiée à la pose. Rejouable.
-- INVERSE : supabase/rollback/20261224019400_betriebswerte_1225_inverse.sql (les portes partent, les valeurs restent).
-- CONTRÔLE (true ; puis 7) :
--   select to_regprocedure('public.betriebswert_setzen(text, numeric, numeric)') is not null and to_regprocedure('public.betriebswerte_lesen()') is not null;
--   select count(*) from public.betriebswerte_liste();
-- AVANT LA POSE, à regarder : l'app suivra ces valeurs dès le train ; elles doivent être 24, 12 et 2, sinon le comportement change :
--   select key, value from public.app_config where key in ('deadline_bestaetigung_h', 'erinnerung_stufen_intervall_h', 'ln_eskalation_ablehnungen');
-- BANC : src/__tests__/betriebswerte-1225/betriebswerte-pglite.test.js
-- =============================================================================
create table if not exists public.betriebswerte_verlauf (
  id         bigint generated always as identity primary key,
  schluessel text not null,
  vorher     numeric(10, 2),
  nachher    numeric(10, 2) not null,
  von        uuid,
  am         timestamptz not null default now()
);
comment on table public.betriebswerte_verlauf is 'CSS-BUERO (20261224019400) : chaque changement d''un délai de l''entreprise, avant, après, qui, quand. Nur über RPC. Nie löschen.';
alter table public.betriebswerte_verlauf enable row level security;
revoke all on table public.betriebswerte_verlauf from public, anon, authenticated;

-- la liste fermée : la même que src/lib/betriebswerte1225.js (le banc compare)
create or replace function public.betriebswerte_liste()
returns table (schluessel text, standard numeric, von numeric, bis numeric)
language sql immutable set search_path = '' as $$
  values ('deadline_bestaetigung_h', 24::numeric, 1::numeric, 168::numeric),
         ('erinnerung_stufen_intervall_h', 12, 1, 168),
         ('ln_eskalation_ablehnungen', 2, 2, 10),
         ('vorabfahrt_erinnerung_h', 96, 1, 336),
         ('vorabfahrt_dringend_h', 48, 1, 336),
         ('vorabfahrt_alarm_h', 24, 1, 336),
         ('vorabfahrt_ersatz_h', 8, 1, 336);
$$;

-- ce qui vaut : la valeur d'app_config si elle est un nombre permis, sinon le standard
create or replace function public.betriebswert_jetzt(p_schluessel text)
returns numeric language plpgsql stable security definer set search_path = '' as $$
declare v_std numeric; v_von numeric; v_bis numeric; v numeric;
begin
  select l.standard, l.von, l.bis into v_std, v_von, v_bis from public.betriebswerte_liste() l where l.schluessel = p_schluessel;
  begin
    select (c.value #>> '{}')::numeric into v from public.app_config c where c.key = p_schluessel;
  exception when others then v := null;
  end;
  return case when v between v_von and v_bis then v else v_std end;
end;
$$;

create or replace function public.betriebswerte_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare ich uuid := (select auth.uid());
begin
  if ich is null or coalesce(cardinality(public.zwilling_konto_profile(ich)), 0) = 0 then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  return jsonb_build_object(
    'werte', (select jsonb_agg(jsonb_build_object('schluessel', l.schluessel, 'wert', public.betriebswert_jetzt(l.schluessel)) order by l.schluessel) from public.betriebswerte_liste() l),
    'darf_regeln', public.planspiel_darf_fuer(ich, 'planspiel.einstellen'));
end;
$$;

-- p_erwartet : la valeur que la personne avait sous les yeux ; une autre entre-temps : PT409, rien n'est écrit
create or replace function public.betriebswert_setzen(p_schluessel text, p_wert numeric, p_erwartet numeric default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich   uuid := (select auth.uid());
  l     record;
  v_alt numeric;
  a numeric; b numeric; c numeric; d numeric;
begin
  if ich is null or not coalesce(public.planspiel_darf_fuer(ich, 'planspiel.einstellen'), false) then raise exception 'Dafür fehlt das Recht, Einstellungen zu ändern' using errcode = '42501'; end if;
  select * into l from public.betriebswerte_liste() x where x.schluessel = p_schluessel;
  if not found or p_wert is null or p_wert <> trunc(p_wert) or p_wert < l.von or p_wert > l.bis then raise exception 'Ungültiger Wert' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended('betriebswerte', 0));   -- les quatre rappels se jugent ensemble
  v_alt := public.betriebswert_jetzt(p_schluessel);
  if p_erwartet is not null and p_erwartet is distinct from v_alt then raise exception 'Der Wert wurde gerade geändert' using errcode = 'PT409'; end if;
  if v_alt = p_wert then return jsonb_build_object('schluessel', p_schluessel, 'wert', v_alt, 'vorher', v_alt); end if;
  if p_schluessel like 'vorabfahrt\_%' then
    a := case when p_schluessel = 'vorabfahrt_erinnerung_h' then p_wert else public.betriebswert_jetzt('vorabfahrt_erinnerung_h') end;
    b := case when p_schluessel = 'vorabfahrt_dringend_h' then p_wert else public.betriebswert_jetzt('vorabfahrt_dringend_h') end;
    c := case when p_schluessel = 'vorabfahrt_alarm_h' then p_wert else public.betriebswert_jetzt('vorabfahrt_alarm_h') end;
    d := case when p_schluessel = 'vorabfahrt_ersatz_h' then p_wert else public.betriebswert_jetzt('vorabfahrt_ersatz_h') end;
    if not (a > b and b > c and c > d) then raise exception 'Reihenfolge: erst die Erinnerung, dann dringend, dann Alarm, dann Ersatz' using errcode = '22023', hint = 'reihenfolge'; end if;
  end if;
  insert into public.app_config as k (key, value) values (p_schluessel, to_jsonb(p_wert)) on conflict (key) do update set value = excluded.value;
  insert into public.betriebswerte_verlauf (schluessel, vorher, nachher, von) values (p_schluessel, v_alt, p_wert, ich);
  return jsonb_build_object('schluessel', p_schluessel, 'wert', p_wert, 'vorher', v_alt);
end;
$$;

revoke all on function public.betriebswerte_liste() from public, anon, authenticated;
revoke all on function public.betriebswert_jetzt(text) from public, anon, authenticated;
revoke all on function public.betriebswerte_lesen() from public, anon;
revoke all on function public.betriebswert_setzen(text, numeric, numeric) from public, anon;
grant execute on function public.betriebswerte_liste() to service_role;
grant execute on function public.betriebswert_jetzt(text) to service_role;
grant execute on function public.betriebswerte_lesen() to authenticated, service_role;
grant execute on function public.betriebswert_setzen(text, numeric, numeric) to authenticated, service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('betriebswerte_verlauf', 'system', 'Betriebswerte (25.12) : Verlauf jeder Änderung einer Frist des Betriebs. Nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
