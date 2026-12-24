-- =============================================================================
-- 20261224011200 · Z1 (24.12.2026, compte 4, audit du serveur V5) : DEUX PETITES LECTURES DE L'OUVERTURE QUI NE L'ÉTAIENT PAS.
-- ÉCRITE SEULEMENT : COORD la pose, sans ordre imposé. Aucune clé.
--
-- CONSTAT (production, 24.12., lectures n° 13 et 16) : parmi les dix petites parts de l'ouverture (130 ms), n3_traeger_ohne_recht prend 44 ms et
--   zwilling_katalog_stand 28 ms, pour moins d'un Ko chacune.
--   ① n3_traeger_ohne_recht demandait les rôles d'un compte une fois par ligne de role_permissions regardée (banc : 350 fois pour 15 comptes).
--   ② zwilling_vertreten_von (dans zwilling_katalog_stand) recalculait deux fois les profils de l'appelant pour chaque remplacement.
-- CORRECTIF : ① une fois par compte ; ② une fois.
-- CE QUI NE CHANGE PAS : les réponses, au caractère ; gardes, droits, signatures, volatilité, SECURITY DEFINER, search_path.
-- ROLLBACK : supabase/rollback/20261224011200_oeffnung_kleine_teile_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/oeffnung-kleine-teile-pglite.test.js
-- =============================================================================
do $z1$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
    ('public.n3_traeger_ohne_recht()',
     $a$    ), faelle as (
      select distinct zu.profil_id,$a$,
     $b$    ), rollen as materialized (   -- 20261224011200 : les rôles d'un compte, une fois
      select x.profil_id, public.rollen_von(x.profil_id) as rollen from (select distinct zu.profil_id from zu where zu.recht is not null) x
    ), faelle as (
      select distinct zu.profil_id,$b$),
    ('public.n3_traeger_ohne_recht()',
     $a$and rp.rolle::text = any (public.rollen_von(p.id)))$a$,
     $b$and rp.rolle::text = any ((select r.rollen from rollen r where r.profil_id = p.id)::text[]))$b$),
    ('public.zwilling_vertreten_von(uuid,date)',
     $a$  select coalesce(jsonb_agg(jsonb_build_object('profil', v.profil, 'durch', v.vertretung) order by v.profil), '[]'::jsonb)
    from public.zwilling_vertretung v
   where v.vertretung is not null
     and v.vertretung = any (public.zwilling_verteil_profile(p_uid))
     and not (v.profil = any (public.zwilling_verteil_profile(p_uid)))$a$,
     $b$  with ich as materialized (select public.zwilling_verteil_profile(p_uid) as meine)   -- 20261224011200 : une fois
  select coalesce(jsonb_agg(jsonb_build_object('profil', v.profil, 'durch', v.vertretung) order by v.profil), '[]'::jsonb)
    from ich cross join public.zwilling_vertretung v
   where v.vertretung is not null
     and v.vertretung = any (ich.meine)
     and not (v.profil = any (ich.meine))$b$)) t(f, alt, neu)
  loop
    if to_regprocedure(r.f) is null then raise warning 'Z1 20261224011200 : % fehlt', r.f; continue; end if;
    v_def := pg_catalog.pg_get_functiondef(to_regprocedure(r.f));
    if position(r.neu in v_def) > 0 then continue; end if;
    if length(v_def) - length(replace(v_def, r.alt, '')) <> length(r.alt) then
      raise warning 'Z1 20261224011200 : % n''est pas le corps attendu, laissée telle quelle', r.f; continue;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$z1$;
