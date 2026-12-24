-- =============================================================================
-- 20261224000200 · AU-9.6 (audit du 22.12, repris le 24.12.2026) — UNE FRIST POUR UN CLIENT. Clé fix:frist_kunde_1222. PAS POSÉE (COORD2 seul pose).
-- Remplace 20261222181000 (jamais posée) : celle-là réécrivait zwilling_frist_setzen en entier et aurait effacé la garde des droits que
-- 661000 (RECHTE-1223) y a mise. Ici : deux ajouts dans le corps EXISTANT, quel qu'il soit ; droits, propriétaire et garde restent.
--   ① la portée « kunde » (portee_ref = le nom du client, écrit comme dans le plan) : acceptée clé AN, 22023 sinon comme hier ; l'enlever reste permis ;
--   ② la réponse d'une Frist de client est la sienne.
-- L'app l'applique à chaque Baustelle de ce client. Le serveur ne connaît pas le client d'une Baustelle : zwilling_frist_wert ne change pas.
-- Rejouable. Inverse : supabase/rollback/20261224000200_frist_kunde_1224_inverse.sql
-- =============================================================================
do $do$
declare
  v_oid oid := 'public.zwilling_frist_setzen(text,text,text,text,numeric,text,text)'::regprocedure;
  v_def text := pg_get_functiondef(v_oid);
  r record;
begin
  for r in select * from (values
    (1, $r$p_portee not in ('firma', 'projekt', 'profil')$r$,
        $r$p_portee not in ('firma', 'projekt', 'profil', 'kunde')
     or (p_portee = 'kunde' and (length(v_ref) > 200 or (p_wert is not null and coalesce((select c.value ->> 'fix:frist_kunde_1222' from public.app_config c where c.key = 'read_from'), '') <> 'an')))$r$),
    (2, $r$  return public.zwilling_frist_wert(p_art, p_element, case when p_portee = 'projekt'$r$,
        $r$  if p_portee = 'kunde' and p_wert is not null then return jsonb_build_object('wert', p_wert, 'einheit', p_einheit, 'herkunft', 'leitung', 'portee', 'kunde', 'portee_ref', v_ref, 'geaendert_am', now()); end if;
  return public.zwilling_frist_wert(p_art, p_element, case when p_portee = 'projekt'$r$)
  ) t(nr, alt, neu) order by nr loop
    if position(r.neu in v_def) > 0 then continue; end if;   -- déjà fait
    if (length(v_def) - length(replace(v_def, r.alt, ''))) <> length(r.alt) then
      raise exception '20261224000200 : zwilling_frist_setzen porte un texte inconnu (endroit %) — rien n''est écrit', r.nr using errcode = '55000';
    end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;

alter table public.zwilling_frist drop constraint if exists zwilling_frist_portee_check;
alter table public.zwilling_frist add constraint zwilling_frist_portee_check check (portee in ('firma', 'projekt', 'profil', 'kunde'));
