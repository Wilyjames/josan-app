# Interrupteur `read_from["plan.sperre_serveur"] = "ein"` (M2, zéro Plansperre serveur)

12.11.2026. Migration `20261111429900_m2_plansperre_serveur.sql` (branche `m2/zero-plansperre-srv-1111`, qui porte aussi n473 `20261111429860`).
Banc : `src/__tests__/zero-plansperre-1111/plansperre-serveur-pglite.test.js` (17 tests ; `PSP_PROD=1` = prod nue : 8 rouges).
Suite : `20261111429950` (chemins directs, même interrupteur) — section « Chemins couverts / restants ».
Constat : `docs/AUDIT-1111/plan.md:52` et `:84` (NON COUVERT serveur).
État : **AUS partout** (aucune entrée). La migration posée seule ne change rien (banc « AUS = la prod mot pour mot »).

## Ce que l'interrupteur change (EIN)
1. **`plan_woche_schreiben` refuse l'AJOUT d'un homme gesperrt.** Greffe dans `plan_woche_schreiben_kern`, avant la première
   écriture d'un Kasten : chaque ligne d'un Kasten que le client écrit, d'un jour ≥ aujourd'hui (Berlin), dont la personne
   (abgerechnet si nommé, sinon gemeldet — comme `personDerZelle`) n'était **pas déjà** sur cette Schicht avec la même fonction
   et la même Zweitfunktion, est jugée par `plan_sperre_ma_gesperrt` (= `ma_voraussetzung_offen` + `ma_gesperrte_funktionen`,
   comparaisons par `funktions_code`, donc n473 compris). Une ligne refusée → **rien n'est écrit**, réponse
   `{ ok: false, code: "nicht_planbar", meldung, kaesten, zeilen: [{kasten, tag, zeile, funktion}], woche, gelesen }`
   (même forme que `kasten_geaendert` / `spalten_recht`). Aucun nom dans la réponse.
   Message : « Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) — nicht planbar als <Funktion>. Die Woche wurde nicht übernommen. »
2. **« sperrt auch wenn fehlt » dans le verdict planbar** (greffes de `ma_voraussetzung_offen` et `ma_gesperrte_funktionen`) :
   un type non Pflicht, catégorie ni vide ni « medizinisch » (`serverTyp` du client), dont `daten.fehltSperrtFuerFunktionen`
   nomme une fonction de l'homme (nommée aussi dans `voraussetzung_fuer_funktionen`, comme `strengFuer`) ferme **cette**
   fonction même sans exemplaire. Lu **seulement si `plansperre.je_funktion` = `ein` aussi** : le client ne lit la liste
   qu'alors, et le serveur ne doit jamais fermer ce que la porte du client laisse passer.

Passent toujours : une affectation déjà présente et inchangée (réécrire une semaine existante ne casse pas), un homme planbar,
une fonction non fermée (homme fermé comme SI, planifié comme Helfer), un jour passé (le client juge à la date de la Schicht).
Le serveur reste plus clément que le client, jamais plus sévère (il juge à aujourd'hui, sur les fonctions inscrites ; absences,
Schulungen, Verfügbarkeit restent au client).

## Qui perd quoi (droits de prod, `rollenrechte-produktion.json`)
Les rôles qui écrivent la semaine (`plan.write` : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter, kraftstoff,
fuhrpark, materialwirtschaft, ln_manager) perdent **un seul geste** : ajouter par la RPC une personne que la porte du client
refuse déjà (client ancien, rejeu hors ligne d'une saisie faite avant la Sperre, appel direct). Aucun droit de table ne change.
Avec `plansperre.je_funktion` EIN et une case réglée « sperrt auch wenn fehlt » : les hommes de cette fonction sans la pièce
deviennent `planbar = false` à la prochaine écriture d'une de leurs pièces (trg_60_planbar ; Glocke + Todo « Voraussetzungs-Dokument
erneuern » comme toute Sperre), exactement ceux que l'écran « PLANSPERRE — JE FUNKTION » nomme déjà.

## Avant d'allumer : compter (lecture seule)
Affectations des semaines à venir qui seraient refusées si on les **ajoutait** aujourd'hui (hommes gesperrt déjà planifiés).
Elles ne sont pas refusées tant qu'elles restent inchangées ; elles le seront si on les déplace ou change leur fonction.
Sans nom. Verdict sans « sperrt auch wenn fehlt » (qui n'agit qu'avec `plansperre.je_funktion` EIN et une case réglée).

```sql
-- ZAEHLUNG plan.sperre_serveur (lecture seule)
with z as (
  select w.tag as woche, s.datum, z.funktion, z.zweitfunktion,
         case when nullif(btrim(coalesce(z.abgerechnet_name, '')), '') is not null
              then z.abgerechnet_mitarbeiter_id else z.gemeldet_mitarbeiter_id end as ma
    from public.schicht_zeilen z
    join public.schichten s on s.id = z.schicht_id
    join public.plan_wochen w on w.id = s.woche_id
   where s.datum >= (now() at time zone 'Europe/Berlin')::date
), v as (
  select z.*, public.ma_gesperrte_funktionen(z.ma) as g
    from z
   where z.ma is not null and public.ma_voraussetzung_offen(z.ma)
)
select woche, min(datum) as ab, count(*)::int as zeilen, count(distinct ma)::int as personen
  from v
 where cardinality(g) = 0
    or (coalesce(public.funktions_code(funktion), '') = '' and coalesce(public.funktions_code(zweitfunktion), '') = '')
    or exists (select 1 from unnest(g) x
                where public.funktions_code(x) in (public.funktions_code(funktion), public.funktions_code(zweitfunktion)))
 group by woche
 order by min(datum);
```
Usage de « sperrt auch wenn fehlt » aujourd'hui : `select count(*) from public.dokument_typen where aktiv and jsonb_array_length(public.als_array(daten -> 'fehltSperrtFuerFunktionen')) > 0;`
(0 → le comptage ci-dessus est complet).

## Allumer
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"plan.sperre_serveur": "ein"}'::jsonb where key = 'read_from';
select public.plan_sperre_serveur_ein();   -- attendu : true
```
Ordre : migration staging → interrupteur staging → banc + essai d'un planificateur → migration prod → comptage → interrupteur prod.
Le client (`src/data/repositories/planung.js:490` `PLAN_TABELLEN_REFUS`) ne connaît pas encore `nicht_planbar` : sans lui, le
refus s'affiche « plan_woche_schreiben: nicht_planbar ». À livrer côté client avant d'allumer en prod.

## Retour
```sql
update public.app_config set value = value - 'plan.sperre_serveur' where key = 'read_from';
select public.plan_sperre_serveur_ein();   -- attendu : false
```
Immédiat, sans deploy (vaut aussi pour 429950 : le trigger `trg_01_plan_sperre` et les greffes ne font rien sous AUS). `mitarbeiter.planbar` posé sous EIN se réaligne à la prochaine écriture de pièce (aucun recalcul).

## Chemins couverts / restants (20261111429950, même interrupteur)
Migration `20261111429950_m2_plansperre_reste.sql` (branche `m2/zero-plansperre-reste-1111`). Banc :
`src/__tests__/zero-plansperre-1111/plansperre-reste-pglite.test.js` (28 tests ; `PSR_PROD=1` = sans la migration : 8 rouges).
Mesure (toutes migrations, droits de prod, `planung = tables` et `schreib_zeile.plan_week = ein` comme en prod) — la même
avec l'interrupteur AUS et EIN tant que 429950 n'est pas posée :

| Chemin | Rôle | AUS | EIN (429900 seule) | EIN (429950) |
|---|---|---|---|---|
| RPC `plan_woche_schreiben` / `_zeile` (noyau) | plan.write | planifie | refusé | refusé |
| REST insert / update `schicht_zeilen` (id, nom seul, abgerechnet) | plan.anlegen (administrator, geschaeftsfuehrung, teamleiter, einsatzleiter) | planifie | **planifie** | refusé `42501 nicht_planbar` |
| REST insert / update `schicht_zeilen` | plan.write seul (kraftstoff, fuhrpark, materialwirtschaft, ln_manager) | refusé (audit_g6) | refusé | refusé (même message) |
| REST insert / update (personne, Schicht) `zuweisungen` | plan.anlegen | planifie | **planifie** | refusé `42501 nicht_planbar` |
| REST update `zuweisungen` (personne) | plan.write seul / Mitarbeiter (soi-même, autre Schicht) | refusé (plan_spalten_rechte) | refusé | refusé (même message) |
| KV `plan:week:<tag>` d'une semaine ABSENTE des tables | plan.write | écrit (lue par les écrans Mitarbeiter) | **écrit** | refusé `42501 nicht_planbar` |
| KV `plan:week:<tag>` d'une semaine PRÉSENTE dans les tables | plan.write | remplacée par les tables (plan_week_kopie_wache) | idem | idem |
| `uebernahme_plan_woche` / `uebernahme_planung_schichten`, `backfill_zuweisungen_ersetzen`, `audit_g6_planzeilen_ma_nachziehen` | service_role | planifie | planifie | **exemptés** (planifie) |

Mécanisme (EIN) :
- `schicht_zeilen` : greffe de `audit_g6_plan_tabellen_wache` (la garde des écritures DIRECTES : `josan.intern` absent,
  `current_user` authenticated ; elle garde aussi d'autres tables du plan, la greffe ne vaut que pour `schicht_zeilen`) →
  `plan_sperre_zeile_pruefen` : gemeldet ET abgerechnet (id, sinon `plan_zeile_ma_aufloesen(kv_id, nom)`).
- `zuweisungen` : **trigger neuf `trg_01_plan_sperre`** (BEFORE INSERT OR UPDATE, `plan_sperre_zuweisung_wache`, INVOKER,
  écritures directes seulement). Trigger plutôt que greffe : les gardes existantes de la table sont SECURITY DEFINER et ne
  voient pas le rôle de l'appelant. Ce n'est pas un trigger de `public.app_state` (c-eventlog ⑤ inchangé).
- `plan:week:*` : greffe de `plan_week_kopie_pruefen` : une semaine absente des tables écrite au KV seul est jugée par
  `plan_sperre_pruefen` comme une écriture neuve. Le client en prod (`tables`) n'écrit la copie qu'APRÈS les tables
  (`kvKopie`, `planung.js:864`) ou plus du tout (`schreib_zeile.plan_week`, copie serveur) : il n'est pas touché.
- Règle partout : AJOUT seulement (personne absente de la ligne d'avant et de la Schicht avec la même fonction / Zweitfunktion),
  jour ≥ aujourd'hui (Berlin), fonction fermée (`plan_sperre_ma_gesperrt`). Ne sont jugés que ceux qui planifient
  (plan.anlegen / plan.write) ou la personne elle-même : les autres gardent le refus de la RLS (pas d'oracle).
- Exemptés : les rattrapages service_role RECOPIENT une donnée déjà écrite (semaine KV → tables, KV → zuweisungen par la
  fonction edge `backfill`, id d'une personne déjà nommée dans la ligne). Sous EIN, aucune semaine KV neuve ne peut plus
  porter un ajout gesperrt (greffe ci-dessus) ; une semaine orpheline écrite AVANT l'allumage serait recopiée telle quelle :
  ne lancer une reprise qu'après le comptage ci-dessous.

Qui perd quoi (en plus de 429900) : administrator, geschaeftsfuehrung, teamleiter, einsatzleiter perdent l'ajout DIRECT
(REST, hors RPC) d'un homme gesperrt dans `schicht_zeilen` / `zuweisungen` ; tout rôle plan.write perd l'écriture au KV
d'une semaine absente des tables qui ajoute un gesperrt. Aucun écrivain de l'application ne fait ces gestes.

Compter les semaines KV orphelines (lecture seule) : `select count(*) from public.app_state a where a.key like 'plan:week:%'
and not exists (select 1 from public.plan_wochen w where w.tag = substring(a.key from 11) and w.deleted_at is null);`

Restent : le mode `planung = kv`/`dual` (le KV y est la source : la greffe ne joue qu'en `tables`) ; le déplacement d'une
Schicht entière (`schichten.datum`) qui emmène ses personnes ; un client forcé en `kv` par `localStorage['v2:read_from']`
(`planung.js:97` et `:158`) voit son écriture refusée (côté client).

## Limites connues
- Le serveur juge à aujourd'hui : une pièce qui expire entre aujourd'hui et la Schicht n'est pas vue (le client la voit).
- Une ligne dont la fonction n'est pas inscrite chez l'homme n'est fermée que par un Pflicht sans fonction inscrite.
- `mitarbeiter.planbar` n'est pas recalculé au basculement (comme n473).
