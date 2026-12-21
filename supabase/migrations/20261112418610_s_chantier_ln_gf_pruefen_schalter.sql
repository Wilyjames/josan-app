-- =============================================================================
-- M1.ba-02 · 12.11.2026 — S-CHANTIER ln-02 : LA GESCHÄFTSFÜHRUNG JUGE UN LN —
-- HINTER DEM SCHALTER read_from["chantier:ln_gf_pruefen"] = "an", STANDARD AUS.
-- Décision du PROPRIÉTAIRE (M2, 13:48Z, bus …msoo) : « la GF peut juger les LN, sous
-- l'interrupteur AUS, garde des ln_*, role_permissions intact ». Numéro : M1 (NUMEROS.md).
-- =============================================================================
-- CONSTAT (banc ln-rpc-garde-idempotenz « CONSTAT ln-02 ») : l'app laisse la
--  Geschäftsführung juger un LN (src/lib/roles.js:1159, ln.standard = master, chefin, lnb),
--  mais ln_pruefen exige authorize('ln.bearbeiten'), que la GF n'a pas (elle porte
--  schreiben.ln et ln.select) : 42501.
-- QUOI :
--  ① chantier_ln_gf_pruefen_an() : read_from["chantier:ln_gf_pruefen"] = "an" (absent = AUS ;
--     rien n'est écrit dans app_config). Motif : chantier_spiegel_fest_an().
--  ② ln_pruefen_darf() : authorize('ln.bearbeiten') OU (EIN ET authorize('sonder.vollzugriff')
--     ET authorize('schreiben.ln') ET authorize('ln.select')). Ces trois droits, sans
--     ln.bearbeiten, ne désignent aujourd'hui QUE la geschaeftsfuehrung (l'administrator a déjà
--     ln.bearbeiten) : aucun nom de rôle en dur, role_permissions INTACT.
--  ③ GREFFE (comme 20261111421980 / 20261112418550) sur le corps EN PLACE de ln_pruefen,
--     lu par pg_get_functiondef : l'unique ligne
--       if not public.authorize('ln.bearbeiten') then
--     devient
--       if not public.ln_pruefen_darf() then
--     Le message d'erreur, le reste du corps, la signature, les attributs et les grants ne
--     changent pas. Motif absent et pas encore greffé, ou plusieurs : ARRÊT. Déjà greffé : sauté.
--  PÉRIMÈTRE : « juger un LN » = ln_pruefen seule. Les autres RPC ln_* (zuordnen, erfassen,
--  zeitraum…) gardent ln.bearbeiten seul.
-- DROITS : AUS ne change RIEN. EIN AJOUTE un geste à la Geschäftsführung : juger
--  (accepter / refuser) un LN eingereicht par ln_pruefen. Rien d'autre, pour personne.
-- SPERRE : aucune (create or replace function). Aucune donnée. REJOUABLE : oui.
-- EINSCHALTEN / ZURÜCK : docs/schalter/chantier-ln-gf-pruefen.md
-- ROLLBACK : ln_pruefen depuis pg_get_functiondef en remettant « if not
--  public.authorize('ln.bearbeiten') then », puis drop function if exists
--  public.ln_pruefen_darf() et public.chantier_ln_gf_pruefen_an().
-- BANC : src/__tests__/m2-s-chantier/ln-gf-pruefen-pglite.test.js ; ln-02 retourné dans
--  ln-rpc-garde-idempotenz-pglite.test.js.
-- =============================================================================
create or replace function public.chantier_ln_gf_pruefen_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'chantier:ln_gf_pruefen' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.chantier_ln_gf_pruefen_an() from public, anon;
grant execute on function public.chantier_ln_gf_pruefen_an() to authenticated, service_role;

create or replace function public.ln_pruefen_darf()
returns boolean
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
begin
  if public.authorize('ln.bearbeiten') then return true; end if;
  if not public.chantier_ln_gf_pruefen_an() then return false; end if;
  return public.authorize('sonder.vollzugriff')
     and public.authorize('schreiben.ln')
     and public.authorize('ln.select');
end;
$$;
revoke all on function public.ln_pruefen_darf() from public, anon, authenticated;
grant execute on function public.ln_pruefen_darf() to service_role;
comment on function public.ln_pruefen_darf() is
  'S-CHANTIER ln-02 (ba-02, 12.11.2026) : garde de ln_pruefen ; ln.bearbeiten, ou sous read_from["chantier:ln_gf_pruefen"] = ''an'' la Geschäftsführung (sonder.vollzugriff + schreiben.ln + ln.select).';

do $greffe$
declare
  v_def text;
  v_alt constant text := 'if not public.authorize(''ln.bearbeiten'') then';
  v_neu constant text := 'if not public.ln_pruefen_darf() then';
  v_n   int;
begin
  select pg_get_functiondef('public.ln_pruefen(uuid, boolean, uuid, text, text)'::regprocedure) into v_def;
  if position(v_neu in v_def) > 0 then
    return;                                       -- déjà greffée : rejouable
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '418610 : ln_pruefen porte % fois le motif % (1 attendu) — rien greffé', v_n, v_alt;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$greffe$;
