-- =============================================================================
-- LAUF 4 · B.ma2 — ma_chat_termin_zusagen / _absagen : CONTRÔLE DE FORME chat:konv
-- (08.11.2026, voie hotfix ; ordre de B, plage de B 20261108250300 ; pose par A).
-- Suit 20261108220300 (le Termin du chat MA) ; indépendante de 20261108240400 (B.k7).
-- =============================================================================
-- POURQUOI : ma_chat_termin_anlegen et ma_chat_termine_lesen exigent que le fil soit
--  un fil du chat MA (app_state_grundschluessel(...) like 'chat:konv:%'), mais zusagen
--  et absagen ne regardaient que la ligne du Termin. Aujourd'hui le CHECK de la table
--  (schluessel ~ '...chat:konv:...') suffit ; dès qu'une migration l'élargit (240400 :
--  Termine de la Dispo dans la même table), ces deux RPC MA agiraient sur un Termin
--  qui n'est pas d'un fil MA. On pose donc la même forme ICI, dans la RPC.
--
-- QUOI : les deux fonctions sont remplacées à l'identique, plus UNE condition : la clé
--  de base du Termin doit être 'chat:konv:%'. Sinon 42501, la même réponse qu'un Termin
--  inconnu ou d'un fil étranger (pas d'oracle). Signatures, droits (revoke public, anon ;
--  grant authenticated, service_role), security definer et search_path '' inchangés.
--  Aucune table, aucune donnée touchée ; aucun DELETE.
--
-- Rejouable (create or replace).
-- ROLLBACK : rejouer les définitions de ma_chat_termin_zusagen et ma_chat_termin_absagen
--  de 20261108220300.
-- Banc : src/__tests__/ma-chat-plus/termine-form-pglite.test.js
--        (mutant TERMIN_FORM_MUTANT=zusagen|absagen : sans la forme, le banc tombe).
-- =============================================================================

create or replace function public.ma_chat_termin_zusagen(p_id text, p_ja boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  x   public.ma_chat_termine;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into x from public.ma_chat_termine t where t.id = p_id;
  -- inconnu ou fil étranger : la même réponse (pas d'oracle d'existence)
  if not found
     or public.app_state_grundschluessel(x.schluessel) not like 'chat:konv:%'   -- 250300 : la forme du fil MA, sinon refus
     or not exists (select 1 from public.app_state a where a.key = x.schluessel)
     or not public.app_state_schreibbar(x.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  if x.abgesagt_am is not null then
    raise exception 'Termin abgesagt' using errcode = '22023';
  end if;
  insert into public.ma_chat_termin_zusagen as z (termin, profil, zugesagt, am)
  values (x.id, ich, coalesce(p_ja, false), now())
  on conflict (termin, profil) do update set zugesagt = excluded.zugesagt, am = now();
end;
$$;
revoke execute on function public.ma_chat_termin_zusagen(text, boolean) from public, anon;
grant execute on function public.ma_chat_termin_zusagen(text, boolean) to authenticated, service_role;

create or replace function public.ma_chat_termin_absagen(p_id text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
  x   public.ma_chat_termine;
begin
  if ich is null or not public.team_ma_konto(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into x from public.ma_chat_termine t where t.id = p_id;
  if not found or x.von <> ich
     or public.app_state_grundschluessel(x.schluessel) not like 'chat:konv:%'   -- 250300 : la forme du fil MA, sinon refus
     or not exists (select 1 from public.app_state a where a.key = x.schluessel)
     or not public.app_state_schreibbar(x.schluessel) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  update public.ma_chat_termine t set abgesagt_am = coalesce(t.abgesagt_am, now()) where t.id = x.id;
end;
$$;
revoke execute on function public.ma_chat_termin_absagen(text) from public, anon;
grant execute on function public.ma_chat_termin_absagen(text) to authenticated, service_role;
