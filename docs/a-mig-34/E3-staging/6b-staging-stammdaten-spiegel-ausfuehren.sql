-- =============================================================================
-- LOT E3 · 6b · STAGING SEULEMENT · AUSFÜHREN — miroir Stammdaten allumé et réaligné
-- =============================================================================
-- Décision du propriétaire (05.11.2026) : « Miroir Stammdaten staging : ALLUMER
-- + RÉALIGNER (staging seulement) ». Ordre de tout démarrage de domaine
-- (20261026230000) : an → angleichen → messen. Dans UNE transaction :
--  ① garde : le miroir doit être ÉTEINT (en prod il est allumé → refus, rien) ;
--  ② sauvegarde : public.audit_e3_mitarbeiter_sicherung (chaque ligne entière,
--     sans droit client) ;
--  ③ app_config.kv_spiegel.stammdaten = "an" ;
--  ④ kv_spiegel_angleichen('stammdaten', true) — le KV gagne ; kvs_stammdaten
--     n'écrit que les lignes qui changent, ne supprime ni ne désactive rien ;
--  ⑤ mesure : kvs_stammdaten_paritaet() — abweichend = 0 ET fehlt = 0 exigés,
--     sinon exception → TOUTE la transaction est annulée (sauvegarde comprise) ;
--  ⑥ trace Verlauf (verlauf_schreiben, idempotent).
-- Retour : 6b-staging-stammdaten-spiegel-rollback.sql
-- v2 A.mig 14.11.2026 : + ligne tabellen_klassen (system) pour la table de sauvegarde ; reste INCHANGÉ (original : docs/BUSINESS-AUDIT-20261104-E3/).
-- =============================================================================
begin;
do $$
declare v_r jsonb; v_par jsonb;
begin
  -- ①
  if public.kv_spiegel_an('stammdaten') then
    raise exception 'E3-6b : der Spiegel stammdaten ist schon an (Prod ? schon gelaufen ?) — nichts geändert';
  end if;
  -- ②
  create table if not exists public.audit_e3_mitarbeiter_sicherung (
    id uuid primary key, zeile jsonb not null, am timestamptz not null default now());
  alter table public.audit_e3_mitarbeiter_sicherung enable row level security;
  revoke all on public.audit_e3_mitarbeiter_sicherung from public, anon, authenticated;
  -- v2 (A.mig, 14.11.2026) : la classe dans la MÊME transaction que la table (règle du propriétaire ;
  -- sans elle : sonde SANS_CLASSE = 1 et wiederherstellung_tabellen() refuse « Nicht klassierte Tabellen »).
  insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
  values ('audit_e3_mitarbeiter_sicherung', 'system', 'Audit E3 6b (05.11.2026, Entscheid des Inhabers ; gespielt 14.11) : Sicherung der Zeilen mitarbeiter vor dem Angleichen, NUR Staging. System, se garde.', null)
  on conflict (tabelle) do nothing;
  insert into public.audit_e3_mitarbeiter_sicherung (id, zeile)
  select m.id, to_jsonb(m) from public.mitarbeiter m
  on conflict (id) do nothing;
  -- ③
  insert into public.app_config (key, value) values ('kv_spiegel', '{"stammdaten":"an"}'::jsonb)
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"stammdaten":"an"}'::jsonb;
  -- ④
  v_r := public.kv_spiegel_angleichen('stammdaten', true);
  -- ⑤
  v_par := public.kvs_stammdaten_paritaet();
  if coalesce((v_par ->> 'abweichend')::int, -1) <> 0 or coalesce((v_par ->> 'fehlt')::int, -1) <> 0
     or coalesce((v_r ->> 'schluessel_unlesbar')::int, 0) <> 0 then
    raise exception 'E3-6b : Parität nach dem Angleichen nicht 0 (%), Lauf %, — alles zurückgenommen', v_par, v_r;
  end if;
  -- ⑥
  perform public.verlauf_schreiben(
    p_aktion => 'kv_spiegel_angeglichen', p_domaene => 'stammdaten', p_akteur_name => 'Koordination (Audit E3)',
    p_rolle => null, p_ref => 'kv_spiegel:stammdaten', p_vorher => 'aus', p_nachher => 'an',
    p_grund => 'Lot E3 · 6b (05.11.2026, Entscheid des Inhabers) : Spiegel Stammdaten auf Staging an und angeglichen (BETRIEB-STAGING-MESSREGELN §4).',
    p_datei_ids => null, p_details => jsonb_build_object('lauf', v_r, 'paritaet', v_par,
      'sicherung', 'public.audit_e3_mitarbeiter_sicherung'),
    p_demo => false, p_idempotenz_key => 'audit-e3-6b-staging-stammdaten');
end $$;
select jsonb_build_object('spiegel_an', public.kv_spiegel_an('stammdaten'), 'paritaet', public.kvs_stammdaten_paritaet(),
  'gesichert', (select count(*) from public.audit_e3_mitarbeiter_sicherung));
commit;
-- ATTENDU : spiegel_an = true, paritaet.abweichend = 0, paritaet.fehlt = 0.
