-- =============================================================================
-- 20261226010400_kein_40001_1226.sql — MA-TELEFON (26.12.2026, numéro de COORD). Règle de la maison 20261021225500 :
-- aucune fonction de public ne LÈVE 40001. 40001 = serialization_failure : PostgREST 14 le prend pour un conflit passager et rejoue
-- la transaction sans fin (la base de production en a été saturée du 16. au 21.10.2026).
-- Deux fonctions du 25.12 disaient encore « inzwischen geändert » par 40001 :
--   · geldwert_zurueck(bigint)                              (20261224018400)
--   · ln_zeitraum_setzen(text, text, jsonb, jsonb)          (20261224023000)
-- On part du corps VIVANT (pg_get_functiondef), pas du fichier ; seul changement : le code 40001 devient PT409 (HTTP 409, sans rejeu).
-- Message, droits, gardes : inchangés. zwilling_auftraege_anlegen_1224, zwilling_auftrag_weiter_1224 et le troisième pas de 20261224007700
-- ne font que RELANCER un vrai conflit de la base (exception when serialization_failure … then raise) : juste, laissés. kv_blob_aus_trg lève déjà PT409.
-- Aucune table, aucune ligne, aucun droit, aucune clé. Rejouable. L'app lit les deux codes : elle peut être en ligne avant ou après.
-- INVERSE : supabase/rollback/20261226010400_kein_40001_1226_inverse.sql.
-- =============================================================================
do $do$
declare
  v_alt text := $a$errcode = '40001'$a$;
  v_neu text := $n$errcode = 'PT409'$n$;
  v_sig text; v_oid regprocedure; v_def text; v_n int;
begin
  foreach v_sig in array array['public.geldwert_zurueck(bigint)', 'public.ln_zeitraum_setzen(text, text, jsonb, jsonb)'] loop
    v_oid := to_regprocedure(v_sig);
    if v_oid is null then raise notice '010400 : % absente — rien', v_sig; continue; end if;
    v_def := pg_get_functiondef(v_oid);
    v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
    if v_n = 0 and v_def !~ '40001' then raise notice '010400 : % déjà faite — rien', v_sig; continue; end if;
    if v_n <> 1 then raise exception '010400 : motif trouvé % fois dans % (attendu : 1)', v_n, v_sig using errcode = 'P0001'; end if;
    execute replace(v_def, v_alt, v_neu);
  end loop;
end
$do$;
do $do$
begin
  if to_regprocedure('public.ln_zeitraum_setzen(text, text, jsonb, jsonb)') is not null then
    comment on function public.ln_zeitraum_setzen(text, text, jsonb, jsonb) is
      'Z2 (25.12.2026) : der LN-Zeitraum EINER Baustelle in app:stammdaten.lnZeitraeume, für das LN-Management. Nur dieses Feld ; PT409, wenn inzwischen etwas anderes dasteht.';
  end if;
end
$do$;
