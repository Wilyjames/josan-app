-- =============================================================================
-- HOTFIX 15.11.2026 · L'ARCHIVAGE DES SEMAINES EST RETIRÉ (ordre du propriétaire).
-- 1. Le bloc de garde T21 (« /* 20261112431170 T21 … */ », greffé par 431170,
--    condition élargie par 432890) sort de plan_woche_schreiben et/ou de
--    plan_woche_schreiben_monat_vorher, là où il se trouve.
-- 2. La fonction plan_woche_archivieren (402100) est supprimée.
-- Aucune donnée touchée : aucun DELETE, aucune ligne modifiée (0 semaine
-- archivée en prod le 15.11). Rejouable : sans bloc, rien n'est fait.
-- =============================================================================
do $weg$
declare
  v_fn   text;
  v_def  text;
  v_rest text;
  v_a    int;
  v_e    int;
  v_ende constant text := E'  end if;\n';
begin
  foreach v_fn in array array['public.plan_woche_schreiben(text,jsonb,jsonb)', 'public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)'] loop
    continue when to_regprocedure(v_fn) is null;
    v_def := pg_get_functiondef(v_fn::regprocedure);
    v_a := strpos(v_def, '  /* 20261112431170 T21');
    continue when v_a = 0;
    v_rest := substr(v_def, v_a);
    v_e := strpos(v_rest, v_ende);
    if v_e = 0 or strpos(left(v_rest, v_e), 'woche_archiviert') = 0 then
      raise exception '20261115100000 : bloc T21 de % introuvable tel quel — rien n''est changé', v_fn;
    end if;
    execute left(v_def, v_a - 1) || substr(v_rest, v_e + length(v_ende));
  end loop;
end
$weg$;

drop function if exists public.plan_woche_archivieren(text, text);
