-- =============================================================================
-- 20261119100000 · T45.3 · P60 (b) (A.mig, 19.11.2026, train 45) — LA PART « ma » DE state:buero :
-- la session Mitarbeiter lit SES Bürotage CONFIRMÉS, et seulement eux (W1I.3, décision du propriétaire
-- 30.10.2026 : « seulement ses propres jours, date seulement »).
-- =============================================================================
-- CONSTAT (R9 de M3.ma-a, 411e, banc fil tendu 4f02031294 p60b-r9-state-buero-pglite) : sous la carte
--   read_from complète et les droits de PRODUCTION, le compte Mitarbeiter ne lit state:buero par AUCUNE
--   porte (app_state : 0 ligne ; app_state_lesbar : false, la clé est une clé Lohn ; app_state_eigen_lesen :
--   null, aucune spec). Le refus est MUET : la RLS filtre, le client reçoit [] et écrirait
--   « Noch keine bestätigten Bürotage. » à quelqu'un qui en a. Il faut un signal du serveur : sa part.
-- LE GESTE (comme state:verf / state:qualis en B1, 20261106120000) — rejouable, aucune donnée, aucun DELETE :
--   ① app_state_ma_buero_sicht(p_wert, p_ids) : de la liste state:buero, les entrées
--      · à LUI (maId = une de ses ids : la maId de sa fiche, plus app_state_eigene_ids) ;
--      · CONFIRMÉES (geprueft vrai au sens du client : ni absent, ni null, ni false, ni 0, ni "") ;
--      · réduites à { id, maId, datum, geprueft: true } — ni heures, ni projet, ni remarque, ni Prüfer.
--      Fail-closed : une valeur qui n'est pas une liste donne [] (et un warning), jamais la valeur entière.
--   ② app_state_ma_projektion : l'art « buero » GREFFÉ sur la version en place (motif d'ancrage unique,
--      sinon exception ; déjà posée → rien).
--   ③ app_state_eigen_spec : la ligne state:buero = { "ma": { "projektor": "buero" } }.
--      Pour une session Dispo, la part « ma » ne vaut rien (app_state_eigen_spec_fuer la retire) :
--      Lohnbüro et Dispo lisent state:buero comme avant (app_state_lesbar, branche Lohn, inchangée).
--      Pas de « verbergen » : la ligne entière est DÉJÀ fermée au MA par la branche Lohn de app_state_lesbar.
-- EFFET POUR LE MA : app_state_eigen_lesen('state:buero') rend sa part ; la table, app_state_lesbar et la
--   porte des lignes ne lui rendent toujours RIEN de la ligne entière. L'écriture ne change pas : le MA
--   n'a ni règle d'écriture ni droit du domaine « buero » (42501 comme avant).
-- NON TOUCHÉ : role_permissions, app_state_lesematrix, app_state_schreibmatrix, app_state_lesbar,
--   les triggers de state:buero (chevauchement e7, mois clos), le client.
-- CÔTÉ CLIENT (M6.diag, ensuite) : state:buero dans EIGEN_SCHLUESSEL (src/lib/kvEigen.js) et le bloc
--   Bürotage du profil MA derrière read_from["ma:buerotage_anzeige"] = "an" (AUS). Sans eux, ce fichier
--   ne change RIEN à l'écran : aucun client ne demande aujourd'hui la part de state:buero.
-- ROLLBACK (immédiat, sans deploy) :
--   update public.app_state_eigen_spec set spec = spec - 'ma' where grundschluessel = 'state:buero';
--   delete from public.app_state_eigen_spec where grundschluessel = 'state:buero' and spec = '{}'::jsonb;
--   (la fonction et l'art greffé restent inoffensifs : sans spec, personne ne les appelle).
-- Banc : src/__tests__/t45/p60b-buero-ma-part-pglite.test.js (rouge sans ce fichier) ;
--   le fil tendu de M3.ma-a devient la clause de lecture RÉUSSIE (src/__tests__/t44-mq-profil/…).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.app_state_ma_buero_sicht(p_wert jsonb, p_ids text[])
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
begin
  if p_wert is null then return null; end if;
  if jsonb_typeof(p_wert) <> 'array' then
    return public.app_state_ma_leer_typ('buero', p_wert, '[]'::jsonb);
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', b.e -> 'id', 'maId', b.e -> 'maId', 'datum', b.e -> 'datum', 'geprueft', true)
                     order by b.n)
      from jsonb_array_elements(p_wert) with ordinality b(e, n)
     where jsonb_typeof(b.e) = 'object'
       and btrim(coalesce(b.e ->> 'maId', '')) <> ''
       and btrim(b.e ->> 'maId') = any (coalesce(p_ids, '{}'::text[]))
       and coalesce(b.e -> 'geprueft', 'null'::jsonb) not in ('null'::jsonb, 'false'::jsonb, '0'::jsonb, '""'::jsonb)), '[]'::jsonb);
end;
$$;
revoke all on function public.app_state_ma_buero_sicht(jsonb, text[]) from public, anon, authenticated;

-- ② ---------------------------------------------------------------------------
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.app_state_ma_projektion(text, text, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'    else null end;\n';
  v_neu text := E'    -- 20261119100000 P60b (19.11.2026) : ses Bürotage confirmés, date seulement\n'
             || E'    when ''buero''       then public.app_state_ma_buero_sicht(p_wert, array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), ''{}''::text[]))\n';
  v_n int;
begin
  if v_def is null then raise exception '20261119100000 : app_state_ma_projektion absente' using errcode = 'P0001'; end if;
  if position('20261119100000 P60b' in v_def) > 0 then return; end if;   -- déjà posée (rejouable)
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then
    raise exception '20261119100000 : app_state_ma_projektion — motif « else null end » trouvé % fois (attendu : 1)', v_n using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu || v_alt);
end
$do$;
revoke all on function public.app_state_ma_projektion(text, text, jsonb) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
insert into public.app_state_eigen_spec (grundschluessel, spec, notiz) values
  ('state:buero', '{"ma": {"projektor": "buero"}}',
   'T45.3 P60 (b) 19.11.2026 (20261119100000) : MA = ses Bürotage confirmés, { id, maId, datum } seulement (W1I.3).')
on conflict (grundschluessel) do update
  set spec = (public.app_state_eigen_spec.spec - 'ma') || excluded.spec, notiz = excluded.notiz;
