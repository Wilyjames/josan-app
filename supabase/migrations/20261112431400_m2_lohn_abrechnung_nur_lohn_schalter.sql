-- =============================================================================
-- M2.s-paie · 12.11.2026 — FAUTE-lohn-05 (HAUTE, paie ; banc de M1.ba-17) :
-- le DÉCOMPTE du Lohn-Manager s'écrit par le serveur sans droit de paie.
-- DERRIÈRE L'INTERRUPTEUR read_from["lohn:abrechnung_nur_lohn"] = "an",
-- STANDARD AUS (clé absente = mot pour mot aujourd'hui : la garde rend `new`
-- d'entrée, avant de lire quoi que ce soit).
-- =============================================================================
-- LE DÉCOMPTE (client, src/modules/zeitbefund/abrechnung.js ⑥) : une entrée
--   { art: "abrechnung", minuten, kategorie, text, akteur, … }
-- du TABLEAU `korrekturen` d'un Zeitbefund de state:zeitbefunde. Il fait foi
-- pour la paie (abrechnungVon → Lohn-Monat, DATEV, Nachweis) et pose
-- lmEntschieden (le plancher de 8 h ne s'applique plus). Le client le réserve
-- au droit sonder.zeit_abrechnen (rechtOderStandard, ABRECHNUNG_ROLLEN).
-- Le serveur, lui, le laissait écrire par app_state_eigen_schreiben (le chemin
-- « part » de l'Einsatzleitung et du Teamleiter) : correction de paie HORS app.
--
-- RÈGLE (interrupteur AN, session d'un compte : claims présents, rôle ≠
-- service_role, compte SANS public.hat_recht('sonder.zeit_abrechnen')) :
-- une entrée art = "abrechnung" NOUVELLE, MODIFIÉE (reprise comprise :
-- `zurueckgenommen` change l'entrée) ou RETIRÉE (demande M2 21:40Z : retirer
-- une décision de paie sans droit fait le même mal que l'écrire) dans le
-- tableau `korrekturen` d'un Zeitbefund est refusée. SQLSTATE 42501,
--   « Nur Lohnbuchhaltung, Geschäftsführung und Administrator rechnen Stunden ab »
-- (mot pour mot ABRECHNUNG_FALSCHE_ROLLE du client).
-- Jugement par Zeitbefund (clé de la carte) : une entrée de décompte du
-- nouveau document qui n'existe pas, À L'IDENTIQUE, parmi les entrées de
-- décompte du même Zeitbefund dans l'ancien document est « nouvelle ou
-- modifiée » ; une entrée de l'ancien absente, à l'identique, du nouveau est
-- « retirée » (Zeitbefund entier retiré compris). Tout le reste passe : les
-- notes (art ≠ abrechnung), les autres champs du Zeitbefund, les décomptes
-- inchangés (l'écran réécrit la carte ENTIÈRE ; seule la différence est jugée).
--
-- LE DROIT : celui de la prod, sans le trancher. sonder.zeit_abrechnen est
-- porté en prod par administrator, geschaeftsfuehrung, lohn ET teamleiter.
-- Le cas du Teamleiter (le concept Zeitbefund l'exclut) est posé au
-- propriétaire : il se règle par role_permissions (fiche), pas par ce code.
--
-- QUI PASSE TOUJOURS : le serveur sans claims (migrations, cron) et
-- service_role. Les données en place ne sont NI lues pour correction NI
-- touchées : aucune UPDATE, aucune DELETE ; un décompte ancien reste lisible
-- et réécrit tel quel par n'importe quel écrivain.
-- SPERRE : create trigger = SHARE ROW EXCLUSIVE bref sur app_state. Aucune donnée.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- FICHE : docs/schalter/lohn-abrechnung-nur-lohn.md
-- BANC  : src/__tests__/m2-s-paie/lohn-05-abrechnung-nur-lohn-pglite.test.js
-- ROLLBACK : drop trigger if exists trg_19z_zb_abrechnung_nur_lohn on public.app_state ;
--   select public.dokumente_probe_wachen_angleichen() ;
--   drop function if exists public.zeitbefund_abrechnung_nur_lohn_garde() ;
--   drop function if exists public.zeitbefund_abrechnung_eintraege(jsonb) ;
--   drop function if exists public.lohn_abrechnung_nur_lohn_an().
-- =============================================================================

create or replace function public.lohn_abrechnung_nur_lohn_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:abrechnung_nur_lohn' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_abrechnung_nur_lohn_an() from public, anon;
grant execute on function public.lohn_abrechnung_nur_lohn_an() to authenticated, service_role;
comment on function public.lohn_abrechnung_nur_lohn_an() is
  'M2 FAUTE-lohn-05 : interrupteur read_from["lohn:abrechnung_nur_lohn"] = "an" (AUS par défaut) de la garde serveur du décompte Zeitbefund.';

-- Les entrées de décompte d'un Zeitbefund : comme abrechnungsEintraege() du
-- client, seulement un TABLEAU korrekturen, seulement art = "abrechnung".
create or replace function public.zeitbefund_abrechnung_eintraege(p_zb jsonb)
returns setof jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select e.value
    from jsonb_array_elements(
           case when jsonb_typeof(p_zb) = 'object' and jsonb_typeof(p_zb -> 'korrekturen') = 'array'
                then p_zb -> 'korrekturen' else '[]'::jsonb end) e
   where jsonb_typeof(e.value) = 'object'
     and e.value ->> 'art' = 'abrechnung';
$$;
revoke all on function public.zeitbefund_abrechnung_eintraege(jsonb) from public, anon;
grant execute on function public.zeitbefund_abrechnung_eintraege(jsonb) to authenticated, service_role;

create or replace function public.zeitbefund_abrechnung_nur_lohn_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  r        record;
begin
  if not public.lohn_abrechnung_nur_lohn_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:zeitbefunde' then return new; end if;
  if public.hat_recht('sonder.zeit_abrechnen') then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : les autres gardes en jugent
  end;
  if coalesce(jsonb_typeof(v_neu), '') <> 'object' then v_neu := '{}'::jsonb; end if;
  if coalesce(jsonb_typeof(v_alt), '') <> 'object' then v_alt := '{}'::jsonb; end if;
  for r in
    select coalesce(n.key, a.key) k, n.value zb_neu, a.value zb_alt
      from jsonb_each(v_neu) n
      full join jsonb_each(v_alt) a on a.key = n.key
     where n.value is distinct from a.value
  loop
    if exists (   -- nouvelle ou modifiée
      select 1
        from public.zeitbefund_abrechnung_eintraege(r.zb_neu) e(v)
       where not exists (select 1 from public.zeitbefund_abrechnung_eintraege(r.zb_alt) a(v)
                          where a.v = e.v)
    ) or exists (   -- retirée
      select 1
        from public.zeitbefund_abrechnung_eintraege(r.zb_alt) a(v)
       where not exists (select 1 from public.zeitbefund_abrechnung_eintraege(r.zb_neu) e(v)
                          where e.v = a.v)
    ) then
      raise exception 'Nur Lohnbuchhaltung, Geschäftsführung und Administrator rechnen Stunden ab'
        using errcode = '42501',
              detail  = 'lohn:abrechnung_nur_lohn — Zeitbefund ' || r.k;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.zeitbefund_abrechnung_nur_lohn_garde() from public, anon, authenticated;

drop trigger if exists trg_19z_zb_abrechnung_nur_lohn on public.app_state;
create trigger trg_19z_zb_abrechnung_nur_lohn
  before insert or update on public.app_state
  for each row when (new.key in ('state:zeitbefunde', 'demo:state:zeitbefunde'))
  execute function public.zeitbefund_abrechnung_nur_lohn_garde();

-- Sonde : chaque garde BEFORE INSERT/UPDATE d'app_state a son jumeau sur
-- dokumente_wache_probe (même motif que 20261111429810).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
