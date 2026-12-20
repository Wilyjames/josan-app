-- ============================================================
--  LOT 51b AUTO-MAX · CATALOGUE DU ZWILLING (17.12.2026, B) — DONNÉES, sous la clé read_from['vernetzung:auto_max_1217'] (AUS).
--  FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs (--check). À appliquer APRÈS 20261217202000 (sa fonction de clé).
--  Décision du 17.12 (Chefin, relayée par la coordination) : « tout selon l'autonomie la plus élevée, sauf la paie » REMPLACE les
--  décisions d'avant (lignes Projekte qui gardaient leur niveau, lignes posées par la Leitung gardées).
--  Clé AN au passage : chaque ligne de public.zwilling_katalog HORS PAIE reçoit dans public.zwilling_autonomie sa grenze
--  (public.zwilling_autonomie_grenze : le plafond du serveur ; la lecture le reprend par least(…, grenze), le setter refuse
--  au-dessus, 23514), Projekte et lignes de la Leitung comprises. Paie exclue : module ou domaine lohn, ancres de paie
--  (lohn_ist_abweichung, monat_nicht_abschliessbar, lohn_abrechnung_ungesehen, abwesenheit_offen) — aucune ligne touchée.
--  NB : l'écriture directe passe outre l'exigence « historique mesuré » du setter (23P01), comme l'ordre le veut.
--  Clé AUS au passage : AUCUNE donnée écrite. SAUVEGARDE : public.zwilling_auto_max_katalog_vorher (premier passage AN ;
--  rejouable). Inverse exact : supabase/rollback/20261217202100_auto_max_katalog_inverse.sql.
-- ============================================================

create table if not exists public.zwilling_auto_max_katalog_vorher (
  katalog_id   text primary key,
  vorher       jsonb,
  gesichert_am timestamptz not null default now()
);
comment on table public.zwilling_auto_max_katalog_vorher is 'LOT 51b AUTO-MAX (17.12.2026) : la ligne zwilling_autonomie d''avant (null = absente), pour l''inverse exact.';
alter table public.zwilling_auto_max_katalog_vorher enable row level security;
revoke all on table public.zwilling_auto_max_katalog_vorher from public, anon, authenticated;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung)
  select t, k, b, null, 0 from (values
    ('zwilling_auto_max_katalog_vorher', 'system', 'AUTO-MAX (17.12) : Katalogzeilen vor dem ersten Lauf, für die genaue Umkehr.')
  ) v(t, k, b)
  on conflict (tabelle) do nothing;
end $kl$;

do $am$
begin
  if not public.vernetzung_auto_max_an() then
    raise notice 'AUTO-MAX Katalog : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_auto_max_katalog_vorher (katalog_id, vorher)
  select k.id, (select to_jsonb(a) from public.zwilling_autonomie a where a.katalog_id = k.id)
    from public.zwilling_katalog k
   where coalesce(k.modul, '') <> 'lohn' and coalesce(k.domaene, '') <> 'lohn'
       and not exists (select 1 from public.zwilling_anker n where n.katalog_id = k.id and n.art = 'regel'
                        and n.element in ('lohn_ist_abweichung', 'monat_nicht_abschliessbar', 'lohn_abrechnung_ungesehen', 'abwesenheit_offen'))
     and public.zwilling_autonomie_grenze(k.id) between 1 and 5
  on conflict (katalog_id) do nothing;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von)
  select v.katalog_id, public.zwilling_autonomie_grenze(v.katalog_id), now(), null
    from public.zwilling_auto_max_katalog_vorher v
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = null
    where public.zwilling_autonomie.stufe is distinct from excluded.stufe;
end $am$;
