-- =============================================================================
-- EXT-21 · 28.10.2026 — HOTFIX 3.5.2 · LE PAPIERKORB (Stufe 1 : state:dokumente).
-- =============================================================================
-- INHABER (28.10, 12:15Z, Wortlaut) : « crée une corbeille où les choses
-- effacées transitent d'abord » ; 12:16Z : « c'est un hotfix ».
-- VORFALL : state:dokumente 578 → 451 (PR #20, EXT-18 #27) ; le miroir trg_95
-- a supprimé 127 lignes de ausgangsdokumente, sans trace de leur contenu.
--
-- CE QUI EST POSÉ :
--   · public.papierkorb : une ligne par fiche sortie d'une liste, son TEXTE à
--     l'octet (daten_text) et sa forme jsonb (daten), qui / rôle / quand /
--     pourquoi / par quel chemin, la version de la clé AVANT, et la ligne du
--     miroir telle qu'elle était (spiegel_zeile).
--     RLS : lire = sonder.vollzugriff (Admin, GF) ; la Verwaltung LIT les
--     fiches de la domaine dokumente si elle tient schreiben.dateien (le
--     Bereich de state:dokumente, DOKUMENTE_BEREICH = "dateien", ablage.js).
--     Aucun droit d'écriture client : ni policy, ni GRANT ; seules les
--     fonctions SECURITY DEFINER ci-dessous écrivent.
--   · trg_93_dokumente_papierkorb, APRÈS UPDATE OR DELETE sur app_state, les
--     deux clés seulement : toute fiche qui QUITTE la liste — par la geste
--     dokumente_entfernen (EXT-19, josan.dokumente_entfernen), par le service,
--     par la suppression de la ligne — est déposée AVANT que trg_95 (même
--     instruction, APRÈS, ordre des noms : 93 < 95) n'efface le miroir. Une
--     seule voie, sans EXECUTE client : dokumente_entfernen (SECURITY INVOKER)
--     n'a rien à appeler ; elle peut poser josan.papierkorb_grund (local).
--   · papierkorb_ablegen(domaene, schluessel, eintraege jsonb, grund) : la même
--     dépose, pour un appelant serveur (service, fonction DEFINER). Doublon
--     (même clé, même version d'avant, même fiche) ignoré.
--   · papierkorb_wiederherstellen(id) : Admin/GF (sonder.vollzugriff) qui
--     tiennent schreiben.dateien ; la fiche revient par dokument_setzen (texte
--     à l'octet, CAS, trg_16 juge avec les claims de l'appelant), le miroir la
--     reprend ; la ligne du Papierkorb garde « wiederhergestellt von / am ».
--   · papierkorb_leeren(id) : le master seul, ligne par ligne, ausdrücklich ;
--     papierkorb_frist_leeren() : ce qui a plus de papierkorb_frist()
--     (30 jours, constante) — service seul, aucun cron ici.
--
-- CE QUI N'EST PAS TOUCHÉ : trg_16, trg_19 (Notbremse, EXT-19), trg_95 / kvs_dokumente,
-- trg_97 (EXT-17). Le miroir efface toujours sa ligne : elle « va au
-- Papierkorb » (spiegel_zeile + daten), et revient par la restauration.
--
-- Rejouable : create … if not exists / create or replace / drop … if exists.
-- ROLLBACK :
--   drop trigger if exists trg_93_dokumente_papierkorb on public.app_state;
--   drop function if exists public.app_state_dokumente_papierkorb(),
--     public.papierkorb_ablegen(text, text, jsonb, text),
--     public.papierkorb_einlegen(text, text, text, text[], bigint, text, text),
--     public.papierkorb_wiederherstellen(uuid), public.papierkorb_leeren(uuid),
--     public.papierkorb_frist_leeren(), public.papierkorb_frist(),
--     public.papierkorb_darf_lesen(text);
--   drop table if exists public.papierkorb;   -- NUR nach Sicherung des Inhalts
-- =============================================================================

create table if not exists public.papierkorb (
  id                      uuid primary key default gen_random_uuid(),
  domaene                 text not null,                 -- 'dokumente' (Stufe 1)
  schluessel              text not null,                 -- state:dokumente | demo:state:dokumente
  eintrag_id              text,                          -- l'id de la fiche (NULL : fiche sans id)
  daten                   jsonb not null,                -- la fiche (forme jsonb, = ausgangsdokumente.daten)
  daten_text              text not null,                 -- la fiche, son texte à l'octet (restauration)
  spiegel_zeile           jsonb,                         -- la ligne du miroir au moment de la sortie
  entfernt_am             timestamptz not null default now(),
  entfernt_von            uuid,                          -- auth.uid() ; NULL = service
  rolle                   text,                          -- les rôles du compte, ou 'service'
  grund                   text,
  quelle                  text not null,                 -- dokumente_entfernen | dienst | zeile_geloescht | schreiben | papierkorb_ablegen
  kv_version_vorher       bigint,
  wiederhergestellt_am    timestamptz,
  wiederhergestellt_von   uuid,
  wiederhergestellt_version bigint,
  constraint papierkorb_domaene check (domaene in ('dokumente'))
);
create unique index if not exists papierkorb_einmal_idx
  on public.papierkorb (schluessel, coalesce(kv_version_vorher, -1), coalesce(eintrag_id, ''), md5(daten::text));
create index if not exists papierkorb_entfernt_am_idx on public.papierkorb (entfernt_am desc);
create index if not exists papierkorb_eintrag_idx on public.papierkorb (schluessel, eintrag_id);
comment on table public.papierkorb is
  'EXT-21 (3.5.2) : le Papierkorb — chaque fiche sortie d une liste (Stufe 1 : state:dokumente) y transite, texte a l octet, qui/quand/pourquoi. Ecriture seulement par fonctions SECURITY DEFINER.';

alter table public.papierkorb enable row level security;
revoke all on table public.papierkorb from public, anon, authenticated;
grant select on table public.papierkorb to authenticated;
grant all on table public.papierkorb to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('papierkorb', 'betrieb',
  'EXT-21 (3.5.2, Inhaber 28.10) : les fiches effacees transitent ici d abord. C est de la SAISIE (le contenu '
  'meme des documents retires) : elle entre dans la sauvegarde et part a la sortie d usine. Pas de quelle_key : '
  'elle n est la copie d aucune cle KV (ce sont les fiches QUI EN SONT SORTIES).',
  null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

-- La Frist, une constante (Inhaber : « nach 30 Tagen »).
create or replace function public.papierkorb_frist()
returns interval
language sql
immutable
set search_path = public, pg_temp
as $$ select interval '30 days' $$;
revoke all on function public.papierkorb_frist() from public, anon;
grant execute on function public.papierkorb_frist() to authenticated, service_role;

-- LIRE : dérivé de la Rechte-Einheit, rien d'inventé.
--   sonder.vollzugriff (Admin, GF) : tout ;
--   la Verwaltung : la domaine dokumente, si elle tient le Bereich de la clé
--   (schreiben.dateien) — retiré à la Verwaltung, la lecture tombe avec.
create or replace function public.papierkorb_darf_lesen(p_domaene text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.authorize('sonder.vollzugriff')
      or (p_domaene = 'dokumente'
          and 'verwaltung' = any (coalesce(public.aktuelle_rollen(), '{}'::text[]))
          and public.authorize('schreiben.dateien'));
$$;
revoke all on function public.papierkorb_darf_lesen(text) from public, anon;
grant execute on function public.papierkorb_darf_lesen(text) to authenticated, service_role;

drop policy if exists papierkorb_lesen on public.papierkorb;
create policy papierkorb_lesen on public.papierkorb for select to authenticated
  using (public.papierkorb_darf_lesen(domaene));

-- LA DÉPOSE (interne). p_alt : la liste AVANT (texte) ; p_ids : les ids nommés
-- (la geste) ou NULL (comparer avec p_neu). Les fiches gardent leur texte.
create or replace function public.papierkorb_einlegen(p_schluessel text, p_alt text, p_neu text, p_ids text[],
                                                      p_version bigint, p_quelle text, p_grund text)
returns int
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_weg    text[];
  v_ohne   boolean := false;
  v_rollen text[];
  v_n      int;
begin
  if left(ltrim(left(coalesce(p_alt, ''), 64)), 1) <> '[' then return 0; end if;
  if p_ids is not null then
    v_weg := p_ids;
  else
    -- Les ids seuls d'abord (rien n'est recopié) : rien ne manque → rien à faire.
    begin
      v_weg := array(
        select nullif(r.id, '') from json_to_recordset(p_alt::json) r(id text) where coalesce(r.id, '') <> ''
        except
        select nullif(r.id, '') from json_to_recordset(
          case when left(ltrim(left(coalesce(p_neu, ''), 64)), 1) = '[' then p_neu else '[]' end::json) r(id text)
         where coalesce(r.id, '') <> '');
      v_ohne := (select count(*) from json_to_recordset(p_alt::json) r(id text) where coalesce(r.id, '') = '')
              > (select count(*) from json_to_recordset(
                   case when left(ltrim(left(coalesce(p_neu, ''), 64)), 1) = '[' then p_neu else '[]' end::json) r(id text)
                  where coalesce(r.id, '') = '');
    exception when others then
      -- un élément qui n'est pas un objet : élément par élément
      v_weg := array(
        select e ->> 'id' from json_array_elements(p_alt::json) e
         where json_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> ''
        except
        select e ->> 'id' from json_array_elements(
          case when left(ltrim(left(coalesce(p_neu, ''), 64)), 1) = '[' then p_neu else '[]' end::json) e
         where json_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '');
      v_ohne := true;
    end;
  end if;
  if coalesce(array_length(v_weg, 1), 0) = 0 and not v_ohne then return 0; end if;

  v_rollen := case when coalesce(current_setting('request.jwt.claims', true), '') = '' then null
                   else public.aktuelle_rollen() end;
  with alt as (
    select e, e::text as roh, case when json_typeof(e) = 'object' then nullif(e ->> 'id', '') end as i
      from json_array_elements(p_alt::json) e
  ), neu_ohne as (
    select e::text as roh
      from json_array_elements(case when v_ohne and left(ltrim(left(coalesce(p_neu, ''), 64)), 1) = '['
                                    then p_neu else '[]' end::json) e
     where not (json_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '')
  ), weg as (
    select a.i, a.roh from alt a where a.i is not null and a.i = any (v_weg)
    union all
    select a.i, a.roh from alt a
     where v_ohne and a.i is null and not exists (select 1 from neu_ohne n where n.roh = a.roh)
  )
  insert into public.papierkorb (domaene, schluessel, eintrag_id, daten, daten_text, spiegel_zeile,
                                 entfernt_von, rolle, grund, quelle, kv_version_vorher)
  select 'dokumente', p_schluessel, w.i, w.roh::jsonb, w.roh,
         (select to_jsonb(s) from public.ausgangsdokumente s
           where p_schluessel = 'state:dokumente' and s.id = w.i),
         auth.uid(),
         coalesce(array_to_string(v_rollen, ','), 'service'),
         p_grund, p_quelle, p_version
    from weg w
  on conflict do nothing;
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
revoke all on function public.papierkorb_einlegen(text, text, text, text[], bigint, text, text) from public, anon, authenticated;

-- L'INTERFACE NOMMÉE (Auftrag ②) : pour un appelant serveur. p_eintraege : une
-- liste de fiches (ou une fiche). Aucun EXECUTE client.
create or replace function public.papierkorb_ablegen(p_domaene text, p_schluessel text, p_eintraege jsonb, p_grund text)
returns int
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste jsonb;
  v_ver   bigint;
begin
  if p_domaene is distinct from 'dokumente' then
    raise exception 'papierkorb_ablegen : domaine non admise (%)', p_domaene using errcode = '22023';
  end if;
  if p_schluessel is null or p_schluessel not in ('state:dokumente', 'demo:state:dokumente') then
    raise exception 'papierkorb_ablegen : clé non admise (%)', p_schluessel using errcode = '22023';
  end if;
  v_liste := case jsonb_typeof(p_eintraege) when 'array' then p_eintraege when 'object' then jsonb_build_array(p_eintraege) end;
  if v_liste is null then
    raise exception 'papierkorb_ablegen : liste de fiches attendue' using errcode = '22023';
  end if;
  select a.version into v_ver from public.app_state a where a.key = p_schluessel;
  return public.papierkorb_einlegen(p_schluessel, v_liste::text, null,
           array(select e ->> 'id' from jsonb_array_elements(v_liste) e where coalesce(e ->> 'id', '') <> ''),
           v_ver, 'papierkorb_ablegen', p_grund);
end;
$$;
revoke all on function public.papierkorb_ablegen(text, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.papierkorb_ablegen(text, text, jsonb, text) to service_role;

-- LE DÉCLENCHEUR : APRÈS, avant le miroir (trg_93 < trg_95 par le nom).
create or replace function public.app_state_dokumente_papierkorb()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_ids    text[];
  v_quelle text;
begin
  if tg_op = 'UPDATE' then
    if old.value is not distinct from new.value then return null; end if;
    -- dokument_setzen remplace ou ajoute UNE fiche : la ligne écrite est celle
    -- qu'il a composée (même empreinte que kvs_dokumente) → rien ne sort.
    if nullif(current_setting('josan.dokument_teil', true), '') is not null
       and md5(new.value) = nullif(current_setting('josan.dokument_teil_md5', true), '') then
      return null;
    end if;
  end if;
  begin
    v_ids := array(select json_array_elements_text(nullif(current_setting('josan.dokumente_entfernen', true), '')::json));
  exception when others then
    v_ids := '{}';
  end;
  if coalesce(array_length(v_ids, 1), 0) > 0 and tg_op = 'UPDATE' then
    v_quelle := 'dokumente_entfernen';
  else
    v_ids := null;
    v_quelle := case when tg_op = 'DELETE' then 'zeile_geloescht'
                     when v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then 'dienst'
                     else 'schreiben' end;
  end if;
  begin
    perform public.papierkorb_einlegen(old.key, old.value, case when tg_op = 'UPDATE' then new.value end,
              v_ids, old.version, v_quelle, nullif(current_setting('josan.papierkorb_grund', true), ''));
  exception when invalid_text_representation or invalid_parameter_value then
    -- une ancienne valeur illisible n'a pas de fiches à déposer
    null;
  end;
  return null;
end;
$$;
revoke all on function public.app_state_dokumente_papierkorb() from public, anon, authenticated;

drop trigger if exists trg_93_dokumente_papierkorb on public.app_state;
create trigger trg_93_dokumente_papierkorb
  after update or delete on public.app_state
  for each row
  when (old.key in ('state:dokumente', 'demo:state:dokumente'))
  execute function public.app_state_dokumente_papierkorb();

-- RESTAURER (Admin/GF, Bereich dateien). La fiche revient à l'octet par
-- dokument_setzen ; une fiche du même id déjà dans la liste n'est jamais
-- écrasée. Rend { ok, version } ou { ok:false, grund }.
create or replace function public.papierkorb_wiederherstellen(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  p      public.papierkorb%rowtype;
  v_ver  bigint;
  v_val  text;
  r      jsonb;
  i      int;
begin
  if not (public.authorize('sonder.vollzugriff') and public.authorize('schreiben.dateien')) then
    raise exception 'Papierkorb: Wiederherstellen nur für Administrator/Geschäftsführung mit Recht schreiben.dateien'
      using errcode = '42501';
  end if;
  select * into p from public.papierkorb where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'grund', 'unbekannt'); end if;
  if p.wiederhergestellt_am is not null then
    return jsonb_build_object('ok', false, 'grund', 'schon_wiederhergestellt');
  end if;
  if p.eintrag_id is null then
    return jsonb_build_object('ok', false, 'grund', 'ohne_id');
  end if;
  for i in 1..3 loop
    select a.version, a.value into v_ver, v_val from public.app_state a where a.key = p.schluessel;
    if not found then
      insert into public.app_state (key, value, version) values (p.schluessel, '[]', 1) on conflict (key) do nothing;
      continue;
    end if;
    if left(ltrim(left(coalesce(v_val, ''), 64)), 1) = '['
       and exists (select 1 from json_array_elements(v_val::json) e
                    where json_typeof(e) = 'object' and e ->> 'id' = p.eintrag_id) then
      return jsonb_build_object('ok', false, 'grund', 'id_vorhanden');
    end if;
    r := public.dokument_setzen(p.schluessel, p.daten_text, v_ver);
    exit when coalesce((r ->> 'ok')::boolean, false);
  end loop;
  if not coalesce((r ->> 'ok')::boolean, false) then
    return jsonb_build_object('ok', false, 'grund', coalesce(r ->> 'grund', 'kollision'));
  end if;
  update public.papierkorb
     set wiederhergestellt_am = now(), wiederhergestellt_von = auth.uid(),
         wiederhergestellt_version = (r ->> 'version')::bigint
   where id = p_id;
  return jsonb_build_object('ok', true, 'version', (r ->> 'version')::bigint, 'id', p.eintrag_id);
end;
$$;
revoke all on function public.papierkorb_wiederherstellen(uuid) from public, anon;
grant execute on function public.papierkorb_wiederherstellen(uuid) to authenticated, service_role;

-- ENDGÜLTIG LEEREN, ausdrücklich : le master (Administrator) seul, une ligne.
create or replace function public.papierkorb_leeren(p_id uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
begin
  if not ('administrator' = any (coalesce(public.aktuelle_rollen(), '{}'::text[]))) then
    raise exception 'Papierkorb: endgültig leeren nur durch den Administrator' using errcode = '42501';
  end if;
  delete from public.papierkorb where id = p_id;
  return found;
end;
$$;
revoke all on function public.papierkorb_leeren(uuid) from public, anon;
grant execute on function public.papierkorb_leeren(uuid) to authenticated, service_role;

-- NACH DER FRIST : service seul (aucun cron dans ce lot).
create or replace function public.papierkorb_frist_leeren()
returns int
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare v_n int;
begin
  delete from public.papierkorb where entfernt_am < now() - public.papierkorb_frist();
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;
revoke all on function public.papierkorb_frist_leeren() from public, anon, authenticated;
grant execute on function public.papierkorb_frist_leeren() to service_role;
