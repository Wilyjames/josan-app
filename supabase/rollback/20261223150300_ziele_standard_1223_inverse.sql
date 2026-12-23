-- Inverse de 20261223150300 : les lignes standard que personne n'a changées deviennent inactives (jamais effacées, le journal reste) ;
-- la lecture des objectifs de profil reprend son corps d'hier. Rejouable.
update public.zwilling_soll set aktiv = false, geaendert_am = now()
 where aktiv and ziel = 'gesamt' and geaendert_von is null and abgeleitet @> '{"standard": true}'::jsonb;
update public.zwilling_profilziel_soll set aktiv = false, geaendert_am = now() where aktiv and geaendert_von is null;
do $greffe$
declare v_def text := pg_get_functiondef(to_regprocedure('public.zwilling_profilziel_soll_lesen()'));
begin
  if v_def is not null then
    execute replace(v_def, $n$'stand', s.geaendert_am, 'standard', s.geaendert_von is null)$n$, $a$'stand', s.geaendert_am)$a$);
  end if;
end
$greffe$;
