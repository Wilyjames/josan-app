-- =============================================================================
--  G39 · LA MITARBEITERIN NE LIT QUE SES CLOCHES.
--
--  DÉCISION DE WILFRID (09.11.2026, audit Business, relayée par A, kzwp) :
--  la session Mitarbeiter ne lit que ce qui est à elle.
--
--  CONSTAT (mesuré au banc PGlite, S1 EIN) : public.glocke_meldungen
--  (20261106140300), SECURITY DEFINER, rendait TOUTES les lignes de
--  public.notifications à qui lit state:notifv2 — la RLS de la table
--  (notifications_select, « eigener Empfang ODER eigener Kanal ») ne joue pas
--  sous DEFINER. Une MA recevait « dispo:lohn », « ma:<autre> »… et le tri se
--  faisait au navigateur (passtZuWho, src/modules/notifications/logic.js).
--  En prod (notifications:kv = aus), c'est LE chemin vivant de la cloche.
--
--  LE GESTE : glocke_meldungen GREFFÉE (le corps en place, masques m6 et ⑩
--  intacts), deux lignes :
--   · hors bureau (glocke_buero faux : le juge de m6, role <> 'mitarbeiter' et
--     profil actif), seulement les cloches à elle : « ma:* », « ma:<un de ses
--     ids> » (glocke_meine_ids), « konto:<son compte> », ou empfaenger_id =
--     son compte — la règle de passtZuWho, au serveur. Le bureau : inchangé ;
--   · la porte d'entrée : hors bureau, elle ne dépend plus de la copie KV
--     state:notifv2. La porte C15 E16 (20261031160100 : dispomsgs, notifv2,
--     file:dokp-* — les trois clés que nomme la décision) peut donc être
--     basculée sans que la MA perde SES cloches. Basculer E16 reste le geste
--     de A (interrupteur app_state_c15_schalter, Standard AUS), valable tant
--     que notifications:kv = aus : en mode kv la MA écrit encore la copie.
--  Aucun droit, aucune politique, aucune donnée, aucun interrupteur.
--
--  ROLLBACK :
--    rejouer glocke_meldungen de 20261106140300 (le corps de 140300, sans les deux lignes G39) ;
--    drop function if exists public.glocke_ist_meine(text, uuid, text[]), public.glocke_meine_ids(), public.glocke_buero();
-- =============================================================================

-- ⓪ le juge : cette adresse de cloche est-elle à la session ? -------------------
create or replace function public.glocke_meine_ids()
returns text[]
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select array_remove(array[(select a.ma_id from public.app_state_ma_akte() a)], null)
         || coalesce(public.app_state_eigene_ids(), '{}'::text[]);
$$;
revoke all on function public.glocke_meine_ids() from public, anon;
grant execute on function public.glocke_meine_ids() to authenticated, service_role;

create or replace function public.glocke_ist_meine(p_an text, p_empfaenger uuid, p_ids text[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select auth.uid() is not null and (
        (p_empfaenger is not null and p_empfaenger = auth.uid())
     or p_an = 'ma:*'
     or p_an = 'konto:' || auth.uid()::text
     or (p_an like 'ma:%' and substr(p_an, 4) = any (coalesce(p_ids, '{}'::text[]))));
$$;
revoke all on function public.glocke_ist_meine(text, uuid, text[]) from public, anon;
grant execute on function public.glocke_ist_meine(text, uuid, text[]) to authenticated, service_role;
comment on function public.glocke_ist_meine(text, uuid, text[]) is
  'G39 (Wilfrid 09.11.2026) : passtZuWho côté serveur pour une session Mitarbeiter — ma:*, ma:<ses ids> (glocke_meine_ids), konto:<son compte>, ou son empfaenger_id.';

-- ① glocke_meldungen : GREFFE sur le corps en place (140300 en prod ; 140200,
--    120500 ou 230400 dans un banc qui monte un monde plus ancien). Deux motifs,
--    chacun unique : la porte d'entrée, et la fin de la requête (« order by »).
--    Le juge « bureau » est celui de m6 (role <> 'mitarbeiter', profil actif),
--    lu une fois (InitPlan), comme les ids de la MA.
create or replace function public.glocke_buero()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select p.role <> 'mitarbeiter' from public.profiles p where p.id = auth.uid() and p.aktiv), false);
$$;
revoke all on function public.glocke_buero() from public, anon;
grant execute on function public.glocke_buero() to authenticated, service_role;

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.glocke_meldungen(text[])');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_t1  text := E'  if not public.app_state_lesbar(''state:notifv2'') then\n';
  v_n1  text := E'  -- G39 : hors bureau, la cloche ne dépend plus de la copie KV (porte E16) : la session lit SES cloches.\n'
             || E'  if not (public.app_state_lesbar(''state:notifv2'') or not (select public.glocke_buero())) then\n';
  v_t2  text := E'     order by n.quelle_id, n.created_at desc, n.id;\n';
  v_n2  text := E'       -- G39 (Wilfrid 09.11.2026) : hors bureau, seulement les cloches à elle (passtZuWho au serveur)\n'
             || E'       and ((select public.glocke_buero()) or public.glocke_ist_meine(n.an, n.empfaenger_id, (select public.glocke_meine_ids())))\n'
             || v_t2;
begin
  if position('glocke_ist_meine' in coalesce(v_def, '')) > 0 then return; end if;
  if v_def is null or position(v_t1 in v_def) = 0 or position(v_t2 in v_def) = 0 then
    raise notice 'G39 : greffe sautée — glocke_meldungen ou motif absent (%)', coalesce(v_oid::text, 'fonction absente');
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_t1, ''))) / length(v_t1) <> 1
     or (length(v_def) - length(replace(v_def, v_t2, ''))) / length(v_t2) <> 1 then
    raise exception 'G39 : glocke_meldungen — un motif n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(replace(v_def, v_t1, v_n1), v_t2, v_n2);
end
$do$;
