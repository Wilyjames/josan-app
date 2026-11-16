-- =============================================================================
-- 20261113433270 · A14 (A.mig, 14.11.2026, train 41) — rechte_setzen : le message de refus nomme le RÔLE,
-- pas le nom technique du profil (D29 ; ex-303000 jamais écrit).
-- =============================================================================
-- CONSTAT : « Dieses Recht kann der Rolle „chefin“ nicht entzogen werden. » — v_drole est le nom
--   technique du profil (drole_aus_rolle, 20261028030000 : geschaeftsfuehrung → chefin, administrator → master,
--   materialwirtschaft → material, ln_manager → lnb, qualitaetsmanagement → qm). L'écran des droits montre
--   « Geschäftsführung ». Le message parle donc une autre langue que l'écran.
-- CE QUE CE FICHIER POSE (rejouable ; aucun droit, aucune donnée, aucune fonction neuve) :
--   une GREFFE du corps en vigueur de rechte_setzen (433010, train 40) : dans CE seul message, v_drole est
--   remplacé par le nom affiché du rôle (mêmes noms que l'écran, src/lib/tutorial/kapitel/index.js).
--   Aucun autre texte, aucune garde, aucun droit ne change ; les errcode restent.
--   Garde d'ordre : sans 433010 (motif absent) → NOTICE, rien. Motif présent plus d'une fois → exception.
-- ROLLBACK : rejouer 20261113433010 (son rechte_setzen reprend le message d'avant).
-- Banc : src/__tests__/t41-sql/a14-rechte-setzen-rollenname-pglite.test.js.
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.rechte_setzen(jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := $a$raise exception 'Dieses Recht kann der Rolle „%“ nicht entzogen werden.', v_drole using errcode = '42501';$a$;
  v_neu text := $n$raise exception 'Dieses Recht kann der Rolle „%“ nicht entzogen werden.', -- 433270 A14 : le nom de l'écran
          case v_rolle::text
            when 'administrator' then 'Administrator' when 'geschaeftsfuehrung' then 'Geschäftsführung'
            when 'teamleiter' then 'Teamleiter' when 'einsatzleiter' then 'Einsatzleitung'
            when 'statistiker' then 'Statistiker' when 'kraftstoff' then 'Kraftstoff' when 'fuhrpark' then 'Fuhrpark'
            when 'verwaltung' then 'Verwaltung' when 'lohn' then 'Lohnbuchhaltung'
            when 'materialwirtschaft' then 'Materialwirtschaft' when 'ln_manager' then 'LN-Management'
            when 'mitarbeiter' then 'Mitarbeiter' when 'unterkunft' then 'Unterkunft'
            when 'fahrgemeinschaft' then 'Fahrgemeinschaft' when 'projektmanager' then 'Projektmanager'
            when 'qualitaetsmanagement' then 'Qualitätsmanagement'
            else coalesce(v_drole, v_rolle::text) end using errcode = '42501';$n$;
  v_n int;
begin
  if v_def is null then raise notice '433270 : rechte_setzen absente — rien'; return; end if;
  if position('433270 A14' in v_def) > 0 then return; end if;            -- déjà greffée
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n = 0 then raise notice '433270 : motif absent (433010 non posée ?) — rien'; return; end if;
  if v_n <> 1 then raise exception '433270 : motif trouvé % fois dans rechte_setzen (attendu : 1)', v_n using errcode = 'P0001'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
revoke all on function public.rechte_setzen(jsonb) from public, anon;
grant execute on function public.rechte_setzen(jsonb) to authenticated, service_role;
