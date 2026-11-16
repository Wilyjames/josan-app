-- =============================================================================
-- 20261113433050 · train 39 · E7 (audit trains 1–37) — K3 04-1 « MEINE
-- DOKUMENTE » : le Mitarbeiter voit le fichier et le nom de SES pièces.
-- Reprise de 20261031123100_k3_meine_dokumente (jamais posée), SOUS AUS.
-- OUI M4 (…nsd7, relayé par M5 …tpkx) : périmètre RPC + écran ma-profil, sous
-- clé AUS. Numéro A.mig (…y5em). Cadre de relecture ①–⑥ d'A.mig.
-- =============================================================================
-- BEFUND (code de m1/e7-qcm-1113 @fe1d27b648) :
--   verwaltung/repository.js l.488 SENSIBEL = dateiId, fname, notiz : ils vivent
--   dans la Personalakte (n°403, state:personalakte), fermée au compte
--   mitarbeiter. « Meine Nachweise » (lib/befaehigungen.js nachweisSicht) ne
--   montre que les pièces issues d'un Nachweis (types ausNachweis / qualis),
--   sans fichier. Les pièces déposées par la Verwaltung (contrat, attestations,
--   Belehrungen…) n'arrivent pas à l'homme.
-- LA PORTE ÉTROITE :
--   ① session Mitarbeiter seulement (app_state_ma_sitzung, corps prod
--     20261103120000 ; 433010 l'étend sous sa propre clé AUS) : un compte
--     Dispo → 0 ligne ;
--   ② « ses » pièces = maDokumente[].mitarbeiterId dans app_state_eigene_ids()
--     (dernière définition prod 20261107135000) : EXACTEMENT la règle de la part
--     « eigen » de state:verwaltung (20261027040100, maDokumente eigen
--     mitarbeiterId) qu'il lit déjà. Pas d'identifiant → 0 ligne, jamais « tout ».
--     (eigene_mitarbeiter_id() ne lit que profiles.mitarbeiter_uuid : la part
--     eigen, elle, accepte aussi mitarbeiter_id ; on suit la part eigen.)
--   ③ ne sort QUE : id, typ_id, name (nom du type), ausgestellt, ablauf,
--     datei_id, fname. Ni notiz, ni pruefung, ni kategorie. Supprimées /
--     archivées (deletedAt) exclues.
--   ④ REVOKE public, anon ; GRANT authenticated.
-- INTERRUPTEUR : app_config.read_from["ma:meine_dokumente"] = "an".
--   AUS (standard, clé absente) : 0 ligne — RIEN ne change pour personne.
--   AN : l'homme voit, en plus de ce qu'il voit déjà, le fichier et le nom de
--   SES pièces actives, quelle que soit la catégorie (schein, pruefung,
--   medizinisch — la sienne —, vertrag, aufenthalt_arbeit, psa_quittung,
--   sonstiges). Personne ne perd rien. Fiche : docs/schalter/ma-meine-dokumente.md.
-- AUCUN DROIT NE CHANGE : role_permissions, rechte_katalog, policies,
--   lesematrix intouchés. Le fichier lui-même se lit par la porte habituelle
--   (file:<id>, « le sien », 20261027040700).
-- Banc : src/__tests__/e7-1113/k3-meine-dokumente-pglite.test.js.
-- REJOUABLE : create or replace, revoke/grant.
-- ROLLBACK :
--   update public.app_config set value = value - 'ma:meine_dokumente' where key = 'read_from';
--   drop function if exists public.meine_dokumente();
-- =============================================================================

create or replace function public.meine_dokumente()
returns table (id text, typ_id text, name text, ausgestellt text, ablauf text, datei_id text, fname text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_ids  text[];
  v_vw   jsonb;
  v_akte jsonb;
begin
  if not coalesce((select c.value ->> 'ma:meine_dokumente' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return;                                                     -- AUS : rien
  end if;
  if auth.uid() is null or not public.app_state_ma_sitzung() then
    return;                                                     -- pas une session Mitarbeiter : rien
  end if;
  v_ids := public.app_state_eigene_ids();
  if coalesce(cardinality(v_ids), 0) = 0 then
    return;                                                     -- aucun identifiant : rien, jamais « tout »
  end if;
  begin
    select a.value::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
    select a.value::jsonb into v_akte from public.app_state a where a.key = 'state:personalakte';
  exception when others then
    return;                                                     -- valeur illisible : rien, le profil ne tombe pas
  end;
  if v_vw is null or jsonb_typeof(v_vw -> 'maDokumente') is distinct from 'array' then
    return;
  end if;
  if jsonb_typeof(v_akte -> 'dokumente') is distinct from 'object' then
    v_akte := null;
  end if;
  return query
    select d ->> 'id',
           d ->> 'typId',
           coalesce(t.typ ->> 'name', 'Dokument'),
           d ->> 'ausgestelltAm',
           d ->> 'ablaufAm',
           coalesce(v_akte -> 'dokumente' -> (d ->> 'id') ->> 'dateiId', d ->> 'dateiId'),
           coalesce(v_akte -> 'dokumente' -> (d ->> 'id') ->> 'fname', d ->> 'fname')
      from jsonb_array_elements(v_vw -> 'maDokumente') as d
      left join lateral (
        select x as typ
          from jsonb_array_elements(case when jsonb_typeof(v_vw -> 'dokumentTypen') = 'array'
                                         then v_vw -> 'dokumentTypen' else '[]'::jsonb end) as x
         where x ->> 'id' = d ->> 'typId'
         limit 1) t on true
     where jsonb_typeof(d) = 'object'
       and d ->> 'mitarbeiterId' = any (v_ids)
       and coalesce(d ->> 'deletedAt', '') = '';
end;
$$;

comment on function public.meine_dokumente() is
  'E7 433050 (K3 04-1) : sous read_from[ma:meine_dokumente] = an, les pièces actives du Mitarbeiter appelant (règle de la part eigen : app_state_eigene_ids), avec dateiId/fname de la Personalakte ; ni notiz, ni pruefung. AUS : 0 ligne.';

revoke all on function public.meine_dokumente() from public, anon;
grant execute on function public.meine_dokumente() to authenticated;
