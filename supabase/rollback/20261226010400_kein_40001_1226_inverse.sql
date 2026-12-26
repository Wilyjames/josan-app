-- Inverse de 20261226010400_kein_40001_1226.sql : les deux fonctions reprennent leur code d'avant (40001). À ne jouer que pour revenir en arrière :
-- 40001 fait rejouer PostgREST sans fin (règle 20261021225500). Rejouable.
do $do$
declare
  v_alt text := $a$errcode = 'PT409'$a$;
  v_neu text := $n$errcode = '40001'$n$;
  v_sig text; v_oid regprocedure; v_def text; v_n int;
begin
  foreach v_sig in array array['public.geldwert_zurueck(bigint)', 'public.ln_zeitraum_setzen(text, text, jsonb, jsonb)'] loop
    v_oid := to_regprocedure(v_sig);
    if v_oid is null then continue; end if;
    v_def := pg_get_functiondef(v_oid);
    v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
    if v_n = 0 then continue; end if;
    if v_n <> 1 then raise exception '010400 inverse : motif trouvé % fois dans % (attendu : 1)', v_n, v_sig using errcode = 'P0001'; end if;
    execute replace(v_def, v_alt, v_neu);
  end loop;
  if to_regprocedure('public.ln_zeitraum_setzen(text, text, jsonb, jsonb)') is not null then
    comment on function public.ln_zeitraum_setzen(text, text, jsonb, jsonb) is
      'Z2 (25.12.2026) : der LN-Zeitraum EINER Baustelle in app:stammdaten.lnZeitraeume, für das LN-Management. Nur dieses Feld ; 40001, wenn inzwischen etwas anderes dasteht.';
  end if;
end
$do$;
