-- Inverse de 20261224012900_buero_konten_person_1224.sql : le lecteur du Büro-Zwilling ne rend plus « person » par compte.
-- La fonction est reprise telle qu'elle est en place ; seule la place ajoutée est retirée. Rejouer : rien.
do $do$
declare v_fn regprocedure; v_def text;
  neu constant text := $r$jsonb_build_object('id', p.id, 'person', coalesce(p.mitarbeiter_id::text, p.id::text) /* 012900 */, 'name',$r$;
  alt constant text := $r$jsonb_build_object('id', p.id, 'name',$r$;
begin
  v_fn := to_regprocedure('public.zwilling_buero_offen_lesen()');
  if v_fn is null then return; end if;
  v_def := pg_get_functiondef(v_fn);
  if position('012900' in v_def) = 0 then return; end if;
  execute replace(v_def, neu, alt);
end
$do$;
