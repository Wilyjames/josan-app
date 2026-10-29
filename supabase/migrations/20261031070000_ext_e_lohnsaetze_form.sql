-- =============================================================================
-- EXT Domänen E (29.10.2026, K3-DOMAENEN, #20 6491415913) — state:lohnsaetze
-- LESBAR AUS EINER TABELLE, OHNE DEN ALTEN SPIEGEL ZU ÄNDERN.
-- =============================================================================
-- WARUM. Der Spiegel von state:lohnsaetze (Plan KV 8b, kvs_lohnsaetze) legt
-- die Sätze als ZAHLEN in lohn_stundensaetze / lohn_funktionszusaetze ab
-- (4 Dezimalen, Rest bleibt im Blob). Daraus lässt sich der KV-Wert nicht
-- zurückgewinnen: kvLeseQuellen.js sperrte die Domäne („nicht umkehrbar“).
--
-- WAS GEMACHT WIRD (Muster W4 §5, 20261027080000 bestaetigungen/material):
--   · eine Tabelle in Formgemeinschaft (quelle, teil, eintrag_id, daten),
--     gefüllt durch kv4_spiegeln mit der Spezifikation des GANZEN Werts:
--     loehne (ein Eintrag je Person), funktionsZusaetze, zuschlaege, vma
--     (je ein Wert); alles andere hält die Form (trg_96, Rest `r`);
--   · die Hülle kvs_lohnsaetze_voll: zuerst der ALTE Spiegel UNVERÄNDERT
--     (gleiche Sätze, gleiche Garde PKV02), dann die Formgemeinschaft; jeder
--     Teil in eigenem Block, ein Fehler geht nach kv_spiegel_fehler und hält
--     die Schreibung des KV nie auf;
--   · die Lesequelle `lohnsaetze` (kv4). Schalter read_from["kvs:lohnsaetze"]
--     fehlt = `kv`: die Anwendung liest wie in 3.5.5. read_from.lohn (eigener
--     Zweig lohnsaetze.js) bleibt unberührt.
--   · kvs_lohnsaetze_form_fuellen(): füllt NUR die neue Tabelle aus dem
--     aktuellen KV-Wert (idempotent; nur service_role). Läuft einmal am Ende
--     dieser Migration, wenn der Spiegel `lohnsaetze` an ist. Es schreibt
--     weder app_state noch lohn_stundensaetze noch lohn_funktionszusaetze.
--
-- RECHTE. Lesen der Tabelle: die Regel der KV-Zeile (app_state_lesbar(quelle)).
-- Schreiben: nur der Spiegel (keine Policy). role_permissions: nicht berührt.
--
-- ROLLBACK:
--   update public.kv_spiegel_quellen set funktion = 'kvs_lohnsaetze' where domaene = 'lohnsaetze';
--   delete from public.kv_lese_quellen where domaene = 'lohnsaetze';
--   delete from public.kv_lese_form where domaene = 'lohnsaetze';
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_lohnsaetze_form_fuellen();
--   drop function if exists public.kvs_lohnsaetze_voll(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle = 'lohnsatz_kv_eintraege';
--   drop table if exists public.lohnsatz_kv_eintraege;
-- =============================================================================

-- ① die Tabelle ---------------------------------------------------------------
create table if not exists public.lohnsatz_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:lohnsaetze)
  teil        text not null default '',     -- loehne | funktionsZusaetze | zuschlaege | vma
  eintrag_id  text not null,                -- loehne: die Person (ref) ; sonst ''
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.lohnsatz_kv_eintraege enable row level security;
revoke all on public.lohnsatz_kv_eintraege from public, anon, authenticated;
grant select on public.lohnsatz_kv_eintraege to authenticated;
drop policy if exists lohnsatz_kv_eintraege_lesen on public.lohnsatz_kv_eintraege;
create policy lohnsatz_kv_eintraege_lesen on public.lohnsatz_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('lohnsatz_kv_eintraege', 'referenz',
   'EXT Domaenen E (29.10.2026) : state:lohnsaetze entier en forme commune (loehne, funktionsZusaetze, zuschlaege, vma). '
   'Meme classe que lohn_stundensaetze : les taux se parametrent, la table suit la cle par le miroir.',
   'state:lohnsaetze')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② die Hülle: der alte Spiegel unverändert, dann die Formgemeinschaft -----------
create or replace function public.kvs_lohnsaetze_voll(p_alt text, p_neu text, p_version bigint, p_key text)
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
    v_alt := public.kvs_lohnsaetze(p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('lohnsaetze', p_key, p_version, sqlstate, left('saetze : ' || sqlerrm, 500));
  end;
  begin
    v_kv4 := public.kv4_spiegeln('lohnsaetze', 'lohnsatz_kv_eintraege',
      '[{"teil": "loehne", "pfad": ["loehne"], "form": "objekt"}, {"teil": "funktionsZusaetze", "pfad": ["funktionsZusaetze"], "form": "wert"},
        {"teil": "zuschlaege", "pfad": ["zuschlaege"], "form": "wert"}, {"teil": "vma", "pfad": ["vma"], "form": "wert"}]'::jsonb,
      p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('lohnsaetze', p_key, p_version, sqlstate, left('kv4 : ' || sqlerrm, 500));
  end;
  return jsonb_build_object('saetze', v_alt, 'kv4', v_kv4);
end;
$$;
revoke all on function public.kvs_lohnsaetze_voll(text, text, bigint, text) from public, anon, authenticated;

-- ③ nur die neue Tabelle füllen (idempotent) ------------------------------------
create or replace function public.kvs_lohnsaetze_form_fuellen()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v jsonb := jsonb_build_object('schluessel', 0);
begin
  select coalesce(jsonb_build_object('schluessel', 1, 'kv4',
           public.kv4_spiegeln('lohnsaetze', 'lohnsatz_kv_eintraege',
             '[{"teil": "loehne", "pfad": ["loehne"], "form": "objekt"}, {"teil": "funktionsZusaetze", "pfad": ["funktionsZusaetze"], "form": "wert"},
               {"teil": "zuschlaege", "pfad": ["zuschlaege"], "form": "wert"}, {"teil": "vma", "pfad": ["vma"], "form": "wert"}]'::jsonb,
             null, a.value, a.version, a.key)), v)
    into v
    from public.app_state a where a.key = 'state:lohnsaetze';
  return coalesce(v, jsonb_build_object('schluessel', 0));
end;
$$;
revoke all on function public.kvs_lohnsaetze_form_fuellen() from public, anon, authenticated;
grant execute on function public.kvs_lohnsaetze_form_fuellen() to service_role;

-- ④ das Spiegel-Register: gleiche Domäne, gleicher Schlüssel, die Hülle ---------
update public.kv_spiegel_quellen
   set funktion = 'kvs_lohnsaetze_voll'
 where domaene = 'lohnsaetze';
select public.kv_spiegel_ausloeser_bauen();

-- ⑤ das Lese-Register (Schalter fehlt = kv) ----------------------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('lohnsaetze', 'lohnsaetze', 'state:lohnsaetze', false,
   '[{"teil": "loehne", "pfad": ["loehne"], "form": "objekt"}, {"teil": "funktionsZusaetze", "pfad": ["funktionsZusaetze"], "form": "wert"}, {"teil": "zuschlaege", "pfad": ["zuschlaege"], "form": "wert"}, {"teil": "vma", "pfad": ["vma"], "form": "wert"}]',
   'kv4', 'lohnsatz_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

-- ⑥ einmal füllen, wenn der Spiegel an ist (sonst beim Einschalten: kv_spiegel_angleichen)
do $$
begin
  if public.kv_spiegel_an('lohnsaetze') then
    perform public.kvs_lohnsaetze_form_fuellen();
  end if;
end $$;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'lohnsatz_kv_eintraege') then
      alter publication supabase_realtime add table public.lohnsatz_kv_eintraege;
    end if;
  end if;
end $$;
