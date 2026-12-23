# P4-LN-AUTO : lots prêts (branche `c4/app-ln-auto-1223`, base c8df5beecde)

## Lot 1 · un LN Büro peut de nouveau être signé puis libéré · 22af77487d9 · PRÊT
**Pourquoi rien n'arrivait à « freigegeben », prouvé sur la base inventée :**
1. Signer (LN-Management) était refusé tant qu'une Pflichtangabe est ouverte et que le LN n'est pas libéré ; libérer était refusé tant que le bureau n'a pas signé. Aucun des deux gestes ne pouvait être le premier.
2. Depuis l'écran du document, libérer était refusé s'il n'y a pas de Sakra au plan, alors qu'un LN Büro n'a pas de signature de Sakra : le Bauüberwacher signe le PDF reçu par e-mail.
Un LN Büro sans Sakra au plan naît toujours avec « Sakra » ouvert : il était bloqué deux fois.

**Après :** le bureau signe, puis libère ; ce qui manque reste écrit sur le document ; avant la signature, « Zur Unterschrift senden » est gris et dit pourquoi. La libération d'un LN Büro ne fait plus sonner « bitte in der App unterschreiben » chez le terrain. Pour les LN ordinaires, le client et les autres profils, rien ne change.
- Sans clé (erreur certaine). Aucune migration. Aucune donnée touchée. Libérer reste un geste humain.
- Fichiers : `lib/dokument/unterschrift.js`, `lib/dokument/vertrauen.js`, `DokumentAnsicht.jsx`, `ln/zurUnterschrift.js`, `PhaseCSchirme.jsx`.
- Tests joués : 8 neufs (5 rouges sans la correction), UTC et Berlin ; 1 985 voisins, UTC. **Pas joués :** la suite entière, les bancs PGlite, l'app montée (pas encore de capture).

**À compter par COORD2, lecture seule, nombres seulement** (dit si c'est bien la cause en production ; pas encore prouvé là-bas) :
```sql
with d as (
  select e from public.app_state a, jsonb_array_elements(a.value::jsonb) e
   where a.key = 'state:dokumente' and jsonb_typeof(e) = 'object' and e ->> 'vorlage' like 'LNW-%'
), z as (
  select e ->> 'vorlage' as vorlage, coalesce(e ->> 'lnProjekt', '') <> '' as buero, coalesce(e ->> 'zustand', '?') as zustand,
         coalesce(e ->> 'lnNummer', '') <> '' as nummer,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'unterschriften') = 'array' then e -> 'unterschriften' else '[]' end) u where u ->> 'zone' = 'ln_management') as signiert,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'entscheidungen') = 'array' then e -> 'entscheidungen' else '[]' end) x where x ->> 'art' = 'freigabe') as frei,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'zuErgaenzen') = 'array' then e -> 'zuErgaenzen' else '[]' end) p where p ->> 'pflicht' = 'true' and p -> 'quittung' is null) as offen,
         exists (select 1 from jsonb_array_elements(case when jsonb_typeof(e -> 'zuErgaenzen') = 'array' then e -> 'zuErgaenzen' else '[]' end) p where p ->> 'pflicht' = 'true' and p ->> 'feld' like 'sakra%') as sakra_offen
    from d)
select vorlage, buero, zustand, count(*) as anzahl, count(*) filter (where nummer) as mit_nummer,
       count(*) filter (where signiert) as buero_signiert, count(*) filter (where frei) as freigegeben,
       count(*) filter (where offen) as pflicht_offen, count(*) filter (where sakra_offen) as sakra_offen
  from z group by 1, 2, 3 order by 2 desc, 1, 3;
```
**`state:ln` ne peut pas dire « freigegeben »** : ses états sont hochgeladen, whatsapp, geprüft, excel, abgelehnt. C'est le dépôt papier. La Freigabe vit dans `state:dokumente`, la seule source que lit l'envoi par e-mail. Les 9 lignes sans état sont peut-être des choix « Papier / Vorbereitet » (clé finissant par `|lnart`) : à compter aussi.
