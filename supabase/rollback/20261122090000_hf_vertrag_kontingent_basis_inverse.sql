-- =============================================================================
-- INVERSE de supabase/migrations/20261122090000_hf_vertrag_kontingent_basis.sql
-- (HOTFIX 22.11.2026, Planung nach Vertrag, réglage « Gezählt wird nach »).
-- JAMAIS POSÉ. À jouer À LA MAIN seulement pour défaire la greffe : la fonction
-- vertrag_kontingent_regelung_setzen(text, text) retrouve son corps d'avant
-- (celui de 20261120130000), md5 de pg_get_functiondef et ACL compris.
-- La clé read_from["planung:vertrag_kontingent_basis_1122"] n'est PAS retirée
-- (pas de DELETE) : sans la greffe et sans la clé du mois, personne ne la lit.
-- Greffe absente : rien n'est fait (notice). Banc :
-- src/__tests__/t42-sql/hf-kontingent-basis-1122-pglite.test.js (⑤).
-- =============================================================================
do $hf$
declare
  v_def text := (select pg_get_functiondef(to_regprocedure('public.vertrag_kontingent_regelung_setzen(text,text)')));
  v_neu1 text := $a$     and p_schluessel is distinct from 'planung:vertrag_kontingent_toleranz_1120'
     and not (p_schluessel = 'planung:vertrag_kontingent_basis_1122' /* 20261122090000 */
              and coalesce((select c.value ->> 'planung:vertrag_kontingent_monat_1122' = 'an' from public.app_config c where c.key = 'read_from'), false)) then$a$;
  v_alt1 text := $a$     and p_schluessel is distinct from 'planung:vertrag_kontingent_toleranz_1120' then$a$;
  v_neu2 text := $a$    v_nachher := case when v_wert = 'an' then 'an' else null end;
  elsif p_schluessel = 'planung:vertrag_kontingent_basis_1122' then
    if v_wert is not null and v_wert not in ('woche', 'monat', 'beide', 'vertrag') then
      raise exception 'Gezählt wird nach: woche, monat, beide oder vertrag angeben.' using errcode = '22023';
    end if;
    v_nachher := case when v_wert in ('woche', 'monat', 'beide') then v_wert else null end;
  else$a$;
  v_alt2 text := $a$    v_nachher := case when v_wert = 'an' then 'an' else null end;
  else$a$;
begin
  if v_def is null or position('/* 20261122090000 */' in v_def) = 0 then
    raise notice 'hf 22.11 inverse : greffe absente, rien n est fait';
    return;
  end if;
  if position(v_neu1 in v_def) = 0 or position(v_neu2 in v_def) = 0 then
    raise exception 'hf 22.11 inverse : motif de greffe introuvable dans vertrag_kontingent_regelung_setzen';
  end if;
  execute replace(replace(v_def, v_neu1, v_alt1), v_neu2, v_alt2);
  execute $c$comment on function public.vertrag_kontingent_regelung_setzen(text, text) is
    'HF 20.11 (HF3) : Planung nach Vertrag — schreibt NUR read_from[planung:vertrag_kontingent_sperre_1119] (an/weg) und [planung:vertrag_kontingent_toleranz_1120] (0–100/weg), Recht sonder.vollzugriff ODER sonder.vertrag_kontingent_freigabe, Eintrag im Verlauf. AUS (planung:vertrag_kontingent_durchgehend_1120): nichts.'$c$;
end $hf$;
