-- ============================================================
--  APRÈS LE DÉVERSEMENT DES STAMMDATEN : UNE LIGNE DE LA SEMENCE DU 17.07 QUI
--  DOUBLE UNE FICHE VIVANTE EST MISE À LA CORBEILLE, NOMMÉE COMME DOUBLON.
--  29.09.2026, Wortlaut 225 ; suite de 20260929003000 et 20260929004000.
--
--  LE FAIT. `uebernahme_stammdaten()` a couru en production le 29.09 vers
--  11h : 33 insérées, 53 mises à jour, 3 départs (attendu : 32 / 54). Une
--  fiche vivante du bloc a été INSÉRÉE au lieu de mettre à jour sa ligne de
--  semence : la mesure 48 avait rapproché cette personne par son NOM, mais sa
--  ligne du 17.07 porte en `source_key` le nom en tirets, tandis que la fiche
--  du bloc porte un id de la forme uid() — la clé du déversement est l'id du
--  bloc, donc les deux lignes ne se sont pas retrouvées. Résultat : la même
--  personne deux fois, l'ancienne ligne encore `aktiv` sans `getragene_felder`.
--
--  LA RÈGLE, PAS LA LISTE (aucun nom dans le dépôt). Une ligne semée le 17.07
--  (`quelle = 'migration'`), encore vivante, JAMAIS touchée par le déversement
--  (`getragene_felder is null`), dont le nom normalisé (accents rabattus,
--  minuscules, tirets ; ou nom inversé) est celui d'une AUTRE ligne vivante
--  écrite par le déversement, est un doublon : elle part à la corbeille
--  (`deleted_at`, `aktiv = false`, `planbar = false`) avec un `migration_status`
--  qui dit pourquoi et vers quelle clé la personne vit désormais. Rien n'est
--  supprimé (la corbeille se rouvre) ; les tables filles étaient vides en
--  production (mesure 32), il n'y a rien à re-rattacher — et si une ligne fille
--  existait, elle resterait lisible par l'id de la ligne mise à la corbeille.
--  Rejouée, la migration ne trouve plus rien. Sur le staging : aucune ligne
--  (les 64 de la semence y sont déjà sorties par 003000).
-- ============================================================

with deversement as (
  select l.id, l.source_key,
         btrim(regexp_replace(lower(translate(coalesce(l.name, ''), 'äöüéèêëàáâçñóôíîúûÄÖÜÉÈÊËÀÁÂÇÑÓÔÍÎÚÛ', 'aoueeeeaaacnooiiuuAOUEEEEAAACNOOIIUU')), '[^a-z0-9]+', '-', 'g'), '-') as s_name,
         btrim(regexp_replace(lower(translate(coalesce((select string_agg(w, ' ' order by o desc) from regexp_split_to_table(coalesce(l.name, ''), '\s+') with ordinality as x(w, o)), ''), 'äöüéèêëàáâçñóôíîúûÄÖÜÉÈÊËÀÁÂÇÑÓÔÍÎÚÛ', 'aoueeeeaaacnooiiuuAOUEEEEAAACNOOIIUU')), '[^a-z0-9]+', '-', 'g'), '-') as s_rev
  from public.mitarbeiter l
  where l.getragene_felder is not null and l.aktiv and l.deleted_at is null
),
semence as (
  select m.id,
         btrim(regexp_replace(lower(translate(coalesce(m.name, ''), 'äöüéèêëàáâçñóôíîúûÄÖÜÉÈÊËÀÁÂÇÑÓÔÍÎÚÛ', 'aoueeeeaaacnooiiuuAOUEEEEAAACNOOIIUU')), '[^a-z0-9]+', '-', 'g'), '-') as s_name
  from public.mitarbeiter m
  where m.quelle = 'migration' and m.getragene_felder is null and (m.aktiv or m.planbar) and m.deleted_at is null
),
doppel as (
  select s.id, (select d.source_key from deversement d where d.id <> s.id and (d.s_name = s.s_name or d.s_rev = s.s_name) limit 1) as lebt_unter
  from semence s
  where exists (select 1 from deversement d where d.id <> s.id and (d.s_name = s.s_name or d.s_rev = s.s_name))
)
update public.mitarbeiter m
   set aktiv = false,
       planbar = false,
       deleted_at = now(),
       migration_status = case
         when coalesce(m.migration_status, '') = '' then 'Doppel der Semence 17.07: dieselbe Person lebt unter source_key ' || coalesce(dp.lebt_unter, '?') || ' (Deversement 29.09.2026, Wortlaut 225)'
         else m.migration_status || ' ; Doppel der Semence 17.07: dieselbe Person lebt unter source_key ' || coalesce(dp.lebt_unter, '?') || ' (Deversement 29.09.2026, Wortlaut 225)' end,
       updated_at = now()
  from doppel dp
 where m.id = dp.id;

-- ---------------------------------------------------------------------------
--  Vérification : plus aucune ligne de semence vivante sans déversement dont le
--  nom double une ligne vivante ; et le compte des lignes marquées est dit.
-- ---------------------------------------------------------------------------
do $$
declare n int; rest int;
begin
  select count(*) into n from public.mitarbeiter where migration_status like '%Doppel der Semence 17.07%';
  select count(*) into rest from public.mitarbeiter m
   where m.quelle = 'migration' and m.getragene_felder is null and (m.aktiv or m.planbar) and m.deleted_at is null
     and exists (select 1 from public.mitarbeiter l where l.id <> m.id and l.getragene_felder is not null and l.aktiv
                   and lower(l.name) = lower(m.name));
  if rest > 0 then raise exception '% ligne(s) de semence doublent encore une ligne vivante', rest; end if;
  raise notice 'doublons de semence mis a la corbeille (Wortlaut 225) : %', n;
end $$;
