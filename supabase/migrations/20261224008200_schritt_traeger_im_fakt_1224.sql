-- =============================================================================
-- 20261224008200 · JUMEAU-2 (24.12.2026) — LE FAIT « EIN SCHRITT WARTET » DIT LUI-MÊME QUI PORTE LE PAS.
-- À poser après 20261224004300 et 20261224004400 (avant ou après 20261224004900, les deux vont).
--
-- CONSTAT : dans « Mein digitaler Zwilling », la feuille d'un pas d'Ablauf disait « Wer dran ist: nicht gelesen. » quand le
-- calcul de l'écran n'avait pas ce dossier. La donnée existe pourtant : depuis 004300 et 004400, `inhaber` du fait est le
-- profil (ou les profils, pour un pas à parties) qui porte CE pas. Mais les lectures ne rendent pas `inhaber`, seulement `daten`.
-- ICI : à la fin du miroir, chaque fait ouvert d'un pas d'Ablauf (`netz:funktion_folge:…`) reçoit `daten.traeger` = ses
-- titulaires. Une écriture seulement quand la valeur change. Aucune lecture, aucun droit, aucune autre sorte de fait touchée.
-- Méthode : un remplacement contrôlé dans la définition EN VIGUEUR ; motif introuvable ou double : échec, rien n'est changé.
-- Rejouable. Aucune table de paie. Inverse : supabase/rollback/20261224008200_schritt_traeger_im_fakt_1224_inverse.sql
-- =============================================================================
do $mig$
declare
  d text := pg_get_functiondef('public.zwilling_netz_spiegeln()'::regprocedure);
  a constant text := 'update public.zwilling_fakten set offen = false, geschlossen_am = now() where quelle = ''netz'' and offen and not (id = any (ids));';
  n constant text := a || '
  -- JUMEAU-2 1224 traeger : le fait dit lui-même qui porte le pas
  update public.zwilling_fakten z set daten = coalesce(z.daten, ''{}''::jsonb) || jsonb_build_object(''traeger'', to_jsonb(z.inhaber))
   where z.quelle = ''netz'' and z.offen and z.id like ''netz:funktion\_folge:%'' and (z.daten -> ''traeger'') is distinct from to_jsonb(z.inhaber);';
  c int;
begin
  if position('JUMEAU-2 1224 traeger' in d) > 0 then raise notice '20261224008200 : déjà posée'; return; end if;
  if position('JUMEAU-2 1224 : le titulaire du fait' in d) = 0 then raise exception '20261224008200 : poser d''abord 20261224004300'; end if;
  c := (length(d) - length(replace(d, a, ''))) / length(a);
  if c <> 1 then raise exception '20261224008200 : repère trouvé % fois (attendu : 1) dans public.zwilling_netz_spiegeln()', c; end if;
  execute replace(d, a, n);
end
$mig$;
