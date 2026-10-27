-- =============================================================================
-- W4 « Lese-Umstellung » (27.10.2026) — LES DEUX MIROIRS QUI NE PORTAIENT PAS
-- LA VALEUR : state:conf2 / state:conf et state:material, en forme commune.
-- =============================================================================
-- POURQUOI. La porte kv_tabellen_lesen (20261027060000) recompose une clé KV
-- depuis ses lignes. Deux domaines ne le pouvaient pas :
--   · bestaetigungen : le miroir rappelle uebernahme_bestaetigungen() — des
--     colonnes (semaine, homme, Schicht), pas l'entrée ; il n'efface rien.
--     La valeur n'en revient pas ;
--   · material : le miroir ne porte que `inventar` ; bewegungen, rueckgaben,
--     verbrauch, nichtErhalten, audit… restent « nicht_gespiegelt ».
--
-- CE QUI EST FAIT. Une table de forme commune par domaine (quelle, teil,
-- eintrag_id, daten), remplie par kv4_spiegeln avec la spécification de la
-- valeur ENTIÈRE. Les miroirs existants NE SONT PAS RÉÉCRITS : le registre
-- (une fonction par clé, kv_spiegel_trg) pointe vers une enveloppe
-- kvs_<d>_voll qui appelle d'abord l'ancien miroir, tel quel, puis la forme
-- commune. Chacun dans son bloc : l'échec de l'un ne retient pas l'autre, il
-- se note (kv_spiegel_fehler, même domaine).
--
-- LA PARITÉ. Au premier niveau : la parité EXACTE des nouvelles tables
-- (kv4_paritaet ; conf2 + conf additionnées) — c'est elle que lit
-- scripts/w4/lese-schalter.mjs. L'ancienne parité suit, imbriquée, pour
-- information (« spalten », « inventar ») : celle des Bestätigungen garde
-- `ueberzaehlig` > 0 par construction (la reprise n'efface rien).
--
-- INTERRUPTEURS INCHANGÉS. Mêmes domaines de miroir (app_config.kv_spiegel
-- .bestaetigungen / .material), mêmes clés, même déclencheur. Sur une base où
-- le miroir est allumé, la nouvelle table se remplit à la prochaine écriture
-- de la clé, ou d'un coup par kv_spiegel_angleichen(<d>, true) — geste du
-- Deploy-Agent. Application : INCHANGÉE.
--
-- LA LECTURE. kv_lese_quellen : bestaetigungen (state:conf2) et
-- bestaetigungen_v1 (state:conf, la v1 que seule la reprise lit encore),
-- material (state:material) passent en « kv4 » ; leur forme (trg_96) se tient
-- dès que le miroir est allumé.
--
-- ROLLBACK :
--   update public.kv_spiegel_quellen set funktion = 'kvs_bestaetigungen', paritaet = 'kvs_bestaetigungen_paritaet'
--    where domaene = 'bestaetigungen';
--   update public.kv_spiegel_quellen set funktion = 'kvs_material', paritaet = 'kvs_material_paritaet'
--    where domaene = 'material';
--   delete from public.kv_lese_quellen where domaene in ('bestaetigungen', 'bestaetigungen_v1', 'material');
--   select public.kv_spiegel_ausloeser_bauen(); select public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kvs_bestaetigungen_voll_paritaet();
--   drop function if exists public.kvs_bestaetigungen_voll(text, text, bigint, text);
--   drop function if exists public.kvs_material_voll_paritaet();
--   drop function if exists public.kvs_material_voll(text, text, bigint, text);
--   delete from public.tabellen_klassen where tabelle in ('bestaetigung_kv_eintraege', 'material_kv_eintraege');
--   drop table if exists public.bestaetigung_kv_eintraege;
--   drop table if exists public.material_kv_eintraege;
-- =============================================================================

-- ① les tables --------------------------------------------------------------
create table if not exists public.bestaetigung_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine (state:conf2 | state:conf)
  teil        text not null default '',     -- la collection dans la valeur
  eintrag_id  text not null,                -- « <semaine>_<nom> »
  daten       jsonb not null,               -- l'entrée telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.bestaetigung_kv_eintraege enable row level security;
revoke all on public.bestaetigung_kv_eintraege from public, anon, authenticated;
grant select on public.bestaetigung_kv_eintraege to authenticated;
drop policy if exists bestaetigung_kv_eintraege_lesen on public.bestaetigung_kv_eintraege;
-- Lecture : la règle de la clé KV d'origine (app_state_lesbar), ligne par ligne. Écriture : le miroir seul.
create policy bestaetigung_kv_eintraege_lesen on public.bestaetigung_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

create table if not exists public.material_kv_eintraege (
  quelle      text not null,                -- la clé KV d'origine (state:material)
  teil        text not null default '',     -- inventar, bewegungen, rueckgaben, verbrauch …
  eintrag_id  text not null,                -- l'identité de l'entité dans sa collection
  daten       jsonb not null,               -- l'entité telle que le KV la porte
  kv_version  bigint,
  updated_at  timestamptz not null default now(),
  primary key (quelle, teil, eintrag_id)
);
alter table public.material_kv_eintraege enable row level security;
revoke all on public.material_kv_eintraege from public, anon, authenticated;
grant select on public.material_kv_eintraege to authenticated;
drop policy if exists material_kv_eintraege_lesen on public.material_kv_eintraege;
create policy material_kv_eintraege_lesen on public.material_kv_eintraege for select to authenticated
  using (public.app_state_lesbar(quelle));

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('bestaetigung_kv_eintraege', 'betrieb',
   'W4 Lese-Umstellung (27.10.2026) : les confirmations du KV en forme commune, une ligne par entree (state:conf2, state:conf). '
   'La sortie d usine vide ces saisies, la table suit la cle par le miroir.',
   'state:conf2'),
  ('material_kv_eintraege', 'referenz',
   'W4 Lese-Umstellung (27.10.2026) : state:material entier en forme commune (inventar, bewegungen, rueckgaben, verbrauch, '
   'nichtErhalten, audit ...). Meme classe que material_inventar : l inventaire survit a la sortie d usine, la table suit la cle par le miroir.',
   'state:material')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- ② les enveloppes : l'ancien miroir tel quel, puis la forme commune ----------
create or replace function public.kvs_bestaetigungen_voll(p_alt text, p_neu text, p_version bigint, p_key text)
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
    v_alt := public.kvs_bestaetigungen(p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('bestaetigungen', p_key, p_version, sqlstate, left('spalten : ' || sqlerrm, 500));
  end;
  begin
    v_kv4 := public.kv4_spiegeln('bestaetigungen', 'bestaetigung_kv_eintraege',
      '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('bestaetigungen', p_key, p_version, sqlstate, left('kv4 : ' || sqlerrm, 500));
  end;
  -- 27.10.2026 : kv_spiegel_angleichen ne parcourt que la clé principale ; state:conf (v1)
  -- ne s'écrit plus jamais — l'alignement complet de conf2 (p_alt nul) l'aligne aussi.
  if p_alt is null and p_key = 'state:conf2' then
    begin
      perform public.kv4_spiegeln('bestaetigungen', 'bestaetigung_kv_eintraege',
        '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, null, a.value, a.version, a.key)
         from public.app_state a where a.key = 'state:conf';
    exception when others then
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
      values ('bestaetigungen', 'state:conf', null, sqlstate, left('kv4 : ' || sqlerrm, 500));
    end;
  end if;
  return jsonb_build_object('spalten', v_alt, 'kv4', v_kv4);
end;
$$;
revoke all on function public.kvs_bestaetigungen_voll(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_bestaetigungen_voll_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'schluessel', (a ->> 'schluessel')::int + (b ->> 'schluessel')::int,
    'unlesbar', (a ->> 'unlesbar')::int + (b ->> 'unlesbar')::int,
    'kv', (a ->> 'kv')::int + (b ->> 'kv')::int,
    'tabelle', (a ->> 'tabelle')::int + (b ->> 'tabelle')::int,
    'fehlt', (a ->> 'fehlt')::int + (b ->> 'fehlt')::int,
    'ueberzaehlig', (a ->> 'ueberzaehlig')::int + (b ->> 'ueberzaehlig')::int,
    'abweichend', (a ->> 'abweichend')::int + (b ->> 'abweichend')::int,
    'fehler_24h', (a ->> 'fehler_24h')::int,
    'conf2', a, 'conf', b,
    'spalten', public.kvs_bestaetigungen_paritaet())
  from (select public.kv4_paritaet('bestaetigungen', 'bestaetigung_kv_eintraege',
                 '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:conf2', false) a,
               public.kv4_paritaet('bestaetigungen', 'bestaetigung_kv_eintraege',
                 '[{"teil": "", "pfad": [], "form": "objekt"}]'::jsonb, 'state:conf', false) b) x
$$;
revoke all on function public.kvs_bestaetigungen_voll_paritaet() from public, anon, authenticated;

create or replace function public.kvs_material_voll(p_alt text, p_neu text, p_version bigint, p_key text)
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
    v_alt := public.kvs_material(p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('material', p_key, p_version, sqlstate, left('inventar : ' || sqlerrm, 500));
  end;
  begin
    v_kv4 := public.kv4_spiegeln('material', 'material_kv_eintraege',
      '[{"teil": "inventar", "pfad": ["inventar"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"},
        {"teil": "rueckgaben", "pfad": ["rueckgaben"], "form": "liste"}, {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "liste"},
        {"teil": "nichtErhalten", "pfad": ["nichtErhalten"], "form": "liste"}, {"teil": "audit", "pfad": ["audit"], "form": "liste"},
        {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "wert"},
        {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "wert"},
        {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]'::jsonb,
      p_alt, p_neu, p_version, p_key);
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('material', p_key, p_version, sqlstate, left('kv4 : ' || sqlerrm, 500));
  end;
  return jsonb_build_object('inventar', v_alt, 'kv4', v_kv4);
end;
$$;
revoke all on function public.kvs_material_voll(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_material_voll_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.kv4_paritaet('material', 'material_kv_eintraege',
      '[{"teil": "inventar", "pfad": ["inventar"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"},
        {"teil": "rueckgaben", "pfad": ["rueckgaben"], "form": "liste"}, {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "liste"},
        {"teil": "nichtErhalten", "pfad": ["nichtErhalten"], "form": "liste"}, {"teil": "audit", "pfad": ["audit"], "form": "liste"},
        {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "wert"},
        {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "wert"},
        {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]'::jsonb,
      'state:material', false)
    || jsonb_build_object('inventar', public.kvs_material_paritaet())
$$;
revoke all on function public.kvs_material_voll_paritaet() from public, anon, authenticated;

-- ③ le registre des miroirs : mêmes domaines, mêmes clés, l'enveloppe --------
update public.kv_spiegel_quellen
   set funktion = 'kvs_bestaetigungen_voll', paritaet = 'kvs_bestaetigungen_voll_paritaet'
 where domaene = 'bestaetigungen';
update public.kv_spiegel_quellen
   set funktion = 'kvs_material_voll', paritaet = 'kvs_material_voll_paritaet'
 where domaene = 'material';
select public.kv_spiegel_ausloeser_bauen();

-- ④ le registre de lecture -----------------------------------------------------
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('bestaetigungen', 'bestaetigungen', 'state:conf2', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'bestaetigung_kv_eintraege'),
  ('bestaetigungen_v1', 'bestaetigungen', 'state:conf', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'bestaetigung_kv_eintraege'),
  ('material', 'material', 'state:material', false,
   '[{"teil": "inventar", "pfad": ["inventar"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"}, {"teil": "rueckgaben", "pfad": ["rueckgaben"], "form": "liste"}, {"teil": "verbrauch", "pfad": ["verbrauch"], "form": "liste"}, {"teil": "nichtErhalten", "pfad": ["nichtErhalten"], "form": "liste"}, {"teil": "audit", "pfad": ["audit"], "form": "liste"}, {"teil": "vorschlagEntscheidungen", "pfad": ["vorschlagEntscheidungen"], "form": "wert"}, {"teil": "qrEinzelKategorien", "pfad": ["qrEinzelKategorien"], "form": "wert"}, {"teil": "geloeschteStammdaten", "pfad": ["geloeschteStammdaten"], "form": "wert"}]',
   'kv4', 'material_kv_eintraege')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;
select public.kv_lese_form_ausloeser_bauen();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'bestaetigung_kv_eintraege') then
      alter publication supabase_realtime add table public.bestaetigung_kv_eintraege;
    end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
                    and tablename = 'material_kv_eintraege') then
      alter publication supabase_realtime add table public.material_kv_eintraege;
    end if;
  end if;
end $$;
