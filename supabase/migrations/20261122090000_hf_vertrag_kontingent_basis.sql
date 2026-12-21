-- =============================================================================
-- HOTFIX 22.11.2026 (ordre du propriétaire, 22.11) — PLANUNG NACH VERTRAG :
-- LE RÉGLAGE « GEZÄHLT WIRD NACH » (semaine, mois, les deux, ou selon le contrat).
-- NUMÉRO PROVISOIRE : à confirmer par M6 avant la pose. ÉCRITE ET JOUÉE AU PGLITE
-- SEULEMENT ; JAMAIS POSÉE (ni staging ni prod).
--
-- « Il doit y avoir un second réglage : est-ce qu'on veut que ça bloque par
--   rapport au mois ou par rapport à la semaine ? Il doit y avoir un écran. »
--
-- CE QUE CE FICHIER POSE : vertrag_kontingent_regelung_setzen accepte UNE clé de
-- plus, read_from["planung:vertrag_kontingent_basis_1122"] : 'woche', 'monat',
-- 'beide' ; null ou 'vertrag' = la clé est retirée (défaut : selon le contrat).
-- UNE GREFFE (pg_get_functiondef + replace, deux motifs exacts, une fois chacun,
-- comme n°76 20261121130000) : le corps en place reste mot pour mot, sauf ces
-- deux ajouts. Fonction absente : rien n'est posé (notice).
-- Même droit (sonder.vollzugriff OU sonder.vertrag_kontingent_freigabe), même
-- trace au Verlauf, même garde AUS (clé durchgehend).
-- INTERRUPTEUR : la clé neuve n'est acceptée que si
-- read_from["planung:vertrag_kontingent_monat_1122"] = 'an'. Éteinte : la
-- fonction répond comme hier (« diese Einstellung gibt es nicht », 22023).
-- NICHT GEÄNDERT : aucune table, aucune policy, aucun droit, aucun DELETE.
-- REJOUABLE : la greffe déjà posée est reconnue (rien n'est refait).
-- ROLLBACK : la clé du mois retirée suffit ; corps : rejouer le bloc ① de 20261120130000.
-- EMPREINTE (md5 de pg_get_functiondef, mesurée au PGlite sur la pile v8j 1b24a72e31 ;
--  À CONFIRMER sur la base réelle avant la pose — jamais lue en staging ni en prod ici) :
--    avant la greffe : a6f49d5189a678ef90d27043b2e34e7a
--    après la greffe : 7a023889f4a62fc89685a353b78c485c
--  ACL inchangée par la greffe. Au PGlite : {postgres=X/postgres,authenticated=X/postgres} ; en prod elle porte AUSSI
--  le rôle de service (postgres + service_role + authenticated) — la greffe ne touche à aucune ACL.
-- INVERSE : supabase/rollback/20261122090000_hf_vertrag_kontingent_basis_inverse.sql (md5 + ACL retrouvés, banc ⑤).
-- Fiche : docs/schalter/planung-vertrag-kontingent-monat-1122.md
-- Banc : src/__tests__/t42-sql/hf-kontingent-basis-1122-pglite.test.js
-- =============================================================================
do $hf$
declare
  v_def text := (select pg_get_functiondef(to_regprocedure('public.vertrag_kontingent_regelung_setzen(text,text)')));
  v_alt1 text := $a$     and p_schluessel is distinct from 'planung:vertrag_kontingent_toleranz_1120' then$a$;
  v_neu1 text := $a$     and p_schluessel is distinct from 'planung:vertrag_kontingent_toleranz_1120'
     and not (p_schluessel = 'planung:vertrag_kontingent_basis_1122' /* 20261122090000 */
              and coalesce((select c.value ->> 'planung:vertrag_kontingent_monat_1122' = 'an' from public.app_config c where c.key = 'read_from'), false)) then$a$;
  v_alt2 text := $a$    v_nachher := case when v_wert = 'an' then 'an' else null end;
  else$a$;
  v_neu2 text := $a$    v_nachher := case when v_wert = 'an' then 'an' else null end;
  elsif p_schluessel = 'planung:vertrag_kontingent_basis_1122' then
    if v_wert is not null and v_wert not in ('woche', 'monat', 'beide', 'vertrag') then
      raise exception 'Gezählt wird nach: woche, monat, beide oder vertrag angeben.' using errcode = '22023';
    end if;
    v_nachher := case when v_wert in ('woche', 'monat', 'beide') then v_wert else null end;
  else$a$;
begin
  if v_def is null then
    raise notice 'hf 22.11 : vertrag_kontingent_regelung_setzen absente, rien n est pose';
    return;
  end if;
  if position('/* 20261122090000 */' in v_def) > 0 then
    raise notice 'hf 22.11 : greffe deja posee';
    return;
  end if;
  if (length(v_def) - length(replace(v_def, v_alt1, ''))) / length(v_alt1) <> 1
     or (length(v_def) - length(replace(v_def, v_alt2, ''))) / length(v_alt2) <> 1 then
    raise exception 'hf 22.11 : motif de greffe introuvable ou multiple dans vertrag_kontingent_regelung_setzen';
  end if;
  execute replace(replace(v_def, v_alt1, v_neu1), v_alt2, v_neu2);
  execute $c$comment on function public.vertrag_kontingent_regelung_setzen(text, text) is
    'HF 22.11 : Planung nach Vertrag — schreibt NUR read_from[planung:vertrag_kontingent_sperre_1119] (an/weg), [planung:vertrag_kontingent_toleranz_1120] (0–100/weg) und, nur unter planung:vertrag_kontingent_monat_1122 = an, [planung:vertrag_kontingent_basis_1122] (woche/monat/beide/weg). Eintrag im Verlauf. AUS (planung:vertrag_kontingent_durchgehend_1120): nichts.'$c$;
end $hf$;
