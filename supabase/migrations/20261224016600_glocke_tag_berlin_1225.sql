-- 20261224016600 (25.12.2026) Z1 : LA CLOCHE SANS IDENTIFIANT PORTE LE JOUR DE BERLIN.
--  AVANT : une copie de cloche sans quelle_id reçoit une clé « sv2:<type>:<empreinte du texte et du jour> ». Le jour était celui de la session (UTC) :
--  de minuit à 01:00 à Berlin (02:00 l'été), c'était encore la veille ; une cloche au même texte que la veille était alors prise pour la même et ne partait pas.
--  LE GESTE : le jour vient de public.server_heute(). LE CORPS EN PLACE EST MODIFIÉ, PAS REMPLACÉ. Aucune donnée, aucun droit, aucune clé.
--  RETOUR : supabase/rollback/20261224016600_glocke_tag_berlin_1225_inverse.sql
do $z1$
declare
  v_oid oid := to_regprocedure('public.signale_v2_vor_einfuegen()');
  v_alt text := $a$|| current_date::text)$a$;
  v_neu text := $n$|| public.server_heute()::text /* 20261224016600 */)$n$;
  v_def text;
begin
  if v_oid is null then raise warning '20261224016600 : signale_v2_vor_einfuegen absente, rien n''est posé'; return; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  if position('20261224016600' in v_def) > 0 then return; end if;   -- déjà posée
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then
    raise exception '20261224016600 : signale_v2_vor_einfuegen n''est pas le corps attendu, rien n''est posé';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
