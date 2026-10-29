-- =============================================================================
-- EXT Plan F2 · Dateien-Register (29.10.2026, K4-F2-DATEIEN, #43 6492896406)
-- DIE FORMTABELLEN DER NEUN DATEIEN-SCHLÜSSEL.
-- =============================================================================
-- WARUM. docs/EXT-DOMAENEN-EF.md §3, Welle F2 : neun Schlüssel des
-- Dateien-Registers haben weder Spiegel noch Lesequelle (dateien_archiv,
-- dateien_status, datencenter, dokumentkatalog, dokumentation_regeln,
-- baustellenfotos, baustellenfotos_papierkorb, ln_postfach, fileindex).
-- Muster W4 §5 (20261027080000 material) und Plan KV Los 4 (20261027010500
-- qualis) : eine Tabelle in Formgemeinschaft (quelle, teil, eintrag_id,
-- daten), gefüllt durch kv4_spiegeln ; die Spiegel und Lesequellen je Domäne
-- folgen in 20261031095010 … 095090.
--
-- ZWEI TABELLEN, WEIL DER WERKSRESET ZWEI REGELN HAT (Wortlaut 41 / 41bis) :
--   · dateien_kv_eintraege (betrieb) : sieben Schlüssel, alle in KOMPLETT_LEEREN
--     (src/modules/demo/global.js) — was erfasst wird, geht ;
--   · dateien_kv_bleibend (referenz) : state:dokumentation_regeln (Schwellen
--     der Geschäftsführung) und state:baustellenfotos_papierkorb (die Preuve
--     im Papierkorb, lib/backup.js : „ce qu'un reset détruit ne change pas
--     ici“) stehen NICHT in KOMPLETT_LEEREN — sie überleben den Werksreset.
--     In einer betrieb-Tabelle löschte der Werksreset ihre Zeilen, der
--     KV-Wert bliebe : die Lesequelle läse dann Falsches.
--
-- RECHTE. Lesen : die Regel der KV-Zeile (app_state_lesbar(quelle)), Zeile für
-- Zeile. Schreiben : nur der Spiegel (keine Policy, kein Grant).
-- role_permissions : nicht berührt. Bestehende Tabellen : nicht berührt.
--
-- ROLLBACK (nach 095090 … 095010) :
--   delete from public.tabellen_klassen where tabelle in ('dateien_kv_eintraege', 'dateien_kv_bleibend');
--   drop table if exists public.dateien_kv_eintraege;
--   drop table if exists public.dateien_kv_bleibend;
-- =============================================================================

create table if not exists public.dateien_kv_eintraege (
  quelle      text not null,                -- der KV-Schlüssel (state:dateien_status …)
  teil        text not null default '',     -- die Sammlung im Wert ('' = die Wurzel)
  eintrag_id  text not null,                -- die Identität des Eintrags in seiner Sammlung
  daten       jsonb not null,               -- der Eintrag, wie der KV ihn trägt
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.dateien_kv_eintraege enable row level security;
revoke all on public.dateien_kv_eintraege from public, anon, authenticated;
grant select on public.dateien_kv_eintraege to authenticated;
drop policy if exists dateien_kv_eintraege_lesen on public.dateien_kv_eintraege;
create policy dateien_kv_eintraege_lesen on public.dateien_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

create table if not exists public.dateien_kv_bleibend (
  quelle      text not null,                -- der KV-Schlüssel (state:dokumentation_regeln | state:baustellenfotos_papierkorb)
  teil        text not null default '',     -- die Sammlung im Wert (schwellen | '')
  eintrag_id  text not null,                -- '' (ein Wert) bzw. baustelleKey|id
  daten       jsonb not null,
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.dateien_kv_bleibend enable row level security;
revoke all on public.dateien_kv_bleibend from public, anon, authenticated;
grant select on public.dateien_kv_bleibend to authenticated;
drop policy if exists dateien_kv_bleibend_lesen on public.dateien_kv_bleibend;
create policy dateien_kv_bleibend_lesen on public.dateien_kv_bleibend for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('dateien_kv_eintraege', 'betrieb',
   'EXT Plan F2 Dateien (29.10.2026) : sieben Schluessel des Dateien-Registers in Formgemeinschaft (dateien_archiv, dateien_status, '
   'datencenter, dokumentkatalog, baustellenfotos, ln_postfach, fileindex). Alle in KOMPLETT_LEEREN : '
   'der Werksreset leert die Schluessel, die Tabelle folgt ihnen durch den Spiegel.',
   'state:dateien_status'),
  ('dateien_kv_bleibend', 'referenz',
   'EXT Plan F2 Dateien (29.10.2026) : state:dokumentation_regeln (Schwellen der Geschaeftsfuehrung) und '
   'state:baustellenfotos_papierkorb (Fotos im Papierkorb, Beweisstuecke) in Formgemeinschaft. Beide nicht in KOMPLETT_LEEREN : '
   'sie ueberleben den Werksreset, die Tabelle mit ihnen.',
   'state:dokumentation_regeln')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'dateien_kv_eintraege') then
      alter publication supabase_realtime add table public.dateien_kv_eintraege;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'dateien_kv_bleibend') then
      alter publication supabase_realtime add table public.dateien_kv_bleibend;
    end if;
  end if;
end $$;
