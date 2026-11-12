-- =============================================================================
-- M1.ba-02 · 12.11.2026 — S-CHANTIER ln-04 : LA CLÉ D'IDEMPOTENCE DES RPC ln_* NE
-- PORTE PAS LE LN. Plan …pild, OUI de M1 (« greffe sur la définition en place,
-- ancienne clé encore consultée, SANS ln-02 »).
-- =============================================================================
-- CONSTAT (banc ln-rpc-garde-idempotenz « CONSTAT ln-04 ») : les 6 RPC qui agissent
--  sur UN LN existant (p_ln_id) appellent log_event avec la clé
--    'rpc:<fn>:' || p_request_id
--  Le même p_request_id, rejoué sur un AUTRE LN, trouve la clé déjà prise : log_event
--  rend null, la RPC répond « bereits_verarbeitet » et ne fait RIEN — la Prüfung du
--  second LN est perdue en silence. (Une seule session réutilise rarement un id, mais
--  un client qui génère ses id par écran, ou un rejeu de file, le fait.)
-- QUOI (aucun droit ne change, donc pas d'interrupteur) :
--  ① ln_idempotenz_schluessel(p_fn, p_ln_id, p_request_id) : la clé
--     'rpc:<fn>:<ln_id>:<request_id>'. ANCIENNE CLÉ ENCORE CONSULTÉE : si un événement
--     porte déjà l'ancienne clé 'rpc:<fn>:<request_id>' POUR CE MÊME LN (event_log.ref_id),
--     elle rend l'ancienne clé — le rejeu d'un appel d'AVANT cette migration reste
--     « bereits_verarbeitet » ; pour un AUTRE LN, elle rend la nouvelle clé (le défaut).
--     Lecture par event_log.idempotenz_key (UNIQUE, donc indexé). Pas d'accès client :
--     revoke à public, anon, authenticated ; seules les RPC (SECURITY DEFINER) l'appellent.
--  ② GREFFE (comme 20261111421980) sur le CORPS EN PLACE de chacune des 6 RPC, lu par
--     pg_get_functiondef — jamais réécrit : l'unique motif
--       'rpc:<fn>:' || p_request_id
--     devient
--       public.ln_idempotenz_schluessel('<fn>', p_ln_id, p_request_id)
--     ln_einreichen (corps de 20261111111200, garde sans claim), ln_neu_zuordnen,
--     ln_pruefen, ln_zeitraum_zuordnen, ln_zuordnung_bestaetigen, ln_zuordnung_manuell.
--     Motif absent et pas encore greffé : la migration s'ARRÊTE (aucun rien silencieux).
--     Déjà greffé : sauté (REJOUABLE). Plus d'un motif : arrêt.
--  HORS PÉRIMÈTRE (aucun LN existant dans la clé) : ln_anfordern (Schicht),
--   ln_zeitraum_vorschlag (Baustelle + période), ln_erfassen (crée le LN ; 421930).
-- CE QUI NE CHANGE PAS : signatures, attributs, propriétaire, grants (create or replace
--  depuis pg_get_functiondef), gardes et droits, le reste des corps ; sans p_request_id :
--  rien. Aucune donnée, aucun DELETE, aucune table, aucun déclencheur.
-- ROLLBACK : rejouer pour chaque fonction pg_get_functiondef en remplaçant
--  public.ln_idempotenz_schluessel('<fn>', p_ln_id, p_request_id) par 'rpc:<fn>:' || p_request_id,
--  puis drop function if exists public.ln_idempotenz_schluessel(text, uuid, text).
-- BANC : src/__tests__/m2-s-chantier/ln-idempotenz-je-ln-pglite.test.js (et ln-04 dans
--  ln-rpc-garde-idempotenz-pglite.test.js, it retourné).
-- =============================================================================
create or replace function public.ln_idempotenz_schluessel(p_fn text, p_ln_id uuid, p_request_id text)
returns text
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_alt text := 'rpc:' || p_fn || ':' || p_request_id;
begin
  if p_request_id is null then return null; end if;
  -- l'appel d'AVANT 418550 pour CE LN : on garde sa clé, le rejeu reste reconnu
  if exists (select 1 from public.event_log e where e.idempotenz_key = v_alt and e.ref_id = p_ln_id) then
    return v_alt;
  end if;
  return 'rpc:' || p_fn || ':' || p_ln_id::text || ':' || p_request_id;
end;
$$;
revoke all on function public.ln_idempotenz_schluessel(text, uuid, text) from public, anon, authenticated;
grant execute on function public.ln_idempotenz_schluessel(text, uuid, text) to service_role;
comment on function public.ln_idempotenz_schluessel(text, uuid, text) is
  'S-CHANTIER ln-04 (ba-02, 12.11.2026) : clé d''idempotence rpc:<fn>:<ln_id>:<request_id> ; rend l''ancienne clé rpc:<fn>:<request_id> si elle a déjà servi pour CE LN.';

do $greffe$
declare
  v_fn   text;
  v_def  text;
  v_alt  text;
  v_neu  text;
  v_n    int;
begin
  foreach v_fn in array array['ln_einreichen', 'ln_neu_zuordnen', 'ln_pruefen',
                              'ln_zeitraum_zuordnen', 'ln_zuordnung_bestaetigen', 'ln_zuordnung_manuell'] loop
    select pg_get_functiondef(p.oid) into v_def
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = v_fn;
    if v_def is null then
      raise exception '418550 : fonction public.% introuvable', v_fn;
    end if;
    v_alt := '''rpc:' || v_fn || ':'' || p_request_id';
    v_neu := 'public.ln_idempotenz_schluessel(''' || v_fn || ''', p_ln_id, p_request_id)';
    if position(v_neu in v_def) > 0 then
      continue;                                   -- déjà greffée : rejouable
    end if;
    v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
    if v_n <> 1 then
      raise exception '418550 : % porte % fois le motif % (1 attendu) — rien greffé', v_fn, v_n, v_alt;
    end if;
    execute replace(v_def, v_alt, v_neu);
  end loop;
end
$greffe$;
