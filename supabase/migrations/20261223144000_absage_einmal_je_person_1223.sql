-- 20261223144000 (23.12.2026) C2-UEBUNG : UNE ABSAGE, UNE CLOCHE PAR PERSONNE.
--  AVANT : « Kann nicht » au téléphone écrit trois cloches (…:dispo:chefin, …:dispo:einsatzleiter, …:dispo:master). signale_v2_vor_einfuegen conduit
--  celles de chefin et master chez l'Einsatzleitung, sous …:dispo:chefin:sv2:einsatzleiter et …:dispo:master:sv2:einsatzleiter : la même personne
--  reçoit trois fois la même Absage, et le retrait (« Ich kann doch kommen »), qui cherche …:dispo:<profil>, ne retrouve pas les deux copies.
--  LE GESTE : quand l'identifiant finit par l'adresse d'hier, la copie prend l'identifiant de l'adresse où elle va (…:dispo:einsatzleiter). La clé unique
--  (personne, identifiant) fait le reste. Tout autre identifiant garde sa forme …:sv2:<profil>.
--  LE CORPS EN PLACE EST MODIFIÉ, PAS REMPLACÉ. Aucune donnée, aucun droit, aucune clé. Les cloches déjà écrites restent.
--  RETOUR : supabase/rollback/20261223144000_absage_einmal_je_person_1223_inverse.sql
do $c2$
declare
  v_oid oid := to_regprocedure('public.signale_v2_vor_einfuegen()');
  v_alt text := $a$v_quelle || ':sv2:' || v_prof, new.absender_id,$a$;
  v_neu text := $n$case when right(new.quelle_id, length(v_an) + 1) = ':' || v_an then left(new.quelle_id, -length(v_an)) || 'dispo:' || v_prof else v_quelle || ':sv2:' || v_prof end, new.absender_id,   -- 20261223144000$n$;
  v_src text;
begin
  select p.prosrc into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
  if v_src is null then raise warning '20261223144000 : signale_v2_vor_einfuegen absente, rien n''est posé'; return; end if;
  if position('20261223144000' in v_src) > 0 then return; end if;   -- déjà posée
  if (length(v_src) - length(replace(v_src, v_alt, ''))) <> length(v_alt) then
    raise warning '20261223144000 : signale_v2_vor_einfuegen n''est pas le corps attendu, rien n''est posé';
    return;
  end if;
  execute replace(pg_catalog.pg_get_functiondef(v_oid), v_alt, v_neu);
end
$c2$;
