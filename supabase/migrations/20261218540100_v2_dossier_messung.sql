-- =============================================================================
-- 20261218540100_v2_dossier_messung (plan 1217, AUDIT §19 lot G3, 18.12.2026) — LA MESURE DU RÉSULTAT, RELIÉE AU DOSSIER DE DÉCISION.
-- Concept 19.3 (« Qu'avons-nous EFFECTIVEMENT fait ? »), 14.1 « Vérification » (résultat attendu et observé), 19.1 A9 (le strict
-- nécessaire : population, période, résultat, source — zeit/vertraege.js pruefeMessung). Clé v2audit:g3_messung_1218
-- (app_config.read_from), AUS par défaut, AVEC le dossier stocké (public.v2_dossier_an(), 20261218490000).
--  ① table public.zwilling_entscheidung_messungen : une observation par ligne, AJOUTÉE (jamais réécrite : la prévision d'origine
--    et les observations d'avant restent, comme messungErgaenzen) ; qui (auth.uid) et quand (now) posés par le serveur.
--  ② public.zwilling_entscheidung_messen(p_id, p_population, p_referenzzeit, p_ergebnis, p_quelle) : seulement pour un dossier
--    DÉCIDÉ dont l'ordre de la Vernetzung est « ausgefuehrt » (ou une décision sans ordre, niveau 0/1) ; 4 champs exigés (22023).
--  ③ public.zwilling_entscheidung_messungen_lesen(p_ids text[]) : les observations de ces dossiers (au plus 200 ids).
--  Garde du Büro (zwilling_regler_garde) ; clé AUS (ou dossier AUS) : 55000 avant toute lecture. Texte libre court (≤ 300) :
--  aucun montant de paie, aucun nom n'est demandé ; l'écran le dit.
-- Aucune fonction existante redéfinie, aucune porte de droits, aucun DELETE.
-- Inverse : supabase/rollback/20261218540100_v2_dossier_messung_inverse.sql (la table reste : nie löschen).
-- =============================================================================

create or replace function public.v2_dossier_messung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.v2_dossier_an()
     and coalesce((select value ->> 'v2audit:g3_messung_1218' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.v2_dossier_messung_an() from public, anon, authenticated;
grant execute on function public.v2_dossier_messung_an() to service_role;

create table if not exists public.zwilling_entscheidung_messungen (
  id              uuid primary key default gen_random_uuid(),
  entscheidung_id text not null references public.zwilling_entscheidungen (id),
  population      text not null check (char_length(population) between 1 and 300),
  referenzzeit    text not null check (char_length(referenzzeit) between 1 and 300),
  ergebnis        text not null check (char_length(ergebnis) between 1 and 300),
  quelle          text not null check (char_length(quelle) between 1 and 300),
  erfasst_von     uuid,
  erfasst_am      timestamptz not null default now()
);
comment on table public.zwilling_entscheidung_messungen is 'V2 AUDIT §19 G3 (18.12.2026) : gemessenes Ergebnis einer Entscheidung (Population, Zeitraum, Ergebnis, Quelle). Nie löschen, nie überschreiben.';
alter table public.zwilling_entscheidung_messungen enable row level security;   -- aucune politique : seules les fonctions security definer y touchent
revoke all on table public.zwilling_entscheidung_messungen from public, anon, authenticated;
create index if not exists zwilling_entscheidung_messungen_e_idx on public.zwilling_entscheidung_messungen (entscheidung_id, erfasst_am);

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  values ('zwilling_entscheidung_messungen', 'betrieb', 'V2 AUDIT §19 G3 (18.12) : gemessene Ergebnisse der Entscheidungsdossiers im Betrieb.', null, 0)
  on conflict (tabelle) do nothing;
end
$kl$;

create or replace function public.v2_dossier_messung_zeile(m public.zwilling_entscheidung_messungen)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'entscheidung_id', m.entscheidung_id, 'population', m.population, 'referenzzeit', m.referenzzeit,
    'ergebnis', m.ergebnis, 'quelle', m.quelle, 'erfasst_von', m.erfasst_von, 'erfasst_am', m.erfasst_am);
$$;
revoke all on function public.v2_dossier_messung_zeile(public.zwilling_entscheidung_messungen) from public, anon, authenticated;

create or replace function public.zwilling_entscheidung_messen(p_id text, p_population text, p_referenzzeit text, p_ergebnis text, p_quelle text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  ich uuid;
  e public.zwilling_entscheidungen;
  v_status text;
  m public.zwilling_entscheidung_messungen;
begin
  if not public.v2_dossier_messung_an() then raise exception 'Messung ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  select * into e from public.zwilling_entscheidungen where id = p_id;
  if not found then raise exception 'Unbekannte Entscheidung' using errcode = '22023'; end if;
  if e.phase <> 'entschieden' then raise exception 'Noch nicht entschieden' using errcode = '22023'; end if;
  if e.auftrag_id is not null then
    select a.status into v_status from public.zwilling_auftraege a where a.id = e.auftrag_id;
    if coalesce(v_status, '') <> 'ausgefuehrt' then raise exception 'Noch nicht ausgeführt' using errcode = '22023'; end if;
  end if;
  if btrim(coalesce(p_population, '')) = '' or btrim(coalesce(p_referenzzeit, '')) = '' or btrim(coalesce(p_ergebnis, '')) = ''
     or btrim(coalesce(p_quelle, '')) = '' then
    raise exception 'Population, Zeitraum, Ergebnis und Quelle nötig' using errcode = '22023';
  end if;
  if greatest(char_length(p_population), char_length(p_referenzzeit), char_length(p_ergebnis), char_length(p_quelle)) > 300 then
    raise exception 'Zu lang' using errcode = '22023';
  end if;
  insert into public.zwilling_entscheidung_messungen (entscheidung_id, population, referenzzeit, ergebnis, quelle, erfasst_von)
  values (e.id, btrim(p_population), btrim(p_referenzzeit), btrim(p_ergebnis), btrim(p_quelle), ich)
  returning * into m;
  return public.v2_dossier_messung_zeile(m);
end;
$$;

create or replace function public.zwilling_entscheidung_messungen_lesen(p_ids text[])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
begin
  if not public.v2_dossier_messung_an() then raise exception 'Messung ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if p_ids is null or cardinality(p_ids) > 200 then raise exception 'Ungültige Liste' using errcode = '22023'; end if;
  return coalesce((select jsonb_agg(public.v2_dossier_messung_zeile(m) order by m.entscheidung_id, m.erfasst_am, m.id)
                     from public.zwilling_entscheidung_messungen m where m.entscheidung_id = any(p_ids)), '[]'::jsonb);
end;
$$;

revoke all on function public.zwilling_entscheidung_messen(text, text, text, text, text) from public, anon;
revoke all on function public.zwilling_entscheidung_messungen_lesen(text[]) from public, anon;
grant execute on function public.zwilling_entscheidung_messen(text, text, text, text, text) to authenticated, service_role;
grant execute on function public.zwilling_entscheidung_messungen_lesen(text[]) to authenticated, service_role;
