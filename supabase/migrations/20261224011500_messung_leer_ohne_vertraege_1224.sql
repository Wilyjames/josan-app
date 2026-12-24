-- =============================================================================
-- 20261224011500 · JUMEAU-2 (24.12.2026, ordre du Chef 16:19 : « le système doit avoir accès aux données et pouvoir lire »)
-- LA MESURE « KEINE BEZAHLTE UNTERKUNFT OHNE BELEGUNG » LIT AUSSI QUAND AUCUN CONTRAT N'A ENCORE ÉTÉ SAISI.
--
-- CONSTAT (banc, profil Unterkunft, Lage › « Meine Ziele ») : « Quelle: Verträge × Belegungen (letzte 28 Nächte) · gerade nicht
-- gelesen ». La mesure du serveur (zwilling_messung_lesen) rendait la source « anpassung » et pas « leer ». Cause :
-- zwilling_messung_q_leer rend null dès que le magasin des contrats (state:unterkunft_vertraege) n'existe pas. Or ce magasin
-- naît au premier contrat saisi : son absence veut dire « aucun contrat », pas « pas lu ».
-- ICI : magasin des contrats ABSENT = lu et vide (basis 0, aucun cas). Un magasin présent mais illisible reste « nicht gemessen »,
-- jamais un zéro. Le magasin des maisons (state:unterkunft) n'est pas touché : sans lui, toujours « nicht gemessen ».
-- Méthode : un remplacement contrôlé dans la définition EN VIGUEUR ; repère introuvable ou double : échec, rien n'est changé.
-- Rejouable. Aucun droit changé, aucune table de paie. Inverse : supabase/rollback/20261224011500_messung_leer_ohne_vertraege_1224_inverse.sql
-- =============================================================================
do $mig$
declare
  d text := pg_get_functiondef('public.zwilling_messung_q_leer(text)'::regprocedure);
  a constant text := 'v_v := public.zwilling_messung_kv(''state:unterkunft_vertraege'');';
  n constant text := a || '
  -- JUMEAU-2 1224 vertraege leer : aucun contrat saisi = lu et vide
  if v_v is null and not exists (select 1 from public.app_state s where s.key = ''state:unterkunft_vertraege'') then v_v := ''{"vertraege": []}''::jsonb; end if;';
  c int;
begin
  if position('JUMEAU-2 1224 vertraege leer' in d) > 0 then raise notice '20261224011500 : déjà posée'; return; end if;
  c := (length(d) - length(replace(d, a, ''))) / length(a);
  if c <> 1 then raise exception '20261224011500 : repère trouvé % fois (attendu : 1) dans public.zwilling_messung_q_leer(text)', c; end if;
  execute replace(d, a, n);
end
$mig$;
