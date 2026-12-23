-- =============================================================================
-- 20261222181100 · ZWILLING — LES NACHTRÄGE SONT LUS LÀ OÙ L'APP LES ÉCRIT (K11, G 16 / B4.2, 23.12.2026 ;
-- clé fix:nachtrag_quelle_1223). Fiche : docs/schalter/fix-nachtrag-quelle-1223.md.
--
-- CONSTAT : l'app écrit ses Nachträge dans app_state (clé state:nachtraege, chaque pas dans `verlauf`). Deux fonctions du
-- Zwilling lisent public.nachtrag_verlauf, une table que rien ne remplit : elles comptent 0, comme si aucun Nachtrag
-- n'avait jamais attendu.
--
-- CE QUE FAIT CE FICHIER (rejouable ; aucune donnée écrite, aucune table touchée) :
--  ① nachtrag_schritte() : les pas des Nachträge (id, état atteint, moment). Clé « an » : depuis state:nachtraege, sans
--    les Nachträge stornés (retirés, personne n'a rien décidé). Sinon : la table d'hier. Jamais un montant, un nom, une notiz.
--  ② zwilling_frist_rejeu_zaehlen (20261213760000) et zwilling_stufe5_messwert (20261213775000) : le corps en place,
--    seule la source change (public.nachtrag_verlauf → public.nachtrag_schritte()). Refus P0001 si le corps n'a pas la
--    forme attendue : rien n'est posé à moitié.
-- PAIE : aucun lien. INVERSE : supabase/rollback/20261222181100_nachtrag_quelle_1223_inverse.sql
-- BANC : src/modules/zwillingRegler/__tests__/nachtrag-quelle-1223-pglite.test.js
-- =============================================================================

create or replace function public.nachtrag_schritte()
returns table (nachtrag_id text, nach_status text, ts timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if coalesce((select c.value ->> 'fix:nachtrag_quelle_1223' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return query select v.nachtrag_id::text, v.nach_status::text, v.ts from public.nachtrag_verlauf v;
    return;
  end if;
  return query
    select n ->> 'id', s ->> 'nach', (s ->> 'ts')::timestamptz
      from public.app_state a
     cross join lateral jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end) n
     cross join lateral jsonb_array_elements(case when jsonb_typeof(n -> 'verlauf') = 'array' then n -> 'verlauf' else '[]'::jsonb end) s
     where a.key = 'state:nachtraege' and n ->> 'id' is not null and coalesce(n ->> 'status', '') <> 'storniert'
       and s ->> 'nach' is not null and s ->> 'ts' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}';
end;
$$;
revoke all on function public.nachtrag_schritte() from public, anon, authenticated;
grant execute on function public.nachtrag_schritte() to service_role;
comment on function public.nachtrag_schritte() is 'Les pas des Nachträge (id, état, moment), clé fix:nachtrag_quelle_1223 : state:nachtraege ; sinon la table nachtrag_verlauf. Ni montant, ni nom.';

do $quelle$
declare
  f text;
  v_def text;
begin
  foreach f in array array['public.zwilling_frist_rejeu_zaehlen(text, text, text, numeric)', 'public.zwilling_stufe5_messwert(text)'] loop
    if to_regprocedure(f) is null then raise exception '20261222181100 : % manque', f; end if;
    v_def := pg_get_functiondef(to_regprocedure(f));
    if position('public.nachtrag_schritte() v' in v_def) > 0 then continue; end if;   -- déjà posé
    if position('public.nachtrag_verlauf v' in v_def) = 0 then raise exception '20261222181100 : % n''a pas la forme attendue', f; end if;
    execute replace(v_def, 'public.nachtrag_verlauf v', 'public.nachtrag_schritte() v');
  end loop;
end;
$quelle$;
