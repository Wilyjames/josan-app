-- =============================================================================
-- 20261217200900 · REPRISE 17.12.2026 (C8) — réaligne la prod sur le dépôt pour zwilling_meine_ablaeufe : 20261216400200 (appliquée
-- en prod ~01h) a posé dans le CORPS un commentaire qui nomme le profil de la paie par son mot ; la garde de paie du catalogue
-- (katalog-geld-titulaire-1213 ④ : « la fonction ne lit ni table ni fonction de paie ») le refuse. Le dépôt (C8 lot 2) l'a
-- reformulé ; NE PAS rejouer 400200 en prod (son motif n'y est plus : P0001). Ici, sur la définition EN VIGUEUR : l'ancien
-- commentaire → le nouveau ; déjà le nouveau → rien ; fonction absente → rien. Le code exécuté ne change pas (un commentaire).
-- Inverse : supabase/rollback/20261217200900_jumeau_meine_ablaeufe_kommentar_inverse.sql.
-- =============================================================================
do $k$
declare
  c_alt constant text := '(un seul ; jedes et lohn à personne)';
  c_neu constant text := '(un seul ; jedes et le profil de la paie à personne)';
  d text;
begin
  if to_regprocedure('public.zwilling_meine_ablaeufe()') is null then return; end if;
  d := pg_get_functiondef('public.zwilling_meine_ablaeufe()'::regprocedure);
  if position(c_alt in d) = 0 then return; end if;   -- déjà réalignée (ou 400200 jamais jouée)
  execute replace(d, c_alt, c_neu);
end $k$;
