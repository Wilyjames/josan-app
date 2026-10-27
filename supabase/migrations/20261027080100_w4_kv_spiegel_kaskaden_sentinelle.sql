-- =============================================================================
-- W4 « Lese-Umstellung » (27.10.2026) — kaskaden et sentinelle : la FENÊTRE du
-- KV en forme commune, à côté des tables d'historique.
-- =============================================================================
-- POURQUOI. kaskaden (state:kaskade_journal) et sentinelle_konstate
-- (state:sentinelle) sont APPEND-ONLY par décision (20261026230600/230700) :
-- elles gardent ce que le KV oublie (intention close retirée, rotation à 200
-- constats). La porte kv_tabellen_lesen ne pouvait donc pas en recomposer la
-- valeur KV : la table en dit plus que la clé.
--
-- DÉCISION (Inhaber, déléguée à la coordinatrice, 27.10.2026) : la App lit
-- toujours exactement la fenêtre du KV ; les tables d'historique restent
-- l'audit, inchangées. Aucun changement de comportement.
--
-- CE QUI EST FAIT — le même modèle que 20261027080000 : une table de forme
-- commune par domaine, qui suit le KV (elle efface ce que le KV retire), une
-- enveloppe kvs_<d>_voll qui appelle d'abord l'ancien miroir TEL QUEL puis la
-- forme commune, une parité dont le premier niveau est celle de la forme
-- commune (exacte), l'ancienne imbriquée (« historie », où `ueberzaehlig` > 0
-- est voulu). Interrupteurs inchangés (kv_spiegel.kaskaden / .sentinelle).
--
-- IDENTITÉS. Une intention : son `id`. Un constat : art|schluessel|am — la
-- règle de dédoublonnage de sentinelle_konstate. Une entrée sans identité
-- complète, ou en double, ne fait pas de ligne : la forme de la clé
-- (kv_lese_form, « w ») garde alors la lecture exacte.
--
-- ROLLBACK :
--   update public.kv_spiegel_quellen set funktion = 'kvs_kaskaden', paritaet = 'kvs_kaskaden_paritaet'
--    where domaene = 'kaskaden';
--   update public.kv_spiegel_quellen set funktion = 'kvs_sentinelle', paritaet = 'kvs_sentinelle_paritaet'
--    where domaene = 'sentinelle';
--   delete from public.kv_lese_quellen where domaene in ('kaskaden', 'sentinelle');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_kaskaden_voll_paritaet();
--   drop function if exists public.kvs_kaskaden_voll(text, text, bigint, text);
--   drop function if exists public.kvs_sentinelle_voll_paritaet();
--   drop function if exists public.kvs_sentinelle_voll(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle in ('kaskade_kv_eintraege', 'sentinelle_kv_eintraege');
--   drop table if exists public.kaskade_kv_eintraege;
--   drop table if exists public.sentinelle_kv_eintraege;
-- =============================================================================

-- ① les tables --------------------------------------------------------------
create table if not exists public.kaskade_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine (state:kaskade_journal)
  teil        text not null default '',
  eintrag_id  text not null,                -- l'id de l'intention
  daten       jsonb not null,               -- l'intention telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.kaskade_kv_eintraege enable row level security;
revoke all on public.kaskade_kv_eintraege from public, anon, authenticated;
grant select on public.kaskade_kv_eintraege to authenticated;
drop policy if exists kaskade_kv_eintraege_lesen on public.kaskade_kv_eintraege;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy kaskade_kv_eintraege_lesen on public.kaskade_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

create table if not exists public.sentinelle_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine (state:sentinelle)
  teil        text not null default '',     -- « konstate »
  eintrag_id  text not null,                -- art|schluessel|am
  daten       jsonb not null,               -- le constat tel que le KV le porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.sentinelle_kv_eintraege enable row level security;
revoke all on public.sentinelle_kv_eintraege from public, anon, authenticated;
grant select on public.sentinelle_kv_eintraege to authenticated;
drop policy if exists sentinelle_kv_eintraege_lesen on public.sentinelle_kv_eintraege;
create policy sentinelle_kv_eintraege_lesen on public.sentinelle_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('kaskade_kv_eintraege', 'betrieb',
   'W4 Lese-Umstellung (27.10.2026) : la fenetre de state:kaskade_journal en forme commune, une ligne par intention. '
   'Elle suit la cle (efface ce que le KV retire) ; l historique reste dans kaskaden.',
   'state:kaskade_journal'),
  ('sentinelle_kv_eintraege', 'betrieb',
   'W4 Lese-Umstellung (27.10.2026) : la fenetre de state:sentinelle (200 constats) en forme commune. '
   'Elle suit la cle ; l historique reste dans sentinelle_konstate.',
   'state:sentinelle')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② les enveloppes : l'ancien miroir tel quel, puis la forme commune ----------
create or replace function public.kvs_kaskaden_voll(p_alt text, p_neu text, p_version bigint, p_key text)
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
    v_alt := public.kvs_kaskaden(p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('kaskaden', p_key, p_version, sqlstate, left('historie : ' || sqlerrm, 500));
  end;
  begin
    v_kv4 := public.kv4_spiegeln('kaskaden', 'kaskade_kv_eintraege',
      '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('kaskaden', p_key, p_version, sqlstate, left('kv4 : ' || sqlerrm, 500));
  end;
  return jsonb_build_object('historie', v_alt, 'kv4', v_kv4);
end;
$$;
revoke all on function public.kvs_kaskaden_voll(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_kaskaden_voll_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('kaskaden', 'kaskade_kv_eintraege',
           '[{"teil": "", "pfad": [], "form": "liste"}]'::jsonb, 'state:kaskade_journal', false)
         || jsonb_build_object('historie', public.kvs_kaskaden_paritaet())
$$;
revoke all on function public.kvs_kaskaden_voll_paritaet() from public, anon, authenticated;

create or replace function public.kvs_sentinelle_voll(p_alt text, p_neu text, p_version bigint, p_key text)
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
    v_alt := public.kvs_sentinelle(p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('sentinelle', p_key, p_version, sqlstate, left('historie : ' || sqlerrm, 500));
  end;
  begin
    v_kv4 := public.kv4_spiegeln('sentinelle', 'sentinelle_kv_eintraege',
      '[{"teil": "konstate", "pfad": ["konstate"], "form": "liste", "id": ["art", "schluessel", "am"]}]'::jsonb,
      p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('sentinelle', p_key, p_version, sqlstate, left('kv4 : ' || sqlerrm, 500));
  end;
  return jsonb_build_object('historie', v_alt, 'kv4', v_kv4);
end;
$$;
revoke all on function public.kvs_sentinelle_voll(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_sentinelle_voll_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('sentinelle', 'sentinelle_kv_eintraege',
           '[{"teil": "konstate", "pfad": ["konstate"], "form": "liste", "id": ["art", "schluessel", "am"]}]'::jsonb,
           'state:sentinelle', false)
         || jsonb_build_object('historie', public.kvs_sentinelle_paritaet())
$$;
revoke all on function public.kvs_sentinelle_voll_paritaet() from public, anon, authenticated;

-- ③ le registre des miroirs : mêmes domaines, mêmes clés, l'enveloppe --------
update public.kv_spiegel_quellen
   set funktion = 'kvs_kaskaden_voll', paritaet = 'kvs_kaskaden_voll_paritaet'
 where domaene = 'kaskaden';
update public.kv_spiegel_quellen
   set funktion = 'kvs_sentinelle_voll', paritaet = 'kvs_sentinelle_voll_paritaet'
 where domaene = 'sentinelle';
select public.kv_spiegel_ausloeser_bauen();

-- ④ le registre de lecture -----------------------------------------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('kaskaden', 'kaskaden', 'state:kaskade_journal', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'kaskade_kv_eintraege'),
  ('sentinelle', 'sentinelle', 'state:sentinelle', false,
   '[{"teil": "konstate", "pfad": ["konstate"], "form": "liste", "id": ["art", "schluessel", "am"]}]', 'kv4', 'sentinelle_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'kaskade_kv_eintraege') then
      alter publication supabase_realtime add table public.kaskade_kv_eintraege;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'sentinelle_kv_eintraege') then
      alter publication supabase_realtime add table public.sentinelle_kv_eintraege;
    end if;
  end if;
end $$;
