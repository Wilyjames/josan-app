-- =============================================================================
-- 20261112420800 · SMART · smart_konto_schreiben : UNE COLLISION LÈVE PT409, PLUS 40001.
-- Numéro donné par A.mig (après 420600 et 420700). Lot « smart-konto PT409 », train 36.
-- =============================================================================
-- CONSTAT : smart_konto_schreiben (20261112420100, posée au 35) dit « Stand veraltet » par
--  errcode 40001. 40001 est serialization_failure : PostgREST 14 (celui de la production)
--  rejoue la transaction tant qu'elle échoue ; une vraie collision échoue toujours, la boucle
--  est sans fin (règle CPU du 21.10, e12cd37681 ; banc wortlaut-532-stammdaten-fiche-pglite ⑪).
--
-- CE QUE FAIT CETTE MIGRATION : le corps POSÉ de 420100, recopié à l'identique, sauf UNE
--  chose : errcode '40001' → 'PT409' (le code que PostgREST rend en HTTP 409, sans rejouer).
--  Même signature, même contrôle de « stand », mêmes droits : REVOKE ALL FROM public, anon ;
--  GRANT EXECUTE TO authenticated. Aucune table, aucun déclencheur, aucune donnée touchée.
--  Le client (src/modules/smart/auftragRepository.js) relit et fusionne sur PT409 (et garde
--  40001, pour un serveur d'avant cette pose).
--  L'interrupteur read_from["smart.auftragsbuch_server"] (420100) reste interdit d'allumage
--  tant que cette migration n'est pas posée (fiche docs/schalter/smart-auftragsbuch-server.md).
--
-- ROLLBACK : rejouer le corps exact de 20261112420100, c'est-à-dire :
--   create or replace function public.smart_konto_schreiben(p_art text, p_wert jsonb, p_stand integer)
--   returns jsonb
--   language plpgsql
--   volatile
--   security definer
--   set search_path = ''
--   as $$
--   declare
--     ich uuid := public.smart_konto_garde(p_art);
--     jetzt integer;
--   begin
--     if p_wert is null or jsonb_typeof(p_wert) <> 'array' or jsonb_array_length(p_wert) > 200
--        or octet_length(p_wert::text) > 262144
--        or exists (select 1 from jsonb_array_elements(p_wert) e where jsonb_typeof(e) <> 'object') then
--       raise exception 'Ungültige Liste' using errcode = '22023';
--     end if;
--     insert into public.smart_konto_ablage (profil, art) values (ich, p_art) on conflict (profil, art) do nothing;
--     select a.stand into jetzt from public.smart_konto_ablage a where a.profil = ich and a.art = p_art for update;
--     if p_stand is distinct from jetzt then
--       raise exception 'Stand veraltet' using errcode = '40001';
--     end if;
--     update public.smart_konto_ablage a set wert = p_wert, stand = jetzt + 1, geaendert_am = now()
--      where a.profil = ich and a.art = p_art;
--     return jsonb_build_object('stand', jetzt + 1);
--   end
--   $$;
--   revoke all on function public.smart_konto_schreiben(text, jsonb, integer) from public, anon;
--   grant execute on function public.smart_konto_schreiben(text, jsonb, integer) to authenticated;
-- Banc : src/__tests__/smart-srv/auftragsbuch-pglite.test.js ; wortlaut-532-stammdaten-fiche-pglite ⑪.
-- =============================================================================

create or replace function public.smart_konto_schreiben(p_art text, p_wert jsonb, p_stand integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := public.smart_konto_garde(p_art);
  jetzt integer;
begin
  if p_wert is null or jsonb_typeof(p_wert) <> 'array' or jsonb_array_length(p_wert) > 200
     or octet_length(p_wert::text) > 262144
     or exists (select 1 from jsonb_array_elements(p_wert) e where jsonb_typeof(e) <> 'object') then
    raise exception 'Ungültige Liste' using errcode = '22023';
  end if;
  insert into public.smart_konto_ablage (profil, art) values (ich, p_art) on conflict (profil, art) do nothing;
  select a.stand into jetzt from public.smart_konto_ablage a where a.profil = ich and a.art = p_art for update;
  if p_stand is distinct from jetzt then
    raise exception 'Stand veraltet' using errcode = 'PT409';
  end if;
  update public.smart_konto_ablage a set wert = p_wert, stand = jetzt + 1, geaendert_am = now()
   where a.profil = ich and a.art = p_art;
  return jsonb_build_object('stand', jetzt + 1);
end
$$;
revoke all on function public.smart_konto_schreiben(text, jsonb, integer) from public, anon;
grant execute on function public.smart_konto_schreiben(text, jsonb, integer) to authenticated;
