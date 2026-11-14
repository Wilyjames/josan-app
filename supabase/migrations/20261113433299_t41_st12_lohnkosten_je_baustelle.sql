-- =============================================================================
--  T41 · ST-12 (14.11.2026, couloir SQL M1.a3-sql, compte M5) — SANS NUMÉRO : M4 numérote.
--  LE COÛT DU TRAVAIL PAR CHANTIER ET PAR MOIS, PAR UNE PORTE SERVEUR ÉTROITE, SOUS AUS.
-- =============================================================================
--  Source : l3-statistiker @865474d08e, 20261008130000 (jamais en prod). RÉÉCRITE sur la
--  prod d'aujourd'hui, pas recopiée :
--   · le droit est celui d'aujourd'hui : la clé state:lohnkosten se lit par
--     personalkosten.select (20261009150000) ou lohn.select (app_state_lesbar).
--     La porte demande EXACTEMENT cela : aucun lecteur nouveau, aucun droit créé ;
--     pas de lohnkosten.select (la source), pas de retrait de lohn.select (déjà fait
--     le 09.10) ;
--   · PAS de seuil de têtes (MIN_KOEPFE de la source) : décision C7 du propriétaire
--     (30.10, statistik/lohnSichtbarkeit.js) — le chiffre reste, la ligne porte
--     l'avertissement « petit groupe » côté client. La photo d'aujourd'hui ne porte
--     d'ailleurs pas de _koepfe ;
--   · les seaux sans chantier (#ohneBaustelle:…, A17 du 22.10) sont rendus comme des
--     lignes : ils comptent dans le total de l'entreprise.
--  CE QUE LA PORTE REND : pour UN mois AAAA-MM, une ligne par chantier (ou seau) :
--      baustelle text, monat text, summe_ct bigint, stand text (date de dépôt de la photo).
--  Jamais un nom, un taux, une heure, une ligne par personne, une autre clé, un autre mois.
--  La porte LIT la photo déposée par qui a les taux ; elle ne recalcule aucune paie
--  (seule autorité de calcul : src/lib/lohn.js). L'appelant ne nomme jamais sa clé :
--  deux noms fermés, state:lohnkosten ou demo:state:lohnkosten, choisis par un booléen.
--  Refus : mois mal formé → 22023 ; sans le droit → 42501 avec le motif. Pas de photo
--  ou mois absent → zéro ligne (l'écran dit « ? »).
--  INTERRUPTEUR : read_from["statistik:lohnkosten_server"] = "an". Clé absente (standard)
--  = AUS : la porte ne rend rien (zéro ligne), le client garde sa lecture d'aujourd'hui.
--  Aucun droit retiré, aucune donnée, aucun DELETE, aucune fonction existante modifiée.
--  Rejouable. Part client (statistik/lohnkosten.js) : C2b, M2.s-wagons37b.
--  Banc : src/__tests__/t41-sql/st12-lohnkosten-je-baustelle-pglite.test.js.
--  ROLLBACK : immédiat : update public.app_config set value = value - 'statistik:lohnkosten_server' where key = 'read_from';
--    complet : drop function if exists public.lohnkosten_je_baustelle(text, boolean);
-- =============================================================================

create or replace function public.lohnkosten_je_baustelle(p_monat text, p_demo boolean default false)
returns table (baustelle text, monat text, summe_ct bigint, stand text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $fn$
declare
  v_key   text;
  v_txt   text;
  v_roh   jsonb;
  v_zelle jsonb;
begin
  if not coalesce((select c.value ->> 'statistik:lohnkosten_server' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return;   -- AUS : comme aujourd'hui (la porte n'existe pas pour le client)
  end if;
  -- le mois d'abord : rien n'est lu pour une demande mal formée
  if p_monat is null or p_monat !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then
    raise exception 'lohnkosten_je_baustelle : % n''est pas un mois AAAA-MM ; la porte ne rend que la somme par chantier et par mois',
      coalesce(quote_literal(p_monat), 'NULL') using errcode = '22023';
  end if;
  -- le droit d'aujourd'hui sur la clé (20261009150000), ni plus ni moins
  if not (public.authorize('personalkosten.select') or public.authorize('lohn.select')) then
    raise exception 'lohnkosten_je_baustelle : ce compte ne porte ni personalkosten.select ni lohn.select ; la porte ne rend que le coût agrégé par chantier et par mois'
      using errcode = '42501';
  end if;
  v_key := case when coalesce(p_demo, false) then 'demo:state:lohnkosten' else 'state:lohnkosten' end;
  select nullif(a.value, '') into v_txt from public.app_state a where a.key = v_key;
  if v_txt is null then
    return;   -- aucune photo
  end if;
  begin
    v_roh := v_txt::jsonb;
  exception when others then
    raise exception 'lohnkosten_je_baustelle : la photo % n''est pas du JSON lisible ; aucune somme pour %', v_key, p_monat
      using errcode = '22P02';
  end;
  if jsonb_typeof(v_roh) <> 'object' then
    return;
  end if;
  v_zelle := v_roh -> p_monat;
  if v_zelle is null or jsonb_typeof(v_zelle) <> 'object' then
    return;   -- ce mois n'a pas été photographié
  end if;
  return query
    select e.key::text,
           p_monat,
           round((e.value #>> '{}')::numeric)::bigint,
           case when jsonb_typeof(v_zelle -> '_ts') = 'string' then v_zelle ->> '_ts' end
      from jsonb_each(v_zelle) e
     where left(e.key, 1) <> '_'              -- _ts et toute clé de service : pas des chantiers
       and jsonb_typeof(e.value) = 'number'
     order by 1;
end;
$fn$;
revoke execute on function public.lohnkosten_je_baustelle(text, boolean) from public, anon;
grant execute on function public.lohnkosten_je_baustelle(text, boolean) to authenticated, service_role;

comment on function public.lohnkosten_je_baustelle(text, boolean) is
  'T41 ST-12 (14.11.2026, d''après 20261008130000) : sous read_from["statistik:lohnkosten_server"] = "an", rend pour UN mois AAAA-MM la somme (centimes) par chantier de la photo state:lohnkosten (ou demo:), avec sa date de dépôt. Droit = celui de la clé aujourd''hui (personalkosten.select ou lohn.select). Sans seuil de têtes (décision C7). Ne recalcule aucune paie. AUS = zéro ligne.';
