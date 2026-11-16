-- =============================================================================
-- 20261030360100 · R3.5.5 / EXT-28 B1 — LE BUCKET `kv-dateien` ÉCRIT COMME LE
-- KV, AUSSI POUR LE MITARBEITER. UN RESSERREMENT, RIEN NE S'OUVRE.
-- =============================================================================
-- BEFUND B1 (28.10.2026, banc 16 rôles × 6 sortes × 4 opérations, #36).
-- La policy du bucket (20261027030000) juge l'écriture par
-- kv_dateien_schreibbar = app_state_schreibbar(name). Or la garde du
-- Mitarbeiter n'est PAS dans app_state_schreibbar : elle vit dans le
-- déclencheur trg_15_app_state_ma_eigene (20261027035900, dernière forme
-- 20261030240200). Résultat mesuré : le MA réécrivait dans le bucket les
-- fichiers d'autrui (file:, demo:file:) et déposait/réécrivait la photo d'un
-- autre (foto:, foto:d:) — 7 cases où l'objet disait « oui » et le KV « non ».
-- En mode `storage` un tel objet n'était pas servi (empreinte ≠
-- kv_dateien_stand), mais le droit n'était pas EXACT ; Prod écrit déjà au
-- bucket (`read_from.dateien = dual`) : c'est de la sécurité.
--
-- CE QUI CHANGE.
--  · kv_dateien_ma_urteil(name) : la décision de la garde, pour un nom de
--    fichier, SANS effet de bord. Mêmes leviers, même ordre :
--      hors session MA → oui ; app_state_ma_schalter.scharf faux → oui ;
--      règle de app_state_ma_schreibregel trouvée comme la garde (exacte, puis
--      le plus long préfixe « …* ») ; pas de règle → non si unbekannt_sperren ;
--      règle éteinte → oui ;
--      form `ganz` (foto:*) → app_state_ma_schluessel_eigen (sa photo seule) ;
--      form `datei` (file:*) → clé sans ligne KV : oui (un dépôt neuf, comme
--        la garde) ; sinon app_state_ma_datei(…, false, …) — l'appel SANS
--        insertion (seul p_neu_zeile = true écrit dans app_state_ma_dateiautor) ;
--      toute autre forme → non (aucune ne vise file:/foto:).
--  · kv_dateien_schreibbar(name) = l'ancienne règle ET kv_dateien_ma_urteil.
--    Les trois policies du bucket l'appellent déjà : rien d'autre à poser.
--  Pour tout compte qui n'est pas une session MA, kv_dateien_ma_urteil rend
--  `true` dès la première ligne : aucun autre rôle ne perd un droit.
--  Le chemin réel du MA (dual : KV d'abord — la garde l'inscrit auteur —,
--  puis l'objet) reste ouvert.
--
-- REJOUABLE : create or replace, grants idempotents. Sans schéma storage
-- (banc PGlite nu), seules les fonctions changent — comme 20261027030000.
--
-- ROLLBACK (l'écart B1 revient, rien n'est perdu) :
--   create or replace function public.kv_dateien_schreibbar(p_name text)
--   returns boolean language sql stable security definer
--   set search_path to 'public', 'pg_temp'
--   as $$ select coalesce(p_name ~ '^(demo:)?(file|foto):', false)
--               and public.app_state_schreibbar(p_name); $$;
--   drop function if exists public.kv_dateien_ma_urteil(text);
-- =============================================================================

create or replace function public.kv_dateien_ma_urteil(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_schalter record;
  v_regel    record;
  v_akte     record;
  v_gk       text;
  v_form     text;
begin
  if not public.app_state_ma_sitzung() then return true; end if;
  select s.scharf, s.unbekannt_sperren into v_schalter from public.app_state_ma_schalter s limit 1;
  if not coalesce(v_schalter.scharf, false) then return true; end if;

  v_gk := public.app_state_grundschluessel(p_name);
  select r.muster, r.regel, r.scharf into v_regel
    from public.app_state_ma_schreibregel r
   where r.muster = v_gk
      or (right(r.muster, 1) = '*' and left(v_gk, length(r.muster) - 1) = left(r.muster, length(r.muster) - 1))
   order by (r.muster = v_gk) desc, length(r.muster) desc
   limit 1;
  if v_regel.muster is null then return not coalesce(v_schalter.unbekannt_sperren, true); end if;
  if not v_regel.scharf then return true; end if;

  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  v_form := v_regel.regel ->> 'form';
  if v_form = 'ganz' then
    return coalesce(public.app_state_ma_schluessel_eigen(v_regel.regel ->> 'schluessel', v_gk, v_akte.ma_id, v_akte.ma_name, null), false);
  elsif v_form = 'datei' then
    if (select s.value from public.app_state s where s.key = p_name) is null then return true; end if;
    return public.app_state_ma_datei(p_name, false, v_akte.ma_id, v_akte.ma_name) is null;
  end if;
  return false;
end;
$function$;
comment on function public.kv_dateien_ma_urteil(text) is
  'R3.5.5 B1 : la règle d''écriture du Mitarbeiter (trg_15_app_state_ma_eigene) pour un objet du bucket kv-dateien, sans effet de bord ; true hors session MA.';

create or replace function public.kv_dateien_schreibbar(p_name text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select coalesce(p_name ~ '^(demo:)?(file|foto):', false)
     and public.app_state_schreibbar(p_name)
     and public.kv_dateien_ma_urteil(p_name);
$$;
comment on function public.kv_dateien_schreibbar(text) is
  'W2 Stufe D : un objet du bucket kv-dateien s''écrit comme la clé app_state du même nom (app_state_schreibbar), et seulement pour file:/foto: ; R3.5.5 B1 : avec la règle du Mitarbeiter (kv_dateien_ma_urteil).';

revoke all on function public.kv_dateien_ma_urteil(text) from public, anon;
grant execute on function public.kv_dateien_ma_urteil(text) to authenticated, service_role;
revoke all on function public.kv_dateien_schreibbar(text) from public, anon;
grant execute on function public.kv_dateien_schreibbar(text) to authenticated, service_role;
