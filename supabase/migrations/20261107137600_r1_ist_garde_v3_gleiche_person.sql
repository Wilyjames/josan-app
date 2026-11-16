-- =============================================================================
-- R1 / ZF-06 · GARDE v3 (06.11.2026) — LE DÉPLACEMENT PUR GARDE SON HOMME.
-- =============================================================================
-- REMPLACE la règle de 20261107137500 (jamais posée ; elle reste dans l'arbre
-- parce que des bancs la citent, et n'est pas réécrite). La garde
-- app_state_ist_pruefung_garde de 137500 appelle
-- app_state_ist_reine_verschiebung : SEULE cette fonction d'aide est redéfinie
-- ici. La garde elle-même, sa branche Mitarbeiter, ses messages : inchangés.
--
-- CONSTAT ZF-06-g (C.aud-zeit, coord/audit-zeiterfassung ee75a093a, contre-
-- épreuve de bancs/zf06-verdict-server.test.js) : avec 137500, une
-- Einsatzleitung SANS sonder.zeit_abrechnen écrit { rangée 0 : la case
-- geprüft de la rangée 1 } en vidant la rangée 1, PLAN INTACT → accepté. La
-- Prüfung du Lohn-Manager (et ses heures « ok ») se posait sur la case d'une
-- AUTRE personne.
--
-- CE QUI CHANGE : un déplacement n'est reconnu que si, EN PLUS des conditions
-- de 137500 (case identique, même semaine/jour, rangée du dessous ou autre
-- Kasten, source quittée), la PERSONNE de la case source est celle que le plan
-- porte MAINTENANT à la cible :
--   · personne source : la ligne ist_zeiten de la case (miroir kvs_ist, posée
--     avec le plan du moment de la saisie), sinon maId / name de la case ;
--   · personne cible : la cellule du plan (plan:week:<semaine>, même lecture
--     que kvs_ist_person : « abgerechnet als » d'abord) ;
--   · même identifiant si les deux en ont un, sinon même nom (casse et
--     espaces ignorés) ; une identité inconnue d'un côté → PAS un déplacement
--     reconnu → contrôles normaux (le doute ne fabrique pas de droit).
-- Le plan s'écrit donc AVANT la réindexation : l'app attend l'écriture de la
-- semaine (lib/zeileEinsatzNachziehen.js ; dupB attend déjà dupGespeichert).
-- RISQUE NOMMÉ : une case geprüft/Meldung SANS identité (ni maId/name, ni ligne
-- ist_zeiten — miroir kv_spiegel.ist éteint) n'est pas reconnue : sa
-- réindexation est refusée, et la chute est NOMMÉE à l'écran (toast) comme
-- avant. La case simple, elle, passe par les contrôles normaux.
--
-- ROLLBACK : rejouer app_state_ist_reine_verschiebung de 20261107137500, puis
--   drop function if exists public.app_state_ist_gleiche_person(text, jsonb, text);
--   drop function if exists public.app_state_ist_plan_person(text);
--   drop function if exists public.app_state_ist_quell_person(text, jsonb);
-- =============================================================================

create or replace function public.app_state_ist_plan_person(p_k text, out mid uuid, out mname text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_m    text[] := regexp_match(coalesce(p_k, ''), '^(.*)_(\d+)_(\d+)_(\d+)$');
  v_w    jsonb;
  v_z    jsonb;
  v_id   text;
  v_name text;
begin
  if v_m is null then return; end if;
  begin
    select public.app_state_ma_json(s.value) into v_w from public.app_state s where s.key = 'plan:week:' || v_m[1];
    v_z := v_w -> 'blocks' -> (v_m[2]::int) -> 'p' -> (v_m[4]::int) -> (v_m[3]::int);
    if jsonb_typeof(v_z) = 'array' then
      if nullif(btrim(coalesce(v_z ->> 2, '')), '') is not null then
        v_name := btrim(v_z ->> 2);
        v_id := nullif(btrim(coalesce(v_z ->> 5, '')), '');
      else
        v_name := nullif(btrim(coalesce(v_z ->> 1, '')), '');
        v_id := nullif(btrim(coalesce(v_z ->> 4, '')), '');
      end if;
    end if;
  exception when others then return;   -- le doute ne fabrique pas de lien
  end;
  mid := case when v_id is not null then public.kv_mitarbeiter_id(v_id) end;
  mname := v_name;
end $$;
revoke all on function public.app_state_ist_plan_person(text) from public, anon, authenticated;

create or replace function public.app_state_ist_quell_person(p_k text, p_v jsonb, out mid uuid, out mname text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_id text;
begin
  select z.mitarbeiter_id, nullif(btrim(coalesce(z.ma_name, '')), '') into mid, mname
    from public.ist_zeiten z where z.source_key = 'state:ist|' || p_k limit 1;
  if mid is null and mname is null and jsonb_typeof(p_v) = 'object' then
    v_id := nullif(btrim(coalesce(p_v ->> 'maId', '')), '');
    mname := nullif(btrim(coalesce(p_v ->> 'name', '')), '');
    mid := case when v_id is not null then public.kv_mitarbeiter_id(v_id) end;
  end if;
end $$;
revoke all on function public.app_state_ist_quell_person(text, jsonb) from public, anon, authenticated;

create or replace function public.app_state_ist_gleiche_person(p_quelle text, p_v jsonb, p_ziel text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select case
             when q.mid is not null and t.mid is not null then q.mid = t.mid
             when q.mname is not null and t.mname is not null then lower(btrim(q.mname)) = lower(btrim(t.mname))
             else false
           end
      from public.app_state_ist_quell_person(p_quelle, p_v) q,
           public.app_state_ist_plan_person(p_ziel) t), false)
$$;
revoke all on function public.app_state_ist_gleiche_person(text, jsonb, text) from public, anon, authenticated;

create or replace function public.app_state_ist_reine_verschiebung(p_alt jsonb, p_neu jsonb, p_k text, p_b jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((
    select true
      from jsonb_each(case when jsonb_typeof(p_alt) = 'object' then p_alt else '{}'::jsonb end) a(k, v),
           lateral (select regexp_match(p_k, '^(.*)_(\d+)_(\d+)_(\d+)$') m,
                           regexp_match(a.k, '^(.*)_(\d+)_(\d+)_(\d+)$') q) x
     where x.m is not null and x.q is not null
       and a.k <> p_k
       and jsonb_typeof(p_b) = 'object' and a.v = p_b
       and (p_neu -> a.k) is distinct from a.v
       and x.q[1] = x.m[1] and x.q[3]::int = x.m[3]::int
       and ((x.q[2]::int = x.m[2]::int and x.q[4]::int > x.m[4]::int)
            or (x.q[4]::int = x.m[4]::int and x.q[2]::int <> x.m[2]::int))
       and public.app_state_ist_gleiche_person(a.k, a.v, p_k)   -- v3 · ZF-06-g : la case garde son homme
     limit 1), false)
$$;
revoke all on function public.app_state_ist_reine_verschiebung(jsonb, jsonb, text, jsonb) from public, anon, authenticated;
