-- =============================================================================
-- M1.ba-02 · 12.11.2026 — S-CHANTIER dat-05 (C24) : LE PRÉ-FILTRE DES JUGES DE FICHIERS NE
-- DÉCOMPRESSE PLUS LE TABLEAU segmente À CHAQUE CLÉ. Numéro : M1 (NUMEROS.md, 2e réserve).
-- Plan OUI d'A.mig (bus …bh3g, réponse à …083s) : (1) le DIFF ; (2) segmente GARDÉ ;
-- (3) nouvel objet + create or replace des 3 fonctions, PAS de greffe.
-- =============================================================================
-- CAUSE MESURÉE (…rzkb ; banc dat-dateien-perf, chemin réel) : app_state_datei_kommt_vor et
--  _kommt_vor_wert (421970) testent « p_id = any(s.segmente) ». segmente est UN tableau text[] par
--  blob (27 442 éléments, 108 Ko TOAST pour state:lohn à 3 000 entrées) : décompressé et parcouru à
--  CHAQUE appel. Le Mitarbeiter qui lit 60 empreintes paie 3,16 × quand les blobs passent de 9 Ko à
--  2,7 Mo (l'it du banc veut < 1,5).
-- QUOI (AUCUN verdict ne change, aucun droit, aucun interrupteur) :
--  ① Table DÉRIVÉE app_state_datei_segment (quelle, segment), primary key (quelle, segment),
--     FK vers app_state_datei_segmente(quelle) on delete cascade. Régime de 421970 : RLS on, aucune
--     policy, revoke à public, anon, authenticated ; tabellen_klassen 'system'.
--  ② app_state_datei_vorkommen_bauen(key) : create or replace, corps de 421970 MOT POUR MOT (segmente
--     reste écrit : parité, retour arrière), plus, à la fin, le DIFF de la table enfant pour cette
--     quelle, ENSEMBLISTE (except) : delete des segments disparus, insert des nouveaux ; une réécriture
--     identique ne touche aucune ligne et ne sonde aucune clé (mesuré en blocs, banc). GARDE (décision
--     M1 15:17Z) : si segmente n'a pas changé et que la table enfant de cette quelle est déjà remplie, le
--     diff est sauté (la réécriture identique, cas le plus fréquent, coûte presque comme aujourd'hui).
--     Lignes changées ailleurs : le declare (+ v_seg, v_alt) et la lecture de l'ancien segmente. Seule ligne changée ailleurs :
--     le declare reçoit v_seg text[].
--  ③ app_state_datei_kommt_vor et _kommt_vor_wert : create or replace, corps de 421970 MOT POUR MOT,
--     sauf « p_id = any(s.segmente) » qui devient « exists (select 1 from
--     public.app_state_datei_segment z where z.quelle = p_quelle and z.segment = p_id) » (recherche
--     de PK). La ligne de stand lue (version, am, laenge, echappements, json_ok) ne lit plus
--     segmente : rien n'est décompressé. Stand absent ou faux : null, comme aujourd'hui.
--  ④ Remplissage : vorkommen_bauen() sur les 12 clés (comme la fin de 421970).
--  Inchangés : grants (service_role), déclencheur trg_99 (c-eventlog INCHANGÉ), 421980 (les juges
--  greffés appellent toujours kommt_vor(text, text) et kommt_vor_wert(text, text)).
-- DONNÉES : aucune donnée utilisateur ; les seuls DELETE touchent la table DÉRIVÉE
--  app_state_datei_segment (reconstruisible par ④), jamais app_state.
-- SPERRE : create table ; create or replace function. Courte.
-- REJOUABLE : create table if not exists ; create or replace ; le remplissage est un diff (0 ligne
--  changée au rejeu).
-- ROLLBACK : rejouer les trois create or replace de 20261111421970 (vorkommen_bauen, kommt_vor,
--  kommt_vor_wert), puis drop table if exists public.app_state_datei_segment ; delete from
--  public.tabellen_klassen where tabelle = 'app_state_datei_segment'.
-- BANCS : src/__tests__/m2-s-chantier/datei-segment-zeilen-pglite.test.js (parité clé par clé,
--  fermeture, rejeu) ; dat-05 retourné dans dat-dateien-perf-pglite.test.js (mesure par buffers).
-- =============================================================================

create table if not exists public.app_state_datei_segment (
  quelle  text not null references public.app_state_datei_segmente (quelle) on delete cascade,
  segment text not null,
  primary key (quelle, segment)
);
comment on table public.app_state_datei_segment is
  'S-CHANTIER dat-05 12.11.2026 : les segments de app_state_datei_segmente.segmente, une ligne chacun (derivee, tenue par app_state_datei_vorkommen_bauen) ; lue par app_state_datei_kommt_vor / _wert par cle primaire.';
alter table public.app_state_datei_segment enable row level security;
revoke all on table public.app_state_datei_segment from public, anon, authenticated;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('app_state_datei_segment', 'system',
  'S-CHANTIER dat-05 12.11.2026 : Stuecke je Zustands-Blob, eine Zeile je Stueck, fuer die Datei-Richter (abgeleitet aus app_state_datei_segmente ; kein Recht fuer Clients).',
  null)
on conflict (tabelle) do nothing;

create or replace function public.app_state_datei_vorkommen_bauen(p_key text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare r record; v_ok boolean; v_seg text[]; v_alt text[];
begin
  select a.value, a.version, a.updated_at into r from public.app_state a where a.key = p_key;
  if not found or r.value is null then
    delete from public.app_state_datei_segmente where quelle = p_key;   -- abgeleitete Tafel
    return;
  end if;
  begin perform r.value::jsonb; v_ok := true;
  exception when others then v_ok := false; end;
  select s.segmente into v_alt from public.app_state_datei_segmente s where s.quelle = p_key;   -- 418600 : pour la garde
  -- jedes verschiedene Stück zwischen zwei " (≤ 200 Zeichen). Das erste Stück (vor dem ersten ")
  -- ist kein Inhalt ; das letzte (nach dem letzten ") hat kein Paar : harmlos, nur mehr Stücke.
  insert into public.app_state_datei_segmente (quelle, version, am, laenge, segmente, echappements, json_ok)
  values (p_key, r.version, r.updated_at, octet_length(r.value), coalesce((
    select array_agg(d.seg)
      from (select distinct s.seg from unnest(string_to_array(r.value, '"')) with ordinality s(seg, i)
             where s.i > 1 and length(s.seg) <= 200) d), '{}'),
    strpos(r.value, chr(92) || 'u') > 0 or strpos(r.value, chr(92) || '/') > 0,
    v_ok)
  on conflict (quelle) do update set version = excluded.version, am = excluded.am, laenge = excluded.laenge,
                                     segmente = excluded.segmente, echappements = excluded.echappements,
                                     json_ok = excluded.json_ok;
  -- 418600 (dat-05) : la table enfant suit, par DIFF ENSEMBLISTE (except, hachage) : seules les
  -- lignes des segments disparus ou nouveaux sont touchées ; aucune sonde de clé par segment.
  select s.segmente into v_seg from public.app_state_datei_segmente s where s.quelle = p_key;
  -- GARDE (décision M1 15:17Z) : segmente inchangé et table enfant déjà tenue → rien à faire
  if v_alt is not distinct from v_seg
     and exists (select 1 from public.app_state_datei_segment y where y.quelle = p_key) then return; end if;
  delete from public.app_state_datei_segment z
   using (select y.segment from public.app_state_datei_segment y where y.quelle = p_key
          except select u.seg from unnest(v_seg) u(seg)) weg(seg)
   where z.quelle = p_key and z.segment = weg.seg;
  insert into public.app_state_datei_segment (quelle, segment)
  select p_key, neu.seg
    from (select u.seg from unnest(v_seg) u(seg)
          except select y.segment from public.app_state_datei_segment y where y.quelle = p_key) neu(seg);
end;
$$;
revoke all on function public.app_state_datei_vorkommen_bauen(text) from public, anon, authenticated;

create or replace function public.app_state_datei_kommt_vor(p_quelle text, p_id text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_version bigint; v_am timestamptz; v_laenge bigint; v_wert_da boolean;
begin
  -- eine Id mit " oder länger als 200 : unbekannt → der Richter liest den Blob wie heute
  if p_id is null or length(p_id) > 200 or strpos(p_id, '"') > 0 then return null; end if;
  select a.version, a.updated_at, octet_length(a.value), a.value is not null
    into v_version, v_am, v_laenge, v_wert_da
    from public.app_state a where a.key = p_quelle;
  if not found or not v_wert_da then return false; end if;   -- heute : v_text null → strpos 0
  return (select exists (select 1 from public.app_state_datei_segment z where z.quelle = p_quelle and z.segment = p_id) from public.app_state_datei_segmente s
           where s.quelle = p_quelle and s.version is not distinct from v_version
             and s.am is not distinct from v_am and s.laenge = v_laenge);   -- kein passender Stand : null
end;
$$;
revoke all on function public.app_state_datei_kommt_vor(text, text) from public, anon, authenticated;
grant execute on function public.app_state_datei_kommt_vor(text, text) to service_role;

create or replace function public.app_state_datei_kommt_vor_wert(p_quelle text, p_id text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_version bigint; v_am timestamptz; v_laenge bigint; v_wert_da boolean;
begin
  -- eine Id, die in JSON maskiert würde (", \, Steuerzeichen) oder > 200 Zeichen : unbekannt
  if p_id is null or length(p_id) > 200 or p_id ~ '["\\\x01-\x1f]' then return null; end if;
  select a.version, a.updated_at, octet_length(a.value), a.value is not null
    into v_version, v_am, v_laenge, v_wert_da
    from public.app_state a where a.key = p_quelle;
  if not found or not v_wert_da then return false; end if;   -- heute : v_j null → keine Übereinstimmung
  return (select case when s.echappements is distinct from false or s.json_ok is distinct from true then null
                      else exists (select 1 from public.app_state_datei_segment z where z.quelle = p_quelle and z.segment = p_id) end
            from public.app_state_datei_segmente s
           where s.quelle = p_quelle and s.version is not distinct from v_version
             and s.am is not distinct from v_am and s.laenge = v_laenge);   -- kein passender Stand : null
end;
$$;
revoke all on function public.app_state_datei_kommt_vor_wert(text, text) from public, anon, authenticated;
grant execute on function public.app_state_datei_kommt_vor_wert(text, text) to service_role;

-- die heutigen Blobs einlesen (die Tafel UND die Kindtafel)
select public.app_state_datei_vorkommen_bauen(k)
  from unnest(array['state:lohn', 'state:dokumentationen', 'state:antraege', 'state:personalakte',
                    'state:ln', 'state:qualis',
                    'demo:state:lohn', 'demo:state:dokumentationen', 'demo:state:antraege', 'demo:state:personalakte',
                    'demo:state:ln', 'demo:state:qualis']) k;
