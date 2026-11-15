-- =============================================================================
-- HOTFIX « ARCHIVAGE DES SEMAINES : SUPPRIMER » (A.mig, 15.11.2026) — PARTIE SERVEUR.
-- Ordre du propriétaire (DECISIONS 06:20Z ③, M4 87vf) : l'archivage des semaines
-- (Wochenplan, T21) sort du code. Le client (planWocheArchiv.js et ses usages) est
-- retiré par SOCLE-RESEAU ; ce fichier retire les contrôles d'archive du serveur.
-- =============================================================================
-- CE QUE FAIT CE FICHIER (AUCUN DELETE, aucun DROP, aucune donnée touchée) :
--  ① plan_woche_schreiben (ou plan_woche_schreiben_monat_vorher, là où elle vit) :
--     la garde « woche_archiviert » posée par 20261112431170 et élargie par
--     20261113432890 (marques /* 20261112431170 et /* 20261113432520) est RETIRÉE
--     à l'octet : le bloc exact « /* 20261112431170 T21 … end if; » sort, rien
--     d'autre ne bouge. Garde introuvable : NOTICE, rien. Bloc trouvé ≠ 1 fois :
--     exception (le corps a changé, relire avant de poser).
--     Sans la garde, l'écriture d'une semaine est celle d'avant T21.
--  ② plan_woche_archivieren(text, text) (20261112402100 ①) : le geste n'archive plus.
--     Il rend {ok:false, grund:'archiv_entfernt'} et n'écrit RIEN (ni plan_wochen,
--     ni plan:index, ni Papierkorb, ni Verlauf), quel que soit l'interrupteur.
--     Signature et droits inchangés (pas de DROP : un vieux client qui l'appelle
--     reçoit un refus propre, pas une erreur 404).
--  ③ NE CHANGE PAS : la restauration par la corbeille (papierkorb_wiederherstellen_innen,
--     teil 'woche', 402100 ②) reste : une semaine déjà archivée (0 en prod au 14.11,
--     DECISIONS l.414) peut toujours revenir, lisible et écrivable. t21_plan_index_lesen
--     et t21_verlauf restent (la restauration s'en sert).
--  Hors champ (ordre du propriétaire) : Kraftstoff-Wochenarchiv (431150), archives de
--  documents, Verlauf.
-- INTERRUPTEURS : read_from["planung:woche_archivieren"] et
--  read_from["planung:archivierte_woche_gesperrt"] ne sont PLUS lus par aucune fonction
--  après ce fichier. Leurs lignes ETAT-CIBLE restent (t12 lit le texte de toutes les
--  migrations, 402100/431170/432890 comprises). Rien n'est écrit dans app_config.
-- DROITS : inchangés.
-- REJOUABLE : ① cherche le bloc ; absent → rien. ② create or replace.
-- RÜCKWEG (0 DELETE) : rejouer 20261112431170 puis 20261113432890 (la garde revient
--  par leurs greffes, rejouables) et le corps ① de plan_woche_archivieren de
--  20261112402100.
-- ORDRE : APRÈS 20261113433300 (dernière en prod, tête 505f518d5d) ; numéro
--  20261113433840 (NUMEROS, A.mig 06:32Z).
-- Banc : src/__tests__/a-mig-1115/archiv-weg-pglite.test.js
-- =============================================================================

-- ① la garde d'archive sort de l'écriture de la semaine --------------------------
do $weg$
declare
  v_fn    text;
  v_def   text;
  v_neu   text;
  v_start constant text := E'  /* 20261112431170 T21 : une semaine archivée ne s''écrit plus */\n';
  v_ende  constant text := E'    return jsonb_build_object(''ok'', false, ''code'', ''woche_archiviert'', ''kaesten'', ''[]''::jsonb, ''tag'', btrim(coalesce(p_tag, '''')));\n  end if;\n';
  v_a     int;
  v_e     int;
  v_n     int;
  v_fertig boolean := false;
begin
  foreach v_fn in array array['public.plan_woche_schreiben(text,jsonb,jsonb)', 'public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)'] loop
    continue when to_regprocedure(v_fn) is null;
    v_def := pg_get_functiondef(to_regprocedure(v_fn));
    v_n := (length(v_def) - length(replace(v_def, v_start, ''))) / length(v_start);
    continue when v_n = 0;
    if v_n <> 1 then
      raise exception '433840 : garde T21 trouvée % fois dans % (1 attendue)', v_n, v_fn;
    end if;
    v_a := strpos(v_def, v_start);
    v_e := strpos(substr(v_def, v_a), v_ende);
    if v_e = 0 then
      raise exception '433840 : fin de la garde T21 introuvable dans % — corps changé, relire', v_fn;
    end if;
    v_neu := substr(v_def, 1, v_a - 1) || substr(v_def, v_a + v_e - 1 + length(v_ende));
    if strpos(v_neu, 'woche_archiviert') > 0 or strpos(v_neu, '/* 20261113432520') > 0 then
      raise exception '433840 : % garde une trace de la garde T21 après retrait', v_fn;
    end if;
    execute v_neu;
    v_fertig := true;
  end loop;
  if not v_fertig then
    raise notice '433840 : garde T21 absente de plan_woche_schreiben(_monat_vorher) — rien retiré';
  end if;
end
$weg$;

-- ② le geste n'archive plus ---------------------------------------------------------
create or replace function public.plan_woche_archivieren(p_tag text, p_grund text default null)
returns jsonb
language plpgsql volatile
security definer set search_path = public, pg_temp
as $$
begin
  -- 433840 (15.11.2026, ordre du propriétaire) : l'archivage des semaines est retiré.
  return jsonb_build_object('ok', false, 'grund', 'archiv_entfernt', 'tag', nullif(btrim(coalesce(p_tag, '')), ''));
end $$;
comment on function public.plan_woche_archivieren(text, text) is
  '433840 (15.11.2026) : archivage des semaines RETIRÉ (ordre du propriétaire). Rend toujours {ok:false, grund:archiv_entfernt} ; n''écrit rien. La restauration d''une semaine déjà archivée passe toujours par la corbeille.';
