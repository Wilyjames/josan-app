-- =============================================================================
-- W4 STORAGE (27.10.2026) — L'EMPREINTE SERVEUR DE CHAQUE file:* / foto:*,
-- pour que le bucket `kv-dateien` ne serve JAMAIS une copie en retard.
-- =============================================================================
-- CE QUI EST MESURÉ (code, 27.10.2026). Stufe D (20261027030000) jugeait la
-- fraîcheur d'un objet par la colonne `version` de app_state. Or l'écriture
-- inconditionnelle de l'adaptateur (`upsert`, src/supabase.js, toute clé
-- jamais lue dans l'onglet — chaque nouveau `file:<id>`, un portrait réécrit)
-- change la valeur SANS toucher `version` (défaut 0, 20260806000000). Un dépôt
-- au bucket tombé, ou un poste encore en `kv` (ancien build en cache), laisse
-- alors au bucket l'ancien contenu SOUS LA MÊME VERSION : la lecture `storage`
-- l'aurait servi. La version ne prouve pas le contenu ; l'empreinte, si.
--
-- CE QUI CHANGE.
--  · la table `kv_dateien_stand` : pour chaque clé app_state file:/foto:
--    (préfixe demo: compris), sa version, le sha256 hexadécimal de sa valeur
--    TEXTE (les octets UTF-8 exacts que rend PostgREST), sa taille, son heure ;
--  · tenue par deux déclencheurs sur app_state (WHEN : file:/foto: seulement —
--    les autres clés ne paient que la clause, comme trg_95_*), dans la MÊME
--    transaction que l'écriture : elle ne peut pas être en retard sur le KV ;
--  · remplie une fois ici depuis app_state (staging 27.10 : 208 file:, 33 Mo) ;
--  · LIRE : authenticated, ligne par ligne `app_state_lesbar(key)` — la même
--    règle que la clé KV (et que le bucket, kv_dateien_lesbar). ÉCRIRE : personne
--    sauf les déclencheurs (SECURITY DEFINER) ; anon : rien ;
--  · l'application (lib/dateienSpeicher.js) ne sert un objet du bucket que si
--    sha256(objet) = kv_dateien_stand.sha256 ; sinon elle lit le KV.
-- app_state n'est ni lu autrement ni écrit : rien ne change tant que
-- app_config.read_from.dateien <> 'storage'.
--
-- ROLLBACK :
--   drop trigger if exists trg_96_kv_dateien_stand on public.app_state;
--   drop trigger if exists trg_96_kv_dateien_stand_weg on public.app_state;
--   drop function if exists public.kv_dateien_stand_folgen();
--   drop table if exists public.kv_dateien_stand;
--   delete from public.tabellen_klassen where tabelle = 'kv_dateien_stand';
--   (avant : read_from.dateien = 'kv' ; sans la table, l'application lit le KV)
-- =============================================================================

create table if not exists public.kv_dateien_stand (
  key        text primary key,
  version    bigint,
  sha256     text,
  bytes      integer,
  updated_at timestamptz
);
comment on table public.kv_dateien_stand is
  'W4 Storage : empreinte (sha256 de la valeur texte) de chaque clé app_state file:/foto:, tenue par trg_96_kv_dateien_stand. Le bucket kv-dateien n''est lu que si l''objet porte cette empreinte.';

alter table public.kv_dateien_stand enable row level security;
revoke all on table public.kv_dateien_stand from public, anon, authenticated;
grant select on table public.kv_dateien_stand to authenticated;
grant all on table public.kv_dateien_stand to service_role;

drop policy if exists kv_dateien_stand_lesen on public.kv_dateien_stand;
create policy kv_dateien_stand_lesen on public.kv_dateien_stand for select to authenticated
  using (public.kv_dateien_lesbar(key));

create or replace function public.kv_dateien_stand_folgen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.kv_dateien_stand where key = old.key;
    return old;
  end if;
  insert into public.kv_dateien_stand (key, version, sha256, bytes, updated_at)
  values (new.key, new.version,
          case when new.value is null then null else encode(sha256(convert_to(new.value, 'UTF8')), 'hex') end,
          octet_length(new.value), new.updated_at)
  on conflict (key) do update
    set version = excluded.version, sha256 = excluded.sha256,
        bytes = excluded.bytes, updated_at = excluded.updated_at;
  return new;
end;
$$;
comment on function public.kv_dateien_stand_folgen() is
  'W4 Storage : tient kv_dateien_stand dans la transaction de l''écriture app_state (file:/foto: seulement).';
revoke all on function public.kv_dateien_stand_folgen() from public, anon, authenticated;

drop trigger if exists trg_96_kv_dateien_stand on public.app_state;
create trigger trg_96_kv_dateien_stand
  after insert or update of value, version on public.app_state
  for each row when (new.key ~ '^(demo:)?(file|foto):')
  execute function public.kv_dateien_stand_folgen();

drop trigger if exists trg_96_kv_dateien_stand_weg on public.app_state;
create trigger trg_96_kv_dateien_stand_weg
  after delete on public.app_state
  for each row when (old.key ~ '^(demo:)?(file|foto):')
  execute function public.kv_dateien_stand_folgen();

-- La classe (garde ① : une table neuve dit sa classe dans sa migration). Saisie
-- dérivée : la sortie d'usine qui vide les file:/foto: la vide avec elles.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('kv_dateien_stand', 'betrieb',
  'W4 Storage (27.10.2026) : empreinte de chaque clé app_state file:/foto:, tenue par déclencheur. Saisie dérivée : '
  'elle suit les binaires du KV, se vide avec eux et se recalcule à la prochaine écriture.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- Le remplissage : idempotent, rejouable.
insert into public.kv_dateien_stand (key, version, sha256, bytes, updated_at)
select key, version,
       case when value is null then null else encode(sha256(convert_to(value, 'UTF8')), 'hex') end,
       octet_length(value), updated_at
  from public.app_state
 where key ~ '^(demo:)?(file|foto):'
on conflict (key) do update
  set version = excluded.version, sha256 = excluded.sha256,
      bytes = excluded.bytes, updated_at = excluded.updated_at;
