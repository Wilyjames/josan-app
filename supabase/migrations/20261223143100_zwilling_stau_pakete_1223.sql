-- =============================================================================
-- 20261223143100 · C2-BLOCKADEN lot 8 (23.12.2026) — LE PASSAGE DE L'HEURE RESTE COURT. À poser par COORD2, après 20261223143000.
-- CONSTAT (banc tempo-pglite, tailles de COORD2) : les lectures prennent moins de 60 ms ; ce qui coûte, ce sont les cloches écrites d'un coup.
-- CE QUE POSE CE FICHIER : par passage, au plus 400 cloches de comptes désactivés (les plus anciennes d'abord ; la copie et le retrait prennent les
--   MÊMES, aucune n'est retirée sans que sa copie ait été jugée) et 1 000 vieilles informations (hier 5 000). Le reste part l'heure suivante.
-- Mêmes règles, mêmes clés, mêmes droits.
-- Inverse : supabase/rollback/20261223143100_zwilling_stau_pakete_1223_inverse.sql · Banc : src/__tests__/c2-blockaden-1223/
-- =============================================================================
create or replace function public.zwilling_stau_glocken_paket()
returns table (id uuid, an text, quelle_id text, erstellt timestamptz) language sql stable security definer set search_path = '' as $$
  select g.id, g.an, g.quelle_id, g.erstellt from public.zwilling_stau_glocken_inaktiv() g order by g.erstellt, g.id limit 400;
$$;
revoke all on function public.zwilling_stau_glocken_paket() from public, anon, authenticated;
grant execute on function public.zwilling_stau_glocken_paket() to service_role;

do $paket$
declare
  v text := pg_get_functiondef('public.zwilling_stau_aufraeumen_basis(timestamptz)'::regprocedure);
  w text := pg_get_functiondef('public.zwilling_meldungen_ablegen(timestamptz)'::regprocedure);
begin
  if position('zwilling_stau_glocken_paket' in v) = 0 then
    if (length(v) - length(replace(v, 'zwilling_stau_glocken_inaktiv()', ''))) / length('zwilling_stau_glocken_inaktiv()') <> 2 then
      raise exception 'zwilling_stau_aufraeumen_basis n''est pas le corps attendu : rien posé';
    end if;
    execute replace(v, 'zwilling_stau_glocken_inaktiv()', 'zwilling_stau_glocken_paket()');
  end if;
  if position('limit 1000)' in w) = 0 then
    if position('limit 5000)' in w) = 0 then raise exception 'zwilling_meldungen_ablegen n''est pas le corps attendu : rien posé'; end if;
    execute replace(w, 'limit 5000)', 'limit 1000)');
  end if;
end
$paket$;
