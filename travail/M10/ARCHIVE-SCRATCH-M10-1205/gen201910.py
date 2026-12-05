import sys
src = open('/home/user/wt/a1b-int5/supabase/migrations/20261204201900_netz_eskalation_deckel.sql', encoding='utf-8').read()
i = src.index('create or replace function public.netz_eskalation_ketten()')
a = src.index('as $$', i) + 5
e = src.index('$$;', a)
body = src[a:e]
lines = body.split('\n')
T = '   -- lot A1b'
# 1) déclarations : après la ligne v_ab
out = []
done_decl = done_pre = False
for z in lines:
    if (not done_pre) and z == "    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then" and out and out[-1].endswith('-- lot A1') and out[-1].strip().startswith('end if;'):
        out += [
"    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then   -- lot A1b : JUGER UNE FOIS PAR ABLAUF (décision M10 n° 50) — la partie « Ablauf » du juge, une fois par Ablauf",
"      if r.ablauf_id is distinct from v_pa then" + T + " : premier pas de cet Ablauf dans la lecture (lignes triées par Ablauf)",
"        v_pa := r.ablauf_id;" + T,
"        v_pk := null;" + T,
"        if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then" + T + " : la même condition que le juge pour lire la classe",
"          begin" + T,
"            v_pk := public.netz_schutz_klasse_von(r.ablauf_id, null, null);" + T + " : la classe de l'Ablauf SEUL (sans étape)",
"          exception when others then v_pk := null;" + T + " : pas de réponse → le juge par étape, comme avant",
"          end;" + T,
"        end if;" + T,
"      end if;" + T,
"      if v_pk is not null and v_pk <> 'frei' then" + T + " : Ablauf non « frei » explicite → le juge refuse CHAQUE étape (son seul « null » exige la classe « frei » de l'étape, qui exige l'Ablauf « frei ») : le même retrait, sans l'appeler",
"        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)" + T,
"                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));" + T,
"        continue when v_k is null;" + T,
"      end if;" + T,
"    end if;" + T,
        ]
        done_pre = True
    out.append(z)
    if (not done_decl) and z.startswith('  v_ab text[]'):
        out += [
"  v_pa text;" + T + " : l'Ablauf du dernier pré-test",
"  v_pk text;" + T + " : sa classe d'Ablauf (netz_schutz_klasse_von(Ablauf, null, null)) ; null = pas de pré-test, le juge par étape",
        ]
        done_decl = True
assert done_decl and done_pre, (done_decl, done_pre)
nb = '\n'.join(out)
assert '\n'.join(z for z in nb.split('\n') if '-- lot A1b' not in z) == body
head = '''-- =============================================================================
-- 20261204201910 · ZWILLING — G2 : JUGER UNE FOIS PAR ABLAUF (M10-A1b, 04.12, intégration 5 ; lot G2, clé zwilling:eskalation_1204
-- — AUCUNE clé neuve ; se pose APRÈS 20261204201900, dans le même train).
-- BROUILLON M10-A1b — POSÉ PAR M10 APRÈS GO DE M3 (staging puis prod).
-- Pourquoi : décision M10 n° 50 (04.12) — pire cas G2 ≤ 700 ms visé ; « juger une fois par Ablauf », optimisation SANS
--   changement de comportement, banc d'égalité avant / après ; aucune borne relevée.
-- Ce que fait ce fichier : SEULE netz_eskalation_ketten() est redéfinie — le corps EN VIGUEUR (20261204201900) À L'OCTET + les
--   lignes « -- lot A1b » : avant d'appeler le juge netz_reglage_schutz (20261204100040, lu, jamais modifié) étape par étape,
--   la partie « Ablauf » du juge est lue UNE fois par Ablauf : netz_schutz_klasse_von(Ablauf, null, null). Si elle n'est pas
--   « frei », le juge refuserait chaque étape de cet Ablauf (il ne rend null que si la classe de l'étape est « frei », et
--   netz_schutz_klasse_von ne rend « frei » pour une étape que si l'Ablauf parent est « frei ») : vertretung / gf sont retirés
--   SANS l'appeler — exactement le retrait d'avant. Sinon (Ablauf « frei », fonction absente, erreur) : le juge par étape, comme
--   avant. Même résultat à l'octet (banc d'égalité md5) ; le moteur et le verlauf appellent cette lecture, ils ne sont pas
--   redéfinis.
-- Clé AUS : rien ne change (le moteur ne lit pas les chaînes ; les RPC répondent 55000).
-- Mêmes droits (service_role), search_path '', SECURITY DEFINER. Aucune table, aucune donnée, 0 DELETE, aucune paie lue.
-- Inverse : supabase/rollback/20261204201910_netz_eskalation_ablauf_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 sous la
--   clé ; à jouer AVANT l'inverse de 20261204201900).
-- Banc : src/modules/tagesbericht/__tests__/netz-eskalation-ablauf-1204-pglite.test.js
-- =============================================================================
do $vor$
begin
  if to_regprocedure('public.netz_eskalation_ketten()') is null or to_regprocedure('public.netz_eskalation_deckel()') is null then
    raise exception '20261204201910 : 20261204201900 (plafond G2) doit être posée avant' using errcode = '55000';
  end if;
end
$vor$;

-- la lecture : le corps de 20261204201900 à l'octet + les lignes « -- lot A1b » -------------------------------------
create or replace function public.netz_eskalation_ketten()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$'''
tail = '''$$;
revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated;
grant execute on function public.netz_eskalation_ketten() to service_role;
'''
open('/home/user/wt/a1b-int5/supabase/migrations/20261204201910_netz_eskalation_ablauf.sql', 'w', encoding='utf-8').write(head + nb + tail)
inv = '''-- =============================================================================
-- INVERSE de 20261204201910_netz_eskalation_ablauf.sql — JAMAIS JOUÉ D'OFFICE (acte de M10 après GO de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:eskalation_1204"] = "an".
-- netz_eskalation_ketten reprend le corps de 20261204201900 À L'OCTET (le plafond, sans le pré-test par Ablauf).
-- Aucune table, aucune donnée, 0 DELETE.
-- ORDRE : cet inverse AVANT celui de 20261204201900 (qui rend le corps de 20261204100050).
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:eskalation_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204201910 refusé : zwilling:eskalation_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

do $da$
begin
  if to_regprocedure('public.netz_eskalation_deckel()') is null then return; end if;   -- 20261204201900 déjà retirée : rien à rendre
  execute $f$
create or replace function public.netz_eskalation_ketten()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$''' + body + '''$$;
$f$;
  execute 'revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated';
  execute 'grant execute on function public.netz_eskalation_ketten() to service_role';
end
$da$;
'''
assert '$f$' not in body
open('/home/user/wt/a1b-int5/supabase/rollback/20261204201910_netz_eskalation_ablauf_inverse.sql', 'w', encoding='utf-8').write(inv)
print('ok', len(out) - len(lines), 'lignes ajoutées')
