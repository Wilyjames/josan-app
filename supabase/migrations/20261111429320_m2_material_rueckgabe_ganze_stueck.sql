-- =============================================================================
-- M2.chef-serveur-2 · 11.11.2026 — AUDIT-MAT C2 (MAJEURE) : LA PORTE DE LA
-- RÜCKGABE REFUSE UNE DEMI-PIÈCE SUR UN ARTICLE COMPTÉ À LA PIÈCE.
-- =============================================================================
-- CONSTAT (docs/AUDIT-1111/material.md C2) : material_rueckgabe_einreichen
-- (dernière définition : 20261031151300_k1_material_rueckgabe_mengengrenze.sql)
-- borne la menge à ]0 ; 100000] et au reste porté, mais n'a aucune règle de pièce
-- entière : 0,5 sur un article en Stück passe (ancien client, rejeu de la file
-- `ausstand`). Le client corrigé la refuse : le serveur et le client ne disent
-- pas la même règle.
--
-- LA RÈGLE DU CLIENT, reprise telle quelle (src/modules/material/logic.js) :
--   normEinheit (l.142) : stk, stück, stueck, st → « stück » ; le reste en minuscules.
--   mengeGanzFehler (l.148) : refus si menge non entière ET unité dans
--     { stück, paar, satz, set } ; un article SANS unité n'est pas jugé.
--   rueckgabeFehler (l.1329) : … sauf si menge = le reste encore libre (frei) —
--     un reste lui-même fractionnaire (données anciennes) se rend en entier.
--   Mot du refus : « Stückzahl muss eine ganze Zahl sein ».
--
-- CE QUE CE FICHIER POSE (rejouable) : GREFFE de material_rueckgabe_einreichen
-- (pg_get_functiondef + replace, motif exact unique : le refus du plafond
-- « Rückgabemenge ist höher … » ; saut si la marque 20261111429320 est là ;
-- NOTICE et sortie si la fonction n'existe pas). Juste après le plafond, sous le
-- même « for update » : si read_from["material.rueckgabe_ganze_stueck"] = 'ein',
-- l'unité de l'article (inventaire du serveur) est une unité à la pièce, la menge
-- n'est pas entière et n'est pas le reste libre (v_rest) → 22023, rien n'est écrit.
--
-- INTERRUPTEUR : app_config.read_from["material.rueckgabe_ganze_stueck"] = "ein".
--   Absent / autre valeur = AUS = la porte d'aujourd'hui, mot pour mot.
--   Fiche : docs/schalter/material-rueckgabe-ganze-stueck.md.
-- ROLLBACK : retirer la clé (AUS). La greffe est inerte à AUS.
-- =============================================================================

do $do$
declare
  v_oid regprocedure := to_regprocedure('public.material_rueckgabe_einreichen(jsonb, jsonb)');
  v_def text := case when v_oid is not null then pg_get_functiondef(v_oid) end;
  v_alt text := E'    raise exception ''Rückgabemenge ist höher als die noch zugeordnete Menge'' using errcode = ''22023'',\n'
             || E'      detail = format(''noch offen %s, eingereicht %s'', v_rest, v_menge);\n'
             || E'  end if;\n';
  v_neu text := v_alt
             || E'  /* 20261111429320 C2 : une pièce se rend entière (mengeGanzFehler/rueckgabeFehler du client) — derrière read_from["material.rueckgabe_ganze_stueck"] = ''ein'' */\n'
             || E'  if coalesce((select c.value ->> ''material.rueckgabe_ganze_stueck'' = ''ein'' from public.app_config c where c.key = ''read_from''), false)\n'
             || E'     and lower(btrim(coalesce(v_art ->> ''einheit'', ''''))) in (''stk'', ''stück'', ''stueck'', ''st'', ''paar'', ''satz'', ''set'')\n'
             || E'     and v_menge <> trunc(v_menge) and v_menge <> v_rest then\n'
             || E'    raise exception ''Stückzahl muss eine ganze Zahl sein'' using errcode = ''22023'',\n'
             || E'      detail = format(''Einheit %s, eingereicht %s'', v_art ->> ''einheit'', v_menge);\n'
             || E'  end if;\n';
begin
  if v_oid is null then
    raise notice '429320 : material_rueckgabe_einreichen absente dans cette base — rien';
    return;
  end if;
  if position('20261111429320 C2' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '429320 : material_rueckgabe_einreichen — le motif du plafond n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
