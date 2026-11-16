begin transaction read only;
-- G38 · fiches avec PLUS D'UN compte ACTIF, ventilées par paire (ou combinaison) de rôles.
-- Comptages seuls : aucun nom, aucun identifiant, aucune donnée de paie.
-- « grob » : mitarbeiter | dispo ; « fein » : mitarbeiter | dispo:<drole principal>.
-- « offen » : compte au moins confirmé ou déjà connecté (ceux que EIN de 429880 juge).
with k as (
  select coalesce(p.mitarbeiter_uuid::text, public.ma_von_source(btrim(p.mitarbeiter_id))::text,
                  'txt:' || btrim(p.mitarbeiter_id)) as fiche,
         case when p.role = 'mitarbeiter' then 'mitarbeiter' else 'dispo' end as grob,
         case when p.role = 'mitarbeiter' then 'mitarbeiter' else 'dispo:' || coalesce(nullif(p.drole, ''), '?') end as fein,
         (u.email_confirmed_at is not null or u.last_sign_in_at is not null) as offen
    from public.profiles p left join auth.users u on u.id = p.id
   where coalesce(p.aktiv, true)
     and (p.mitarbeiter_uuid is not null or nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null)
), f as (
  select fiche,
         string_agg(grob, '+' order by grob) as paar_grob,
         string_agg(fein, '+' order by fein) as paar_fein,
         count(*) as aktive,
         count(*) filter (where offen) as aktive_offen
    from k group by fiche having count(*) > 1
)
select paar_grob, paar_fein,
       count(*)                                     as fiches,
       count(*) filter (where aktive_offen >= 2)    as fiches_2_aktive_offene,
       sum(aktive)                                  as konten_aktiv
  from f group by paar_grob, paar_fein
 order by fiches desc, paar_grob, paar_fein;
rollback;
