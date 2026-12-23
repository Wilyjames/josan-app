-- 20261223654000 (23.12.2026) C2-VITESSE-SERVEUR : APRÈS CHAQUE ZUSAGE, « SPEICHERN » N'ATTEND PLUS UNE DEMI-SECONDE DE CONTRÔLE.
--  AVANT : chaque écriture de state:conf2 (Zusagen) passe par v2_conf2_version_geprueft : pour chaque réponse, toutes les lignes de toute sa semaine étaient
--  parcourues, puis chaque réponse dépassée retirée une à une du document entier. Banc (1 513 réponses, 2 737 lignes) : 600 ms par écriture.
--  LE GESTE : la ligne est cherchée par son bloc, son jour et son rang ; les réponses dépassées sont retirées ensemble. 66 ms. MÊME RÉPONSE.
--  Aucune donnée, aucun droit, aucune clé, aucune tâche modifiés.
--  GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223654000_conf2_version_schnell_1223_inverse.sql
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.v2_conf2_version_geprueft(jsonb)') and position('20261223654000' in p.prosrc) > 0) then return; end if;
  if (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.v2_conf2_version_geprueft(jsonb)')) is distinct from 'a97eadb09b1ab7db66bf789b6f819472' then
    raise warning '20261223654000 : corps inattendu (v2_conf2_version_geprueft), rien n''est posé'; return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.v2_conf2_version_geprueft(p_conf2 jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_weg jsonb;   -- 20261223654000 : { semaine_personne : [Schichten dépassées] }
begin
  if p_conf2 is null or jsonb_typeof(p_conf2) <> 'object' then return p_conf2; end if;
  -- 20261223654000 : la semaine est cherchée une fois par entrée, puis le bloc, le jour et la ligne au lieu de toutes les lignes de la semaine ;
  -- les réponses dépassées sont retirées ensemble. La règle est celle d'hier, mot pour mot.
  with w as materialized (
    select e.key as wk, pw.id, case when jsonb_typeof(e.value -> 'schichten') = 'object' then e.value -> 'schichten' else '{}'::jsonb end as sch
      from jsonb_each(p_conf2) e(key, value)
      join public.plan_wochen pw on pw.deleted_at is null and left(e.key, length(pw.tag) + 1) = pw.tag || '_'
  ), k as materialized (
    select w.wk, w.id, sk.key as sk, split_part(sk.key, ':', 1) as b, split_part(sk.key, ':', 2) as t, split_part(sk.key, ':', 3) as p,
           case when sk.value -> 'snap' ? 'f' then lower(regexp_replace(btrim(coalesce(sk.value -> 'snap' ->> 'f', '')), '\s+', ' ', 'g')) end as f,
           case when sk.value -> 'snap' ? 't' then lower(regexp_replace(btrim(coalesce(sk.value -> 'snap' ->> 't', '')), '\s+', ' ', 'g')) end as tr
      from w cross join lateral jsonb_each(w.sch) sk(key, value)
     where jsonb_typeof(sk.value) = 'object' and jsonb_typeof(sk.value -> 'snap') = 'object'
       and sk.value ->> 'st' in ('bestaetigt', 'abgelehnt', 'pendeln')
  )
  select jsonb_object_agg(x.wk, x.l) into v_weg
    from (select k.wk, jsonb_agg(distinct k.sk) as l
            from k
            join public.plan_bloecke pb on pb.woche_id = k.id and k.b = 'b' || pb.block_index
            join public.schichten s on s.block_id = pb.id and k.t = 't' || s.wochentag
            join public.schicht_zeilen z on z.schicht_id = s.id and k.p = 'p' || z.zeilen_index
           where k.sk = 'b' || pb.block_index || ':t' || s.wochentag || ':p' || z.zeilen_index
             and (k.f <> lower(regexp_replace(btrim(coalesce(z.funktion, '')), '\s+', ' ', 'g'))
                  or k.tr <> lower(regexp_replace(btrim(coalesce(s.treffpunkt, '')), '\s+', ' ', 'g')))
           group by k.wk) x;
  if v_weg is null then return p_conf2; end if;
  return (select jsonb_object_agg(e.key, case when v_weg ? e.key
                   then jsonb_set(e.value, '{schichten}', (e.value -> 'schichten') - array(select jsonb_array_elements_text(v_weg -> e.key))) else e.value end)
            from jsonb_each(p_conf2) e(key, value));
end;
$function$$c2neu$;
end $c2$;
