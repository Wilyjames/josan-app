-- =============================================================================
-- HYGIÈNE BASE · C (décision du coordinateur, 06.11.2026) — LE COMPTEUR DU
-- JOURNAL SANS TABLE DE TRANSITION.
-- =============================================================================
-- CONSTAT (prod, lecture seule, 06.11 18:37Z) : 52 déclencheurs sur app_state,
--  dont 43 avec WHEN. Les 3 trg_39_eventlog_stand_neu/_upd/_weg
--  (20261030390100) sont des déclencheurs D'INSTRUCTION avec
--  `referencing new|old table`. À CHAQUE écriture de N'IMPORTE QUELLE clé
--  (93 265 PATCH en 15 jours, 8-analyse §2.5), PostgreSQL range les lignes
--  écrites dans une table de transition, AVANT que la fonction regarde si la clé
--  est une tranche vive du journal. Or `state:eventlog` est arrêtée depuis le
--  02-03.11 (journal v2). Les valeurs vont de 0,4 à 3,2 Mo (state:msgs,
--  state:dokumente), avec work_mem = 7 Mo. C'est une cause plausible des ≈ 13 Go
--  de blocs temporaires du PATCH app_state ; script de mesure à part.
--
-- POURQUOI PAS SIMPLEMENT « PAR LIGNE » : 20261030390100 est passée exprès du
--  niveau ligne au niveau instruction, pour qu'une insertion en masse de N
--  tranches ne recompte pas N fois (coût quadratique, banc sim5
--  app-state-key-pattern-idx, 20 000 tranches). On garde ce gain.
--
-- WAS (même effet sur state:eventlog_stand, prouvé par banc) :
--  ① public.eventlog_stand_markieren() : déclencheur LIGNE, filtré par WHEN sur
--     la clé (`state:eventlog` ou `state:eventlog_tag_*`). Il ne fait QUE poser
--     la marque de transaction `josan.eventlog_stand_offen` = txid. Une écriture
--     d'une autre clé ne l'appelle même pas : PostgreSQL évalue le WHEN sans
--     appeler de fonction.
--  ② public.eventlog_stand_nach_markierung() : UN déclencheur D'INSTRUCTION,
--     SANS table de transition. Si la marque n'est pas posée, il sort. Sinon il
--     l'efface, puis il fait exactement ce que faisait
--     eventlog_stand_nachfuehren : eventlog_stand_setzen(), et en cas d'échec,
--     retrait du marqueur `server`. Le chemin incrémental
--     (josan.eventlog_stand_inkrementell = txid, eventlog_kv_anfuegen) est
--     respecté comme avant, et il consomme aussi la marque, pour qu'elle ne
--     traîne pas jusqu'à une instruction suivante. Une insertion de N tranches
--     en une instruction : N marques (une écriture de GUC chacune), UN seul recomptage.
--  ③ les 3 anciens noms restent, mais deviennent des déclencheurs LIGNE de marquage :
--     trg_39_eventlog_stand_neu (insert), _upd (update), avec WHEN sur new.key ;
--     _weg (delete), avec WHEN sur old.key. Un 4e, trg_39z_eventlog_stand_nach
--     (insert, update, delete ; par instruction, SANS transition), consomme la marque.
--     Total : 53 déclencheurs, dont 46 avec WHEN, 1 seul d'instruction, et 0 table de transition.
--
-- NICHT GEÄNDERT : eventlog_stand_setzen, eventlog_stand_nachfuehren (gardée
--  pour le rollback), eventlog_kv_anfuegen, les 49 autres déclencheurs, aucun
--  droit, aucune donnée.
-- REJOUABLE : create or replace, drop trigger if exists.
-- ROLLBACK (les 3 anciens, tels que 20261030390100 les posait) :
--   drop trigger if exists trg_39z_eventlog_stand_nach on public.app_state;
--   drop trigger if exists trg_39_eventlog_stand_neu on public.app_state;
--   drop trigger if exists trg_39_eventlog_stand_upd on public.app_state;
--   drop trigger if exists trg_39_eventlog_stand_weg on public.app_state;
--   create trigger trg_39_eventlog_stand_neu after insert on public.app_state referencing new table as neu
--     for each statement execute function public.eventlog_stand_nachfuehren();
--   create trigger trg_39_eventlog_stand_upd after update on public.app_state referencing new table as neu
--     for each statement execute function public.eventlog_stand_nachfuehren();
--   create trigger trg_39_eventlog_stand_weg after delete on public.app_state referencing old table as alt
--     for each statement execute function public.eventlog_stand_nachfuehren();
-- Banc : src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js
--        (et src/__tests__/ext32/eventlog-stand-pglite.test.js reste vert)
-- =============================================================================

create or replace function public.eventlog_stand_markieren()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform set_config('josan.eventlog_stand_offen', txid_current()::text, true);
  return null;
end;
$$;
revoke all on function public.eventlog_stand_markieren() from public;
do $do$ begin
  execute 'revoke all on function public.eventlog_stand_markieren() from anon, authenticated';
exception when undefined_object then null; end $do$;

create or replace function public.eventlog_stand_nach_markierung()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.eventlog_stand_offen', true), '') <> txid_current()::text then
    return null;   -- aucune tranche vive touchée par cette instruction
  end if;
  perform set_config('josan.eventlog_stand_offen', '', true);   -- consommée AVANT le recomptage (qui réécrit app_state)
  if coalesce(current_setting('josan.eventlog_stand_inkrementell', true), '') = txid_current()::text then
    return null;   -- K1-UMZUG-U1 v2 ① : le rattrapage serveur tient le compteur de façon incrémentale
  end if;
  begin
    perform public.eventlog_stand_setzen();
  exception when others then
    begin
      update public.app_state set value = (value::jsonb - 'server')::text
       where key = 'state:eventlog_stand' and value is not null;
    exception when others then null;
    end;
  end;
  return null;
end;
$$;
revoke all on function public.eventlog_stand_nach_markierung() from public;
do $do$ begin
  execute 'revoke all on function public.eventlog_stand_nach_markierung() from anon, authenticated';
exception when undefined_object then null; end $do$;

-- Les trois noms restent ceux de 20261030390100 (neu = insert, upd = update,
-- weg = delete) : ils deviennent des déclencheurs LIGNE de marquage, filtrés par WHEN.
drop trigger if exists trg_39_eventlog_stand_neu on public.app_state;
create trigger trg_39_eventlog_stand_neu
  after insert on public.app_state
  for each row
  when (new.key = 'state:eventlog' or starts_with(new.key, 'state:eventlog_tag_'))
  execute function public.eventlog_stand_markieren();

drop trigger if exists trg_39_eventlog_stand_upd on public.app_state;
create trigger trg_39_eventlog_stand_upd
  after update on public.app_state
  for each row
  when (new.key = 'state:eventlog' or starts_with(new.key, 'state:eventlog_tag_'))
  execute function public.eventlog_stand_markieren();

drop trigger if exists trg_39_eventlog_stand_weg on public.app_state;
create trigger trg_39_eventlog_stand_weg
  after delete on public.app_state
  for each row
  when (old.key = 'state:eventlog' or starts_with(old.key, 'state:eventlog_tag_'))
  execute function public.eventlog_stand_markieren();

-- Le consommateur : UN déclencheur d'instruction, sans table de transition.
-- PostgreSQL déclenche les AFTER ROW d'une instruction avant ses AFTER STATEMENT :
-- la marque est posée quand il passe.
drop trigger if exists trg_39z_eventlog_stand_nach on public.app_state;
create trigger trg_39z_eventlog_stand_nach
  after insert or update or delete on public.app_state
  for each statement
  execute function public.eventlog_stand_nach_markierung();
