-- 20261223662100 · Z1-MEIN — « IST ERLEDIGT / NOCH EINMAL AUSFÜHREN » : NUR WER ZUSTÄNDIG IST (Rest von 20261223662000).
-- Vorher : zwilling_auftrag_unklar_klaeren (20261223211000) schreibt den Stand selbst und geht an der Wache in vernetzung_auftrag_schritt vorbei :
--   jedes Büro-Profil kann einen unklaren Auftrag noch einmal ausführen lassen. Nachher : dieselbe Wache, dieselbe Phrase « Das entscheidet: … ».
-- Schalter zwilling:ja_nur_zustaendige_1223 AUS : dieselben Antworten wie gestern (die Wache kehrt sofort zurück).
-- Voraussetzung : 20261223211000 und 20261223662000. NUR GESCHRIEBEN : COORD2 setzt sie. ZURÜCK : …_inverse.sql
do $do$
declare v_def text; v_n int;
  v_alt constant text := $a$  update public.zwilling_auftraege set
    status = case p_wie$a$;
  v_neu constant text := $a$  perform public.zwilling_ja_garde(a, 'faellig');   -- 662100
  update public.zwilling_auftraege set
    status = case p_wie$a$;
begin
  v_def := pg_get_functiondef('public.zwilling_auftrag_unklar_klaeren(uuid,text)'::regprocedure);
  if position(v_neu in v_def) > 0 then return; end if;   -- schon gesetzt
  v_n := (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt);
  if v_n <> 1 then raise exception '662100: zwilling_auftrag_unklar_klaeren hat einen anderen Text als erwartet (% Stellen)', v_n; end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
