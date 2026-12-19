-- =============================================================================
-- 20261219510000 · V2-TERRAIN 19.12.2026 — A4 (audit final V2 16-52) · clé `fix:exklusiv_ressource_1219` (AUS par défaut).
-- L'EXCLUSIVITÉ D'UNE RESSOURCE ENTRE DEUX DEMANDES DIFFÉRENTES n'était ni garantie ni testée côté serveur
-- (`git grep -i "exclude using"` : 0 ; aucun banc de deux réservations concurrentes).
--
-- LE CHEMIN RÉEL D'ÉCRITURE. Unterkunft (state:unterkunft) et Fuhrpark (state:fuhrpark) s'écrivent, en prod, par
-- `kv_zeilen_setzen` (schreib_zeile.<d> = "ein") ou, à défaut, par le bloc (sSet) : les deux finissent par UNE écriture
-- de la ligne public.app_state de la clé (update … sous `for update`). Un seul garde BEFORE sur app_state tient donc
-- tous les chemins, et le verrou de ligne d'app_state sérialise déjà deux demandes simultanées sur le même domaine
-- (la seconde voit la valeur de la première, son CAS échoue, elle rejoue sa mutation sur l'état frais : c'est CE
-- rejeu que le garde juge).
--
-- LA RÈGLE (clé AN), jugée sur la valeur NOUVELLE contre l'ANCIENNE — seuls les conflits NOUVEAUX sont refusés
-- (un doublon déjà en base ne bloque jamais une autre écriture) :
--  ① Bett : dans une même Unterkunft, deux Belegungen du MÊME lit (nom de lit sans casse ni espaces de bord, non vide),
--     de DEUX personnes (maId différents ; sans maId, noms différents), dont les périodes se touchent
--     (jours, bornes incluses, bis vide = ouvert — la règle de l'écran, unterkunft/logic.js zeitraumUeberlappt).
--     Aujourd'hui l'écran l'AUTORISE avec un avertissement (« Bett … ×2 », événement bett_doppelt_belegt) :
--     la clé AN en fait un REFUS (décision métier : c'est l'objet d'A4).
--  ② Fahrzeug : deux périodes (zuordnungen[] avec `von`) du MÊME véhicule, à DEUX Mitarbeiter différents, qui se
--     chevauchent ([von, bis), bis vide = ouvert — la fermeture de l'écran pose bis = von de la suivante : bord à bord
--     n'est pas un chevauchement). L'écran ferme déjà la période précédente ; le garde tient l'édition des bornes,
--     un client ancien et la course entre deux onglets.
--  Refus : SQLSTATE P0001, message en allemand, sans nom de personne. Rien n'est écrit.
--  ③ Article (Material) : PAS dans ce fichier — le modèle « article exclusif » (pièce suivie par QR ou stock ≥ 0)
--     reste à trancher ; voir docs/schalter/fix-exklusiv-ressource-1219.md.
-- Clé AUS : la fonction rend NEW tout de suite (aucun calcul). Aucune table, aucune ligne écrite, aucune paie lue.
-- INVERSE : supabase/rollback/20261219510000_exklusiv_ressource_a4_inverse.sql.
-- =============================================================================

create or replace function public.exklusiv_a4_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:exklusiv_ressource_1219' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.exklusiv_a4_an() from public, anon;
grant execute on function public.exklusiv_a4_an() to authenticated, service_role;

-- les paires en conflit d'une valeur state:unterkunft : « u|b1|b2|lit » (b1 < b2)
create or replace function public.exklusiv_a4_bett_paare(p_wert jsonb)
returns setof text language sql immutable set search_path = '' as $$
  with b as (
    select u ->> 'id' as uid, e ->> 'id' as bid,
           lower(btrim(coalesce(e ->> 'bett', ''))) as bett,
           nullif(btrim(coalesce(e ->> 'maId', '')), '') as ma,
           lower(regexp_replace(btrim(coalesce(e ->> 'name', '')), '\s+', ' ', 'g')) as name,
           left(coalesce(e ->> 'von', ''), 10) as von, nullif(left(coalesce(e ->> 'bis', ''), 10), '') as bis
      from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'unterkuenfte') = 'array' then p_wert -> 'unterkuenfte' else '[]'::jsonb end) u,
           jsonb_array_elements(case when jsonb_typeof(u -> 'belegungen') = 'array' then u -> 'belegungen' else '[]'::jsonb end) e
     where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '')
  select b1.uid || '|' || b1.bid || '|' || b2.bid || '|' || b1.bett
    from b b1 join b b2 on b1.uid is not distinct from b2.uid and b1.bid < b2.bid and b1.bett = b2.bett
   where b1.bett <> '' and b1.von <> '' and b2.von <> ''
     and not (case when b1.ma is not null and b2.ma is not null then b1.ma = b2.ma else b1.name <> '' and b1.name = b2.name end)
     and (b1.bis is null or b1.bis >= b2.von) and (b2.bis is null or b2.bis >= b1.von);
$$;
revoke all on function public.exklusiv_a4_bett_paare(jsonb) from public, anon;
grant execute on function public.exklusiv_a4_bett_paare(jsonb) to authenticated, service_role;   -- appelée par le garde sous le rôle de l'écrivain ; pure (aucune lecture)

-- les paires en conflit d'une valeur state:fuhrpark : « fz|z1|z2 » (z1 < z2)
create or replace function public.exklusiv_a4_fahrzeug_paare(p_wert jsonb)
returns setof text language sql immutable set search_path = '' as $$
  with z as (
    select e ->> 'id' as zid, e ->> 'fahrzeugId' as fz, nullif(btrim(coalesce(e ->> 'mitarbeiterId', '')), '') as ma,
           coalesce(e ->> 'von', '') as von, nullif(coalesce(e ->> 'bis', ''), '') as bis
      from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'zuordnungen') = 'array' then p_wert -> 'zuordnungen' else '[]'::jsonb end) e
     where jsonb_typeof(e) = 'object' and coalesce(e ->> 'id', '') <> '' and coalesce(e ->> 'fahrzeugId', '') <> '')
  select z1.fz || '|' || z1.zid || '|' || z2.zid
    from z z1 join z z2 on z1.fz = z2.fz and z1.zid < z2.zid
   where z1.ma is not null and z2.ma is not null and z1.ma <> z2.ma and z1.von <> '' and z2.von <> ''
     and (z1.bis is null or z2.von < z1.bis) and (z2.bis is null or z1.von < z2.bis);
$$;
revoke all on function public.exklusiv_a4_fahrzeug_paare(jsonb) from public, anon;
grant execute on function public.exklusiv_a4_fahrzeug_paare(jsonb) to authenticated, service_role;   -- appelée par le garde sous le rôle de l'écrivain ; pure (aucune lecture)

create or replace function public.app_state_exklusiv_a4()
returns trigger language plpgsql set search_path = public, pg_temp as $$
declare
  v_key text; v_neu jsonb; v_alt jsonb := '{}'::jsonb; v_treffer text;
begin
  v_key := public.app_state_grundschluessel(new.key);
  if v_key not in ('state:unterkunft', 'state:fuhrpark') then return new; end if;
  if not public.exklusiv_a4_an() then return new; end if;
  -- Deux demandes concurrentes sur la même clé passent l'une après l'autre (verrou de transaction, libéré au commit/rollback) :
  -- la seconde relit la ligne écrite par la première (v_alt ci-dessous) et voit le conflit.
  perform pg_advisory_xact_lock(hashtext('exklusiv_a4:' || v_key));
  begin v_neu := new.value::jsonb; exception when others then return new; end;
  -- l'ancien : OLD sur un UPDATE ; sur un INSERT, la ligne déjà là (un upsert « insert … on conflict do update » passe
  -- d'abord par le BEFORE INSERT : sans cela, un doublon ANCIEN y paraîtrait neuf)
  begin
    if tg_op = 'UPDATE' then v_alt := coalesce(old.value::jsonb, '{}'::jsonb);
    else select coalesce(a.value::jsonb, '{}'::jsonb) into v_alt from public.app_state a where a.key = new.key; v_alt := coalesce(v_alt, '{}'::jsonb);
    end if;
  exception when others then v_alt := '{}'::jsonb; end;
  if v_key = 'state:unterkunft' then
    select p into v_treffer from public.exklusiv_a4_bett_paare(v_neu) p
     where p not in (select q from public.exklusiv_a4_bett_paare(v_alt) q) limit 1;
    if v_treffer is not null then
      raise exception 'Bett „%“ ist in diesem Zeitraum schon belegt — nichts gespeichert. Bitte ein anderes Bett oder einen anderen Zeitraum wählen.',
        split_part(v_treffer, '|', 4) using errcode = 'P0001', hint = 'exklusiv_a4:bett';
    end if;
  else
    select p into v_treffer from public.exklusiv_a4_fahrzeug_paare(v_neu) p
     where p not in (select q from public.exklusiv_a4_fahrzeug_paare(v_alt) q) limit 1;
    if v_treffer is not null then
      raise exception 'Das Fahrzeug ist in diesem Zeitraum schon einem anderen Mitarbeiter zugeordnet — nichts gespeichert.'
        using errcode = 'P0001', hint = 'exklusiv_a4:fahrzeug';
    end if;
  end if;
  return new;
end $$;
revoke all on function public.app_state_exklusiv_a4() from public, anon, authenticated;

drop trigger if exists trg_42_exklusiv_a4 on public.app_state;
create trigger trg_42_exklusiv_a4 before insert or update of value on public.app_state
  for each row execute function public.app_state_exklusiv_a4();

-- la Probe de la porte directe porte les mêmes BEFORE que app_state (règle de 20261103171100)
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then   -- monde sans 20261103171100 : pas de Probe
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
