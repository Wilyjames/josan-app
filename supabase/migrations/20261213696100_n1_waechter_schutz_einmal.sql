-- =============================================================================
-- 20261213696100 · N1 (13.12.2026) — notifications_waechter_schutz : la clé waechter:glocke_nur_mit_recht n'est plus lue
--  à chaque cloche écrite SANS appelant (service_role, cron, gardiens, Edge Function).
-- =============================================================================
-- CE QUI COÛTAIT (mesuré, PGlite) : le trigger de ligne trg_10_waechter_recht (20261113433298, t41) lit read_from à
--  CHAQUE cloche insérée ou mise à jour, avant de regarder l'appelant. Une cloche par destinataire en lot (gardiens,
--  Netz, zwilling_kette_woche_mahnen de t6 : 86 cloches → 87 lectures) paie une lecture par ligne.
-- CE QUE POSE CETTE MIGRATION (aucune table, aucune donnée, aucun droit changé) : public.notifications_waechter_schutz()
--  = son corps de 20261113433298 (le seul : aucune migration ne l'a redéfinie depuis), les deux premiers « if » échangés :
--  « auth.uid() is null → return new » est jugé AVANT la clé. Sans appelant, hier rendait « new » clé AN comme clé AUS ;
--  la réponse est la même, la clé n'est plus lue. Avec un appelant, rien ne change (une lecture par ligne, comme hier).
--  Pas de cache en variable de session : un garde de droits ne lit pas sa clé dans une valeur que l'appelant peut poser.
--  Le trigger trg_10_waechter_recht n'est pas touché ; mêmes droits (create or replace les garde).
-- Paie : rien lu, rien changé. Aucun DELETE, aucun DROP. Aucune clé allumée.
-- INVERSE : supabase/rollback/20261213696100_n1_waechter_schutz_einmal_inverse.sql (rend le corps de 20261113433298 à
--  l'octet ; n'efface rien).
-- =============================================================================

create or replace function public.notifications_waechter_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_recht text;
begin
  if auth.uid() is null then
    return new;   -- service_role, cron, Edge Function ; N1 (13.12) : jugé AVANT la clé — sans appelant, la réponse est « new » clé AN comme AUS : la clé n'est plus lue (hier : après la clé)
  end if;
  if not coalesce((select c.value ->> 'waechter:glocke_nur_mit_recht' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return new;   -- AUS : comme aujourd'hui
  end if;
  if tg_op = 'INSERT' then
    v_recht := public.waechter_glocke_recht(new.quelle_id);
  else
    v_recht := coalesce(public.waechter_glocke_recht(old.quelle_id), public.waechter_glocke_recht(new.quelle_id));
    -- retrait, Lesestand, push : libres. Seuls le contenu et la remise d'une cloche retirée sont liés.
    if v_recht is not null
       and (new.quelle_id, new.an, new.typ, new.prioritaet, new.titel, new.text, new.ziel, new.daten, new.deadline)
           is not distinct from
           (old.quelle_id, old.an, old.typ, old.prioritaet, old.titel, old.text, old.ziel, old.daten, old.deadline)
       and not (old.zurueckgezogen_am is not null and new.zurueckgezogen_am is null) then
      return new;
    end if;
  end if;
  if v_recht is null or public.authorize(v_recht) then
    return new;
  end if;
  return null;   -- sans le droit : la ligne reste telle quelle
end
$$;
revoke execute on function public.notifications_waechter_schutz() from public, anon, authenticated;
