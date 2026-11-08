-- =============================================================================
-- LAUF 4 · B.ma2 — DIE SPRACHNACHRICHT LÄUFT NACH 90 TAGEN AB (ARCHIVAGE SEULEMENT)
-- (08.11.2026, voie hotfix ; décision de Wilfrid : option (a), 90 jours ; numéro donné
-- par A : 20261108220400 ; plage B.ma2 20261108220000-221999). Suit 20261108220200.
-- =============================================================================
-- QUOI : au bout de 90 jours, une Sprachnachricht est « abgelaufen » :
--  · ma_chat_sprache_lesen ne la sert plus (même réponse 42501 qu'absente, archivée
--    ou illisible : aucun oracle) — la règle est l'âge (am + 90 jours), elle vaut
--    donc dès la pose de cette migration, même sans passage du marquage ;
--  · la ligne du fil affiche « Sprachnachricht abgelaufen » (côté écran, d'après
--    la date du message : l'écran ne demande rien au serveur pour le savoir) ;
--  · ma_chat_sprache_ablaufen() MARQUE les lignes échues (abgelaufen_am), pour le
--    service seulement (service_role) : aucun client ne l'appelle.
--
-- PAS DE DELETE (règle « pas de DELETE en prod ») : aucune ligne n'est effacée, et
-- le son N'EST PAS vidé ici. La purge du fichier audio est la décision de A (B l'a
-- demandée) ; elle viendra, si elle vient, dans une autre migration.
--
-- DROITS : inchangés pour la table (RLS sans policy, tout révoqué) ; lesen garde la
-- porte du fil (app_state_lesbar) ; ablaufen : revoke public, anon, authenticated.
--
-- Rejouable (if not exists / create or replace).
-- ROLLBACK :
--   drop function if exists public.ma_chat_sprache_ablaufen();
--   -- puis rejouer la définition de ma_chat_sprache_lesen de 20261108220200 ;
--   drop function if exists public.ma_chat_sprache_frist();
--   alter table public.ma_chat_sprachnachrichten drop column if exists abgelaufen_am;
-- Banc : src/__tests__/ma-chat-plus/sprache-ablauf-pglite.test.js
--        (mutant SPRACHE_ABLAUF_MUTANT=lesen : sans le contrôle de l'âge, le banc tombe).
-- =============================================================================

alter table public.ma_chat_sprachnachrichten add column if not exists abgelaufen_am timestamptz;

-- La durée de conservation, en un seul endroit (90 jours, Wilfrid).
create or replace function public.ma_chat_sprache_frist()
returns interval
language sql
immutable
set search_path = ''
as $$ select interval '90 days' $$;
revoke execute on function public.ma_chat_sprache_frist() from public, anon;
grant execute on function public.ma_chat_sprache_frist() to authenticated, service_role;

-- ------------------------------------------------------------
-- LESEN : comme 20261108220200, plus l'âge — échue = refusée, comme absente.
-- ------------------------------------------------------------
create or replace function public.ma_chat_sprache_lesen(p_id text)
returns table (mime text, dauer_ms integer, daten_b64 text, wellenform integer[])
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  s   public.ma_chat_sprachnachrichten;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into s from public.ma_chat_sprachnachrichten x where x.id = p_id;
  -- absent, archivé, échu (90 jours) ou fil illisible : la même réponse (pas d'oracle d'existence)
  if not found or s.archiviert_am is not null
     or s.abgelaufen_am is not null or s.am < now() - public.ma_chat_sprache_frist()
     or not exists (select 1 from public.app_state a where a.key = s.schluessel)
     or not public.app_state_lesbar(s.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return query select s.mime, s.dauer_ms, translate(encode(s.daten, 'base64'), E'\n', ''), s.wellenform;   -- sans les retours de ligne d'encode
end;
$$;
revoke execute on function public.ma_chat_sprache_lesen(text) from public, anon;
grant execute on function public.ma_chat_sprache_lesen(text) to authenticated, service_role;

-- ------------------------------------------------------------
-- ABLAUFEN : le service marque les lignes échues. Rien ne s'efface, le son reste
-- (purge : décision de A). Rend le nombre de lignes marquées.
-- ------------------------------------------------------------
create or replace function public.ma_chat_sprache_ablaufen()
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  update public.ma_chat_sprachnachrichten
     set abgelaufen_am = now()
   where abgelaufen_am is null
     and am < now() - public.ma_chat_sprache_frist();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function public.ma_chat_sprache_ablaufen() from public, anon, authenticated;
grant execute on function public.ma_chat_sprache_ablaufen() to service_role;

comment on column public.ma_chat_sprachnachrichten.abgelaufen_am is
  'B.ma2, 08.11.2026 : marquée par ma_chat_sprache_ablaufen (service) 90 jours après am. Échue = plus servie par lesen. '
  'Rien n''est effacé ; la purge du son est une décision de A.';

update public.tabellen_klassen
   set begruendung = 'B.ma2 t-3 (07.11.2026) : le son d une Sprachnachricht posée dans un fil du chat MA. Saisie du quotidien, comme les fils ; '
                  || 'retirée par son auteur, elle est vidée et archivée ; après 90 jours elle est échue (abgelaufen_am, 20261108220400), plus servie, jamais effacée.',
       geaendert_am = now()
 where tabelle = 'ma_chat_sprachnachrichten';
