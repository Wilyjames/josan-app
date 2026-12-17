-- =============================================================================
-- 20261217410100 · C14 (17.12.2026) · SÉCURITÉ ② — LA DATE DE DÉBUT D'UNE ABSENCE (arrêt maladie compris) NE PART PLUS VERS
-- LES AUTRES COMPTES DU BUREAU (DSGVO Art. 9). Clé NEUVE read_from["sicherheit:krank_datum_1217"] = "an" (AUS par défaut).
-- Fiche : docs/schalter/sicherheit-krank-datum-1217.md. ÉCRITE SEULEMENT : la coordination l'applique.
--
-- CONSTAT (audit 2, C13 : 20261213110000 avec 080000, 120000, 610000) : une absence approuvée (state:antraege, krank compris)
--   ou une fenêtre du Tagesbericht rend le porteur d'une étape « abwesend » ; zwilling_ablauf_kontrolle() rend alors à TOUT
--   compte du bureau qui voit l'étape (profil de la ligne du catalogue) la cause { art: "abwesend", am: <date de début> }, et
--   les causes qui s'en déduisent (keine_vertretung, vertretung, le constat « ohne_vertretung »).
-- CORRECTION (clé AN seulement), sur la SORTIE, sans toucher au calcul :
--   · le corps en vigueur (20261213610000) est RENOMMÉ zwilling_ablauf_kontrolle_c14roh() (ALTER … RENAME : le corps reste
--     à l'octet ; fermé à tout client) ; zwilling_ablauf_kontrolle() l'appelle puis filtre ;
--   · « abwesend » n'est montré qu'à la Leitung (le champ `alles` du corps : chefin, master), au porteur lui-même
--     (traeger.ich) et au compte qui porte la Vertretung nommée (cause « vertretung », profil parmi les siens, lus comme le
--     corps les lit : zwilling_verteil_profile, donc le profil principal sous fix:nur_hauptprofil_1213) — et sans date :
--     le champ `am` de la cause « abwesend » est retiré pour TOUS. Jamais de motif (le corps n'en rend aucun) ;
--   · pour tout autre compte : les causes abwesend / keine_vertretung / vertretung sont retirées ; un constat
--     « ohne_vertretung » (qui n'existe que par l'absence) n'est pas rendu ; les autres constats restent, avec leurs autres causes.
-- AUS : zwilling_ablauf_kontrolle() rend la sortie du corps renommé, telle quelle (mêmes erreurs, mêmes codes) — banc ②.
-- Le client (kontrolle.js l.58, modifiée sur place) dit « Träger abwesend » quand la date manque ; AUS : la date est toujours
--   là, le texte d'hier.
-- 080000 absente (mondes de banc qui l'écartent) : rien n'est fait. Rejouable (le corps n'est renommé qu'une fois, le filtre est
--   un create or replace) — y compris sur une base qui porte l'ANCIENNE 410100 (staging, union des profils) : après rejeu,
--   l'état est exactement celui de la nouvelle (banc ⑦) ; l'inverse vaut depuis les deux états.
-- ADDITIF : une fonction de clé, une fonction neuve (le filtre, sous le nom d'hier) ; aucune table, aucune donnée, aucun
--   DELETE, aucune paie lue (AbwesenheitenView.jsx, woche.js, lohn* : jamais ouverts — le chemin n'y passe pas).
-- INVERSE : supabase/rollback/20261217410100_c14_krank_datum_inverse.sql (le filtre retiré, le corps renommé reprend son nom
--   et ses droits d'hier).
-- BANC : src/__tests__/c14-securite-1217/2-krank-datum-pglite.test.js
-- =============================================================================

create or replace function public.c14_krank_datum_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'sicherheit:krank_datum_1217' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.c14_krank_datum_an() from public, anon;
grant execute on function public.c14_krank_datum_an() to authenticated, service_role;

do $c14k$
begin
  if to_regprocedure('public.zwilling_ablauf_kontrolle()') is null then
    raise notice '20261217410100 : zwilling_ablauf_kontrolle absente — rien n''est fait';
    return;
  end if;
  if to_regprocedure('public.zwilling_ablauf_kontrolle_c14roh()') is null then
    execute 'alter function public.zwilling_ablauf_kontrolle() rename to zwilling_ablauf_kontrolle_c14roh';
  end if;
  execute 'revoke all on function public.zwilling_ablauf_kontrolle_c14roh() from public, anon, authenticated, service_role';
  execute $c14$create or replace function public.zwilling_ablauf_kontrolle()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  r jsonb;
  b jsonb;
  v_urs jsonb;
  v_out jsonb := '[]'::jsonb;
  v_meine text[];
  v_alles boolean;
  v_legit boolean;
begin
  r := public.zwilling_ablauf_kontrolle_c14roh();
  if not public.c14_krank_datum_an() or jsonb_typeof(r -> 'befunde') is distinct from 'array' then return r; end if;   -- AUS : telle quelle
  v_alles := coalesce((r ->> 'alles')::boolean, false);
  v_meine := coalesce(public.zwilling_verteil_profile(auth.uid()), '{}'::text[]);   -- comme le corps : fix:nur_hauptprofil_1213 AN → le profil principal ; AUS → l'union (zwilling_konto_profile)
  for b in select e.value from jsonb_array_elements(r -> 'befunde') e(value) loop
    if jsonb_typeof(b -> 'ursachen') is distinct from 'array'
       or not exists (select 1 from jsonb_array_elements(b -> 'ursachen') x(value) where x.value ->> 'art' = 'abwesend') then
      v_out := v_out || jsonb_build_array(b);
      continue;
    end if;
    v_legit := v_alles or (b #>> '{traeger,ich}') = 'true'
      or exists (select 1 from jsonb_array_elements(b -> 'ursachen') x(value)
                  where x.value ->> 'art' = 'vertretung' and x.value ->> 'profil' = any (v_meine));
    if v_legit then
      select coalesce(jsonb_agg(case when x.value ->> 'art' = 'abwesend' then x.value - 'am' else x.value end order by x.o), '[]'::jsonb)
        into v_urs from jsonb_array_elements(b -> 'ursachen') with ordinality x(value, o);
    else
      continue when b ->> 'art' = 'ohne_vertretung';
      select coalesce(jsonb_agg(x.value order by x.o), '[]'::jsonb)
        into v_urs from jsonb_array_elements(b -> 'ursachen') with ordinality x(value, o)
       where x.value ->> 'art' not in ('abwesend', 'keine_vertretung', 'vertretung');
    end if;
    v_out := v_out || jsonb_build_array(jsonb_set(b, '{ursachen}', v_urs));
  end loop;
  return jsonb_set(r, '{befunde}', v_out);
end;
$$$c14$;
  execute 'revoke all on function public.zwilling_ablauf_kontrolle() from public, anon';
  execute 'grant execute on function public.zwilling_ablauf_kontrolle() to authenticated, service_role';
end
$c14k$;
