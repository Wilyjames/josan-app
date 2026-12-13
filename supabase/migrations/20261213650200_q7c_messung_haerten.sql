-- =============================================================================
-- Z1 Q7c (13.12.2026) : contre-audit sécurité des fonctions SECURITY DEFINER de la branche MESURE
-- (z1/mesure-1213 @ c6c82792fd, 20261213630000…630900). Deux corrections, rien d'autre :
--   ① zwilling_messung_an() (630000) : exécutable par authenticated sans garde. Elle ne dit que l'état d'une clé,
--     mais aucun écran ne l'appelle et les autres interrupteurs du jour (zwilling_leitstand_an, zwilling_alle_sinne_an…)
--     sont réservés au serveur : droit retiré à authenticated (service_role garde l'exécution).
--   ② zwilling_messung_q_schaden (630300, profil fuhrpark) lisait public.arbeitsunfaelle (le Verbandbuch, donnée de
--     santé au sens de l'art. 9 RGPD) et montrait au Fuhrpark chaque déclaration non traitée et sa date. Le registre
--     n'est ouvert qu'au droit lesen.verbandbuch (Verwaltung, Lohn, GF, Administrator — 20261130160200), que le Fuhrpark
--     n'a pas. Désormais la part Arbeitsunfall ne compte que si l'appelant porte lesen.verbandbuch ; la part Schaden /
--     Panne ne change pas. Le Verbandbuch reste mesuré pour la Verwaltung (630310), qui le tient.
-- Conditionnel : chaque objet n'est touché que s'il existe (la branche MESURE peut arriver après ce fichier dans la
-- fusion ; rejouée dans l'ordre, cette migration passe après 630000…630900).
-- Aucune donnée lue ni écrite, aucune clé allumée, rien d'effacé.
-- ROLLBACK : supabase/rollback/20261213650200_q7c_messung_haerten_inverse.sql (rend le corps et le droit de MESURE).
-- BANC : src/__tests__/q7-securite-1213/q7c-branches-1213-pglite.test.js
-- =============================================================================
do $q7c$
begin
  if to_regprocedure('public.zwilling_messung_an()') is not null then
    revoke execute on function public.zwilling_messung_an() from authenticated;
  end if;

  if to_regprocedure('public.zwilling_messung_q_schaden(text)') is not null then
    execute $f$
create or replace function public.zwilling_messung_q_schaden(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_fp jsonb; e jsonb;
  v_basis int := 0;
  v_f jsonb := '[]'::jsonb;
  r record;
begin
  if p_profil is distinct from 'fuhrpark' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für den Fuhrpark' using errcode = '42501';
  end if;
  v_fp := public.zwilling_messung_kv('state:fuhrpark');
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return null; end if;
  if jsonb_typeof(v_fp -> 'ereignisse') = 'array' then
    for e in select x from jsonb_array_elements(v_fp -> 'ereignisse') x where jsonb_typeof(x) = 'object' loop
      if jsonb_typeof(e -> 'panneStatus') <> 'string' or coalesce(e ->> 'panneStatus', '') = '' then continue; end if;
      if public.zwilling_messung_weg(e -> 'deletedAt') or public.zwilling_messung_weg(e -> 'geloescht') then continue; end if;
      v_basis := v_basis + 1;
      if e ->> 'panneStatus' = 'erledigt' then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'schaden:' || md5(coalesce(e ->> 'id', e::text)),
        'text', 'Schaden gemeldet, noch nicht erledigt', 'seit', coalesce(e ->> 'createdAt', e ->> 'datum')));
    end loop;
  end if;
  -- Q7c : le Verbandbuch ne compte que pour qui porte lesen.verbandbuch (Verwaltung, Lohn, GF, Administrator)
  if coalesce(public.hat_recht_fuer(auth.uid(), 'lesen.verbandbuch'), false) then
    for r in select a.id, a.gemeldet_am, a.bearbeitet_am from public.arbeitsunfaelle a where a.archiviert_am is null loop
      v_basis := v_basis + 1;
      if r.bearbeitet_am is not null then continue; end if;
      v_f := v_f || jsonb_build_array(jsonb_build_object('id', 'unfall:' || md5(r.id::text),
        'text', 'Arbeitsunfall noch nicht als bearbeitet markiert', 'seit', r.gemeldet_am));
    end loop;
  end if;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$
    $f$;
    revoke all on function public.zwilling_messung_q_schaden(text) from public, anon, authenticated;
    grant execute on function public.zwilling_messung_q_schaden(text) to service_role;
  end if;
end
$q7c$;
