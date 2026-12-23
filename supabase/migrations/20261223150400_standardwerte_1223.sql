-- =============================================================================
-- 20261223150400 · C2-EINSTELLEN W8 (23.12.2026, compte 2) — LES VALEURS STANDARD CHOISIES PAR LA LEITUNG.
-- ÉCRITE SEULEMENT : COORD2 la pose.
-- CONSTAT : prix d'une nuit, d'un véhicule de remplacement, d'un article : vides, sans champ pour les saisir. Le calcul s'arrêtait ou comptait zéro.
-- CE QU'ELLE FAIT : une petite table (une ligne = une valeur que la Leitung a changée) et son journal. Table vide : les valeurs de l'app
--   valent (src/modules/standardwerte/katalog.js). Aucune table existante modifiée, aucune donnée de paie.
-- DROITS : tout compte du bureau lit ; Geschäftsführung et Administrator changent (zwilling_darf_regeln). Aucun accès direct à la table.
-- CLÉ client : standardwerte:rechnen_1223. INVERSE : supabase/rollback/20261223150400_standardwerte_1223_inverse.sql (portes fermées, rien d'effacé). Rejouable.
-- CONTRÔLE (true, puis 0) :
--   select to_regprocedure('public.standardwert_setzen(text, numeric)') is not null and to_regprocedure('public.standardwerte_lesen()') is not null;
--   select count(*) from public.standardwerte;
-- BANC : src/__tests__/c2-einstellen-1223/standardwerte-pglite.test.js
-- =============================================================================
create table if not exists public.standardwerte (
  schluessel    text primary key check (schluessel in ('nacht', 'kilometer', 'fahrzeug', 'material', 'mindest')),
  wert          numeric(10, 2) not null check (wert > 0 and wert <= 100000),
  aktiv         boolean not null default true,
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid
);
create table if not exists public.standardwerte_verlauf (
  id         bigint generated always as identity primary key,
  schluessel text not null,
  vorher     numeric(10, 2),
  nachher    numeric(10, 2),
  von        uuid,
  am         timestamptz not null default now()
);
comment on table public.standardwerte is 'C2-EINSTELLEN W8 (20261223150400) : valeur standard changée par la Leitung. Nur über RPC. Nie löschen.';
comment on table public.standardwerte_verlauf is 'C2-EINSTELLEN W8 (20261223150400) : chaque changement, avant, après, qui, quand. Nie löschen.';
alter table public.standardwerte enable row level security;
alter table public.standardwerte_verlauf enable row level security;
revoke all on table public.standardwerte, public.standardwerte_verlauf from public, anon, authenticated;

create or replace function public.standardwerte_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid := (select auth.uid());
begin
  if ich is null or cardinality(public.zwilling_konto_profile(ich)) = 0 then raise exception 'Nur für das Büro' using errcode = '42501'; end if;
  return jsonb_build_object(
    'werte', coalesce((select jsonb_agg(jsonb_build_object('schluessel', s.schluessel, 'wert', s.wert, 'stand', s.geaendert_am) order by s.schluessel)
                         from public.standardwerte s where s.aktiv), '[]'::jsonb),
    'darf_regeln', public.zwilling_darf_regeln(ich));
end;
$$;

-- p_wert null : la valeur de l'app revient (la ligne reste, inactive)
create or replace function public.standardwert_setzen(p_schluessel text, p_wert numeric default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid := (select auth.uid());
  v_alt numeric;
begin
  if ich is null or not public.zwilling_darf_regeln(ich) then raise exception 'Nur Geschäftsführung oder Administrator' using errcode = '42501'; end if;
  if p_schluessel is null or p_schluessel not in ('nacht', 'kilometer', 'fahrzeug', 'material', 'mindest')
     or (p_wert is not null and (p_wert < 0.01 or p_wert > 100000)) then
    raise exception 'Ungültiger Wert' using errcode = '22023';
  end if;
  select s.wert into v_alt from public.standardwerte s where s.schluessel = p_schluessel and s.aktiv for update;
  if v_alt is not distinct from round(p_wert, 2) then return jsonb_build_object('schluessel', p_schluessel, 'wert', v_alt); end if;
  if p_wert is null then
    update public.standardwerte set aktiv = false, geaendert_am = now(), geaendert_von = ich where schluessel = p_schluessel;
  else
    insert into public.standardwerte (schluessel, wert, aktiv, geaendert_am, geaendert_von) values (p_schluessel, p_wert, true, now(), ich)
    on conflict (schluessel) do update set wert = excluded.wert, aktiv = true, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end if;
  insert into public.standardwerte_verlauf (schluessel, vorher, nachher, von) values (p_schluessel, v_alt, p_wert, ich);
  return jsonb_build_object('schluessel', p_schluessel, 'wert', p_wert, 'vorher', v_alt);
end;
$$;
revoke all on function public.standardwerte_lesen() from public, anon;
revoke all on function public.standardwert_setzen(text, numeric) from public, anon;
grant execute on function public.standardwerte_lesen() to authenticated, service_role;
grant execute on function public.standardwert_setzen(text, numeric) to authenticated, service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('standardwerte', 'system', 'Standardwerte (23.12) : von der Leitung festgelegte Rechenwerte. Einstellung, nie gelöscht.', null, 0),
      ('standardwerte_verlauf', 'system', 'Standardwerte (23.12) : Verlauf jeder Änderung. Nie gelöscht.', null, 0)
    on conflict (tabelle) do nothing;
  end if;
end
$kl$;
