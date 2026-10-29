-- =============================================================================
-- EXT Domänen F1 (29.10.2026, K3-KOLLISION-SPUR ; Koordinator #36 6492848028,
-- Plan docs/EXT-DOMAENEN-EF.md §3 F1) — state:monatsabschluss LESBAR AUS EINER
-- TABELLE, OHNE DEN SPIEGEL VON R3.5 ZU ÄNDERN.
-- =============================================================================
-- WARUM. state:monatsabschluss hat seit R3.5 (20261029190000) einen Spiegel
-- (kvs_monatsabschluss → monatsabschluesse, ein Monat je Zeile, Kanal
-- baustelle), aber KEINE Lesequelle: monatsabschluesse trägt nur die Monate
-- (Schlüssel ^YYYY-MM$) und hat Zeilen aus der Übernahme L.8 ohne `daten`;
-- daraus lässt sich der KV-Wert nicht sicher zurückgewinnen.
--
-- WAS GEMACHT WIRD (Muster W4 §5, wie 20261031070000 lohnsaetze):
--   · eine Tabelle in Formgemeinschaft (quelle, teil, eintrag_id, daten),
--     gefüllt durch kv4_spiegeln mit der Spezifikation des GANZEN Werts:
--     ein Objekt, ein Eintrag je Schlüssel (Monat) ; der Rest hält die Form ;
--   · die Hülle kvs_monatsabschluss_voll: zuerst der Spiegel von R3.5
--     UNVERÄNDERT (monatsabschluesse), dann die Formgemeinschaft ; jeder Teil
--     in eigenem Block, ein Fehler geht nach kv_spiegel_fehler und hält die
--     Schreibung des KV nie auf ;
--   · die Lesequelle `monatsabschluss` (kv4). Schalter
--     read_from["kvs:monatsabschluss"] fehlt = `kv`: die Anwendung liest wie
--     in 3.5.5 ;
--   · kvs_monatsabschluss_form_fuellen(): füllt NUR die neue Tabelle aus dem
--     aktuellen KV-Wert (idempotent ; nur service_role). Läuft einmal am Ende
--     dieser Migration, wenn der Spiegel `monatsabschluss` an ist. Es schreibt
--     weder app_state noch monatsabschluesse.
--
-- RECHTE. Lesen der Tabelle: die Regel der KV-Zeile (app_state_lesbar(quelle)),
-- also nur wer den ganzen Wert liest (lohn.betraege_lesen). Wer nur die Part
-- liest (ohne Beträge je Person), bekommt sie über die Tür wie bisher aus
-- dem KV (kvl_eigen_teil) und sieht keine Zeile dieser Tabelle. Schreiben: nur
-- der Spiegel (keine Policy). role_permissions: nicht berührt, kein neues Recht.
--
-- ROLLBACK:
--   update public.kv_spiegel_quellen set funktion = 'kvs_monatsabschluss' where domaene = 'monatsabschluss';
--   delete from public.kv_lese_quellen where domaene = 'monatsabschluss';
--   delete from public.kv_lese_form where domaene = 'monatsabschluss';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_monatsabschluss_form_fuellen();
--   drop function if exists public.kvs_monatsabschluss_voll(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'monatsabschluss_kv_eintraege';
--   drop table if exists public.monatsabschluss_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.monatsabschluss_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:monatsabschluss)
  teil        text not null default '',     -- '' (ein Objekt an der Wurzel)
  eintrag_id  text not null,                -- der Monat (YYYY-MM) bzw. der Objektschlüssel
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.monatsabschluss_kv_eintraege enable row level security;
revoke all on public.monatsabschluss_kv_eintraege from public, anon, authenticated;
grant select on public.monatsabschluss_kv_eintraege to authenticated;
drop policy if exists monatsabschluss_kv_eintraege_lesen on public.monatsabschluss_kv_eintraege;
create policy monatsabschluss_kv_eintraege_lesen on public.monatsabschluss_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('monatsabschluss_kv_eintraege', 'referenz',
   'EXT Domaenen F1 (29.10.2026) : state:monatsabschluss entier en forme commune (un mois par ligne). '
   'Meme classe que lohnsatz_kv_eintraege : la table suit la cle par le miroir, lecture par la porte kvs:monatsabschluss.',
   'state:monatsabschluss')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② die Hülle: der Spiegel von R3.5 unverändert, dann die Formgemeinschaft ------
create or replace function public.kvs_monatsabschluss_voll(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb;
  v_kv4 jsonb;
begin
  begin
    v_alt := public.kvs_monatsabschluss(p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('monatsabschluss', p_key, p_version, sqlstate, left('monate : ' || sqlerrm, 500));
  end;
  begin
    v_kv4 := public.kv4_spiegeln('monatsabschluss', 'monatsabschluss_kv_eintraege',
      '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('monatsabschluss', p_key, p_version, sqlstate, left('kv4 : ' || sqlerrm, 500));
  end;
  return jsonb_build_object('monate', v_alt, 'kv4', v_kv4);
end;
$$;
revoke all on function public.kvs_monatsabschluss_voll(text, text, bigint, text) from public, anon, authenticated;

-- ③ nur die neue Tabelle füllen (idempotent) ------------------------------------
create or replace function public.kvs_monatsabschluss_form_fuellen()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb := jsonb_build_object('schluessel', 0);
begin
  select coalesce(jsonb_build_object('schluessel', 1, 'kv4',
           public.kv4_spiegeln('monatsabschluss', 'monatsabschluss_kv_eintraege',
             '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, null, a.value, a.version, a.key)), v)
    into v
    from public.app_state a where a.key = 'state:monatsabschluss';
  return coalesce(v, jsonb_build_object('schluessel', 0));
end;
$$;
revoke all on function public.kvs_monatsabschluss_form_fuellen() from public, anon, authenticated;
grant execute on function public.kvs_monatsabschluss_form_fuellen() to service_role;

-- ④ das Spiegel-Register: gleiche Domäne, gleicher Schlüssel, die Hülle ---------
update public.kv_spiegel_quellen
   set funktion = 'kvs_monatsabschluss_voll'
 where domaene = 'monatsabschluss';
select public.kv_spiegel_ausloeser_bauen();

-- ⑤ das Lese-Register (Schalter fehlt = kv) ----------------------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('monatsabschluss', 'monatsabschluss', 'state:monatsabschluss', false,
   '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'kv4', 'monatsabschluss_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

-- ⑥ einmal füllen, wenn der Spiegel an ist (sonst beim Einschalten: kv_spiegel_angleichen)
do $$
begin
  if public.kv_spiegel_an('monatsabschluss') then
    perform public.kvs_monatsabschluss_form_fuellen();
  end if;
end $$;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'monatsabschluss_kv_eintraege') then
      alter publication supabase_realtime add table public.monatsabschluss_kv_eintraege;
    end if;
  end if;
end $$;
