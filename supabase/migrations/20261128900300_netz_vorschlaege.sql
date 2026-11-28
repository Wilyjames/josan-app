-- =============================================================================
-- 20261128900300 · NETZ 1c — LE MOTEUR DE PROPOSITIONS (concept Josan-Netz ; option A retenue par M3 le 28.11,
-- conditions a–g, bus 20261128T202607Z-M3-M9-netz). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- RIEN NE DÉMARRE SEUL. La fonction edge `netz-vorschlaege` (supabase/functions/netz-vorschlaege, déployée par M3)
-- lit la LAGE, calcule avec le noyau pur src/lib/zwilling (sans copie), et n'écrit QUE des PROPOSITIONS ici. La GF
-- accepte d'un geste, qui passe par le départ existant d'un Ablauf ; « angenommen » ne démarre rien par lui-même.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée existante touchée ; aucun DELETE ; aucun droit neuf hors des RPC) :
--  ① tagesbericht_netz_vorschlaege — une proposition : tun (starten / melden / beenden), ablauf_id, nr, anlass (clé
--    technique : type et id d'objet, jamais un texte libre), quelle, draht_id, stufe CHECK 0..1, stand (offen /
--    angenommen / verworfen). UN Anlass une seule fois (index unique). RLS sans policy, tout révoqué, jamais delete.
--  ② tagesbericht_netz_uhr — une seule ligne d'état : url de la fonction edge (posée par M3), curseur des Glocken lues,
--    dernier appel, dernier passage, dernier motif, derniers nombres. Aucun secret (la clé est au Vault).
--  ③ tagesbericht_netz_an() — read_from["tagesbericht:netz"] = "an" ; ABSENTE = AUS (condition f) : rien n'est lu,
--    rien n'est écrit, la tâche planifiée ne fait aucun appel.
--  ④ tagesbericht_netz_lage(p_bis) — service_role : ce que le passage voit. Glocken : TYPE et id d'objet seulement
--    (quelle_id, sinon ref_id), jamais titel / text / ziel / empfaenger (condition d). Dossiers funktion_folge : id,
--    modèle, clé d'Anlass, état des étapes — jamais le texte d'Anlass. Aucune table de paie.
--  ⑤ tagesbericht_netz_vorschlaege_schreiben(p_zeilen, p_bis, p_zaehler) — service_role : insère les lignes valides
--    (on conflict do nothing), avance le curseur ; rend des nombres.
--  ⑥ tagesbericht_netz_vorschlaege_lesen() — Leitung et Büro : les propositions ouvertes.
--  ⑦ tagesbericht_netz_vorschlag_entscheiden(p_id, p_stand) — Leitung seule : angenommen / verworfen.
--  ⑧ tagesbericht_netz_ticken() — pour la tâche planifiée (posée par M3, jamais ici) : AUS → 'aus' ; rien de neuf
--    (aucune Glocke depuis le curseur, aucun dossier changé, calendrier déjà passé ce jour) → 'nichts', AUCUN appel
--    (condition g) ; sinon un appel pg_net à l'url, avec la clé lue au Vault (`netz_vorschlaege_schluessel`).
-- PAIE : aucun lien (aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue).
-- Inverse : supabase/rollback/20261128900300_netz_vorschlaege_inverse.sql (les fonctions tombent ; les tables restent).
-- Bancs : src/lib/zwilling/__tests__/netz-1c-vorschlaege-pglite.test.js ; netz-lauf.test.js (le noyau) ;
--         netz-1c-deno.test.js (le noyau se charge dans Deno).
-- =============================================================================

do $n1c$
begin
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or to_regclass('public.tagesbericht_draht_entscheidungen') is null
     or to_regprocedure('public.tagesbericht_heute()') is null then
    raise exception '20261128900300 : 20261125270000 (Ablauf), 20261128900200 (Netz 1b) et tagesbericht_heute() doivent être posées avant'
      using errcode = 'P0001';
  end if;
end
$n1c$;

-- ① ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_netz_vorschlaege (
  id             uuid primary key default gen_random_uuid(),
  tun            text not null check (tun in ('starten', 'melden', 'beenden')),
  ablauf_id      text not null check (ablauf_id ~ '^[a-z0-9_]{2,40}$'),
  nr             int  check (nr is null or nr between 1 and 8),
  anlass         text not null check (anlass ~ '^[A-Za-z0-9_:#./-]{1,200}$'),
  quelle         text not null check (quelle ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'),
  draht_id       text check (draht_id is null or draht_id ~ '^[A-Z][0-9]{2,3}$'),
  stufe          int  not null default 1 check (stufe between 0 and 1),
  stand          text not null default 'offen' check (stand in ('offen', 'angenommen', 'verworfen')),
  erstellt_am    timestamptz not null default now(),
  entschieden_am timestamptz,
  entschieden_von uuid
);
create unique index if not exists tagesbericht_netz_vorschlaege_einmal
  on public.tagesbericht_netz_vorschlaege (tun, ablauf_id, coalesce(nr, 0), anlass);
create index if not exists tagesbericht_netz_vorschlaege_offen
  on public.tagesbericht_netz_vorschlaege (erstellt_am desc) where stand = 'offen';
comment on table public.tagesbericht_netz_vorschlaege is
  'Netz 1c : Vorschläge des Netzes (starten / melden / beenden). Stufe höchstens 1: nichts startet von allein. Nur über RPC. Nie löschen.';
alter table public.tagesbericht_netz_vorschlaege enable row level security;
revoke all on public.tagesbericht_netz_vorschlaege from public, anon, authenticated, service_role;
grant select, insert, update on public.tagesbericht_netz_vorschlaege to service_role;

-- ② ---------------------------------------------------------------------------
create table if not exists public.tagesbericht_netz_uhr (
  id              int primary key check (id = 1),
  edge_url        text check (edge_url is null
                    or edge_url ~ '^https://[a-z0-9]{20}\.supabase\.co/functions/v1/netz-vorschlaege$'),
  glocken_bis     timestamptz,
  letzter_aufruf  timestamptz,
  letzter_lauf    timestamptz,
  letzter_grund   text check (letzter_grund is null or letzter_grund ~ '^[a-z_]{1,40}$'),
  letzte_zaehler  jsonb check (letzte_zaehler is null or jsonb_typeof(letzte_zaehler) = 'object')
);
insert into public.tagesbericht_netz_uhr (id) values (1) on conflict (id) do nothing;
comment on table public.tagesbericht_netz_uhr is
  'Netz 1c : eine Zeile Zustand des Netz-Motors (URL der Edge-Funktion, Lese-Cursor, letzter Lauf). Kein Geheimnis (Schlüssel im Vault).';
alter table public.tagesbericht_netz_uhr enable row level security;
revoke all on public.tagesbericht_netz_uhr from public, anon, authenticated, service_role;
grant select, update on public.tagesbericht_netz_uhr to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('tagesbericht_netz_vorschlaege', 'betrieb', 'Netz 1c : Vorschläge des Netzes zwischen Abläufen, Signalen und Ereignissen (nur Vorschläge).', null, 0),
  ('tagesbericht_netz_uhr', 'system', 'Netz 1c : Zustand des Netz-Motors (eine Zeile).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ③ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'tagesbericht:netz' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.tagesbericht_netz_an() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_an() to service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_lage(p_bis timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uhr public.tagesbericht_netz_uhr;
  v_heute date := public.tagesbericht_heute();
  v_ketten jsonb;
  v_frei jsonb := '[]'::jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  select * into v_uhr from public.tagesbericht_netz_uhr where id = 1;
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := '[]'::jsonb;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; end if;
  if to_regprocedure('public.tagesbericht_feiertage_rp(integer)') is not null then
    select coalesce(jsonb_agg(to_char(d, 'YYYY-MM-DD')), '[]'::jsonb) into v_frei
      from unnest(coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int), '{}'::date[])
               || coalesce(public.tagesbericht_feiertage_rp(extract(year from v_heute)::int + 1), '{}'::date[])) d;
  end if;
  return jsonb_build_object(
    'heute', to_char(v_heute, 'YYYY-MM-DD'),
    'feiertage', v_frei,
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.id, 'position', f.position,
                     'archiviert_am', f.archiviert_am) order by f.position, f.id) from public.tagesbericht_funktionen f), '[]'::jsonb),
    'aufgaben', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'funktion_id', t.funktion_id, 'titel', t.titel,
                     'gueltig_ab', t.gueltig_ab, 'gueltig_bis', t.gueltig_bis, 'archiviert_am', t.archiviert_am) order by t.funktion_id, t.position)
                   from public.tagesbericht_themen t), '[]'::jsonb),
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.id, 'version', a.version, 'schritte', a.schritte,
                     'archiviert_am', a.archiviert_am) order by a.id) from public.tagesbericht_ablaeufe a), '[]'::jsonb),
    'entscheidungen', coalesce((select jsonb_agg(jsonb_build_object('draht_id', d.draht_id, 'entscheidung', d.entscheidung, 'stufe', d.stufe)
                     order by d.draht_id) from public.tagesbericht_draht_entscheidungen d), '[]'::jsonb),
    -- Glocken : le TYPE et l'id d'OBJET seulement (condition d) ; une ligne par (typ, objet)
    'glocken', coalesce((select jsonb_agg(jsonb_build_object('typ', g.typ, 'objekt', g.objekt) order by g.typ, g.objekt)
                   from (select distinct n.typ, coalesce(n.quelle_id, n.ref_id::text) objekt
                           from public.notifications n
                          where n.created_at > coalesce(v_uhr.glocken_bis, now() - interval '1 day')
                            and n.created_at <= p_bis
                            and n.typ ~ '^[a-z][a-z0-9_]{0,60}$') g), '[]'::jsonb),
    -- dossiers funktion_folge : id, modèle, clé d'Anlass (tirée de l'id), étapes — jamais le texte d'Anlass
    'dossiers', coalesce((select jsonb_agg(jsonb_build_object(
                     'id', d.v ->> 'id',
                     'modell', d.v #>> '{kontext,folge,modell,id}',
                     'anlass', split_part(d.v ->> 'id', ':', 3),
                     'abgebrochen', (d.v -> 'abgebrochen') is not null and jsonb_typeof(d.v -> 'abgebrochen') <> 'null',
                     'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', nullif(regexp_replace(s.s ->> 'code', '^folge_', ''), '')::int,
                                                                                 'stand', s.s ->> 'stand'))
                                             from jsonb_array_elements(case when jsonb_typeof(d.v -> 'schritte') = 'array' then d.v -> 'schritte' else '[]'::jsonb end) s(s)
                                            where (s.s ->> 'code') ~ '^folge_[1-8]$'), '[]'::jsonb)))
                   from jsonb_array_elements(v_ketten) d(v)
                  where d.v ->> 'kette' = 'funktion_folge' and (d.v ->> 'id') ~ '^funktion_folge:[a-z0-9_]{2,40}:[a-z0-9_]{2,40}$'), '[]'::jsonb));
end;
$$;
revoke all on function public.tagesbericht_netz_lage(timestamptz) from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_lage(timestamptz) to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_vorschlaege_schreiben(p_zeilen jsonb, p_bis timestamptz, p_zaehler jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_z jsonb;
  v_neu int := 0;
  v_da int := 0;
  v_ungueltig int := 0;
  v_n int;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  if jsonb_typeof(p_zeilen) is distinct from 'array' or p_bis is null then
    raise exception 'Netz: Zeilen und Stand sind Pflicht' using errcode = '22023';
  end if;
  for v_z in select e.value from jsonb_array_elements(p_zeilen) e loop
    if jsonb_typeof(v_z) <> 'object'
       or coalesce(v_z ->> 'tun', '') not in ('starten', 'melden', 'beenden')
       or coalesce(v_z ->> 'ablauf_id', '') !~ '^[a-z0-9_]{2,40}$'
       or coalesce(v_z ->> 'anlass', '') !~ '^[A-Za-z0-9_:#./-]{1,200}$'
       or coalesce(v_z ->> 'quelle', '') !~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'
       or (jsonb_typeof(v_z -> 'draht_id') = 'string' and (v_z ->> 'draht_id') !~ '^[A-Z][0-9]{2,3}$')
       or (jsonb_typeof(v_z -> 'nr') = 'number' and (v_z ->> 'nr')::numeric not in (1, 2, 3, 4, 5, 6, 7, 8))
       or jsonb_typeof(v_z -> 'stufe') is distinct from 'number' or (v_z ->> 'stufe')::numeric not in (0, 1) then
      v_ungueltig := v_ungueltig + 1;
      continue;
    end if;
    insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe)
    values (v_z ->> 'tun', v_z ->> 'ablauf_id', case when jsonb_typeof(v_z -> 'nr') = 'number' then (v_z ->> 'nr')::int end,
            v_z ->> 'anlass', v_z ->> 'quelle', case when jsonb_typeof(v_z -> 'draht_id') = 'string' then v_z ->> 'draht_id' end,
            (v_z ->> 'stufe')::int)
    on conflict do nothing;
    get diagnostics v_n = row_count;
    if v_n > 0 then v_neu := v_neu + 1; else v_da := v_da + 1; end if;
  end loop;
  update public.tagesbericht_netz_uhr
     set glocken_bis = greatest(coalesce(glocken_bis, p_bis), p_bis), letzter_lauf = now(), letzter_grund = 'gelaufen',
         letzte_zaehler = jsonb_build_object('neu', v_neu, 'schon_da', v_da, 'ungueltig', v_ungueltig)
                          || case when jsonb_typeof(p_zaehler) = 'object' then
                               (select coalesce(jsonb_object_agg(k.key, k.value), '{}'::jsonb) from jsonb_each(p_zaehler) k
                                 where jsonb_typeof(k.value) in ('number', 'boolean') and k.key ~ '^[a-z_]{1,30}$')
                             else '{}'::jsonb end
   where id = 1;
  return jsonb_build_object('neu', v_neu, 'schon_da', v_da, 'ungueltig', v_ungueltig);
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_schreiben(jsonb, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_vorschlaege_schreiben(jsonb, timestamptz, jsonb) to service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_vorschlaege_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
begin
  if not public.tagesbericht_netz_an() then
    raise exception 'Das Netz ist ausgeschaltet' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'tun', v.tun, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                     'anlass', v.anlass, 'quelle', v.quelle, 'draht_id', v.draht_id, 'stufe', v.stufe, 'erstellt_am', v.erstellt_am)
                     order by v.erstellt_am desc, v.id)
                     from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'), '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_lesen() from public, anon;
grant execute on function public.tagesbericht_netz_vorschlaege_lesen() to authenticated, service_role;

-- ⑦ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_vorschlag_entscheiden(p_id uuid, p_stand text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_alt public.tagesbericht_netz_vorschlaege;
begin
  if v_konto <> 'leitung' then
    raise exception 'Keine Berechtigung — über Vorschläge des Netzes entscheidet die Geschäftsführung' using errcode = '42501';
  end if;
  if not public.tagesbericht_netz_an() then
    raise exception 'Das Netz ist ausgeschaltet' using errcode = '42501';
  end if;
  if p_stand is null or p_stand not in ('angenommen', 'verworfen') then
    raise exception 'Entscheidung ungültig (angenommen, verworfen)' using errcode = '22023';
  end if;
  select * into v_alt from public.tagesbericht_netz_vorschlaege v where v.id = p_id for update;
  if not found then
    raise exception 'Vorschlag unbekannt' using errcode = '22023';
  end if;
  if v_alt.stand = p_stand then   -- rejeu identique
    return jsonb_build_object('id', v_alt.id, 'stand', v_alt.stand);
  end if;
  if v_alt.stand <> 'offen' then
    raise exception 'Vorschlag schon entschieden' using errcode = '22023';
  end if;
  update public.tagesbericht_netz_vorschlaege v
     set stand = p_stand, entschieden_am = now(), entschieden_von = auth.uid()
   where v.id = p_id;
  return jsonb_build_object('id', p_id, 'stand', p_stand);
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlag_entscheiden(uuid, text) from public, anon;
grant execute on function public.tagesbericht_netz_vorschlag_entscheiden(uuid, text) to authenticated, service_role;

-- ⑧ ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_ticken()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.tagesbericht_netz_uhr;
  v_schluessel text;
  v_anfrage bigint;
  v_faellig boolean;
begin
  if not public.tagesbericht_netz_an() then
    return 'aus';
  end if;
  select * into u from public.tagesbericht_netz_uhr where id = 1 for update;
  -- rien à faire ⇒ aucun appel (condition g) : aucune Glocke depuis le curseur, aucun dossier changé, calendrier déjà
  -- passé aujourd'hui (Berlin)
  v_faellig := u.letzter_lauf is null
    or (u.letzter_lauf at time zone 'Europe/Berlin')::date < public.tagesbericht_heute()
    or exists (select 1 from public.notifications n where n.created_at > coalesce(u.glocken_bis, '-infinity'::timestamptz))
    or exists (select 1 from public.app_state a where a.key = 'state:ketten' and a.updated_at > u.letzter_lauf);
  if not v_faellig then
    update public.tagesbericht_netz_uhr set letzter_grund = 'nichts' where id = 1;
    return 'nichts';
  end if;
  -- un seul appel en vol
  if u.letzter_aufruf is not null and u.letzter_aufruf > now() - interval '10 minutes'
     and (u.letzter_lauf is null or u.letzter_lauf < u.letzter_aufruf) then
    return 'laeuft';
  end if;
  if u.edge_url is null then
    update public.tagesbericht_netz_uhr set letzter_grund = 'url_fehlt' where id = 1;
    return 'url_fehlt';
  end if;
  if to_regprocedure('net.http_post(text,jsonb,jsonb,jsonb,integer)') is null then
    update public.tagesbericht_netz_uhr set letzter_grund = 'pg_net_fehlt' where id = 1;
    return 'pg_net_fehlt';
  end if;
  if to_regclass('vault.decrypted_secrets') is not null then
    execute 'select s.decrypted_secret from vault.decrypted_secrets s where s.name = $1' into v_schluessel
      using 'netz_vorschlaege_schluessel';
  end if;
  if v_schluessel is null then
    update public.tagesbericht_netz_uhr set letzter_grund = 'schluessel_fehlt' where id = 1;
    return 'schluessel_fehlt';
  end if;
  execute 'select net.http_post(url := $1, body := $2, headers := $3, timeout_milliseconds := $4)'
    into v_anfrage
    using u.edge_url, '{}'::jsonb,
          jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || v_schluessel),
          60000;
  update public.tagesbericht_netz_uhr set letzter_aufruf = now(), letzter_grund = 'aufgerufen' where id = 1;
  return 'aufgerufen';
end;
$$;
revoke all on function public.tagesbericht_netz_ticken() from public, anon, authenticated, service_role;
