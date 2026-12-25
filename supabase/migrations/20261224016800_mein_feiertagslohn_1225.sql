-- =============================================================================
-- 20261224016800 · MA-3 (25.12.2026, donné par COORD) : LE FEIERTAGSZUSCHLAG DU MITARBEITER, POUR LUI SEUL.
-- ÉCRITE SEULEMENT : COORD la pose. Aucune clé : tant qu'elle n'est pas là, l'app dit « nicht gelesen ».
--
-- CONSTAT : l'app du Mitarbeiter ne lit pas state:lohnsaetze (lohn.saetze_lesen) ; Wily ne peut donc pas lui dire
-- combien il touche en plus un jour férié. Même manque, même réponse que meine_lohnabrechnungen (20260924100000).
-- CE QU'ELLE REND au compte connecté, et rien d'autre :
--   lohn        : SON entrée de `loehne` (son taux), sans le barème par fonction (`zusaetze`) ; null s'il n'en a pas ;
--   konditionen : SES versions datées (Grundlohn, taux fixe), non reprises ; ni auteur, ni note ;
--   zuschlaege  : la règle « Feiertag » de la maison et la liste des jours fériés ; aucune autre règle.
-- GARDES : aucun paramètre, on ne peut pas demander un autre ; départ de auth.uid() par app_state_eigene_ids() (profil
--   actif, fiche liée, jamais celle d'un autre compte) ; sans fiche : null. L'app ne montre que le Zuschlag, jamais le taux.
-- EXECUTE : authenticated seulement. Lecture seule. Rejouable (create or replace). Aucune donnée touchée.
-- ROLLBACK : supabase/rollback/20261224016800_mein_feiertagslohn_1225_inverse.sql
-- BANC : src/__tests__/ma3-1224/feiertagslohn-pglite.test.js
-- =============================================================================
create or replace function public.mein_feiertagslohn_1225()
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $fn$
declare
  v_ids  text[];
  v_satz jsonb;
  v_kond jsonb;
  v_lohn jsonb;
begin
  if auth.uid() is null then return null; end if;
  v_ids := public.app_state_eigene_ids();
  if coalesce(pg_catalog.cardinality(v_ids), 0) = 0 then return null; end if;
  select to_jsonb(s.value) into v_satz from public.app_state s where s.key = 'state:lohnsaetze';
  if jsonb_typeof(v_satz) = 'string' then v_satz := (v_satz #>> '{}')::jsonb; end if;
  select to_jsonb(s.value) into v_kond from public.app_state s where s.key = 'state:lohnkonditionen';
  if jsonb_typeof(v_kond) = 'string' then v_kond := (v_kond #>> '{}')::jsonb; end if;
  if jsonb_typeof(v_satz -> 'loehne') = 'object' then
    select e.v - 'zusaetze' into v_lohn from jsonb_each(v_satz -> 'loehne') e(k, v)
     where e.k = any (v_ids) and jsonb_typeof(e.v) = 'object' order by e.k limit 1;
  end if;
  return jsonb_build_object(
    'lohn', v_lohn,
    'konditionen', coalesce((select jsonb_agg(jsonb_build_object('id', k.v -> 'id', 'art', k.v -> 'art', 'schluessel', k.v -> 'schluessel', 'wert', k.v -> 'wert', 'gueltigAb', k.v -> 'gueltigAb') order by k.n)
        from jsonb_array_elements(case when jsonb_typeof(v_kond) = 'array' then v_kond else '[]'::jsonb end) with ordinality k(v, n)
       where k.v ->> 'mitarbeiterId' = any (v_ids) and k.v ->> 'art' in ('grundlohn', 'fest')
         and coalesce(jsonb_typeof(k.v -> 'zurueckgenommen'), 'null') in ('null')), '[]'::jsonb),
    'zuschlaege', case when jsonb_typeof(v_satz -> 'zuschlaege' -> 'regeln') = 'array' then jsonb_build_object(
      'regeln', coalesce((select jsonb_agg(r.v order by r.n) from jsonb_array_elements(v_satz -> 'zuschlaege' -> 'regeln') with ordinality r(v, n) where r.v ->> 'typ' = 'feiertag'), '[]'::jsonb),
      'feiertage', case when jsonb_typeof(v_satz -> 'zuschlaege' -> 'feiertage') = 'array' then v_satz -> 'zuschlaege' -> 'feiertage' else '[]'::jsonb end) end);
exception
  when invalid_text_representation then return null;   -- un magasin illisible : « nicht gelesen », jamais un faux montant
end;
$fn$;
revoke all on function public.mein_feiertagslohn_1225() from public, anon;
grant execute on function public.mein_feiertagslohn_1225() to authenticated;
comment on function public.mein_feiertagslohn_1225() is
  'Le compte connecté lit SON taux, SES versions datées et la règle Feiertag de la maison, pour calculer son propre Feiertagszuschlag. Aucun paramètre ; rien d''un collègue. MA-3, 25.12.2026.';
