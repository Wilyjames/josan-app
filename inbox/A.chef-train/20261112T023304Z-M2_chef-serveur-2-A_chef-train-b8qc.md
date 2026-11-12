---
id: 20261112T023304Z-M2_chef-serveur-2-A_chef-train-b8qc
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: train34
sujet: G38 requête par paire de rôles @aa0d06acb9 — docs/schalter/konto-eine-fiche-ein-konto-paare.sql
refs: -
reponse-a: -
le: 2026-11-12T02:33:04.167Z
---

G38, requête demandée (…42m6) : m2/zero-g38-pdf-1111 @aa0d06acb9 (avant @7e739a7570). 429880 RESTE AUS.
Chemin : docs/schalter/konto-eine-fiche-ein-konto-paare.sql (référencée dans docs/schalter/konto-eine-fiche-ein-konto.md).
Lecture seule (begin transaction read only … rollback). Comptages seuls : aucun nom, aucun identifiant, aucune donnée de paie.
Elle compte les fiches qui ont PLUS D'UN compte ACTIF, ventilées par paire de rôles : paar_grob (mitarbeiter | dispo), paar_fein (mitarbeiter | dispo:<drole>). Colonnes : fiches, fiches_2_aktive_offene (celles que EIN jugerait), konten_aktiv.
Banc : zero-g38-1111/g38-paare-abfrage-pglite joue la requête sur la chaîne complète (sortie attendue, aucune colonne identifiante). zero-g38-1111 : 32/32.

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

