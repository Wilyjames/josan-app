-- 20261223530000 (23.12.2026) A4 — UNE CLOCHE POUR UN PROFIL SANS PERSONNE VA À SA VERTRETUNG.
--  AVANT : une cloche rattachée au catalogue suit la Vertretung quand tous les comptes du profil sont absents. Quand le profil n'a AUCUN
--  compte, la Vertretung était sautée : la cloche n'allait qu'à l'Administrator (repli de glocke_empfaenger).
--  APRÈS : aucun compte compte comme absent. La Vertretung reçoit sa copie ; l'Administrator garde la sienne ; sans Vertretung, lui seul.
--  Une condition change, dans le corps en place. Aucune donnée, aucun droit, aucune clé : la fonction reste derrière zwilling:katalog_ueberall_1213.
--  RETOUR : supabase/rollback/20261223530000_glocke_ohne_konto_vertretung_1223_inverse.sql
do $a4$
declare
  v_oid oid := to_regprocedure('public.zwilling_glocke_ziele(text[])');
  v_def text;
  v_alt text := $alt$      if cardinality(v_k) > 0
         and not exists (select 1 from unnest(v_k) x(id) where not public.zwilling_konto_abwesend(x.id, v_tag)) then$alt$;
  v_neu text := $neu$      if not exists (select 1 from unnest(v_k) x(id) where not public.zwilling_konto_abwesend(x.id, v_tag)) then   -- 20261223530000 : personne au profil compte comme absent$neu$;
begin
  if v_oid is null then raise warning '20261223530000 : zwilling_glocke_ziele manque, rien n''est posé'; return; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  if position(v_neu in v_def) > 0 then return; end if;   -- déjà fait
  if position(v_alt in v_def) = 0 then raise warning '20261223530000 : zwilling_glocke_ziele n''est pas le corps attendu, laissée telle quelle'; return; end if;
  execute replace(v_def, v_alt, v_neu);
end
$a4$;
