-- ============================================================
--  LES LIGNES DE LA TABLE `mitarbeiter` QUE LE BLOC NE CONNAÎT PAS SONT DES
--  PERSONNES SORTIES : ELLES SONT MARQUÉES INACTIVES, SANS DATE INVENTÉE.
--  29.09.2026, Wortlaut 225 (« le bloc fait foi, les 10 de la table sont
--  sortis »), après la mesure 48.
--
--  LE FAIT. En production, le bloc `app:stammdaten` (celui que l'application
--  lit chaque jour) porte 86 fiches ; la table `mitarbeiter`, semée le 17.07
--  (`quelle = 'migration'`, `source_key` = nom en minuscules à tirets) et
--  jamais touchée depuis, en porte 64. Rapprochées par `source_key`, par nom
--  et par nom inversé : 54 communes, 32 seulement dans le bloc (des fiches
--  vivantes), 10 seulement dans la table. Wilfrid tranche : le bloc est la
--  vérité ; les 10 de la table ont quitté l'entreprise.
--
--  POURQUOI AUCUN NOM N'EST ÉCRIT ICI. Une liste nominative de salariés n'a
--  pas sa place dans le dépôt (règle de la maison, clause 225 : « la liste
--  nominative reste hors du dépôt »). La migration applique donc la RÈGLE, pas
--  la liste : une ligne semée le 17.07 qu'aucune fiche du bloc du monde ne
--  reconnaît (ni par `source_key`, ni par nom, ni par nom inversé, avec les
--  accents rabattus comme le fait la mesure) est une personne sortie. Essai à
--  blanc du 29.09 : en production exactement les 10 de la mesure ; sur le
--  staging, dont le bloc est un monde d'essai de 16 fiches, les 64 lignes
--  de la semence de production, qu'aucune fiche du staging ne porte.
--
--  CE QUE CETTE MIGRATION FAIT, ET NE FAIT PAS. Elle pose `aktiv = false` et
--  `planbar = false` et écrit dans `migration_status` d'où vient la décision.
--  Elle NE POSE PAS de date de sortie : `austritt` reste vide, parce que
--  cette date est inconnue et qu'une date inventée serait un fait faux dans
--  une table de personnel (« un champ inconnu reste à renseigner, jamais
--  fait par déduction », clause 219, F2). Elle ne supprime rien (`deleted_at`
--  reste vide) : la paie et la Dokumentation peuvent encore devoir citer une
--  personne sortie. Elle ne touche que les lignes encore vivantes (`aktiv`
--  ou `planbar`) : une ligne déjà éteinte garde son propre statut. Rejouée,
--  elle ne trouve plus rien à faire.
--
--  RÉVERSIBLE : update public.mitarbeiter set aktiv = true, planbar = true,
--  migration_status = null where migration_status like 'ausgetreten laut Wilfrid 29.09.2026%'.
-- ============================================================

with blob as (
  select m.value->>'id' as id, m.value->>'name' as name
  from public.app_state s
  cross join lateral jsonb_array_elements(coalesce((s.value::jsonb)->'mitarbeiter', '[]'::jsonb)) m
  where s.key = 'app:stammdaten'
),
-- La même normalisation que la mesure : accents rabattus, minuscules, tout
-- ce qui n'est ni lettre ni chiffre devient un tiret.
tab as (
  select t.id, t.source_key,
         btrim(regexp_replace(lower(translate(coalesce(t.name, ''), 'äöüéèêëàáâçñóôíîúûÄÖÜÉÈÊËÀÁÂÇÑÓÔÍÎÚÛ', 'aoueeeeaaacnooiiuuAOUEEEEAAACNOOIIUU')), '[^a-z0-9]+', '-', 'g'), '-') as s_name
  from public.mitarbeiter t
  where t.quelle = 'migration' and (t.aktiv or t.planbar)
),
blob_norm as (
  select b.id,
         btrim(regexp_replace(lower(translate(coalesce(b.name, ''), 'äöüéèêëàáâçñóôíîúûÄÖÜÉÈÊËÀÁÂÇÑÓÔÍÎÚÛ', 'aoueeeeaaacnooiiuuAOUEEEEAAACNOOIIUU')), '[^a-z0-9]+', '-', 'g'), '-') as s_name,
         btrim(regexp_replace(lower(translate(coalesce((select string_agg(w, ' ' order by o desc) from regexp_split_to_table(coalesce(b.name, ''), '\s+') with ordinality as x(w, o)), ''), 'äöüéèêëàáâçñóôíîúûÄÖÜÉÈÊËÀÁÂÇÑÓÔÍÎÚÛ', 'aoueeeeaaacnooiiuuAOUEEEEAAACNOOIIUU')), '[^a-z0-9]+', '-', 'g'), '-') as s_rev
  from blob b
),
unbekannt as (
  select t.id from tab t
  where not exists (
    select 1 from blob_norm b
    where b.id = t.source_key
       or b.id = regexp_replace(t.source_key, '^.*:', '')
       or b.s_name = t.s_name
       or b.s_rev = t.s_name
       or b.id = t.s_name
  )
)
update public.mitarbeiter m
   set aktiv = false,
       planbar = false,
       migration_status = case
         when coalesce(m.migration_status, '') = '' then 'ausgetreten laut Wilfrid 29.09.2026 (Wortlaut 225), Austrittsdatum unbekannt'
         else m.migration_status || ' ; ausgetreten laut Wilfrid 29.09.2026 (Wortlaut 225), Austrittsdatum unbekannt' end,
       updated_at = now()
 where m.id in (select id from unbekannt);

-- ---------------------------------------------------------------------------
--  LA VÉRIFICATION EST DANS LA MIGRATION : elle dit combien de lignes portent
--  la marque, et refuse si l'une d'elles est encore active ou planifiable.
-- ---------------------------------------------------------------------------
do $$
declare n int; falsch int;
begin
  select count(*) into n from public.mitarbeiter
   where migration_status like '%ausgetreten laut Wilfrid 29.09.2026%';
  select count(*) into falsch from public.mitarbeiter
   where migration_status like '%ausgetreten laut Wilfrid 29.09.2026%' and (aktiv or planbar);
  if falsch > 0 then
    raise exception '% ligne(s) marquee(s) sortie(s) sont encore actives ou planifiables', falsch;
  end if;
  raise notice 'mitarbeiter marques sortis (Wortlaut 225) : %', n;
end $$;
