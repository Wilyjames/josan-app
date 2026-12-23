-- 20261223645000 (23.12.2026) C2-VITESSE-SERVEUR : LA GARDE DES SIGNATURES NE COMPARE PLUS TOUT AVEC TOUT.
--  AVANT : quand la liste state:dokumente est écrite en entier (retirer ou archiver un document, par exemple), t41_ln_signatur_konto comparait
--  chaque signature à TOUTES les anciennes. Au banc, 1 109 fiches signées : 12 à 16 s pour un retrait ; en production, la limite est de 8 s.
--  LE GESTE : la même comparaison (même fiche, même zone), par égalité, donc par hachage. La règle, les refus et leurs textes : au mot près.
--  Aucune donnée, aucun droit, aucune clé. GARDE : un corps inattendu (md5) est laissé tel quel, avec un avertissement.
--  RETOUR : supabase/rollback/20261223645000_ln_signatur_konto_schnell_1223_inverse.sql
do $c2$
declare
  v text := (select replace(p.prosrc, E'\r', '') from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.t41_ln_signatur_konto()'));
begin
  if position('20261223645000' in coalesce(v, '')) > 0 then return; end if;   -- déjà posée
  if md5(coalesce(v, '')) <> 'c31c20e210816a90db37925dbea03a5a' then
    raise warning '20261223645000 : t41_ln_signatur_konto n''est pas le corps attendu (md5 %), rien n''est posé', md5(v);
    return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.t41_ln_signatur_konto()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid  text := (select auth.uid())::text;
  v_teil text;
  v_ma   text;
  v_u    jsonb;
begin
  if v_uid is null then return new; end if;
  if coalesce((select c.value ->> 'ln:signatur_konto' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return new;
  end if;
  if left(ltrim(left(coalesce(new.value, ''), 64)), 1) <> '[' then return new; end if;
  v_teil := nullif(current_setting('josan.dokument_teil', true), '');
  select nullif(btrim(p.mitarbeiter_id), '') into v_ma from public.profiles p where p.id = (select auth.uid());
  for v_u in
    with n as materialized (   -- 20261223645000 : fiche et zone comparées par ÉGALITÉ (hachage) ; hier « is not distinct from » relisait toutes les anciennes signatures pour chacune des nouvelles
      select coalesce('1' || (d ->> 'id'), '0') as id, u::jsonb as u, coalesce(u::jsonb ->> 'zone', '') as zone, d_o, u_o
        from json_array_elements(new.value::json) with ordinality dd(d, d_o),
             json_array_elements(case when json_typeof(d) = 'object' and json_typeof(d -> 'unterschriften') = 'array'
                                      then d -> 'unterschriften' else '[]'::json end) with ordinality uu(u, u_o)
       where json_typeof(d) = 'object' and (v_teil is null or d ->> 'id' = v_teil)
    ), a as materialized (
      select coalesce('1' || (d ->> 'id'), '0') as id, coalesce(u::jsonb ->> 'zone', '') as zone
        from json_array_elements(case when tg_op = 'UPDATE'
                                           and left(ltrim(left(coalesce(old.value, ''), 64)), 1) = '['
                                      then old.value::json else '[]'::json end) d,
             json_array_elements(case when json_typeof(d) = 'object' and json_typeof(d -> 'unterschriften') = 'array'
                                      then d -> 'unterschriften' else '[]'::json end) u
       where json_typeof(d) = 'object' and (v_teil is null or d ->> 'id' = v_teil)
    )
    select n.u from n where not exists (select 1 from a where a.id = n.id and a.zone = n.zone)
     order by n.d_o, n.u_o   -- la première signature refusée est celle d'hier
  loop
    if coalesce(btrim(v_u ->> 'konto'), '') <> v_uid then
      raise exception 'ln_signatur_konto: die Unterschrift (Zone %) ist nicht vom angemeldeten Konto', coalesce(v_u ->> 'zone', '?')
        using errcode = '42501', hint = 'Neu anmelden und erneut unterschreiben; nichts wurde geschrieben.';
    end if;
    if coalesce(btrim(v_u ->> 'maId'), '') <> '' and btrim(v_u ->> 'maId') is distinct from v_ma then
      raise exception 'ln_signatur_konto: die Unterschrift (Zone %) nennt eine fremde Mitarbeiterfiche', coalesce(v_u ->> 'zone', '?')
        using errcode = '42501', hint = 'Gleicher Name, anderes Konto: nichts wurde geschrieben.';
    end if;
  end loop;
  return new;
end
$function$$c2neu$;
end
$c2$;
