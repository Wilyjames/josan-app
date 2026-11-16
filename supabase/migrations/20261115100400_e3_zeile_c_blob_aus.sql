-- =============================================================================
-- RENUMÉROTÉE 15.11.2026 (A.mig, décision M4 20nz) : ex-20261113433660, jamais posée sous ce numéro. Elle passe
--   APRÈS 20261115100300 (porte des lignes directe, en prod 13:45:56Z), qui refait kv_zeilen_lesen avec l'ancre 2
--   (« grund := 'abweichung'; return next; continue; ») DEUX fois : la greffe de kv_zeilen_lesen accepte 1 ou 2
--   occurrences de l'ancre 2 (l'ancre 1 reste unique) et les greffe toutes. Ordre du dépôt = ordre de pose : un rejeu
--   à neuf n'efface plus la greffe E3. Le marqueur « 433660 E3 » des corps est gardé tel quel (repère des bancs).
--   Suivent : 20261115100410 (ex-433670) et 20261115100420 (ex-433860). Banc : t42-sql/e3-blob-aus ⑤ ⑥.
-- 20261113433660 · E3 (A.mig, 14.11.2026, train 42) — ZEILE-C « BLOB AUS » je domaine KERN, INERTE.
-- Reprise de 20261101570100_zeile_c_blob_aus + 20261101570150_zeile_c_blob_aus_delta (branche
-- feat/r3638-zeile-c @e66c82e88d, jamais posées), réunies en UN fichier (corps finaux du DELTA), sur les
-- corps EN VIGUEUR. Inhaber (laut Auftrag 01.11) : « plus rien ds les block ».
-- =============================================================================
-- CONSTAT : le KERN (565000/565100, 570000) tient les domaines déclarés dans kv_zeilen_domaenen en LIGNES
--   (kv_zeilen + kv_zeilen_form), mais app_state.value reste le Stand de référence. ZEILE-C ajoute, par
--   domaine, une MARQUE « Blob aus » : le blob est gelé (sauvegarde), le Stand vit dans les lignes.
--   Les corps visés ont évolué depuis le 01.11 :
--     · kv_zeilen_form_trg (dernier corps 20261103176000 : LOT B dokumente, PERF incrémentale) ;
--     · kv_zeilen_lesen et le Abdruck (20261103120910 : kv_zeilen_abdruck_wie, forme v2 ou md5 d'avant) ;
--     · schreib_zeile_an (20261031161100), lies_zeile_an (20261101570000), kv_zeilen_setzen (20261101565000 v2i)
--       sont identiques à la base de la source.
--   La source remplaçait ces corps en entier : ICI ce sont des GREFFES (ancre unique ; ≠ 1 → exception ;
--   fonction ou ancre absente → NOTICE ; marqueur « 433660 E3 ») ; et kv_zeilen_wert / kv_zeilen_wert_intern
--   utilisent kv_zeilen_abdruck_wie (sinon toute forme v2 se lirait « abweichung »).
--   ÉCART À LA SOURCE (voulu) : la collision du déclencheur porte PT409 et non 40001 (règle ZUG5-KOLLISION,
--   20261103171100 : 40001 fait rejouer PostgREST sans fin).
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée ; aucun droit retiré ; aucun GRANT client neuf) :
--   ① table public.kv_blob_aus (id, domaene, gesetzt_am, paritaet, aufgehoben_am, aufgehoben_von ; index unique des marques
--     OUVERTES par domaine — v2 SANS DELETE, M4 13:18Z), VIDE, RLS sans policy, revoke public/anon/
--     authenticated ; tabellen_klassen (system). public.kv_blob_aus_an(d) = la marque existe.
--   ② GREFFES : schreib_zeile_an(d) et lies_zeile_an(d) sont vrais aussi quand la marque existe (retirer un
--     interrupteur ne retombe jamais sur le blob gelé).
--   ③ fonctions NEUVES, PROPRIÉTAIRE SEUL (revoke public, anon, authenticated, service_role) :
--     kv_blob_aus_setzen(d) (la garde : read_from["<d>:blob"]="aus", schreib_zeile.<d>="ein", lies_zeile.<d>="ein",
--     aucun Hindernis, parités 0 — sinon {ok:false, grund} et AUCUNE marque), kv_blob_aus_zurueck(d) (répare,
--     rend le blob depuis les lignes, LÈVE la marque par UPDATE aufgehoben_am + auteur + log_event, jamais de DELETE),
--     kv_blob_aus_reparieren(d), kv_zeilen_wert_intern(key),
--     kv_blob_aus_form_aus_zeilen(...). kv_blob_aus_hindernis(d) : version N2 (570150), posée SEULEMENT si absente
--     (un rejeu après 433670 ne la remet pas) ; 433670 la remplace.
--     kv_zeilen_wert(key) : Stand depuis les lignes + forme, sous app_state_lesbar (revoke public, anon ;
--     authenticated, service_role comme la source — appelée par kv_zeilen_setzen, INVOKER).
--   ④ public.kv_blob_aus_trg() + trg_99y_kv_blob_aus (BEFORE INSERT OR UPDATE sur public.app_state, après les
--     gardes BEFORE et AVANT le Stempel trg_99z_app_state_stempel (426000), qui reste le dernier BEFORE pour voir la
--     valeur finale ; nom changé le 16.11 (M4 4jox), jamais posé sous l'ancien) : sans marque → « return new » dès « not exists (select 1 from kv_blob_aus) ». Avec marque : une
--     écriture à côté de la porte n'agit que comme DELTA contre le blob gelé (collision → PT409, rien écrit),
--     la forme suit, app_state.value reste gelé. Puis dokumente_probe_wachen_angleichen() (jumeau probe_*).
--   ⑤ GREFFES : kv_zeilen_form_trg se tait si la marque existe (④ mène la forme) ; kv_zeilen_lesen rend
--     quelle = 'fehler' (jamais le blob gelé) pour « form » / « abweichung » si la marque existe ;
--     kv_zeilen_setzen : avec marque, v_alt = kv_zeilen_wert (le CAS par ligne compare aux lignes), Lücke →
--     55000 rien écrit, « basis » jamais le texte gelé.
-- INTERRUPTEUR : la MARQUE elle-même (table kv_blob_aus). Elle n'est posée QUE par kv_blob_aus_setzen
--   (propriétaire seul) ET seulement si read_from["<d>:blob"] = "aus" + schreib_zeile/lies_zeile = "ein" +
--   433670 libère le domaine. Aujourd'hui : table vide, aucune clé « :blob » → chaque greffe est un « or false »
--   ou un « if false », le déclencheur rend new à la première ligne. Ligne pour ligne, rien ne change.
--   COÛT sous AUS : un « exists » sur une table vide par écriture app_state ; une lecture par clé primaire
--   dans schreib_zeile_an / lies_zeile_an.
-- ALLUMAGE (A seul, par domaine, staging d'abord) : poser les trois clés, puis (propriétaire)
--   select public.kv_blob_aus_setzen('<d>'); — rendu {ok:true} ou la raison.
-- ROLLBACK : par domaine marqué : select public.kv_blob_aus_zurueck('<d>'); puis
--   drop trigger if exists trg_99y_kv_blob_aus on public.app_state ; select public.dokumente_probe_wachen_angleichen();
--   rejouer 20261031161100 (schreib_zeile_an), 20261101570000 (lies_zeile_an), 20261103176000 (kv_zeilen_form_trg),
--   20261103120910 (kv_zeilen_lesen), 20261101565000 (kv_zeilen_setzen) ;
--   drop function if exists public.kv_blob_aus_zurueck(text), public.kv_blob_aus_reparieren(text),
--     public.kv_blob_aus_setzen(text), public.kv_blob_aus_hindernis(text), public.kv_blob_aus_trg(),
--     public.kv_blob_aus_form_aus_zeilen(text, text, public.kv_zeilen_domaenen, jsonb),
--     public.kv_zeilen_wert_intern(text), public.kv_zeilen_wert(text), public.kv_blob_aus_an(text) ;
--   (la table kv_blob_aus reste : elle garde la trace des marques posées et levées.)
-- BANC : src/__tests__/t42-sql/e3-blob-aus-pglite.test.js.
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.kv_blob_aus (
  id             bigint generated always as identity primary key,
  domaene        text not null,
  gesetzt_am     timestamptz not null default now(),
  paritaet       jsonb,
  aufgehoben_am  timestamptz,
  aufgehoben_von uuid
);
-- v2 SANS DELETE (décision M4 13:18Z) : une marque n'est jamais supprimée ; le retour la LÈVE (aufgehoben_am).
-- Une seule marque OUVERTE par domaine ; seules les marques « aufgehoben_am is null » comptent.
create unique index if not exists kv_blob_aus_offen on public.kv_blob_aus (domaene) where aufgehoben_am is null;
comment on table public.kv_blob_aus is
  'E3 433660 (ZEILE-C, 01.11.2026) : Marke Blob aus je KERN-Domaene (nur ueber kv_blob_aus_setzen / kv_blob_aus_zurueck, Eigentuemer).';
alter table public.kv_blob_aus enable row level security;
revoke all on table public.kv_blob_aus from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kv_blob_aus', 'system',
  'E3 433660 (ZEILE-C) : Marke Blob aus je KERN-Domaene ; gesetzt nur durch die Wache kv_blob_aus_setzen, entfernt nur durch kv_blob_aus_zurueck (stellt den Blob aus den Zeilen her).',
  null)
on conflict (tabelle) do nothing;

create or replace function public.kv_blob_aus_an(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.kv_blob_aus b where b.domaene = p_domaene and b.aufgehoben_am is null);
$$;
revoke all on function public.kv_blob_aus_an(text) from public, anon;
grant execute on function public.kv_blob_aus_an(text) to authenticated, service_role;

-- ② GREFFES schreib_zeile_an / lies_zeile_an ----------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.schreib_zeile_an(text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$from public.app_config c where c.key = 'read_from'), false);$a$;
  v_neu text := $n$from public.app_config c where c.key = 'read_from'), false)
      or exists (select 1 from public.kv_blob_aus b where b.domaene = p_domaene and b.aufgehoben_am is null /* 433660 E3 */);$n$;
  v_n int;
begin
  if v_def is null then raise notice '433660 : schreib_zeile_an absente — rien greffé'; return; end if;
  if position('433660 E3' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433660 : ancre de schreib_zeile_an absente dans ce monde — rien greffé'; return; end if;
  if v_n <> 1 then raise exception '433660 : ancre de schreib_zeile_an trouvée % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.lies_zeile_an(text)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$and public.schreib_zeile_an(p_domaene);$a$;
  v_neu text := $n$and public.schreib_zeile_an(p_domaene)
     or exists (select 1 from public.kv_blob_aus b where b.domaene = p_domaene and b.aufgehoben_am is null /* 433660 E3 */);$n$;
  v_n int;
begin
  if v_def is null then raise notice '433660 : lies_zeile_an absente — rien greffé'; return; end if;
  if position('433660 E3' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433660 : ancre de lies_zeile_an absente dans ce monde — rien greffé'; return; end if;
  if v_n <> 1 then raise exception '433660 : ancre de lies_zeile_an trouvée % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

-- ③ ---------------------------------------------------------------------------
create or replace function public.kv_zeilen_wert(p_key text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  f     public.kv_zeilen_form;
  v_ver bigint;
  v_z   jsonb;
begin
  if not public.app_state_lesbar(p_key) then return null; end if;
  v_dom := public.kv_zeilen_domaene(p_key);
  if v_dom.domaene is null then return null; end if;
  select s.version into v_ver from public.app_state s where s.key = p_key;
  select * into f from public.kv_zeilen_form x where x.schluessel = p_key;
  if f.schluessel is null or f.kv_version is distinct from v_ver then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
    from public.kv_zeilen z where z.schluessel = p_key and z.daten is not null;
  if public.kv_zeilen_abdruck_wie(v_z, f.form ->> 'h') is distinct from (f.form ->> 'h') then return null; end if;   -- 433660 : Abdruck de 120910
  return public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text;
end;
$$;
revoke all on function public.kv_zeilen_wert(text) from public, anon;
grant execute on function public.kv_zeilen_wert(text) to authenticated, service_role;

create or replace function public.kv_zeilen_wert_intern(p_key text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  f     public.kv_zeilen_form;
  v_ver bigint;
  v_z   jsonb;
begin
  v_dom := public.kv_zeilen_domaene(p_key);
  if v_dom.domaene is null then return null; end if;
  select s.version into v_ver from public.app_state s where s.key = p_key;
  select * into f from public.kv_zeilen_form x where x.schluessel = p_key;
  if f.schluessel is null or f.kv_version is distinct from v_ver then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
    from public.kv_zeilen z where z.schluessel = p_key and z.daten is not null;
  if public.kv_zeilen_abdruck_wie(v_z, f.form ->> 'h') is distinct from (f.form ->> 'h') then return null; end if;
  return public.kvl_zusammensetzen(v_dom.spec, v_z, true, f.form)::text;
end;
$$;
revoke all on function public.kv_zeilen_wert_intern(text) from public, anon, authenticated, service_role;

-- La forme d'une clé depuis ses LIGNES : ordre `o` et reste `r` de p_basis, entrées de kv_zeilen.
create or replace function public.kv_blob_aus_form_aus_zeilen(p_key text, p_unused text, p_dom public.kv_zeilen_domaenen, p_basis jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_z jsonb;
  v_l text;
begin
  select coalesce(jsonb_agg(jsonb_build_object('t', z.teil, 'i', z.eintrag_id, 'd', z.daten)), '[]'::jsonb) into v_z
    from public.kv_zeilen z where z.schluessel = p_key and z.daten is not null;
  v_l := public.kvl_zusammensetzen(p_dom.spec, v_z, true, (coalesce(p_basis, '{}'::jsonb) - 'h' - 'n' - 'w'))::text;
  return public.kv_zeilen_form_bauen(p_key, v_l, p_dom);
end;
$$;
revoke all on function public.kv_blob_aus_form_aus_zeilen(text, text, public.kv_zeilen_domaenen, jsonb) from public, anon, authenticated, service_role;

-- Hindernis, version N2 (570150) ; 433670 pose la liste de libération (570200 ①).
-- Posée SEULEMENT si absente : un rejeu de ce fichier après 433670 ne remet pas la version N2.
do $hd$
begin
  if to_regprocedure('public.kv_blob_aus_hindernis(text)') is not null then return; end if;
  execute $fn$
create or replace function public.kv_blob_aus_hindernis(p_domaene text)
returns text
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  v_k   text;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then return 'nicht angemeldet'; end if;
  if v_dom.tuer is not null then return 'eigene Tuer ' || v_dom.tuer || ' (schreibt den Blob selbst)'; end if;
  if coalesce((select c.value ->> ('kvs:' || p_domaene) from public.app_config c where c.key = 'read_from'), 'kv') in ('dual', 'tables') then
    return 'W4-Lesung read_from[kvs:' || p_domaene || '] = dual/tables liest den eingefrorenen Spiegel — erst auf kv stellen';   -- R72 N2
  end if;
  case p_domaene
    when 'fuelreq' then return 'Write-Skew-Teile nur im Blob (20261031190300) ; MA-Part wird serverseitig in den Blob gemischt ; Doppelbeleg-Sperre (20261027120000) liest den Blob';
    when 'tankbelegzuordnung' then return 'W4-Schreibwachen vergleichen OLD/NEW.value je Eintrag (20261027035900, 20261027050000)';
    when 'ln' then return 'MA-Projektion aus dem Blob (r32 Feldprojektion, r35) ; Listen-Wache (ext19) vergleicht alt/neu im Blob';
    when 'chat' then return 'chat_faden_bilanz (ext32) liest chat:konv:* serverseitig ; MA-Projektion (c1b) ; Praefix-Lesung des Clients aus app_state';
    else null;
  end case;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%' and public.app_state_hat_eigen(a.key) limit 1;
  if v_k is not null then return 'Teilsicht : ' || v_k || ' hat eine Projektion des Mitarbeiters aus dem Blob (app_state_eigen_lesen)'; end if;
  select a.key into v_k from public.app_state a
   where a.key ~ v_dom.muster and a.key not like 'demo:%' and public.kv_eintrag_spec(a.key) is not null limit 1;
  if v_k is not null then return 'CAS je Eintrag : kv_eintraege_setzen mischt ' || v_k || ' im Blob'; end if;
  return null;
end;
$$
$fn$;
  revoke all on function public.kv_blob_aus_hindernis(text) from public, anon, authenticated;
end
$hd$;

create or replace function public.kv_blob_aus_setzen(p_domaene text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_rf  jsonb := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  v_h   text;
  v_p   jsonb;
  v_lp  jsonb;
begin
  if public.kv_blob_aus_an(p_domaene) then return jsonb_build_object('ok', true, 'domaene', p_domaene, 'schon', true); end if;
  if coalesce(v_rf ->> (p_domaene || ':blob'), '') <> 'aus' or coalesce(v_rf ->> ('schreib_zeile.' || p_domaene), '') <> 'ein'
     or coalesce(v_rf ->> ('lies_zeile.' || p_domaene), '') <> 'ein' then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'schalter',
      'brauche', jsonb_build_array(p_domaene || ':blob=aus', 'schreib_zeile.' || p_domaene || '=ein', 'lies_zeile.' || p_domaene || '=ein'));
  end if;
  v_h := public.kv_blob_aus_hindernis(p_domaene);
  if v_h is not null then return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'hindernis', 'hindernis', v_h); end if;
  v_p := public.kv_zeilen_paritaet(p_domaene);
  if coalesce((v_p ->> 'abweichend')::int, 1) <> 0 or coalesce((v_p ->> 'fehlen_in_zeilen')::int, 1) <> 0 then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'paritaet', 'paritaet', v_p);
  end if;
  perform public.kv_zeilen_form_rueckfuellen(p_domaene);
  v_lp := public.kv_zeilen_lese_paritaet(p_domaene);
  if coalesce((v_lp ->> 'abweichend')::int, 1) <> 0 or coalesce((v_lp ->> 'form_fehlt')::int, 1) <> 0
     or coalesce((v_lp ->> 'unlesbar')::int, 1) <> 0 then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'paritaet', 'lese_paritaet', v_lp);
  end if;
  insert into public.kv_blob_aus (domaene, gesetzt_am, paritaet)
  values (p_domaene, now(), jsonb_build_object('zeilen', v_p, 'lesen', v_lp)) on conflict (domaene) where aufgehoben_am is null do nothing;
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'paritaet', v_p, 'lese_paritaet', v_lp);
end;
$$;
revoke all on function public.kv_blob_aus_setzen(text) from public, anon, authenticated, service_role;

create or replace function public.kv_blob_aus_reparieren(p_domaene text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  z     record;
  v_fc  jsonb;
  v_n   int := 0;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found then return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'nicht_angemeldet'); end if;
  for z in select a.key, a.value, a.version from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    if public.kv_zeilen_wert_intern(z.key) is not null then continue; end if;
    select x.form into v_fc from public.kv_zeilen_form x where x.schluessel = z.key;
    -- ordre/reste : la forme d'avant, sinon le blob gelé ; entrées : les lignes présentes. Rien n'est effacé.
    if v_fc is null then v_fc := public.kv_zeilen_form_bauen(z.key, z.value, v_dom); end if;
    insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (z.key, v_dom.domaene, z.version, public.kv_blob_aus_form_aus_zeilen(z.key, null, v_dom, v_fc), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'repariert', v_n);
end;
$$;
revoke all on function public.kv_blob_aus_reparieren(text) from public, anon, authenticated, service_role;

create or replace function public.kv_blob_aus_zurueck(p_domaene text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom public.kv_zeilen_domaenen;
  z     record;
  v_w   text;
  v_n   int := 0;
  v_l   int := 0;
  v_rep jsonb;
  v_werte jsonb := '{}'::jsonb;
begin
  select * into v_dom from public.kv_zeilen_domaenen d where d.domaene = p_domaene;
  if not found or not public.kv_blob_aus_an(p_domaene) then
    return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'keine_marke');
  end if;
  v_rep := public.kv_blob_aus_reparieren(p_domaene);
  for z in select a.key from public.app_state a where a.key ~ v_dom.muster and a.key not like 'demo:%' loop
    v_w := public.kv_zeilen_wert_intern(z.key);
    if v_w is null then v_l := v_l + 1; else v_werte := v_werte || jsonb_build_object(z.key, v_w); end if;
  end loop;
  if v_l > 0 then return jsonb_build_object('ok', false, 'domaene', p_domaene, 'grund', 'luecke', 'schluessel_mit_luecke', v_l); end if;
  -- la marque est LEVÉE, jamais supprimée (v2, M4 13:18Z) : auteur, heure, journal ; le blob reprend le Stand des lignes
  update public.kv_blob_aus set aufgehoben_am = now(), aufgehoben_von = auth.uid()
   where domaene = p_domaene and aufgehoben_am is null;
  perform public.log_event('kv.blob_aus.aufgehoben', 'kv_blob_aus', null,
    jsonb_build_object('domaene', p_domaene, 'von', auth.uid()));
  for z in select e.key, e.value from jsonb_each_text(v_werte) e loop
    update public.app_state set value = z.value, version = version + 1, updated_at = now() where key = z.key;
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', true, 'domaene', p_domaene, 'zurueck', v_n, 'repariert', v_rep -> 'repariert');
end;
$$;
revoke all on function public.kv_blob_aus_zurueck(text) from public, anon, authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.kv_blob_aus_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dom   public.kv_zeilen_domaenen;
  v_alt   text;
  e       record;
  v_cur   jsonb;
  v_fn    jsonb;
  v_fo    jsonb;
  v_fc    jsonb;
  v_r     jsonb;
  k       text;
begin
  -- 433660 E3 : sans marque (aujourd'hui), rien
  if new.key like 'demo:%' or not exists (select 1 from public.kv_blob_aus where aufgehoben_am is null) then return new; end if;
  v_dom := public.kv_zeilen_domaene(new.key);
  if v_dom.domaene is null or not public.kv_blob_aus_an(v_dom.domaene) then return new; end if;
  v_alt := case when tg_op = 'UPDATE' then old.value end;
  if new.value is null then
    if tg_op = 'UPDATE' then new.value := old.value; end if;
    return new;
  end if;
  if coalesce(current_setting('josan.kv_zeilen_tuer_aktiv', true), '') = txid_current()::text then
    -- la porte : la valeur envoyée EST le Stand (bâti depuis les lignes) ; elle inscrit ses lignes elle-même
    insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (new.key, v_dom.domaene, new.version, public.kv_zeilen_form_bauen(new.key, new.value, v_dom), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
  else
    -- à côté de la porte : seulement le DELTA contre le blob gelé que l'écrivain a lu
    for e in
      select coalesce(n.teil, o.teil) as teil, coalesce(n.eintrag_id, o.eintrag_id) as eid,
             nullif(n.daten, 'null'::jsonb) as nd, nullif(o.daten, 'null'::jsonb) as od
        from public.kv_zeilen_eintraege(new.value, v_dom.spec) n
        full join public.kv_zeilen_eintraege(v_alt, v_dom.spec) o on o.teil = n.teil and o.eintrag_id = n.eintrag_id
    loop
      if e.nd is not distinct from e.od then continue; end if;
      select z.daten into v_cur from public.kv_zeilen z where z.schluessel = new.key and z.teil = e.teil and z.eintrag_id = e.eid;
      if not found then v_cur := null; end if;
      if v_cur is not distinct from e.nd then continue; end if;
      if v_cur is distinct from e.od then
        -- 433660 : PT409 (HTTP 409), jamais 40001 (ZUG5-KOLLISION, 20261103171100)
        raise exception 'Kollision (Blob aus) : % — Eintrag % wurde seit dem Einfrieren geaendert, nichts wurde ueberschrieben', new.key, e.eid
          using errcode = 'PT409';
      end if;
      insert into public.kv_zeilen as kz (schluessel, teil, eintrag_id, domaene, daten, version, geaendert_am, geaendert_von, geste)
      values (new.key, e.teil, e.eid, v_dom.domaene, e.nd, 1, now(), auth.uid(), null)
      on conflict (schluessel, teil, eintrag_id) do update
        set daten = excluded.daten, version = kz.version + 1, geaendert_am = now(), geaendert_von = auth.uid(), geste = null,
            domaene = excluded.domaene;
    end loop;
    v_fn := public.kv_zeilen_form_bauen(new.key, new.value, v_dom);
    v_fo := case when v_alt is null then '{}'::jsonb else public.kv_zeilen_form_bauen(new.key, v_alt, v_dom) end;
    select x.form into v_fc from public.kv_zeilen_form x where x.schluessel = new.key;
    v_r := coalesce(v_fc -> 'r', '{}'::jsonb);
    for k in select distinct t.k from (select jsonb_object_keys(coalesce(v_fn -> 'r', '{}'::jsonb)) k
                                        union select jsonb_object_keys(coalesce(v_fo -> 'r', '{}'::jsonb))) t loop
      if (v_fn -> 'r' -> k) is distinct from (v_fo -> 'r' -> k) then
        v_r := case when v_fn -> 'r' ? k then v_r || jsonb_build_object(k, v_fn -> 'r' -> k) else v_r - k end;
      end if;
    end loop;
    insert into public.kv_zeilen_form as f (schluessel, domaene, kv_version, form, updated_at)
    values (new.key, v_dom.domaene, new.version,
            public.kv_blob_aus_form_aus_zeilen(new.key, null, v_dom, jsonb_build_object('o', coalesce(v_fn -> 'o', '{}'::jsonb), 'r', v_r)), now())
    on conflict (schluessel) do update
      set domaene = excluded.domaene, kv_version = excluded.kv_version, form = excluded.form, updated_at = now();
  end if;
  -- le blob reste la sauvegarde gelée
  if tg_op = 'UPDATE' then
    new.value := old.value;
  else
    new.value := case when (v_dom.spec -> 0 ->> 'form') = 'liste' and jsonb_array_length(coalesce(v_dom.spec -> 0 -> 'pfad', '[]'::jsonb)) = 0 then '[]' else '{}' end;
  end if;
  return new;
end;
$$;
revoke all on function public.kv_blob_aus_trg() from public, anon, authenticated;
drop trigger if exists trg_99y_kv_blob_aus on public.app_state;
create trigger trg_99y_kv_blob_aus before insert or update on public.app_state
  for each row execute function public.kv_blob_aus_trg();
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;

-- ⑤ GREFFES kv_zeilen_form_trg / kv_zeilen_lesen / kv_zeilen_setzen ---------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.kv_zeilen_form_trg()');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$if v_dom.domaene is null or not public.lies_zeile_an(v_dom.domaene) then return null; end if;$a$;
  v_neu text := $n$if v_dom.domaene is null or not public.lies_zeile_an(v_dom.domaene) then return null; end if;
  if public.kv_blob_aus_an(v_dom.domaene) then return null; end if;   /* 433660 E3 : Blob aus, trg_99y_kv_blob_aus mène la forme */$n$;
  v_n int;
begin
  if v_def is null then raise notice '433660 : kv_zeilen_form_trg absente — rien greffé'; return; end if;
  if position('433660 E3' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433660 : ancre de kv_zeilen_form_trg absente dans ce monde — rien greffé'; return; end if;
  if v_n <> 1 then raise exception '433660 : ancre de kv_zeilen_form_trg trouvée % fois (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.kv_zeilen_lesen(text[])');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_paare text[][] := array[
    array[$a$grund := 'form'; return next; continue;$a$,
          $n$grund := 'form'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if; /* 433660 E3 */ return next; continue;$n$],
    array[$a$grund := 'abweichung'; return next; continue;$a$,
          $n$grund := 'abweichung'; if public.kv_blob_aus_an(v_dom.domaene) then quelle := 'fehler'; end if; return next; continue;$n$]];
  i int;
  v_n int;
begin
  if v_def is null then raise notice '433660 : kv_zeilen_lesen absente — rien greffé'; return; end if;
  if position('433660 E3' in v_def) > 0 then return; end if;
  for i in 1 .. array_length(v_paare, 1) loop
    v_n := (length(v_def) - length(replace(v_def, v_paare[i][1], ''))) / length(v_paare[i][1]);
    if v_n = 0 then raise notice '433660 : ancre % de kv_zeilen_lesen absente dans ce monde — rien greffé', i; return; end if;
    -- 100400 (15.11, M4 20nz) : 20261115100300 (en prod) porte l'ancre 2 DEUX fois (chemin direct + ancien) ; replace() greffe les deux
    if v_n <> 1 and not (i = 2 and v_n = 2) then raise exception '433660 : ancre % de kv_zeilen_lesen trouvée % fois (attendu : 1, ou 2 pour l''ancre 2)', i, v_n using errcode = 'P0001'; end if;
  end loop;
  for i in 1 .. array_length(v_paare, 1) loop
    v_def := replace(v_def, v_paare[i][1], v_paare[i][2]);
  end loop;
  execute v_def;
end
$do$;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.kv_zeilen_setzen(text,jsonb,jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_paare text[][] := array[
    array[$a$  v_wv    bigint;$a$,
          $n$  v_wv    bigint;
  v_aus   boolean := false;   -- 433660 E3 (Blob aus) : der Wert der Domäne lebt in den Zeilen$n$],
    array[$a$  v_neu := coalesce(v_alt, case when$a$,
          $n$  -- ZEILE-C (Blob aus) : der eingefrorene Blob ist NICHT der Stand ; der CAS je Zeile läuft gegen die Zeilen.
  v_aus := public.kv_blob_aus_an(v_dom.domaene);
  if v_aus then
    v_alt := public.kv_zeilen_wert(p_key);
    if v_alt is null then
      raise exception 'kv_zeilen_setzen : Zeilen von % unvollstaendig (Blob aus) — nichts geschrieben', p_key using errcode = '55000';
    end if;
  end if;
  v_neu := coalesce(v_alt, case when$n$],
    array[$a$'basis', case when v_gesp is distinct from v_neu then v_gesp end$a$,
          $n$'basis', case when not v_aus and v_gesp is distinct from v_neu then v_gesp end$n$]];
  i int;
  v_n int;
begin
  if v_def is null then raise notice '433660 : kv_zeilen_setzen absente — rien greffé'; return; end if;
  if position('433660 E3' in v_def) > 0 then return; end if;
  for i in 1 .. array_length(v_paare, 1) loop
    v_n := (length(v_def) - length(replace(v_def, v_paare[i][1], ''))) / length(v_paare[i][1]);
    if v_n = 0 then raise notice '433660 : ancre % de kv_zeilen_setzen absente dans ce monde — rien greffé', i; return; end if;
    if v_n <> 1 then raise exception '433660 : ancre % de kv_zeilen_setzen trouvée % fois (attendu : 1)', i, v_n using errcode = 'P0001'; end if;
  end loop;
  for i in 1 .. array_length(v_paare, 1) loop
    v_def := replace(v_def, v_paare[i][1], v_paare[i][2]);
  end loop;
  execute v_def;
end
$do$;
