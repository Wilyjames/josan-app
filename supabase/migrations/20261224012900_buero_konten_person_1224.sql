-- ============================================================
-- JUMEAU-3 (24.12.2026) · Büro-Zwilling « Wer fehlt im Büro? » — concept 11.2 (AUDIT-11, n°16) :
-- « une personne à plusieurs comptes les perd tous en cas d'absence ». Le lecteur zwilling_buero_offen_lesen rendait
-- pour chaque compte son id et son nom, mais pas À QUI il appartient : l'écran ne pouvait pas savoir que deux comptes
-- sont la même personne. Chaque compte reçoit maintenant « person » : la clé interne de la personne
-- (profiles.mitarbeiter_id), ou l'id du compte lui-même quand il n'est relié à personne. Aucun nom de plus, aucune
-- donnée de paie, aucune absence lue. Lecture seule, mêmes gardes, mêmes droits : la fonction est reprise telle
-- qu'elle est en place (avec le filtre 672000) et une seule place change. Rejouer : rien (« 012900 » est déjà là).
-- Inverse : supabase/rollback/20261224012900_buero_konten_person_1224_inverse.sql.
-- ============================================================
do $do$
declare v_fn regprocedure; v_def text; v_n int;
  alt constant text := $r$jsonb_build_object('id', p.id, 'name',$r$;
  neu constant text := $r$jsonb_build_object('id', p.id, 'person', coalesce(p.mitarbeiter_id::text, p.id::text) /* 012900 */, 'name',$r$;
begin
  v_fn := to_regprocedure('public.zwilling_buero_offen_lesen()');
  if v_fn is null then raise notice '012900 : zwilling_buero_offen_lesen gibt es hier nicht, übersprungen'; return; end if;
  v_def := pg_get_functiondef(v_fn);
  if position('012900' in v_def) > 0 then return; end if;   -- schon so
  v_n := (length(v_def) - length(replace(v_def, alt, ''))) / length(alt);
  if v_n <> 1 then raise exception '012900 : zwilling_buero_offen_lesen hat einen anderen Text als erwartet (% mal)', v_n; end if;
  execute replace(v_def, alt, neu);
end
$do$;
