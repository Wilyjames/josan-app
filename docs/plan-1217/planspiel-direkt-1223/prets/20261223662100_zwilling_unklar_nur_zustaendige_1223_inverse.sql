-- ZURÜCK zu 20261223662100 : die Zeile der Wache wieder heraus, sonst wortgleich. VOR der Umkehr von 662000 laufen lassen (sonst fehlt die Wache, die hier gerufen wird).
do $do$
declare v_def text;
begin
  v_def := pg_get_functiondef('public.zwilling_auftrag_unklar_klaeren(uuid,text)'::regprocedure);
  execute replace(v_def, $a$  perform public.zwilling_ja_garde(a, 'faellig');   -- 662100
$a$, '');
end
$do$;
