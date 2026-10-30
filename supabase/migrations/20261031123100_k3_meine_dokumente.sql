-- =============================================================================
-- 20261031123100 · K3-W1F-2 · Audit 2026-10-30, Bereich 04, Befund 04-1
-- « MEINE DOKUMENTE » — LE MITARBEITER VOIT SES PIÈCES, ET PEUT LES OUVRIR.
-- =============================================================================
-- BEFUND : la Verwaltung dépose pour un homme son contrat, ses attestations,
-- ses Belehrungen, ses Nachweise (state:verwaltung.maDokumente[]). Le fichier
-- et son nom vivent dans la Personalakte (n°403 : state:personalakte, que le
-- compte `mitarbeiter` ne lit pas). Le profil ne montrait donc que les types
-- `ausNachweis`, sans fichier, et rien d'autre.
--
-- LA PORTE ÉTROITE, sur le modèle de `meine_lohnabrechnungen()`
-- (20260924100000) : aucune entrée en paramètre, le compte appelant par
-- `eigene_mitarbeiter_id()`, sa fiche par `mitarbeiter.source_key`, et
-- SEULEMENT ses documents actifs (`deletedAt` vide), avec `dateiId`/`fname`.
-- La note (`notiz`) et la Prüfung restent à la Verwaltung : elles ne sortent
-- pas. Le fichier lui-même se lit ensuite par la porte habituelle
-- (`file:<id>`) : le sien lui est déjà ouvert (20261027040700, « le sien »).
--
-- AUCUN DROIT NE CHANGE : role_permissions, rechte_katalog, policies et
-- lesematrix intouchés. La fonction ne rend que des lignes de l'appelant.
-- REJOUABLE : create or replace, puis revoke/grant.
-- ROLLBACK : drop function public.meine_dokumente();
-- =============================================================================

create or replace function public.meine_dokumente()
returns table (id text, typ_id text, name text, kategorie text,
               ausgestellt text, ablauf text, datei_id text, fname text)
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_ma   uuid := public.eigene_mitarbeiter_id();
  v_key  text;
  v_vw   jsonb;
  v_akte jsonb;
begin
  -- ① aucun compte lié à une fiche : aucune ligne, jamais « tout le monde ».
  if v_ma is null then return; end if;
  select m.source_key into v_key
    from public.mitarbeiter m
   where m.id = v_ma and m.deleted_at is null;
  if v_key is null or v_key = '' then return; end if;

  select a.value::text::jsonb into v_vw from public.app_state a where a.key = 'state:verwaltung';
  if v_vw is null or jsonb_typeof(v_vw->'maDokumente') is distinct from 'array' then return; end if;
  select a.value::text::jsonb into v_akte from public.app_state a where a.key = 'state:personalakte';

  -- ② ses documents actifs, le nom du type, et la part « fichier » de la
  --    Personalakte (sans la note).
  return query
    select d->>'id',
           d->>'typId',
           coalesce(t.typ->>'name', 'Dokument'),
           t.typ->>'kategorie',
           d->>'ausgestelltAm',
           d->>'ablaufAm',
           coalesce(v_akte->'dokumente'->(d->>'id')->>'dateiId', d->>'dateiId'),
           coalesce(v_akte->'dokumente'->(d->>'id')->>'fname', d->>'fname')
      from jsonb_array_elements(v_vw->'maDokumente') as d
      left join lateral (
        select x as typ
          from jsonb_array_elements(case when jsonb_typeof(v_vw->'dokumentTypen') = 'array'
                                         then v_vw->'dokumentTypen' else '[]'::jsonb end) as x
         where x->>'id' = d->>'typId'
         limit 1) t on true
     where jsonb_typeof(d) = 'object'
       and d->>'mitarbeiterId' = v_key
       and coalesce(d->>'deletedAt', '') = '';
exception
  -- Un document illisible ne fait pas tomber le profil : zéro ligne.
  when others then return;
end;
$$;

comment on function public.meine_dokumente() is
  'K3 04-1 (30.10.2026) : les documents actifs du compte appelant (eigene_mitarbeiter_id -> mitarbeiter.source_key), '
  'avec dateiId/fname de la Personalakte, sans notiz ni pruefung. Aucun parametre ; aucun droit ne change.';

revoke all on function public.meine_dokumente() from public;
revoke all on function public.meine_dokumente() from anon;
grant execute on function public.meine_dokumente() to authenticated;
