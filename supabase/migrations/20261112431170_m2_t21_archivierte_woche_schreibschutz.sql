-- =============================================================================
-- 20261112431170 — EXTENSION de 20261112402100 (T21, A.chef-lib) : une semaine
-- ARCHIVÉE ne s'écrit plus par plan_woche_schreiben. PROPOSITION de
-- M2.chef-serveur-2 (12.11.2026) ; 402100 appartient à A.chef-lib, qui décide.
-- =============================================================================
-- MANQUE (402100 lu sur a/t21-1112 @bb44c47b56, trou vu aussi par M2.t-urgent) :
--  un client RESTÉ OUVERT garde les empreintes (gelesen) lues AVANT
--  l'archivage ; après plan_woche_archivieren, son plan_woche_schreiben avec
--  ces empreintes et le même nombre de Kästen rend {ok:true, version:2,
--  geschrieben:[0]} : le Kasten est réécrit DANS la semaine archivée, en
--  silence (deleted_at reste posé ; le client croit avoir enregistré).
--  (Sans empreintes → erst_lesen ; relu après l'archivage → woche:null.)
--
-- WAS : UNE greffe dans public.plan_woche_schreiben(text,jsonb,jsonb), juste
--  après le motif exact « end if; /* aud_b */ » (1 occurrence, sinon
--  exception), marque /* 20261112431170 */ (déjà là → saut) :
--    si read_from["planung:woche_archivieren"] = "an" (l'interrupteur de
--    402100), si l'appelant a plan.write, et si une ligne plan_wochen de ce tag
--    porte deleted_at sans ligne vivante du même tag →
--    {ok:false, code:'woche_archiviert', kaesten:[], tag} ; RIEN n'est écrit.
--  Aucune fonction redéfinie hors cette greffe, aucun droit, aucun trigger,
--  aucune donnée touchée, aucun DELETE.
--
-- SCHALTER : read_from["planung:woche_archivieren"] (celui de 402100).
--  AUS (absent ou ≠ "an") = l'écriture d'aujourd'hui à l'identique.
--  Fiche : docs/schalter/planung-woche-archiviert-schreibschutz.md.
--
-- RESTAURATION : papierkorb_wiederherstellen (402100 ②) remet deleted_at à
--  null → la semaine se réécrit normalement.
--
-- UNION T14 (20261112431130, m2/t14-1112 ; motif accordé avec M2.t-urgent) :
--  431130 renomme l'ancien corps en plan_woche_schreiben_monat_vorher et pose
--  une ENVELOPPE du même nom qui porte le motif « end if; /* aud_b */ » une
--  fois, AVANT l'interrupteur T14. Ordre des numéros (431130 puis 431170) :
--  la garde tombe en tête de l'enveloppe (T14 AUS et EIN). Ordre inverse : la
--  garde reste dans l'ancien corps devenu _monat_vorher, que l'enveloppe
--  appelle ; un rejeu de 431170 voit alors la marque dans _monat_vorher et ne
--  greffe pas une seconde fois. Si 431130 est rejouée APRÈS 431170 (ordre des
--  numéros), elle recrée l'enveloppe sans la garde : rejouer 431170.
--
-- ROLLBACK : rejouer la définition de plan_woche_schreiben d'avant (pg_get_
--  functiondef sans le bloc marqué /* 20261112431170 */), ou couper
--  l'interrupteur (effet immédiat).
-- =============================================================================

do $greffe$
declare
  v_fn    constant text := 'public.plan_woche_schreiben(text,jsonb,jsonb)';
  v_marke constant text := '/* 20261112431170';
  v_motiv constant text := E'  end if; /* aud_b */\n';
  v_neu_t constant text := E'  end if; /* aud_b */\n'
    || E'  /* 20261112431170 T21 : une semaine archivée ne s''écrit plus */\n'
    || E'  if coalesce((select c.value ->> ''planung:woche_archivieren'' from public.app_config c where c.key = ''read_from''), '''') = ''an''\n'
    || E'     and public.authorize(''plan.write'')\n'
    || E'     and exists (select 1 from public.plan_wochen aw where aw.tag = btrim(coalesce(p_tag, '''')) and aw.deleted_at is not null)\n'
    || E'     and not exists (select 1 from public.plan_wochen lw where lw.tag = btrim(coalesce(p_tag, '''')) and lw.deleted_at is null) then\n'
    || E'    return jsonb_build_object(''ok'', false, ''code'', ''woche_archiviert'', ''kaesten'', ''[]''::jsonb, ''tag'', btrim(coalesce(p_tag, '''')));\n'
    || E'  end if;\n';
  v_def text;
  v_n   int;
  v_vorher regprocedure;
begin
  if to_regprocedure(v_fn) is null then
    raise notice '20261112431170 : % fehlt — nicht gepfropft', v_fn;
    return;
  end if;
  v_def := pg_get_functiondef(v_fn::regprocedure);
  if strpos(v_def, v_marke) > 0 then
    return;   -- schon gepfropft
  end if;
  -- ordre inverse avec T14 (431130 posée APRÈS 431170) : la garde vit déjà dans
  -- l'ancien corps renommé, que l'enveloppe T14 appelle — ne pas greffer deux fois.
  v_vorher := to_regprocedure('public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)');
  if v_vorher is not null then
    if strpos(pg_get_functiondef(v_vorher), v_marke) > 0 then
      return;
    end if;
  end if;
  v_n := (length(v_def) - length(replace(v_def, v_motiv, ''))) / length(v_motiv);
  if v_n <> 1 then
    raise exception '20261112431170 : Motiv « end if; /* aud_b */ » in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', v_fn, v_n;
  end if;
  execute replace(v_def, v_motiv, v_neu_t);
end
$greffe$;
