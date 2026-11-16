-- =============================================================================
-- M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-29 (audit docs/AUDIT-1113/sql.md §5, piste
-- de M2.a2-plan) : une semaine DÉJÀ archivée peut rester gardée, interrupteur T21 remis AUS.
--
-- Constat : la garde T21 (greffe 20261112431170 dans plan_woche_schreiben) ne joue que si
-- read_from["planung:woche_archivieren"] = "an". Après un retour arrière documenté de T21
-- (clé retirée), une semaine archivée pendant que T21 était AN se réécrit en silence :
-- `perform … for update` et `v_monday` lisent la ligne « archivée comprise », alors que
-- plan_woche_lesen (deleted_at is null) ne la montre plus → écriture invisible.
--
-- Ce fichier : la garde joue AUSSI quand read_from["planung:archivierte_woche_gesperrt"] = "an"
-- (interrupteur NEUF, AUS par défaut). Ainsi on peut retirer la clé T21 (retour arrière) et
-- garder la clé neuve : les semaines déjà archivées restent fermées à l'écriture. AUS (défaut)
-- = mot pour mot aujourd'hui (le banc t21 ② « AUS : l'écriture d'aujourd'hui à l'identique »
-- reste vrai). Fiche : docs/schalter/planung-archivierte-woche-gesperrt.md ; ligne ETAT-CIBLE.
-- La restauration (papierkorb_wiederherstellen, deleted_at → null) rend l'écriture, comme avant.
--
-- GREFFE (pg_get_functiondef + motif exact, une fois) sur la condition de la garde de
-- 20261112431170, là où elle se trouve (enveloppe T14 plan_woche_schreiben, sinon
-- plan_woche_schreiben_monat_vorher : voir l'en-tête de 431170). Marque /* 20261113432520 */ :
-- un second passage s'arrête. Garde T21 absente (monde de banc sans 431170, ou 431130 rejouée
-- après elle, cas décrit par 431170) : rien n'est greffé, une NOTICE le dit ; rejouer 431170
-- puis ce fichier. Aucun droit, trigger ni donnée touchés.
-- ROLLBACK : la clé (update public.app_config set value = value - 'planung:archivierte_woche_gesperrt'
--   where key = 'read_from') ; complet : remettre la condition d'origine de 431170 sur la ligne marquée.
-- =============================================================================

do $greffe$
declare
  v_fn    text;
  v_def   text;
  v_motiv constant text := $g$  if coalesce((select c.value ->> 'planung:woche_archivieren' from public.app_config c where c.key = 'read_from'), '') = 'an'
$g$;
  v_neu   constant text := $g$  if (coalesce((select c.value ->> 'planung:woche_archivieren' from public.app_config c where c.key = 'read_from'), '') = 'an'
      or coalesce((select c.value ->> 'planung:archivierte_woche_gesperrt' from public.app_config c where c.key = 'read_from'), '') = 'an')   /* 20261113432520 A2-sql-29 */
$g$;
  v_n     int;
begin
  foreach v_fn in array array['public.plan_woche_schreiben(text,jsonb,jsonb)', 'public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)'] loop
    continue when to_regprocedure(v_fn) is null;
    v_def := pg_get_functiondef(to_regprocedure(v_fn));
    if position('/* 20261113432520' in v_def) > 0 then return; end if;            -- rejouable
    continue when position('/* 20261112431170' in v_def) = 0;                    -- la garde T21 n'est pas ici
    v_n := (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv);
    if v_n <> 1 then
      raise exception 'greffe 29 (%) : motif de la garde T21 trouvé % fois, 1 attendu', v_fn, v_n;
    end if;
    execute replace(v_def, v_motiv, v_neu);
    return;
  end loop;
  raise notice 'greffe 29 : garde T21 (/* 20261112431170) absente ici — rien greffé ; rejouer 431170 puis 20261113432520';
end
$greffe$;
