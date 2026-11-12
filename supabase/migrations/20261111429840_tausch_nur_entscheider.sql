-- =============================================================================
-- M2 · zéro Tausch (audit-komm 11.11.2026, docs/AUDIT-1111/komm.md:85, NON COUVERT)
-- — un Schicht-Tausch (state:sonstige_antraege, typ « tausch ») n'est décidé
-- (→ genehmigt / abgelehnt) que par un profil qui a sonder.antrag_tausch.
--
-- FAUTE MESURÉE (droits de prod, 16 comptes, banc
-- src/__tests__/audit-komm-1111/s2-tausch-genehmigt-ohne-recht-pglite.test.js) :
-- les 4 décideurs accordent ; MA + 9 rôles refusés ; MAIS Lohn (ligne REST,
-- schreiben sur la clé) et Verwaltung (part app_state_eigen_schreiben) passent
-- un Tausch à « genehmigt » SANS le droit. Aucune garde serveur : trg_15_*
-- (sessions MA), trg_17_app_state_vorschuss (typ vorschuss seul),
-- trg_17_c15_e21_entscheiden (state:antraege seul, porte e21).
--
-- CORRECTION, derrière l'interrupteur NEUF
-- read_from["antraege.tausch_nur_entscheider"] = 'ein'
-- (AUS par défaut : la fonction rend NEW en première ligne, mot pour mot comme
-- aujourd'hui) :
--   toute entrée de antraege dont l'ancien OU le nouveau typ est « tausch »,
--   qui ARRIVE à genehmigt ou abgelehnt — statut changé, typ changé, ou entrée
--   neuve (pose directe d'un Tausch déjà décidé) — exige
--   authorize('sonder.antrag_tausch'), sinon 42501
--   « Keine Berechtigung — einen Schicht-Tausch entscheiden nur Profile mit
--   sonder.antrag_tausch ».
-- RESTE LIBRE (inchangé) : déposer (kollege / beantragt), retirer avant
--   décision (→ entfallen), pruefung / rueckfrage, genehmigt → umgesetzt,
--   sortir d'une décision (rückgängig), tout autre typ (Vorschuss : trg_17 et
--   20261111429100 inchangés), checkins ; et la RÉPONSE « nein » du collègue
--   nommé (kollege → abgelehnt avec kollegeAntwort = 'nein', antraege/
--   repository.js tauschKollegeAntwort) : c'est son refus, pas une décision.
-- PASSENT : service_role, écritures sans claims, écritures serveur marquées
--   josan.intern = 'on' (DEFINER internes). Une RPC DEFINER qui écrit avec les
--   claims de l'appelant (app_state_eigen_schreiben, papierkorb_wiederherstellen)
--   est jugée sur le droit de l'appelant : c'est le chemin de la Verwaltung.
--
-- MÉCANISME : garde SŒUR neuve, aucune greffe. app_state_vorschuss_garde
-- (greffée par 20261111429100) et app_state_ma_tausch_garde ne sont PAS
-- touchées : motifs disjoints par construction.
-- Déclencheur NEUF trg_17_app_state_tausch_entscheiden (BEFORE INSERT OR
-- UPDATE, ligne, WHEN key state:sonstige_antraege / demo:, sans table de
-- transition) ; son jumeau probe_* par dokumente_probe_wachen_angleichen().
-- Linéaire : une jointure par id (leçon S-PAIE-10), sortie immédiate quand la
-- nouvelle liste ne porte aucune entrée décidée.
-- REJOUABLE : create or replace ; drop trigger if exists.
-- FICHE : docs/schalter/antraege-tausch-nur-entscheider.md
-- Banc : src/__tests__/zero-tausch-1111/tausch-nur-entscheider-pglite.test.js
-- ROLLBACK : interrupteur AUS (immédiat) ; complet :
--   drop trigger if exists trg_17_app_state_tausch_entscheiden on public.app_state;
--   select public.dokumente_probe_wachen_angleichen();
--   drop function if exists public.app_state_tausch_entscheiden_garde(), public.tausch_nur_entscheider_an();
-- =============================================================================

create or replace function public.tausch_nur_entscheider_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'antraege.tausch_nur_entscheider' = 'ein'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.tausch_nur_entscheider_an() from public, anon, authenticated;

create or replace function public.app_state_tausch_entscheiden_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text;
  v_alt    jsonb;
  v_neu    jsonb;
  v_entsch constant text[] := array['genehmigt', 'abgelehnt'];
begin
  if not public.tausch_nur_entscheider_an() then return new; end if;   -- AUS : comme aujourd'hui
  v_claims := coalesce(current_setting('request.jwt.claims', true), '');
  begin
    if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  exception when others then return new;   -- claims illisibles : les autres gardes en jugent
  end;
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  if public.app_state_grundschluessel(new.key) is distinct from 'state:sonstige_antraege' then return new; end if;
  begin
    v_neu := new.value::jsonb -> 'antraege';
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb -> 'antraege'
                  else (select s.value::jsonb -> 'antraege' from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : trg_15/trg_16 en jugent
  end;
  if jsonb_typeof(v_neu) is distinct from 'array' then return new; end if;
  if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;
  if not exists (select 1 from jsonb_array_elements(v_neu) x
                  where jsonb_typeof(x) = 'object' and x ->> 'status' = any (v_entsch)) then
    return new;
  end if;
  if public.authorize('sonder.antrag_tausch') then return new; end if;
  if exists (
    with n as (
      select x e, x ->> 'id' id from jsonb_array_elements(v_neu) x
       where jsonb_typeof(x) = 'object' and x ->> 'status' = any (v_entsch)
    ), o as (
      select distinct on (x ->> 'id') x e, x ->> 'id' id from jsonb_array_elements(v_alt) x
       where jsonb_typeof(x) = 'object' and (x ->> 'id') is not null
       order by x ->> 'id'
    )
    select 1 from n left join o on o.id = n.id
     where (n.e ->> 'typ' = 'tausch' or o.e ->> 'typ' = 'tausch')
       and (o.e is null
            or (o.e ->> 'status') is distinct from (n.e ->> 'status')
            or (o.e ->> 'typ') is distinct from (n.e ->> 'typ'))
       -- la réponse « nein » du collègue nommé reste libre (pas une décision)
       and not (o.e is not null
                and o.e ->> 'typ' = 'tausch' and n.e ->> 'typ' = 'tausch'
                and o.e ->> 'status' = 'kollege' and n.e ->> 'status' = 'abgelehnt'
                and n.e ->> 'kollegeAntwort' = 'nein'
                and (o.e ->> 'kollegeAntwort') is null)
  ) then
    raise exception 'Keine Berechtigung — einen Schicht-Tausch entscheiden nur Profile mit sonder.antrag_tausch'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.app_state_tausch_entscheiden_garde() from public, anon, authenticated;

drop trigger if exists trg_17_app_state_tausch_entscheiden on public.app_state;
create trigger trg_17_app_state_tausch_entscheiden
  before insert or update on public.app_state
  for each row when (new.key in ('state:sonstige_antraege', 'demo:state:sonstige_antraege'))
  execute function public.app_state_tausch_entscheiden_garde();

-- Sonde : jeder BEFORE-INSERT/UPDATE-Wächter von app_state hat seinen Zwilling auf
-- dokumente_wache_probe (dokumente_probe_paritaet) — Muster 20261111421600.
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
