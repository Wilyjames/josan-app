-- =============================================================================
-- 20261113433080 · D8 étape 3 ③ (A.mig, 14.11.2026) — push_nicht_stoeren_lage cesse de lire
-- zuweisungen, SOUS AUS (même interrupteur que 433070 : read_from["d8:ohne_zuweisungen"]).
-- Plan : travail/A.mig/D8-PLAN.md ; équivalence : travail/A.mig/D8-ETAPE1.md (OUI M4 …bt5l).
-- =============================================================================
-- APRÈS 20261113433070 (elle crée public.d8_ohne_zuweisungen()) : la garde d'ordre ci-dessous le vérifie.
-- QUI APPELLE : la fonction edge push-dispatch (service_role, supabase/functions/push-dispatch/index.ts:312),
--   pour savoir si le destinataire en « ne pas déranger » est EN SERVICE (Schicht −60 min … +60 min).
-- ÉTAT : « en service » = schicht_zeilen (gemeldet_ ou abgerechnet_mitarbeiter_id) OU zuweisungen.
--   zuweisungen = 0 ligne en prod (étape 0, M4 00:36Z) : la 2e branche ne compte jamais aujourd'hui.
-- CE QUE CE FICHIER POSE (rejouable ; aucune ligne touchée ; aucun droit changé) :
--   push_nicht_stoeren_lage : la branche « or exists (zuweisungen …) » n'est évaluée que sous AUS.
--   Corps de départ = DERNIÈRE définition prod 20261108208000, md5(prosrc) 9af09ae082f652581a57554de7484291
--   (aucune autre définition sur les branches 38 / 39 / E7 / D3 / D4 / B5). En-tête inchangé
--   (language sql, stable, security definer, search_path '') ; create or replace garde les droits.
--   AUS (clé absente) : le corps d'aujourd'hui, au mot près sauf la condition ajoutée.
--   AN : seul schicht_zeilen dit « en service ». Table vide → même réponse.
-- AUCUN DROIT RETIRÉ, AUCUNE DONNÉE, AUCUN DELETE.
-- Banc : src/__tests__/d8-1114/d8-e3-push-nicht-stoeren-pglite.test.js.
-- ROLLBACK : immédiat : retirer la clé d8:ohne_zuweisungen ; complet : rejouer le corps de 20261108208000.
-- =============================================================================

do $garde$
begin
  if to_regprocedure('public.d8_ohne_zuweisungen()') is null then
    raise exception '433080 : 20261113433070 (d8_ohne_zuweisungen) doit être posée avant' using errcode = 'P0001';
  end if;
end
$garde$;

create or replace function public.push_nicht_stoeren_lage(p_ids uuid[])
 returns table(id uuid, nicht_stoeren boolean, im_dienst boolean, schicht_datum date)
 language sql
 stable security definer
 set search_path to ''
as $function$
  with n as (
    select n.id, n.empfaenger_id, n.ziel
      from public.notifications n
     where n.id = any (coalesce(p_ids, '{}'::uuid[]))
  ), r as (
    select n.id, n.empfaenger_id, n.ziel, coalesce(t.an, false) as an, p.mitarbeiter_uuid as ma
      from n
      left join public.ma_nicht_stoeren t on t.profile_id = n.empfaenger_id
      left join public.profiles p on p.id = n.empfaenger_id
  )
  select r.id,
         r.an,
         case when not r.an or r.ma is null then null else exists (
           select 1
             from public.schichten s
            where (exists (select 1 from public.schicht_zeilen sz
                            where sz.schicht_id = s.id
                              and r.ma in (sz.gemeldet_mitarbeiter_id, sz.abgerechnet_mitarbeiter_id))
                   -- D8 433080 : sous AN, zuweisungen n'est plus lue (vide en prod).
                   or (not public.d8_ohne_zuweisungen()
                       and exists (select 1 from public.zuweisungen z
                                    where z.schicht_id = s.id and z.mitarbeiter_id = r.ma and z.status <> 'abgelehnt')))
              and s.status not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
              and s.datum between (now() at time zone 'Europe/Berlin')::date - 1
                              and (now() at time zone 'Europe/Berlin')::date + 1
              and now() >= ((s.datum + coalesce(s.von, time '00:00')) at time zone 'Europe/Berlin') - interval '60 minutes'
              and now() <= ((s.datum + coalesce(s.bis, time '23:59')
                             + case when s.von is not null and s.bis is not null and s.bis <= s.von
                                    then interval '1 day' else interval '0' end)
                            at time zone 'Europe/Berlin') + interval '60 minutes')
         end,
         case when not r.an then null else (
           select w.monday + (r.ziel ->> 'tag')::int
             from public.plan_wochen w
            where w.tag = r.ziel ->> 'weekTag'
              and w.monday is not null
              and coalesce(r.ziel ->> 'tag', '') ~ '^[0-6]$'
            limit 1)
         end
    from r
$function$;
