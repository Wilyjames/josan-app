-- =============================================================================
-- 20261113433090 · D8 étape 6 (A.mig, 14.11.2026) — ARRÊT de zuweisungen SOUS AUS :
-- une garde refuse toute écriture CLIENT dans zuweisungen quand read_from["d8:zuweisungen_zu"] = "an".
-- Plan : travail/A.mig/D8-PLAN.md (GO M4 …3rlv, « étape 6 sous AUS, aucun allumage »).
-- =============================================================================
-- DÉCISION (propriétaire, 05.11) : « … puis mettre zuweisungen à l'arrêt ; staging d'abord ; aucune suppression. »
-- ÉTAT : zuweisungen = 0 ligne en prod, 1 en staging (ligne connue du 12.09, étape 0 de M4).
--   Aucun écrivain client direct (bestaetigung/repository.js ne fait que LIRE l'id) ; les écrivains sont des RPC
--   security definer appelées par un client (schicht_bestaetigen/_ablehnen/_pendeln, zuweisung_antwort_anwenden,
--   rpc_schicht_antwort, whatsapp_rueckmeldung_erfassen/_validieren) et la reprise (backfill_*, service_role).
-- POURQUOI UNE GARDE ET PAS UN REVOKE : un REVOKE sec retirerait un droit sans interrupteur (règle) ; la garde est
--   réversible en retirant la clé, et elle attrape aussi les RPC security definer (le JWT du client reste visible).
-- CE QUE CE FICHIER POSE (rejouable ; aucune ligne touchée ; AUCUNE suppression) :
--   ① public.d8_zuweisungen_zu() : vrai si read_from["d8:zuweisungen_zu"] = "an". REVOKE public, anon, authenticated.
--   ② public.d8_zuweisungen_zu_garde() + trg_000_d8_zu (BEFORE INSERT OR UPDATE OR DELETE, for each row) :
--      sous AN, une session CLIENT (JWT présent, rôle ≠ service_role) → 42501 « zuweisungen ist stillgelegt (D8) ».
--      Sans JWT (migration, semis) ou service_role : passe. Sous AUS (clé absente) : rend new/old AVANT toute lecture.
--      Écriture INDUITE (pg_trigger_depth() > 1 : déclencheur d'une autre table, cascade ON DELETE des FK) : passe.
--      Donc sous AN, modifier ou supprimer une Schicht / un Mitarbeiter liés à une zuweisung reste possible
--      (relecture s-droits37 …iujt : sans cela, update schichten.version et delete schichten → 42501).
--      Garde exécutable par PERSONNE (REVOKE). Nommée trg_000_… : avant les déclencheurs trg_00…/trg_99 de la table.
--   Les 14 déclencheurs existants de zuweisungen restent (inertes : plus d'écrivain client sous AN). Aucune policy changée.
-- ORDRE D'ALLUMAGE CONSEILLÉ : d8:ohne_zuweisungen (433070/433080) d'abord, puis d8:zuweisungen_zu ; staging d'abord.
--   Avec la ligne connue du staging : sous AN, la RPC de confirmation sur CETTE ligne serait refusée (voulu : arrêt).
-- QUI PERD QUOI sous AN : un client ne peut plus écrire zuweisungen (personne n'y écrit aujourd'hui en prod : 0 ligne).
-- ROLLBACK : immédiat : update public.app_config set value = value - 'd8:zuweisungen_zu' where key = 'read_from';
--   complet : drop trigger if exists trg_000_d8_zu on public.zuweisungen;
--             drop function if exists public.d8_zuweisungen_zu_garde(); drop function if exists public.d8_zuweisungen_zu();
-- Banc : src/__tests__/d8-1114/d8-e6-zuweisungen-zu-pglite.test.js.
-- =============================================================================

-- ① l'interrupteur ---------------------------------------------------------------
create or replace function public.d8_zuweisungen_zu()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'd8:zuweisungen_zu' = 'an' from public.app_config c where c.key = 'read_from'), false)
$$;
revoke all on function public.d8_zuweisungen_zu() from public, anon, authenticated;
comment on function public.d8_zuweisungen_zu() is
  'D8 étape 6 (14.11.2026) : vrai si read_from["d8:zuweisungen_zu"] = "an" — zuweisungen est à l''arrêt pour les clients. AUS = aujourd''hui.';

-- ② la garde ---------------------------------------------------------------------
create or replace function public.d8_zuweisungen_zu_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
begin
  -- AUS : comme aujourd'hui, avant toute autre lecture
  if not public.d8_zuweisungen_zu() then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  -- écriture INDUITE (un autre déclencheur, ou la cascade ON DELETE des FK schicht_id / mitarbeiter_id) :
  -- ce n'est pas le geste du client sur zuweisungen, elle passe (relecture s-droits37 …iujt).
  if pg_trigger_depth() > 1 then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  -- hors session client (migration, semis, service_role) : rien à juger
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  raise exception 'zuweisungen ist stillgelegt (D8) — Bestätigungen laufen über den Wochenplan.'
    using errcode = '42501', hint = 'd8_zuweisungen_zu';
end;
$$;
revoke all on function public.d8_zuweisungen_zu_garde() from public, anon, authenticated, service_role;
comment on function public.d8_zuweisungen_zu_garde() is
  'D8 étape 6 (14.11.2026) : sous read_from["d8:zuweisungen_zu"] = "an", refuse (42501) toute écriture CLIENT directe dans zuweisungen ; service_role, sessions sans JWT et écritures induites (déclencheur, cascade FK) passent. Aucune suppression.';

drop trigger if exists trg_000_d8_zu on public.zuweisungen;
create trigger trg_000_d8_zu
  before insert or update or delete on public.zuweisungen
  for each row execute function public.d8_zuweisungen_zu_garde();
