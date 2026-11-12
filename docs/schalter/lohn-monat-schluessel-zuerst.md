# Interrupteur `read_from["lohn.monat_schluessel_zuerst"]` — un mois rouvert par l'app redevient ouvert pour les gardes serveur

M2 · zéro Lohn serveur, 12.11.2026. Faute b-3 (gravité : MAJEURE **seulement si** la prod porte des lignes `geschlossen` dans `public.monatsabschluesse` — à mesurer avec la requête de comptage ci-dessous, rien n'est supposé).
Migration `supabase/migrations/20261111429944_lohnmonat_geschlossen_schluessel_zuerst.sql`.
Bancs : `src/__tests__/m2-zero-lohn-srv/b4-lohnmonat-schluessel-zuerst-pglite.test.js` (AUS = constat, EIN = corrigé, repli, demo:, comptage, rejeu, retour AUS) ;
`src/__tests__/m2-zero-lohn-srv/b-abschluss-schliessen-oeffnen-pglite.test.js` « FAUTE b-3 » (constat AUS, inchangé) ; `e-spiegel-lohn-pglite.test.js` (l'autre voie : miroir allumé).

## Le défaut

`public.lohnmonat_geschlossen(monat, vor)` (20261107152900) = table de reprise `monatsabschluesse` (kanal `baustelle`, status `geschlossen`) **OU** clé `state:monatsabschluss[monat].status = geschlossen`.
L'app (module Abschluss, `abschluss/repository.js:340-358`) n'écrit que la clé. Miroir `monatsabschluss` éteint (prod), la table ne suit pas une réouverture : si elle dit `geschlossen`, le mois rouvert reste **clos pour toutes les gardes serveur** qui appellent `lohnmonat_geschlossen` — la garde Kraftstoff (`lohndroits_lohnabzug_monat_garde`, trg_17) refuse la correction légitime (42501) ; de même, une fois allumées, la garde logement (`unterkunft-monat-garde`, 20261111421600) et les gardes des branches 429940 (Vorschuss), 429810/429820 (nachweis, AZK, Büro, Sonderfall).

## Ce que fait l'interrupteur

Lieu : `public.app_config`, `key = 'read_from'`, entrée `"lohn.monat_schluessel_zuerst"`.
Serveur : greffe `/* 20261111429944 */` dans `lohnmonat_geschlossen` — la branche de la table reçoit `not public.lohnmonat_schluessel_spricht(p_monat, p_vor)`. Aucun trigger ajouté.

| Valeur | `lohnmonat_geschlossen(mois, '')` |
|---|---|
| absente / toute valeur autre que `"ein"` (**défaut : AUS**) | comme la prod : table OU clé. |
| `"ein"` | la clé porte une entrée pour le mois (objet avec `status`) → **la clé fait foi** (`status = geschlossen` ⇔ clos) ; sinon → **repli** : table OU clé (la clé ne dit rien, la table décide). |

Monde `demo:` : la table n'y sert jamais (jumelle jugée par `demo:state:monatsabschluss` seule) — inchangé sous AUS comme sous EIN.

## Qui perd quoi / qui regagne quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`)

C'est un droit **rendu** (un geste légitime refusé à tort), mis derrière un interrupteur parce qu'il change la source de vérité du mois clos côté serveur.
- **Regagnent** — Lohn, Geschäftsführung, Administrator, et tout porteur de l'écriture `state:fuelreq` (Kraftstoff) : la correction d'une retenue Kraftstoff (et, gardes allumées, logement / Vorschuss / nachweis / AZK / Büro / Sonderfall) sur un mois **rouvert par l'app** que la table dit encore `geschlossen`.
- **Perdent** — personne ne perd un geste. Ce qui cesse : la table seule ne tient plus clos un mois que la clé dit `offen` (c'est l'intention : l'app, qui ne lit que la clé, le tient pour ouvert). Un mois **absent** de la clé reste jugé par la table (repli) : rien ne change pour lui.
- Lignes `table ouvert-clé clos` : clos sous AUS comme sous EIN (la clé le dit).

## Avant d'allumer — requête de comptage (LECTURE SEULE, aucun nom)

À jouer dans le SQL editor (service_role). Elle ne lit que `kanal`, `monat`, `status` et les statuts de la clé ; aucune colonne de personne (`geschlossen_von*`, `wiedergeoeffnet_von_name`, `notiz`, `daten`) n'est sortie.

<!-- zaehlung:anfang -->
```sql
begin transaction read only;

-- ① lignes de la table de reprise, par kanal, statut et mois
select m.kanal::text as kanal, m.monat, m.status::text as status, count(*)::int as n
  from public.monatsabschluesse m
 group by 1, 2, 3
 order by 1, 2, 3;

-- ② mois par mois (kanal baustelle) : table ↔ clé state:monatsabschluss
with k as (
  select e.key as monat, e.value ->> 'status' as k_status
    from public.app_state a,
         jsonb_each(case when a.value ~ '^\s*\{' then a.value::jsonb else '{}'::jsonb end) e
   where a.key = 'state:monatsabschluss'
     and jsonb_typeof(e.value) = 'object' and jsonb_typeof(e.value -> 'status') = 'string'
), t as (
  select m.monat, m.status::text as t_status from public.monatsabschluesse m where m.kanal = 'baustelle'
)
select coalesce(t.monat, k.monat) as monat, t.t_status, k.k_status,
       case when t.monat is null then 'mois absent de la table'
            when k.monat is null then 'mois absent de la clé'
            when (t.t_status = 'geschlossen') = (k.k_status = 'geschlossen') then 'accord'
            when t.t_status = 'geschlossen' then 'table clos-clé ouvert'
            else 'table ouvert-clé clos' end as vergleich
  from t full join k on k.monat = t.monat
 order by 1;

-- ③ l'état des interrupteurs : miroir monatsabschluss (app_config.kv_spiegel) et celui-ci (app_config.read_from)
select coalesce((select c.value ->> 'monatsabschluss' from public.app_config c where c.key = 'kv_spiegel'), '(absent)') as miroir_monatsabschluss,
       public.kv_spiegel_an('monatsabschluss') as miroir_an,
       coalesce((select c.value ->> 'lohn.monat_schluessel_zuerst' from public.app_config c where c.key = 'read_from'), '(absent)') as schluessel_zuerst;

rollback;
```
<!-- zaehlung:ende -->

Lecture :
- ① sans ligne `baustelle` / `geschlossen` → la faute b-3 n'a **aucun effet en prod** (gravité mineure) ; l'interrupteur reste utile avant toute reprise de la table.
- ② lignes `table clos-clé ouvert` → ce sont les mois rouverts que les gardes serveur tiennent encore pour clos : **EIN les rouvre** (gravité majeure). `mois absent de la clé` + table `geschlossen` → restent clos sous EIN (repli). `table ouvert-clé clos` → clos sous AUS et EIN.
- ③ `miroir_an = true` → la table suit déjà la clé à chaque écriture : la faute ne se produit pas pour les réouvertures faites depuis l'allumage.

## Allumer

```sql
update public.app_config set value = value || '{"lohn.monat_schluessel_zuerst": "ein"}'::jsonb where key = 'read_from';
```
Contrôle (service_role) : pour un mois rouvert par l'app (ligne ② `table clos-clé ouvert`), `select public.lohnmonat_geschlossen('AAAA-MM', '');` → `false`.

## Observer

- Les lignes ② `table clos-clé ouvert` : `lohnmonat_geschlossen` → `false` ; une correction Kraftstoff de ce mois (écran Lohn / Kraftstoff) passe.
- Les mois clos par la clé : 42501 « Monat … ist abgeschlossen » comme avant.
- Aucune hausse des 42501 sur `PATCH/POST app_state?key=eq.state:fuelreq` ; s'ils baissent, ce sont les refus à tort de b-3 qui disparaissent.

## Retour (immédiat)

```sql
update public.app_config set value = value - 'lohn.monat_schluessel_zuerst' where key = 'read_from';
```
`lohnmonat_schluessel_spricht` rend `false` : `lohnmonat_geschlossen` = table OU clé, comportement de la prod.

## Rollback complet (si la migration doit sortir)

1. Retour AUS (ci-dessus) — suffit en pratique.
2. Greffe inverse : `pg_get_functiondef('public.lohnmonat_geschlossen(text, text)'::regprocedure)`, retirer `/* 20261111429944 */ not public.lohnmonat_schluessel_spricht(p_monat, p_vor) and ` (une seule occurrence), `execute`.
3. `drop function public.lohnmonat_schluessel_spricht(text, text);`
4. Retirer la ligne `"20261111429944"` de `supabase/baseline/manifest-abweichungen.json` (ausstehend) si la migration n'est pas posée.

## L'autre voie : allumer le miroir monatsabschluss

`app_config.kv_spiegel.monatsabschluss = 'an'` (miroir `kvs_monatsabschluss`, trg_95) : chaque écriture de la clé recopie le statut dans `monatsabschluesse` ; une réouverture par l'app rouvre aussi la table (banc `e-spiegel-lohn`, dernier cas). Limites : n'agit qu'à la **prochaine** écriture de la clé (les écarts ② existants restent jusqu'à un réalignement `kv_spiegel_angleichen('monatsabschluss', true)`), dépend de la santé du miroir (`kv_spiegel_fehler`), et relève de la décision « miroirs » de la reprise. L'interrupteur de cette fiche ne touche aucune donnée et se retire en une ligne.
