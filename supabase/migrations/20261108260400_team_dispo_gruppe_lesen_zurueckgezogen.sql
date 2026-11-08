-- =============================================================================
-- LAUF 4 · B.k7-r · Team DISPO — FUITE : LE MESSAGE RETIRÉ DU GROUPE « Dispo »
-- RESTAIT LISIBLE (08.11.2026, PRIORITÉ HAUTE ; C.aud-droits ms8e et yh6k,
-- décision de A ; numéro donné par B).
-- =============================================================================
-- FAIT : dispo_gruppe_lesen (20261106150100) rendait n.inhalt TEL QUEL, même
--  quand zurueckgezogen_am n'est pas null : le texte retiré (et depuis 240500
--  la pièce jointe, dateiId / dateiName) restait servi à TOUS les membres, y
--  compris à ceux arrivés APRÈS le retrait, et à l'auteur.
-- QUOI : dispo_gruppe_lesen rend inhalt = null pour un message retiré. Restent
--  id, von, ts et zurueckgezogen_am (le client affiche « zurückgezogen »).
--  inhalt null emporte tout : texte, titre, Verweis, Zitat, audio, kontakt,
--  erwaehnt, weitergeleitet, dateiId, dateiName.
--  Le reste de la fonction est recopié À L'IDENTIQUE de 20261106150100.
-- NON TOUCHÉ (constat) : la ligne garde son inhalt en table (rien n'est effacé,
--  pas de DELETE, pas d'UPDATE : la table n'est lisible que par les fonctions
--  SECURITY DEFINER). Aucune autre fonction ne rend inhalt (grep : 240000,
--  240300, 240500 ne lisent que l'existence et zurueckgezogen_am).
-- DROITS : inchangés (mêmes revoke / grant). Rejouable (create or replace).
-- ROLLBACK : rejouer dispo_gruppe_lesen de 20261106150100 (rouvre la fuite).
-- Banc : src/__tests__/team-ma-dispo-k7/gruppe-lesen-zurueckgezogen-pglite.test.js
-- =============================================================================

-- Lesen : die ganze Gruppe (oder seit p_seit), mit Vermerken, Reaktionen,
-- Mitgliedern (id, email, name) und meinem Stumm-Stand. Nicht-Mitglied : null.
create or replace function public.dispo_gruppe_lesen(p_seit timestamptz default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then return null; end if;
  return jsonb_build_object(
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('id', n.id, 'von', n.von, 'ts', n.ts,
        'inhalt', case when n.zurueckgezogen_am is null then n.inhalt end,   -- 260400 : rien d'un message retiré
        'zurueckgezogen_am', n.zurueckgezogen_am) order by n.ts)
      from public.dispo_gruppe_nachrichten n where p_seit is null or n.ts > p_seit), '[]'::jsonb),
    'vermerke', coalesce((select jsonb_agg(jsonb_build_object('n', v.nachricht_id, 'p', v.profil, 'z', v.zugestellt_am, 'g', v.gelesen_am))
      from public.dispo_gruppe_vermerke v join public.dispo_gruppe_nachrichten n on n.id = v.nachricht_id
      where p_seit is null or n.ts > p_seit or v.gelesen_am > p_seit or v.zugestellt_am > p_seit), '[]'::jsonb),
    'reaktionen', coalesce((select jsonb_agg(jsonb_build_object('n', r.nachricht_id, 'p', r.profil, 'e', r.emoji))
      from public.dispo_gruppe_reaktionen r), '[]'::jsonb),
    'mitglieder', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'email', lower(btrim(p.email)), 'name', p.name, 'drole', p.drole))
      from public.profiles p where public.dispo_gruppe_mitglied(p.id)), '[]'::jsonb),
    'stumm', coalesce((select s.stumm from public.dispo_gruppe_stumm s where s.profil = ich), false));
end $$;
revoke execute on function public.dispo_gruppe_lesen(timestamptz) from public, anon;
grant execute on function public.dispo_gruppe_lesen(timestamptz) to authenticated, service_role;
