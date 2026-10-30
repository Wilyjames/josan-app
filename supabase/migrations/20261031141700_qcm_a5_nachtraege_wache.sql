-- =============================================================================
-- QCM A5 / A5.b · 30.10.2026 — UN AVENANT ACCORDÉ NE S'EFFACE PLUS, ET SEULE LA
-- PORTE « ENTSCHEIDEN » L'ACCORDE. K1-QCM-LOS-B, Zweig feat/qcm-los-a2.
-- =============================================================================
-- Inhaber, QCM 30.10 (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md) :
--   A5   b) « Bloquer la suppression tant qu'il y a des avenants approuvés
--           (corbeille) et vérifier l'approbation côté serveur »
--   A5.b a) « Remplacer la suppression par une annulation tracée (⚠ retrait
--           de la suppression) »
--
-- ① LE PAPIERKORB : state:projekte et state:nachtraege entrent dans la
--   Listen-Wache (EXT-19, 20261030290000) et donc dans le Papierkorb Stufe 2
--   (trg_93, 20261030300000). Une écriture client qui perd un projet ou un
--   Nachtrag est refusée (P0001 schrumpfen_verboten) ; la suppression passe
--   par la geste app_state_setzen_mit_entfernen et l'entrée est déposée au
--   Papierkorb (restaurer : sonder.vollzugriff, inchangé). Le client annonce
--   ses retraits (src/lib/schrumpfRefus.js LISTEN_FORMEN).
-- ② LA WACHE DES NACHTRÄGE `trg_19n_app_state_nachtrag_wache`, BEFORE INSERT
--   OR UPDATE OR DELETE sur state:nachtraege (et demo:) — sessions clientes
--   seulement (claims role authenticated/anon) ; le service n'est pas jugé :
--   (a) un Nachtrag `genehmigt` ou `abgerechnet` ne disparaît pas, même par
--       la geste nommée, même par DELETE de la ligne → P0001
--       nachtrag_genehmigt_loeschen_verboten ;
--   (b) il ne recule pas : genehmigt → abgerechnet | storniert seulement,
--       abgerechnet reste → P0001 nachtrag_status_verboten ;
--   (c) passer un Nachtrag à `genehmigt` ou `abgelehnt` (ou en poser un
--       ainsi) exige le domaine « Nachträge entscheiden » : le droit
--       schreiben.nachtrag_entscheiden OU le profil Dispo dans le réglage
--       Schreibrechte (la même union que trg_16) → 42501
--       nachtrag_entscheiden_fehlt.
--   Aucun nom de rôle ici. Les droits existants ne changent pas : seule la
--   suppression d'un avenant accordé est retirée (A5.b, ⚠ retrait voulu).
--
-- Rejouable : on conflict / drop constraint if exists / create or replace /
-- drop trigger if exists.
-- ROLLBACK :
--   drop trigger if exists trg_19n_app_state_nachtrag_wache on public.app_state;
--   drop trigger if exists trg_19n_app_state_nachtrag_wache_weg on public.app_state;
--   drop function if exists public.app_state_nachtrag_wache();
--   delete from public.app_state_listen_wache where grundschluessel in ('state:projekte', 'state:nachtraege');
--   (la contrainte élargie peut rester : elle ne retire rien)
-- =============================================================================

-- ① ---------------------------------------------------------------------------
insert into public.app_state_listen_wache (grundschluessel, teil, pfad, form, id_feld) values
  ('state:projekte',   '', '{}', 'liste', 'id'),
  ('state:nachtraege', '', '{}', 'liste', 'id')
on conflict (grundschluessel, teil) do update
  set pfad = excluded.pfad, form = excluded.form, id_feld = excluded.id_feld;

alter table public.papierkorb drop constraint if exists papierkorb_domaene;
alter table public.papierkorb add constraint papierkorb_domaene check (domaene in
  ('dokumente', 'ln', 'zeitbefunde', 'dokumentregister', 'dokumentregister_zeiger',
   'akten', 'lnanfragen', 'antraege', 'sonstige_antraege', 'plan', 'projekte', 'nachtraege'));

-- ② ---------------------------------------------------------------------------
create or replace function public.app_state_nachtrag_wache()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rolle  text;
  v_alt    jsonb := '[]'::jsonb;
  v_neu    jsonb := '[]'::jsonb;
  v_a      jsonb;
  v_n      jsonb;
  v_darf   boolean;
begin
  v_rolle := case when v_claims = '' then '' else coalesce(v_claims::jsonb ->> 'role', '') end;
  if v_rolle not in ('authenticated', 'anon') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  begin
    if tg_op <> 'INSERT' then v_alt := old.value::jsonb; end if;
    if tg_op <> 'DELETE' then v_neu := new.value::jsonb; end if;
  exception when others then
    return case when tg_op = 'DELETE' then old else new end;   -- illisible : rien à juger
  end;
  if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;
  if jsonb_typeof(v_neu) is distinct from 'array' then v_neu := '[]'::jsonb; end if;

  -- (a) + (b) : l'accordé ne disparaît pas et ne recule pas
  for v_a in select e from jsonb_array_elements(v_alt) e
              where jsonb_typeof(e) = 'object' and e ->> 'status' in ('genehmigt', 'abgerechnet')
                and coalesce(e ->> 'id', '') <> '' loop
    v_n := null;
    select e into v_n from jsonb_array_elements(v_neu) e
     where jsonb_typeof(e) = 'object' and e ->> 'id' = v_a ->> 'id' limit 1;
    if v_n is null then
      raise exception using errcode = 'P0001',
        message = 'nachtrag_genehmigt_loeschen_verboten: ' || coalesce(v_a ->> 'nr', v_a ->> 'id')
                  || ' ist ' || (v_a ->> 'status') || ' — stornieren statt löschen (QCM A5/A5.b)';
    end if;
    if not (coalesce(v_n ->> 'status', '') = v_a ->> 'status'
            or (v_a ->> 'status' = 'genehmigt' and v_n ->> 'status' in ('abgerechnet', 'storniert'))) then
      raise exception using errcode = 'P0001',
        message = 'nachtrag_status_verboten: ' || coalesce(v_a ->> 'nr', v_a ->> 'id') || ' '
                  || (v_a ->> 'status') || ' → ' || coalesce(v_n ->> 'status', '?');
    end if;
  end loop;

  -- (c) : accorder ou refuser, c'est la porte « Nachträge entscheiden »
  for v_n in select e from jsonb_array_elements(v_neu) e
              where jsonb_typeof(e) = 'object' and e ->> 'status' in ('genehmigt', 'abgelehnt') loop
    continue when exists (select 1 from jsonb_array_elements(v_alt) a
                           where jsonb_typeof(a) = 'object' and a ->> 'id' = v_n ->> 'id'
                             and a ->> 'status' = v_n ->> 'status');
    if v_darf is null then
      v_darf := coalesce(public.authorize('schreiben.nachtrag_entscheiden'), false)
                or coalesce(public.app_state_drole() = any (public.app_state_bereich_droles('nachtrag_entscheiden')), false);
    end if;
    if not v_darf then
      raise exception using errcode = '42501',
        message = 'nachtrag_entscheiden_fehlt: ' || coalesce(v_n ->> 'nr', v_n ->> 'id', '?')
                  || ' → ' || (v_n ->> 'status') || ' nur mit „Nachträge entscheiden“';
    end if;
  end loop;

  return case when tg_op = 'DELETE' then old else new end;
end $$;
revoke all on function public.app_state_nachtrag_wache() from public, anon, authenticated;

-- deux déclencheurs : la clause WHEN d'un INSERT ne lit pas OLD, celle d'un DELETE pas NEW
drop trigger if exists trg_19n_app_state_nachtrag_wache on public.app_state;
create trigger trg_19n_app_state_nachtrag_wache
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:nachtraege', 'demo:state:nachtraege'))
  execute function public.app_state_nachtrag_wache();
drop trigger if exists trg_19n_app_state_nachtrag_wache_weg on public.app_state;
create trigger trg_19n_app_state_nachtrag_wache_weg
  before delete on public.app_state
  for each row
  when (old.key in ('state:nachtraege', 'demo:state:nachtraege'))
  execute function public.app_state_nachtrag_wache();
