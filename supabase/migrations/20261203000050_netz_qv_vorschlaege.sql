-- =============================================================================
-- 20261203000050 — NETZ · Q-V POUR LES PROPOSITIONS (M9, 03.12, lot QV ; demande de M3 après la lecture Q-V du 03.12).
-- Clé neuve `netz:qv_vorschlaege_1203`, AUS par défaut.
--
-- L'ÉCART : tagesbericht_netz_vorschlaege_lesen() (20261201001200) passait la porte du module (tagesbericht_ablauf_konto())
-- sans exiger la Leitung ni filtrer : tout compte Büro lisait TOUTES les propositions ouvertes (anlass porte des ids de
-- personnes). La décision Q-V du 30.11 (concept §9) : la GF voit tout ; l'Einsatzleitung la partie planning ; chaque
-- Abteilung sa part ; filtrage CÔTÉ SERVEUR.
--
--  ① netz_qv_vorschlaege_an() — la clé canonique (read_from).
--  ② tagesbericht_netz_vorschlaege_lesen() — create or replace, MÊME signature, MÊMES droits. Clé AUS, ou Leitung : la requête
--     de 20261201001200 à l'identique (même objet, même ordre). Clé AN, autre compte, les profils de netz_leitstand
--     (20261201002000) — aktuelle_rollen(), tagesbericht_funktion_abteilungen, rolle_aus_drole('disposition', rolle) :
--       · Einsatzleitung (rôle einsatzleiter) : les propositions dont le MODÈLE d'Ablauf a une étape d'une fonction de
--         l'Einsatzleitung ; plus celles de ses autres Abteilungen (règle suivante) ;
--       · Abteilung (au moins une fonction dans une de ses Abteilungen) : une proposition d'ÉTAPE (nr posé : melden /
--         beenden) si cette étape est chez une de ses fonctions ; une proposition d'Ablauf entier (nr nul : starten) si le
--         modèle a une étape chez une de ses fonctions ;
--       · tout autre compte Büro : une liste VIDE (pas 42501 : l'écran Büro ne casse pas).
--     Mêmes champs, même ordre que la liste de la GF : une proposition qu'un compte voit est rendue telle quelle.
-- Rien n'est écrit. Pas de paie. Le Cockpit et les gestes Ja / Nein restent à la Leitung (inchangés).
-- Inverse : supabase/rollback/20261203000050_netz_qv_vorschlaege_inverse.sql (rend le corps de 001200 ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-qv-vorschlaege-1203.md · Banc : src/modules/tagesbericht/__tests__/netz-qv-vorschlaege-pglite.test.js
-- =============================================================================

do $qv$
begin
  if to_regprocedure('public.tagesbericht_netz_vorschlaege_lesen()') is null or to_regprocedure('public.netz_motor_vorschlag_zu(uuid)') is null
     or to_regprocedure('public.aktuelle_rollen()') is null or to_regclass('public.tagesbericht_funktion_abteilungen') is null
     or to_regprocedure('public.rolle_aus_drole(text,text)') is null then
    raise exception '20261203000050 : 001200, aktuelle_rollen, rolle_aus_drole et les Abteilungen doivent être posés avant' using errcode = 'P0001';
  end if;
end
$qv$;

-- ① ---------------------------------------------------------------------------
create or replace function public.netz_qv_vorschlaege_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value ->> 'netz:qv_vorschlaege_1203' from public.app_config where key = 'read_from'), '') = 'an'
$$;
revoke all on function public.netz_qv_vorschlaege_an() from public, anon, authenticated;
grant execute on function public.netz_qv_vorschlaege_an() to service_role;

-- ② ---------------------------------------------------------------------------
create or replace function public.tagesbericht_netz_vorschlaege_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_rollen text[];
  v_el boolean;
  v_fel text[];
  v_fabt text[];
begin
  if not public.tagesbericht_netz_an() then
    raise exception 'Das Netz ist ausgeschaltet' using errcode = '42501';
  end if;
  if not public.netz_qv_vorschlaege_an() or v_konto = 'leitung' then   -- M9 (03.12) netz-qv : clé AUS ou Leitung → la liste d'hier
    return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'tun', v.tun, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                       'anlass', v.anlass, 'quelle', v.quelle, 'draht_id', v.draht_id, 'stufe', v.stufe, 'erstellt_am', v.erstellt_am)
                       order by v.erstellt_am desc, v.id)
                       from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'
                        and not public.netz_motor_vorschlag_zu(v.id)), '[]'::jsonb);
  end if;
  -- les profils de netz_leitstand (20261201002000) : rôles du compte, fonctions de l'Einsatzleitung, fonctions de ses Abteilungen
  v_rollen := coalesce(public.aktuelle_rollen(), '{}');
  v_el := 'einsatzleiter' = any (v_rollen);
  select coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = 'einsatzleiter'), '{}'),
         coalesce(array_agg(fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}')
    into v_fel, v_fabt
    from public.tagesbericht_funktion_abteilungen fa
    join public.tagesbericht_funktionen f on f.id = fa.funktion_id;
  if not v_el and cardinality(v_fabt) = 0 then
    return '[]'::jsonb;   -- Büro sans fonction : rien (pas 42501)
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'tun', v.tun, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                     'anlass', v.anlass, 'quelle', v.quelle, 'draht_id', v.draht_id, 'stufe', v.stufe, 'erstellt_am', v.erstellt_am)
                     order by v.erstellt_am desc, v.id)
                     from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen'
                      and not public.netz_motor_vorschlag_zu(v.id)
                      and exists (select 1 from public.tagesbericht_ablaeufe a
                                    cross join lateral jsonb_array_elements(a.schritte) with ordinality s(value, i)
                                   where a.id = v.ablauf_id
                                     and ((v_el and s.value ->> 'funktion_id' = any (v_fel))
                                       or (s.value ->> 'funktion_id' = any (v_fabt)
                                           and (v.nr is null
                                                or coalesce(case when jsonb_typeof(s.value -> 'nr') = 'number' then (s.value ->> 'nr')::int end, s.i::int) = v.nr))))),
                  '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_lesen() from public, anon;
grant execute on function public.tagesbericht_netz_vorschlaege_lesen() to authenticated, service_role;
