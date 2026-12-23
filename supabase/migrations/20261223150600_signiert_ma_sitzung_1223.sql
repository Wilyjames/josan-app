-- =============================================================================
-- 20261223150600 · C2-EINSTELLEN C1, 1 sur 2 (23.12.2026, compte 2) — LA GARDE DES DOCUMENTS SIGNÉS RECONNAÎT UN MITARBEITER
--   À LA MÊME QUESTION QUE LE RESTE DU SERVEUR. ÉCRITE SEULEMENT : COORD2 la pose, AVANT 20261223150700.
-- CONSTAT : dokumente_zeilen_setzen (20261103171100, garde « unterschrieben ») tient pour Mitarbeiter toute session dont aucun rôle n'a de
--   ligne dans role_permissions. La première ligne donnée au rôle mitarbeiter éteindrait cette garde pour TOUS les Mitarbeiter.
-- CORRECTIF : la garde demande public.app_state_ma_sitzung(). Cette fonction est fermée à « authenticated » et dokumente_zeilen_setzen
--   tourne avec les droits de l'appelant : l'appel direct rendrait 42501. D'où dokumente_ma_sitzung(), qui répond oui ou non sur la
--   session appelante et rien d'autre.
-- CE QUI NE CHANGE PAS : un seul test est remplacé, le reste du corps est repris de la base, au caractère. Tant que le rôle mitarbeiter
--   n'a aucune ligne, la réponse est la même pour un compte Mitarbeiter, un compte de bureau et service_role.
-- RECHERCHE FAITE (toutes les fonctions, policies et vues de l'arbre) : aucune autre ne demande « aucune ligne ».
--   app_state_ma_sitzung : a déjà sa seconde règle (clé ma:schutz_kontoart). fix_unterkunft_1217_gesperrt, n3_traeger_ohne_recht,
--   ansicht_rechte_menue_weg : demandent UN droit nommé. rechte_setzen : demande si un droit garde un dernier rôle. Rien à y changer.
-- INVERSE : supabase/rollback/20261223150600_signiert_ma_sitzung_1223_inverse.sql (retirer d'abord la ligne de 150700). Rejouable.
-- CONTRÔLE (true, true, false) :
--   select strpos(pg_get_functiondef('public.dokumente_zeilen_setzen(text,jsonb)'::regprocedure), 'public.dokumente_ma_sitzung()') > 0,
--          has_function_privilege('authenticated', 'public.dokumente_ma_sitzung()', 'execute'),
--          has_function_privilege('anon', 'public.dokumente_ma_sitzung()', 'execute');
-- BANC : src/__tests__/c2-einstellen-1223/sakra-recht-pglite.test.js
-- =============================================================================
create or replace function public.dokumente_ma_sitzung()
returns boolean language sql stable security definer set search_path = '' as $$ select public.app_state_ma_sitzung() $$;
revoke all on function public.dokumente_ma_sitzung() from public, anon;
grant execute on function public.dokumente_ma_sitzung() to authenticated, service_role;

do $greffe$
declare
  c_alt constant text := $a$not exists (select 1 from public.role_permissions rp where rp.rolle::text = any (public.aktuelle_rollen()))$a$;
  c_neu constant text := 'public.dokumente_ma_sitzung()';
  v_def text;
begin
  if to_regprocedure('public.dokumente_zeilen_setzen(text,jsonb)') is null then
    raise exception '20261223150600 : dokumente_zeilen_setzen fehlt' using errcode = 'P0001';
  end if;
  v_def := pg_get_functiondef('public.dokumente_zeilen_setzen(text,jsonb)'::regprocedure);
  if strpos(v_def, c_neu) > 0 then return; end if;   -- déjà posée
  if (length(v_def) - length(replace(v_def, c_alt, ''))) / length(c_alt) <> 1 then
    raise exception '20261223150600 : unbekannte Fassung von dokumente_zeilen_setzen, nichts geändert' using errcode = 'P0001';
  end if;
  execute replace(v_def, c_alt, c_neu);
end
$greffe$;
