-- =============================================================================
-- 20261203000200 — NETZ · QV-2 : trois remarques non bloquantes de la revue M3 sur 20261203000050 (QV en prod le 03.12).
--  (3) tagesbericht_netz_vorschlaege_lesen() — create or replace, MÊME signature, MÊMES droits : le numéro d'étape lu dans le
--      modèle passe par ::numeric (hier ::int : un « nr » écrit 1.0 dans le jsonb levait 22P02 et cassait la lecture). Comparaison
--      numérique exacte : 1.0 = 1 ; 1.5 ne correspond à aucune étape. Rien d'autre ne change (clé AUS ou Leitung : la requête de 001200).
--  (2) CORRECTION de l'en-tête de 000050 (l. 16-18, fichier déjà posé : il n'est pas réécrit) : seule « melden » porte un nr ;
--      « starten » ET « beenden » partent SANS nr — pour elles, la règle « Ablauf entier » (le MODÈLE a une étape chez une
--      fonction de l'Abteilung) s'applique.
--  (1) Le filtre lit le modèle ACTUEL (tagesbericht_ablaeufe.schritte) : une proposition « melden » encore ouverte peut changer
--      d'Abteilung visible si le modèle est renuméroté ou si l'étape change de fonction (dit dans la fiche).
-- Clé : la même, netz:qv_vorschlaege_1203. Inverse : supabase/rollback/20261203000200_netz_qv_2_inverse.sql (rend le corps de
-- 000050 À L'OCTET ; 55000 sous la clé ; JAMAIS joué d'office). Banc : netz-qv-vorschlaege-pglite (cas « 1.0 »).
-- =============================================================================

do $q2$
begin
  if to_regprocedure('public.netz_qv_vorschlaege_an()') is null then
    raise exception '20261203000200 : 20261203000050 doit être posé avant' using errcode = 'P0001';
  end if;
end
$q2$;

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
                                                or coalesce(case when jsonb_typeof(s.value -> 'nr') = 'number' then (s.value ->> 'nr')::numeric end, s.i::numeric) = v.nr))))),   -- QV-2 (3) : nr en ::numeric — « 1.0 » ne casse plus (hier : ::int, 22P02)
                  '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_vorschlaege_lesen() from public, anon;
grant execute on function public.tagesbericht_netz_vorschlaege_lesen() to authenticated, service_role;
