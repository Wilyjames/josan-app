-- =============================================================================
-- 20261224004000 · A4, 24.12.2026 — « Rückgängig » d'une Stufe : le même droit que pour la poser
-- LE DÉFAUT : 20261223661000 (« Wer darf was im Planspiel ») a donné les Stufen à l'Administrator. Deux fonctions du même geste n'étaient pas
--   dans sa liste : zwilling_stufe_loesen (20261223150800) et zwilling_autonomie_folgt_bereich (20261222180700). Clé planspiel:rechte_1223 AN, elles
--   refusaient l'Administrator, qui règle, et acceptaient la Geschäftsführung, qui ne règle plus : « Rückgängig » ne pouvait réussir pour personne.
-- CORRECTIF : la garde et le contrôle de leurs voisines (zwilling_ablauf_stufe_setzen), et le vrai profil au Verlauf.
-- SANS LA CLÉ planspiel:rechte_1223 : elles jugent comme hier (planspiel_tief_zu rend le contrôle d'avant). Aucune clé neuve, aucune donnée touchée.
-- Le texte est remplacé à des endroits nommés ; un autre texte qu'attendu arrête la migration sans rien changer. Rejouable.
-- INVERSE : supabase/rollback/20261224004000_stufe_rueck_administrator_1224_inverse.sql
-- =============================================================================
do $do$
declare
  r record;
  v_oid oid;
  v_def text;
begin
  for r in select * from (values
    (1, 'zwilling_stufe_loesen(text,text,integer)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$),
    (2, 'zwilling_stufe_loesen(text,text,integer)', $r$  ich := public.zwilling_regler_garde();$r$, $r$  perform public.planspiel_tief_garde();   -- RECHTE-1223
  ich := public.zwilling_regler_garde();$r$),
    (3, 'zwilling_stufe_loesen(text,text,integer)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$),
    (4, 'zwilling_autonomie_folgt_bereich(text,text)', $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$, $r$public.planspiel_tief_zu(ich)$r$),
    (5, 'zwilling_autonomie_folgt_bereich(text,text)', $r$  ich := public.zwilling_regler_garde();$r$, $r$  perform public.planspiel_tief_garde();   -- RECHTE-1223
  ich := public.zwilling_regler_garde();$r$),
    (6, 'zwilling_autonomie_folgt_bereich(text,text)', $r$ich, 'chefin')$r$, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$)
  ) as t(nr, name, alt, neu) order by nr loop
    v_oid := ('public.' || r.name)::regprocedure;
    v_def := pg_get_functiondef(v_oid);
    if position(r.neu in v_def) > 0 then continue; end if;   -- déjà fait
    if (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt) <> 1 then
      raise exception 'STUFE-RUECK-1224 : % n''a pas le texte attendu (endroit %)', r.name, r.nr;
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
