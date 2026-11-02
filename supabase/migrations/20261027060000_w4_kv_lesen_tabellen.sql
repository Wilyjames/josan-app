-- =============================================================================
-- W4 « LESE-UMSTELLUNG » (27.10.2026) — RELIRE UNE CLÉ KV DEPUIS SES TABLES
-- =============================================================================
-- POURQUOI. Les copies serveur (Plan KV, 20261026230000 ff.) remplissent une
-- table par domaine, une ligne par entité, au moment où le KV s'écrit ; aucune
-- lecture de l'application ne s'y branchait. Inhaber : « Faire lire chaque
-- module directement dans les tables. » Le KV reste l'écrivain (et le chemin
-- de retour) tant que le Inhaber ne décide pas de l'éteindre.
--
-- CE QUE CE FICHIER POSE.
--  ① kv_lese_quellen : par domaine de copie, la clé (ou le préfixe), la
--     SPÉCIFICATION de la valeur (la forme kv4_teile du miroir), la table, et
--     `quittiert_am` (voir ⑤). Le même registre que src/data/kvLeseQuellen.js
--     (banc w4-lese-tabellen-pglite). Les domaines dont la copie ne porte pas
--     la valeur entière (historiques, teilspiegel, colonnes sans `daten`) n'y
--     entrent PAS : leur lecture reste au KV.
--  ② kvl_teil / kvl_zusammensetzen / kvl_ordnung / kvl_form : pures. La
--     valeur recomposée depuis ses lignes (teil, eintrag_id, daten) et sa
--     FORME (ordre des listes, champs hors spécification) — mesuré sur
--     Staging le 27.10 : sans forme, toute liste diffère du KV par l'ordre
--     (le miroir ne garde pas la position) ; avec, chaque clé est exacte.
--  ③ kvl_zeilen(domaine, clé) : les lignes d'UNE clé, lues comme les parités.
--  ④ kv_lese_form : la forme de chaque clé, tenue par trg_96_kv_lese_form au
--     moment où le KV s'écrit (même interrupteur que le miroir) ;
--     kv_lese_paritaet(domaine, anwenden) : backfill de la forme et parité
--     de LECTURE (recomposition = KV, clé par clé ; comptes seulement).
--  ⑤ kv_tabellen_lesen(clés[]) : la porte du client, UNE requête pour une
--     liste de clés (comme getViele). SECURITY DEFINER, et pour chaque clé la
--     MÊME décision que la RLS du KV : app_state_lesbar(clé) — refus = aucune
--     ligne, clé absente = une ligne da faux. La lecture par
--     les tables n'ouvre ni ne ferme donc rien par rapport au KV, quel que
--     soit le RLS propre de la table. Mode lu ICI, app_config.read_from["kvs:<d>"] :
--       kv      → la valeur du KV (rien ne change) ;
--       dual    → la valeur du KV ; la recomposition se compare, un écart
--                 s'inscrit dans kv_lese_abweichungen (spiegel | form | unlesbar) ;
--       tables  → la recomposition, avec la version du KV (le CAS des
--                 écritures reste celui du KV). Repli sur le KV, dans la même
--                 requête : miroir éteint, erreur de miroir notée pour cette
--                 clé depuis `quittiert_am`, forme absente ou d'une autre version.
--     kv_lese_abweichungen : le témoin de la mesure (jamais une valeur).
--
-- CE QU'IL NE FAIT PAS. Il ne bascule rien : aucune ligne app_config, tous les
-- domaines restent 'kv'. La bascule passe par scripts/w4/lese-schalter.mjs
-- (Deploy-Agent seul), domaine par domaine, Staging puis Prod.
--
-- ROLLBACK :
--   update public.app_config set value = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb)
--     from jsonb_each(value) e(k, v) where k not like 'kvs:%') where key = 'read_from';
--   drop trigger if exists trg_96_kv_lese_form on public.app_state;
--   drop trigger if exists trg_96_kv_lese_form_weg on public.app_state;
--   drop function if exists public.kv_tabellen_lesen(text[]);
--   drop function if exists public.kv_lese_paritaet(text, boolean);
--   drop function if exists public.kv_lese_form_ausloeser_bauen();
--   drop function if exists public.kv_lese_form_trg();
--   drop function if exists public.kvl_entitaeten(text, text);
--   drop function if exists public.kv4_teile_lesen(text, text);
--   drop function if exists public.kvl_zeilen(text, text);
--   drop function if exists public.kvl_form(jsonb, jsonb, jsonb);
--   drop function if exists public.kvl_ordnung(jsonb, jsonb);
--   drop function if exists public.kvl_zusammensetzen(jsonb, jsonb, boolean, jsonb);
--   drop function if exists public.kvl_teil(jsonb, jsonb, jsonb);
--   drop function if exists public.kvl_domaene(text);
--   delete from public.tabellen_klassen where tabelle in ('kv_lese_quellen', 'kv_lese_abweichungen', 'kv_lese_form');
--   drop table if exists public.kv_lese_form;
--   drop table if exists public.kv_lese_abweichungen;
--   drop table if exists public.kv_lese_quellen;
-- =============================================================================

-- ① --------------------------------------------------------------------------
create table if not exists public.kv_lese_quellen (
  domaene      text primary key check (domaene ~ '^[a-z][a-z0-9_]{0,39}$'),
  spiegel      text not null,                -- le domaine de kv_spiegel_quellen (interrupteur kv_spiegel)
  schluessel   text not null,                -- la clé exacte, ou le préfixe si praefix
  praefix      boolean not null default false,
  spec         jsonb not null,
  zeilen       text not null check (zeilen in ('kv4', 'eigen')),
  tabelle      text not null,
  quittiert_am timestamptz                   -- erreurs de miroir antérieures : réglées (alignement + parité 0)
);
alter table public.kv_lese_quellen enable row level security;
revoke all on public.kv_lese_quellen from public, anon, authenticated;

create table if not exists public.kv_lese_abweichungen (
  id          bigserial primary key,
  am          timestamptz not null default now(),
  domaene     text not null,
  schluessel  text not null,
  kv_version  bigint,
  art         text not null check (art in ('spiegel', 'form', 'unlesbar'))
);
create index if not exists kv_lese_abweichungen_am_idx on public.kv_lese_abweichungen (domaene, am desc);
-- une version d'une clé ne se note qu'une fois par art (chaque lecteur la relirait)
create unique index if not exists kv_lese_abweichungen_einmal_idx
  on public.kv_lese_abweichungen (domaene, schluessel, coalesce(kv_version, -1), art);
alter table public.kv_lese_abweichungen enable row level security;
revoke all on public.kv_lese_abweichungen from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values
  ('kv_lese_quellen', 'referenz',
   'W4 Lese-Umstellung (27.10.2026) : quelle cle du KV se relit depuis quelle table, et sous quelle forme. Un reglage du schema, pose par les migrations : il survit a la sortie d usine.'),
  ('kv_lese_abweichungen', 'system',
   'W4 Lese-Umstellung (27.10.2026) : le temoin de la mesure dual (domaine, cle, version, art ; jamais la valeur). Pur diagnostic, il se vide avec le magasin.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

-- Le registre — le même que src/data/kvLeseQuellen.js (banc w4-lese-quellen).
insert into public.kv_lese_quellen (domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle) values
  ('geo', 'geo', 'geo:', true, '[{"teil": "", "pfad": [], "form": "wert"}]', 'eigen', 'geo_cache'),
  ('geoadr', 'geoadr', 'geoadr:', true, '[{"teil": "", "pfad": [], "form": "wert"}]', 'eigen', 'geo_cache'),
  ('route', 'route', 'route:', true, '[{"teil": "", "pfad": [], "form": "wert"}]', 'eigen', 'geo_cache'),
  ('bareme', 'bareme', 'state:bareme', false, '[{"teil": "", "pfad": ["historie"], "form": "liste", "id": ["abIso", "baremId"]}]', 'eigen', 'bareme'),
  ('dokumentregister', 'dokumentregister', 'state:dokumentregister', false, '[{"teil": "", "pfad": [], "form": "liste", "id": "wurzel"}]', 'eigen', 'dokumentregister'),
  ('dokumentregister_zeiger', 'dokumentregister_zeiger', 'state:dokumentregister_zeiger', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'eigen', 'dokumentregister_zeiger'),
  ('qualis', 'qualis', 'state:qualis', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'ma_kv_qualis'),
  ('dispoprofile', 'dispoprofile', 'state:dispoprofiles', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'dispo_profile'),
  ('akten', 'akten', 'state:akten', false, '[{"teil": "", "pfad": ["eintraege"], "form": "liste", "id": "nummer"}]', 'eigen', 'akten'),
  ('dokumentationen', 'dokumentationen', 'state:dokumentationen', false, '[{"teil": "", "pfad": ["eintraege"], "form": "liste", "id": "id"}]', 'eigen', 'dokumentationen'),
  ('dokumente', 'dokumente', 'state:dokumente', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'eigen', 'ausgangsdokumente'),
  ('dossiers', 'dossiers', 'state:dossiers', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'eigen', 'dossiers'),
  ('hinweise', 'hinweise', 'state:hinweise', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'baustellen_kv_hinweise'),
  ('koordination', 'koordination', 'state:koordination', false, '[{"teil": "todos", "pfad": ["todos"], "form": "liste"}, {"teil": "ziele", "pfad": ["ziele"], "form": "liste"}, {"teil": "berichte", "pfad": ["berichte"], "form": "liste"}, {"teil": "entscheidungen", "pfad": ["entscheidungen"], "form": "liste"}, {"teil": "entscheidungAufschuebe", "pfad": ["entscheidungAufschuebe"], "form": "liste", "id": "lfd"}]', 'kv4', 'koordination_kv_eintraege'),
  ('rechnreg', 'rechnreg', 'state:rechnreg', false, '[{"teil": "rows", "pfad": ["rows"], "form": "liste", "id": "nr"}, {"teil": "stand", "pfad": ["stand"], "form": "wert"}]', 'kv4', 'rechnung_kv_eintraege'),
  ('rechnungzuordnung', 'rechnungzuordnung', 'state:rechnungzuordnung', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'rechnung_kv_eintraege'),
  ('chat', 'chat', 'chat:konv:', true, '[{"teil": "", "pfad": ["messages"], "form": "liste"}]', 'kv4', 'chat_kv_nachrichten'),
  ('msgs', 'msgs', 'state:msgs', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'chat_kv_nachrichten'),
  ('dispomsgs', 'dispomsgs', 'state:dispomsgs', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'chat_kv_nachrichten'),
  ('praesenz', 'praesenz', 'plan:praesenz:', true, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'plan_praesenz'),
  ('notifstatus', 'notifstatus', 'state:notifstatus', false, '[{"teil": "", "pfad": [], "form": "notifstatus"}]', 'eigen', 'notification_quittungen'),
  ('wa', 'wa', 'state:wa', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'wochenplan_versand'),
  ('psaq', 'psaq', 'state:psaq', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'psa_quittungen'),
  ('lnanfragen', 'lnanfragen', 'state:lnanfragen', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'ln_kv_anfragen'),
  ('ln', 'ln', 'state:ln', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'ln_kv_nachweise'),
  ('antraege', 'antraege', 'state:antraege', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'antraege_kv_eintraege'),
  ('sonstige_antraege', 'sonstige_antraege', 'state:sonstige_antraege', false, '[{"teil": "antraege", "pfad": ["antraege"], "form": "liste"}, {"teil": "checkins", "pfad": ["checkins"], "form": "liste"}]', 'kv4', 'antraege_kv_eintraege'),
  ('elkontrolle', 'elkontrolle', 'state:elkontrolle', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'einsatz_kontrollen'),
  ('warueck', 'warueck', 'state:warueck', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'kv4', 'bestaetigung_kv_rueckmeldungen'),
  ('verf', 'verf', 'state:verf', false, '[{"teil": "", "pfad": [], "form": "objekt2"}]', 'eigen', 'ma_verfuegbarkeit'),
  ('zeitbefunde', 'zeitbefunde', 'state:zeitbefunde', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'zeitbefunde'),
  ('ist', 'ist', 'state:ist', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'ist_zeiten'),
  ('fuelwk', 'fuelwk', 'state:fuelwk', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'kraftstoff_wochen'),
  ('tankbelegzuordnung', 'tankbelegzuordnung', 'state:tankbelegzuordnung', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'kraftstoff_kv_eintraege'),
  ('fuelreq', 'fuelreq', 'state:fuelreq', false, '[{"teil": "anfragen", "pfad": ["anfragen"], "form": "liste"}, {"teil": "transaktionen", "pfad": ["transaktionen"], "form": "liste"}, {"teil": "belege", "pfad": ["belege"], "form": "liste"}, {"teil": "bewegungen", "pfad": ["bewegungen"], "form": "liste"}, {"teil": "konten", "pfad": ["konten"], "form": "objekt"}, {"teil": "chats", "pfad": ["chats"], "form": "liste"}, {"teil": "rueckzahlungen", "pfad": ["rueckzahlungen"], "form": "liste"}, {"teil": "lohnabzuege", "pfad": ["lohnabzuege"], "form": "liste"}, {"teil": "belegverluste", "pfad": ["belegverluste"], "form": "liste"}, {"teil": "verbrauchRegeln", "pfad": ["verbrauchRegeln"], "form": "wert"}]', 'kv4', 'kraftstoff_kv_eintraege'),
  ('fuhrpark', 'fuhrpark', 'state:fuhrpark', false, '[{"teil": "fahrzeuge", "pfad": ["fahrzeuge"], "form": "liste"}, {"teil": "zuordnungen", "pfad": ["zuordnungen"], "form": "liste"}, {"teil": "einstellungen", "pfad": ["einstellungen"], "form": "wert"}, {"teil": "ereignisse", "pfad": ["ereignisse"], "form": "liste"}, {"teil": "kfzKosten", "pfad": ["kfzKosten"], "form": "liste"}, {"teil": "versicherungen", "pfad": ["versicherungen"], "form": "liste"}, {"teil": "fuehrerscheine", "pfad": ["fuehrerscheine"], "form": "objekt"}, {"teil": "protokolle", "pfad": ["protokolle"], "form": "liste"}, {"teil": "dokumente", "pfad": ["dokumente"], "form": "liste"}, {"teil": "fahrzeugAnfragen", "pfad": ["fahrzeugAnfragen"], "form": "liste"}]', 'eigen', 'fuhrpark_kv_eintraege + fahrzeuge'),
  ('notation', 'notation', 'state:notation', false, '[{"teil": "bewertungEreignisse", "pfad": ["bewertungEreignisse"], "form": "liste"}, {"teil": "stellungnahmen", "pfad": ["stellungnahmen"], "form": "liste"}, {"teil": "notenVorschlaege", "pfad": ["notenVorschlaege"], "form": "liste"}, {"teil": "regeln", "pfad": ["regeln"], "form": "wert"}]', 'kv4', 'notation_kv_eintraege'),
  ('erinner', 'erinner', 'state:erinner', false, '[{"teil": "", "pfad": [], "form": "objektliste"}]', 'eigen', 'bestaetigung_erinnerungen'),
  ('lohnkonfig', 'lohnkonfig', 'state:lohnkonfig', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'eigen', 'lohn_konfig'),
  ('lohnabschluss', 'lohnabschluss', 'state:lohnabschluss', false, '[{"teil": "", "pfad": [], "form": "objekt2"}]', 'eigen', 'lohn_abrechnungsstand'),
  ('lohnklaerung', 'lohnklaerung', 'state:lohnklaerung', false, '[{"teil": "", "pfad": [], "form": "liste"}]', 'eigen', 'lohn_klaerungsfaelle'),
  ('lohnkosten', 'lohnkosten', 'state:lohnkosten', false, '[{"teil": "", "pfad": [], "form": "objekt"}]', 'kv4', 'lohnkosten_kv_perioden'),
  ('personalakte', 'personalakte', 'state:personalakte', false, '[{"teil": "dokumente", "pfad": ["dokumente"], "form": "objekt"}, {"teil": "medizinischZugriffe", "pfad": ["medizinischZugriffe"], "form": "liste"}]', 'eigen', 'personalakte_kv_dokumente + medizinisch_zugriffe'),
  ('unterkunft_entscheidungen', 'unterkunft_entscheidungen', 'state:unterkunft_entscheidungen', false, '[{"teil": "entscheidungen", "pfad": ["entscheidungen"], "form": "liste"}, {"teil": "kandidaten", "pfad": ["kandidaten"], "form": "liste"}]', 'eigen', 'unterkunft_entscheidungen + unterkunft_kandidaten')
on conflict (domaene) do update
  set spiegel = excluded.spiegel, schluessel = excluded.schluessel, praefix = excluded.praefix,
      spec = excluded.spec, zeilen = excluded.zeilen, tabelle = excluded.tabelle;

-- Le domaine de lecture d'une clé (préfixe le plus long d'abord, puis exacte).
create or replace function public.kvl_domaene(p_key text)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select q.domaene from public.kv_lese_quellen q
   where (not q.praefix and q.schluessel = p_key)
      or (q.praefix and length(p_key) > length(q.schluessel) and left(p_key, length(q.schluessel)) = q.schluessel)
   order by length(q.schluessel) desc
   limit 1
$$;
revoke all on function public.kvl_domaene(text) from public, anon, authenticated;

-- ② --------------------------------------------------------------------------
-- Pures, sans table : scripts/w4/lese-messung.mjs relit leurs corps entre les
-- balises KVL-* et les pose en ligne (mesure sans rien créer). Corps SQL d'une
-- seule instruction, paramètres nommés p_*.
--
-- La FORME d'une clé (kv_lese_form, ⑤) : ce que les lignes ne savent pas dire.
--   o : { <teil> : [identités dans l'ordre du KV] } pour chaque partie liste ;
--   r : { <clé de premier niveau> : valeur } là où la recomposition diffère
--       encore du KV (un champ hors spécification, une partie vide, une
--       entrée sans entité) ;
--   w : la valeur entière, seulement si ni o ni r ne suffisent.

-- Une partie de la valeur depuis ses lignes [{t, i, d}] ; NULL = aucune ligne.
-- p_o : l'ordre des identités (liste) ; une identité absente de p_o suit, par identité.
-- KVL-TEIL-ANFANG
create or replace function public.kvl_teil(p_s jsonb, p_z jsonb, p_o jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  with z as (
    select x ->> 'i' as i, x -> 'd' as d
      from jsonb_array_elements(coalesce(p_z, '[]'::jsonb)) x
     where coalesce(x ->> 't', '') = coalesce(p_s ->> 'teil', '')
  )
  select case p_s ->> 'form'
    when 'wert' then (select d from z limit 1)
    when 'liste' then (select jsonb_agg(z.d order by coalesce(p.n, 2147483647), z.i collate "C")
                         from z left join (select v, n from jsonb_array_elements_text(
                                case when jsonb_typeof(p_o) = 'array' then p_o else '[]'::jsonb end) with ordinality t(v, n)) p
                           on p.v = z.i)
    when 'objekt' then (select jsonb_object_agg(i, d) from z)
    when 'objekt2' then (select jsonb_object_agg(k, o) from (
        select split_part(i, '|', 1) as k, jsonb_object_agg(substr(i, strpos(i, '|') + 1), d) as o
          from z group by 1) a)
    when 'objektliste' then (select jsonb_object_agg(k, o) from (
        select split_part(i, '|', 1) as k, jsonb_agg(d order by d #>> '{}' collate "C") as o
          from z group by 1) a)
    -- state:notifstatus : « global » = l'ancien format, à la racine
    when 'notifstatus' then (select jsonb_object_agg(k, o) from (
        select split_part(i, '|', 1) as k, jsonb_object_agg(substr(i, strpos(i, '|') + 1), d) as o
          from z where split_part(i, '|', 1) <> 'global' group by 1
        union all
        select substr(i, strpos(i, '|') + 1), d from z where split_part(i, '|', 1) = 'global') a)
  end
$$;
-- KVL-TEIL-ENDE
revoke all on function public.kvl_teil(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- La valeur entière. Une seule partie à la racine : la partie (vide si la clé
-- existe sans entité). Sinon : un objet { chemin : partie } des parties
-- présentes. Puis la forme : w remplace tout, r complète l'objet. Clé
-- absente (p_da faux) : NULL.
-- KVL-ZUSAMMEN-ANFANG
create or replace function public.kvl_zusammensetzen(p_spec jsonb, p_z jsonb, p_da boolean, p_form jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when not coalesce(p_da, false) then null
    when jsonb_typeof(p_form) = 'object' and p_form ? 'w' then p_form -> 'w'
    else (select case when jsonb_typeof(b.x) = 'object' and jsonb_typeof(p_form -> 'r') = 'object'
                      then b.x || (p_form -> 'r') else b.x end
            from (select case
              when jsonb_array_length(p_spec) = 1 and jsonb_array_length(coalesce(p_spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then
                coalesce(public.kvl_teil(p_spec -> 0, p_z, p_form -> 'o' -> (p_spec -> 0 ->> 'teil')),
                         case p_spec -> 0 ->> 'form' when 'liste' then '[]'::jsonb when 'wert' then 'null'::jsonb else '{}'::jsonb end)
              else coalesce((select jsonb_object_agg(s -> 'pfad' ->> 0, w)
                               from jsonb_array_elements(p_spec) s,
                                    lateral (select public.kvl_teil(s, p_z, p_form -> 'o' -> (s ->> 'teil')) as w) x
                              where w is not null), '{}'::jsonb)
            end as x) b)
  end
$$;
-- KVL-ZUSAMMEN-ENDE
revoke all on function public.kvl_zusammensetzen(jsonb, jsonb, boolean, jsonb) from public, anon, authenticated;

-- o : l'ordre du KV, première occurrence de chaque identité (comme kv4_teile).
-- KVL-ORDNUNG-ANFANG
create or replace function public.kvl_ordnung(p_spec jsonb, p_j jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_object_agg(s ->> 'teil', ids), '{}'::jsonb)
    from jsonb_array_elements(p_spec) s,
         lateral (select case when jsonb_array_length(coalesce(s -> 'pfad', '[]'::jsonb)) = 0 then p_j
                              when jsonb_typeof(p_j) = 'object' then p_j #> array(select jsonb_array_elements_text(s -> 'pfad'))
                         end as w) t,
         lateral (select jsonb_agg(i order by mo) as ids from (
                    select public.kv4_id(e, s -> 'id') as i, min(n) as mo
                      from jsonb_array_elements(case when jsonb_typeof(t.w) = 'array' then t.w else '[]'::jsonb end) with ordinality x(e, n)
                     group by 1) y where i is not null) u
   where s ->> 'form' = 'liste' and u.ids is not null
$$;
-- KVL-ORDNUNG-ENDE
revoke all on function public.kvl_ordnung(jsonb, jsonb) from public, anon, authenticated;

-- La forme d'une valeur KV : la plus petite qui rende la recomposition exacte.
-- p_z = les entités de CETTE valeur ({t, i, d}).
-- KVL-FORM-ANFANG
create or replace function public.kvl_form(p_spec jsonb, p_j jsonb, p_z jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case
    when b.x is not distinct from p_j then jsonb_build_object('o', b.o)
    when jsonb_typeof(p_j) = 'object' and jsonb_typeof(b.x) = 'object'
         and not exists (select 1 from jsonb_object_keys(b.x) k where not p_j ? k)
      then jsonb_build_object('o', b.o, 'r', (select coalesce(jsonb_object_agg(e.k, e.v), '{}'::jsonb)
                                               from jsonb_each(p_j) e(k, v) where b.x -> e.k is distinct from e.v))
    else jsonb_build_object('o', b.o, 'w', p_j)
  end
  from (select o.o, public.kvl_zusammensetzen(p_spec, p_z, true, jsonb_build_object('o', o.o)) as x
          from (select public.kvl_ordnung(p_spec, p_j) as o) o) b
$$;
-- KVL-FORM-ENDE
revoke all on function public.kvl_form(jsonb, jsonb, jsonb) from public, anon, authenticated;

-- ③ --------------------------------------------------------------------------
-- Les lignes d'UNE clé, [{t, i, d}], lues comme les parités les lisent.
create or replace function public.kvl_zeilen(p_domaene text, p_key text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  q  public.kv_lese_quellen;
  v  jsonb;
begin
  select * into q from public.kv_lese_quellen where domaene = p_domaene;
  if not found then
    raise exception 'kvl_zeilen : domaine inconnu %', p_domaene using errcode = '22023';
  end if;
  if q.zeilen = 'kv4' then
    -- table de forme commune ; son nom ne vient que du registre (migration)
    execute format('select coalesce(jsonb_agg(jsonb_build_object(''t'', teil, ''i'', eintrag_id, ''d'', daten)), ''[]''::jsonb) '
                   'from public.%I where quelle = $1', q.tabelle) into v using p_key;
    return v;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('t', z.t, 'i', z.i, 'd', z.d)), '[]'::jsonb) into v from (
    select '' t, '' i, g.value d from public.geo_cache g
     where p_domaene in ('geo', 'geoadr', 'route') and g.key = p_key and g.kv_version is not null
    union all
    select '', substr(b.source_key, 14), b.daten from public.bareme b
     where p_domaene = 'bareme' and left(b.source_key, 13) = 'state:bareme|' and b.daten is not null
    union all
    select '', r.wurzel, r.daten from public.dokumentregister r where p_domaene = 'dokumentregister' and r.daten is not null
    union all
    select '', r.id, r.daten from public.dokumentregister_zeiger r where p_domaene = 'dokumentregister_zeiger' and r.daten is not null
    union all
    select '', d.email, d.daten from public.dispo_profile d where p_domaene = 'dispoprofile'
    union all
    select '', a.nummer, a.daten from public.akten a where p_domaene = 'akten' and a.daten is not null
    union all
    select '', d.kv_id, d.daten from public.dokumentationen d where p_domaene = 'dokumentationen' and d.daten is not null
    union all
    select '', a.id, a.daten from public.ausgangsdokumente a where p_domaene = 'dokumente'
    union all
    select '', d.id, d.daten from public.dossiers d where p_domaene = 'dossiers'
    union all
    select '', p.sitzung, p.daten from public.plan_praesenz p
     where p_domaene = 'praesenz' and p.tag = substr(p_key, length('plan:praesenz:') + 1)
    union all
    select '', n.leser || '|' || n.notif_source_id, n.daten from public.notification_quittungen n
     where p_domaene = 'notifstatus' and n.daten is not null
    union all
    select '', w.woche_tag || '_' || w.name_schluessel, w.daten from public.wochenplan_versand w
     where p_domaene = 'wa' and w.daten is not null
    union all
    select '', p.einsatz_ref, p.daten from public.psa_quittungen p where p_domaene = 'psaq' and p.daten is not null
    union all
    select '', substr(e.source_key, 19), e.daten from public.einsatz_kontrollen e
     where p_domaene = 'elkontrolle' and left(e.source_key, 18) = 'state:elkontrolle|' and e.daten is not null
    union all
    select '', substr(m.source_key, 12), m.daten from public.ma_verfuegbarkeit m
     where p_domaene = 'verf' and left(m.source_key, 11) = 'state:verf|' and m.daten is not null
    union all
    select '', z.befund_schluessel, z.daten from public.zeitbefunde z where p_domaene = 'zeitbefunde' and z.daten is not null
    union all
    select '', substr(i.source_key, 11), i.daten from public.ist_zeiten i
     where p_domaene = 'ist' and left(i.source_key, 10) = 'state:ist|' and i.daten is not null
    union all
    select '', k.woche_tag, k.daten from public.kraftstoff_wochen k where p_domaene = 'fuelwk' and k.daten is not null
    union all
    select f.teil, f.eintrag_id, f.daten from public.fuhrpark_kv_eintraege f where p_domaene = 'fuhrpark' and f.quelle = p_key
    union all
    select 'fahrzeuge', f.source_key, f.daten from public.fahrzeuge f where p_domaene = 'fuhrpark' and f.daten is not null
    union all
    select '', substr(b.source_key, 15), b.daten from public.bestaetigung_erinnerungen b
     where p_domaene = 'erinner' and left(b.source_key, 14) = 'state:erinner|' and b.daten is not null
    union all
    select '', substr(l.source_key, 18), l.daten from public.lohn_konfig l
     where p_domaene = 'lohnkonfig' and left(l.source_key, 17) = 'state:lohnkonfig|' and l.daten is not null
    union all
    select '', substr(l.source_key, 21), l.daten from public.lohn_abrechnungsstand l
     where p_domaene = 'lohnabschluss' and left(l.source_key, 20) = 'state:lohnabschluss|' and l.daten is not null
    union all
    select '', substr(l.source_key, 20), l.daten from public.lohn_klaerungsfaelle l
     where p_domaene = 'lohnklaerung' and left(l.source_key, 19) = 'state:lohnklaerung|' and l.daten is not null
    union all
    select p.teil, p.eintrag_id, p.daten from public.personalakte_kv_dokumente p where p_domaene = 'personalakte' and p.quelle = p_key
    union all
    select 'medizinischZugriffe', substr(m.source_key, 20), m.daten from public.medizinisch_zugriffe m
     where p_domaene = 'personalakte' and left(m.source_key, 19) = 'state:personalakte|' and m.daten is not null
    union all
    select 'entscheidungen', u.id, u.daten from public.unterkunft_entscheidungen u where p_domaene = 'unterkunft_entscheidungen'
    union all
    select 'kandidaten', u.id, u.daten from public.unterkunft_kandidaten u where p_domaene = 'unterkunft_entscheidungen'
  ) z;
  return v;
end;
$$;
revoke all on function public.kvl_zeilen(text, text) from public, anon, authenticated;

-- Les entités d'une valeur KV selon la spécification du registre (la mesure
-- 'dual' : struktur = ce que la recomposition du KV par lui-même perd déjà).
create or replace function public.kv4_teile_lesen(p_domaene text, p_text text)
returns table (teil text, eintrag_id text, daten jsonb)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  if p_domaene = 'notifstatus' then
    return query select ''::text, e.leser || '|' || e.notif_id, e.daten from public.kvs_notifstatus_eintraege(p_text) e;
    return;
  end if;
  return query select e.teil, e.eintrag_id, e.daten
    from public.kv_lese_quellen q, public.kv4_teile(p_text, q.spec) e where q.domaene = p_domaene;
end;
$$;
revoke all on function public.kv4_teile_lesen(text, text) from public, anon, authenticated;

-- Les entités d'une valeur KV, [{t, i, d}] (forme de kvl_zeilen).
create or replace function public.kvl_entitaeten(p_domaene text, p_text text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(jsonb_build_object('t', e.teil, 'i', e.eintrag_id, 'd', e.daten)), '[]'::jsonb)
    from public.kv4_teile_lesen(p_domaene, p_text) e
$$;
revoke all on function public.kvl_entitaeten(text, text) from public, anon, authenticated;

-- ④ --------------------------------------------------------------------------
-- La forme de chaque clé, tenue au moment où le KV s'écrit — par SON propre
-- déclencheur (trg_96_kv_lese_form) : le registre des miroirs ne porte qu'une
-- fonction par clé, et celles des autres lots restent intactes. Même
-- interrupteur que le miroir du domaine (kv_spiegel_an) ; même règle : une
-- erreur ne fait jamais échouer l'écriture du KV (kv_spiegel_fehler,
-- domaine « lese_<d> »). kv_version = la version KV de la forme : la lecture
-- tables ne s'en sert que si elle est celle de la ligne app_state.
create table if not exists public.kv_lese_form (
  schluessel  text primary key,
  domaene     text not null,
  kv_version  bigint,
  form        jsonb not null,
  updated_at  timestamptz not null default now()
);
alter table public.kv_lese_form enable row level security;
revoke all on public.kv_lese_form from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung)
values ('kv_lese_form', 'system',
  'W4 Lese-Umstellung (27.10.2026) : par cle du KV miroitee, ce que ses lignes ne disent pas (ordre des listes, champs hors specification). Derivee du KV par declencheur, reconstruite par kv_lese_form_angleichen : elle se vide avec le magasin.')
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung, geaendert_am = now();

create or replace function public.kv_lese_form_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom  text;
  q      public.kv_lese_quellen;
begin
  if tg_op = 'DELETE' then
    delete from public.kv_lese_form where schluessel = old.key;
    return null;
  end if;
  if tg_op = 'UPDATE' and new.value is not distinct from old.value and new.version is not distinct from old.version then
    return null;
  end if;
  v_dom := public.kvl_domaene(new.key);
  if v_dom is null then return null; end if;
  select * into q from public.kv_lese_quellen where domaene = v_dom;
  if not public.kv_spiegel_an(q.spiegel) then return null; end if;
  begin
    if new.value is null then
      delete from public.kv_lese_form where schluessel = new.key;
    else
      insert into public.kv_lese_form as f (schluessel, domaene, kv_version, form, updated_at)
      values (new.key, v_dom, new.version,
              public.kvl_form(q.spec, new.value::jsonb, public.kvl_entitaeten(v_dom, new.value)), now())
      on conflict (schluessel) do update
        set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
    end if;
  exception when others then
    insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
    values ('lese_' || v_dom, new.key, new.version, sqlstate, left(sqlerrm, 500));
  end;
  return null;
end;
$$;
revoke all on function public.kv_lese_form_trg() from public, anon, authenticated;

-- La paire de déclencheurs depuis le registre ; clause WHEN de constantes
-- seulement (comme kv_spiegel_ausloeser_bauen).
create or replace function public.kv_lese_form_ausloeser_bauen()
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_teile text[] := '{}';
  v_exakt text[];
  v_bed   text;
begin
  select coalesce(array_agg(q.schluessel order by q.schluessel), '{}') into v_exakt
    from public.kv_lese_quellen q where not q.praefix;
  drop trigger if exists trg_96_kv_lese_form on public.app_state;
  drop trigger if exists trg_96_kv_lese_form_weg on public.app_state;
  if cardinality(v_exakt) > 0 then
    v_teile := v_teile || format('%%1$s.key in (%s)', (select string_agg(quote_literal(k), ', ') from unnest(v_exakt) k));
  end if;
  v_teile := v_teile || coalesce((select array_agg(format('left(%%1$s.key, %s) = %s', length(q.schluessel), quote_literal(q.schluessel))
                                            order by q.schluessel)
                                    from public.kv_lese_quellen q where q.praefix), '{}');
  if cardinality(v_teile) = 0 then return null; end if;
  v_bed := array_to_string(v_teile, ' or ');
  execute format('create trigger trg_96_kv_lese_form after insert or update on public.app_state '
                 'for each row when (%s) execute function public.kv_lese_form_trg()', format(v_bed, 'new'));
  execute format('create trigger trg_96_kv_lese_form_weg after delete on public.app_state '
                 'for each row when (%s) execute function public.kv_lese_form_trg()', format(v_bed, 'old'));
  return format(v_bed, 'new');
end;
$$;
revoke all on function public.kv_lese_form_ausloeser_bauen() from public, anon, authenticated, service_role;
select public.kv_lese_form_ausloeser_bauen();

-- La parité de LECTURE d'un domaine : la valeur recomposée (lignes + forme)
-- comparée au KV, clé par clé. Comptes seulement. p_anwenden : (re)pose
-- d'abord la forme de chaque clé (le backfill, idempotent). Révoquée de tous
-- les rôles d'API : seul le propriétaire (Deploy-Agent) l'appelle.
create or replace function public.kv_lese_paritaet(p_domaene text, p_anwenden boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  q     public.kv_lese_quellen;
  z     record;
  f     public.kv_lese_form;
  v_n   int := 0; v_gleich int := 0; v_abw int := 0; v_form int := 0; v_unl int := 0;
  v_r   int := 0; v_w int := 0; v_rb bigint := 0;
begin
  select * into q from public.kv_lese_quellen where domaene = p_domaene;
  if not found then
    raise exception 'kv_lese_paritaet : domaine inconnu %', p_domaene using errcode = '22023';
  end if;
  for z in
    select a.key, a.value, a.version from public.app_state a
     where a.value is not null
       and ((not q.praefix and a.key = q.schluessel)
         or (q.praefix and length(a.key) > length(q.schluessel) and left(a.key, length(q.schluessel)) = q.schluessel))
  loop
    v_n := v_n + 1;
    begin
      if p_anwenden then
        insert into public.kv_lese_form as t (schluessel, domaene, kv_version, form, updated_at)
        values (z.key, p_domaene, z.version,
                public.kvl_form(q.spec, z.value::jsonb, public.kvl_entitaeten(p_domaene, z.value)), now())
        on conflict (schluessel) do update
          set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
      end if;
      select * into f from public.kv_lese_form where schluessel = z.key;
      if not found or f.kv_version is distinct from z.version then
        v_form := v_form + 1;
        continue;
      end if;
      if f.form ? 'r' then v_r := v_r + 1; v_rb := v_rb + octet_length((f.form -> 'r')::text); end if;
      if f.form ? 'w' then v_w := v_w + 1; end if;
      if public.kvl_zusammensetzen(q.spec, public.kvl_zeilen(p_domaene, z.key), true, f.form) = z.value::jsonb then
        v_gleich := v_gleich + 1;
      else
        v_abw := v_abw + 1;
      end if;
    exception when others then
      v_unl := v_unl + 1;
    end;
  end loop;
  return jsonb_build_object('domaene', p_domaene, 'angewendet', p_anwenden, 'schluessel', v_n, 'gleich', v_gleich,
    'abweichend', v_abw, 'form_fehlt', v_form, 'unlesbar', v_unl, 'mit_rest', v_r, 'rest_bytes', v_rb, 'ganz', v_w,
    'spiegel_an', public.kv_spiegel_an(q.spiegel));
end;
$$;
revoke all on function public.kv_lese_paritaet(text, boolean) from public, anon, authenticated, service_role;

-- ⑤ --------------------------------------------------------------------------
create or replace function public.kv_tabellen_lesen(p_keys text[])
returns table (key text, value text, version bigint, da boolean, quelle text, abweichung text)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  k       text;
  d       text;
  q       public.kv_lese_quellen;
  a       record;
  f       public.kv_lese_form;
  modus   text;
  grund   text;
  rek     jsonb;
  art     text;
  v_da    boolean;
begin
  if coalesce(cardinality(p_keys), 0) > 60 then
    raise exception 'kv_tabellen_lesen : trop de clés (%)', cardinality(p_keys) using errcode = '22023';
  end if;
  foreach k in array coalesce(p_keys, '{}'::text[]) loop
    -- LA décision de la RLS du KV, clé par clé : un refus rend ZÉRO ligne, comme app_state.
    if k is null or not public.app_state_lesbar(k) then continue; end if;
    select s.value, s.version into a from public.app_state s where s.key = k;
    v_da := found;
    -- clé absente mais lisible : une ligne da = false. Le client n'a pas à relire
    -- app_state ; une clé REFUSÉE ne rend rien, et le client prend son chemin
    -- ordinaire (app_state, puis app_state_eigen_lesen du lot RLS-Lesen).
    if not v_da then
      key := k; value := null; version := null; da := false; quelle := 'kv'; abweichung := null; return next;
      continue;
    end if;
    d := public.kvl_domaene(k);
    modus := case when d is null then 'kv'
                  else coalesce((select c.value ->> ('kvs:' || d) from public.app_config c where c.key = 'read_from'), 'kv') end;
    grund := null;
    if modus in ('dual', 'tables') then
      select * into q from public.kv_lese_quellen where domaene = d;
      select * into f from public.kv_lese_form where schluessel = k;
      -- repli sur le KV, dans la même requête : miroir éteint, erreur de miroir
      -- depuis la quittance, forme absente ou d'une autre version
      if not public.kv_spiegel_an(q.spiegel) then grund := 'spiegel_aus';
      elsif exists (select 1 from public.kv_spiegel_fehler e
                     where e.domaene in (q.spiegel, 'lese_' || d) and e.schluessel = k
                       and e.am > coalesce(q.quittiert_am, '-infinity'::timestamptz)) then grund := 'spiegel_fehler';
      elsif f.schluessel is null or f.kv_version is distinct from a.version then grund := 'form';
      end if;
    end if;
    if modus not in ('dual', 'tables') or (modus = 'tables' and grund is not null) or a.value is null then
      key := k; value := a.value; version := a.version; da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    if modus = 'dual' and grund is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, a.version, case when grund = 'form' then 'form' else 'spiegel' end) on conflict do nothing;
      key := k; value := a.value; version := a.version; da := true; quelle := 'kv'; abweichung := grund; return next;
      continue;
    end if;
    rek := public.kvl_zusammensetzen(q.spec, public.kvl_zeilen(d, k), true, f.form);
    if modus = 'tables' then
      key := k; value := rek::text; version := a.version; da := true; quelle := 'tabellen'; abweichung := null; return next;
      continue;
    end if;
    -- dual : le KV fait foi, la recomposition se mesure
    begin
      art := case when rek is distinct from a.value::jsonb then 'spiegel' end;
    exception when others then
      art := 'unlesbar';
    end;
    if art is not null then
      insert into public.kv_lese_abweichungen (domaene, schluessel, kv_version, art)
      values (d, k, a.version, art) on conflict do nothing;
    end if;
    key := k; value := a.value; version := a.version; da := true; quelle := 'kv';
    abweichung := coalesce(art, 'keine'); return next;
  end loop;
end;
$$;
revoke all on function public.kv_tabellen_lesen(text[]) from public, anon;
grant execute on function public.kv_tabellen_lesen(text[]) to authenticated;
