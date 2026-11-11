-- ============================================================================
--  20261111304100 · rev-verlauf-1111 · H2 : la Richtigstellung d'une pièce dokument_*/medizinisch* suit la visibilité de sa ligne d'origine
--  Décision n° 26 du coordinateur (11.11.2026, sur ordre de Wilfrid) — numéros donnés par le
--  coordinateur (304000 H1, 304100 H2, 304200, 304300 verlauf_seite). NON POSÉE : staging d'abord,
--  interrupteur read_from["verlauf:lohnsatz_maske"] = "an" ensuite (runbook :
--  docs/schalter/verlauf-lohnsatz-maske.md). Interrupteur ABSENT = AUS = comportement d'aujourd'hui,
--  octet pour octet (banc src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js ①).
--  Idempotente ; aucune donnée touchée ; fonctions redéfinies depuis leur DERNIÈRE définition.
-- ============================================================================

-- 4 · H2 : la Richtigstellung d'une pièce suit la ligne qu'elle dément ------------------------
-- La ligne d'origine se cherche HORS RLS (security definer) : sous la policy event_log_select, c'est
-- justement la ligne médicale que le lecteur ne voit pas. Le jugement, lui, reste celui du lecteur
-- (verlauf_med_verdeckt_pruefen lit sa session). Ligne introuvable : false, comme aujourd'hui.
create or replace function public.verlauf_korrektur_med_verdeckt(p_aktion text, p_payload jsonb)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select public.verlauf_med_verdeckt(o.aktion, o.ref_text, o.payload)
                     from public.event_log o
                    where o.quelle_key = 'verlauf'
                      and o.aktion = public.verlauf_korrigierte_aktion(p_aktion, p_payload)   -- event_log_aktion_idx
                      and o.payload ->> 'id' = p_payload #>> '{details,korrigiert}'
                    limit 1), false)
$$;
revoke all on function public.verlauf_korrektur_med_verdeckt(text, jsonb) from public, anon;
grant execute on function public.verlauf_korrektur_med_verdeckt(text, jsonb) to authenticated, service_role;

-- Dernière définition : 20261106120500 (B2), même signature, language sql, stable, invoker, mêmes grants.
create or replace function public.verlauf_med_verdeckt(p_aktion text, p_ref text, p_payload jsonb)
returns boolean
language sql
stable
as $$
  select case when left(coalesce(p_aktion, ''), 9) = 'dokument_' or left(coalesce(p_aktion, ''), 11) = 'medizinisch'
                   or coalesce(p_payload -> 'details' ->> 'medizinisch', '') = 'true'
                   or coalesce(p_payload -> 'details' ->> 'kategorie', '') = 'medizinisch'
              then public.verlauf_med_verdeckt_pruefen(p_ref, p_payload -> 'details')
              when p_aktion = 'eintrag_richtiggestellt'
                   and (left(coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), ''), 9) = 'dokument_'
                        or left(coalesce(public.verlauf_korrigierte_aktion(p_aktion, p_payload), ''), 11) = 'medizinisch')
                   and public.verlauf_lohnsatz_maske_an()
              then public.verlauf_korrektur_med_verdeckt(p_aktion, p_payload)
              else false end
$$;
revoke all on function public.verlauf_med_verdeckt(text, text, jsonb) from public, anon;
grant execute on function public.verlauf_med_verdeckt(text, text, jsonb) to authenticated, service_role;
