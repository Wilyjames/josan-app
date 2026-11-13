# Interrupteur `read_from["lohn.abzug_vorschuss_monat"]` — retenue Vorschuss sur mois de paie clos, refusée aussi par le serveur

M2 · zéro Lohn serveur, 12.11.2026. Faute a-1 (MAJEURE).
Migration `supabase/migrations/20261111429940_vorschuss_abzug_monat_garde.sql`.
Bancs : `src/__tests__/m2-zero-lohn-srv/a2-vorschuss-monat-ein-pglite.test.js` (EIN, corrigé, témoins, rejeu, retour AUS) ;
`src/__tests__/m2-zero-lohn-srv/a-abzuege-und-rejeu-mois-clos-pglite.test.js` (constat AUS ; `LOHN_SRV_SOLL=1 LOHN_SRV_EIN=1` : a-1 vert).

## Ce que fait l'interrupteur

Lieu : `public.app_config`, `key = 'read_from'`, entrée `"lohn.abzug_vorschuss_monat"`.
Serveur : greffe `/* 20261111429940 */` dans `app_state_vorschuss_garde` (trigger existant `trg_17_app_state_vorschuss`, aucun trigger ajouté), qui appelle `vorschuss_abzug_monat_pruefen` **avant** le passe-droit de `antraege.vorschuss_entscheiden`.

| Valeur | Écriture de `state:sonstige_antraege` (et `demo:`) |
|---|---|
| absente / toute valeur autre que `"ein"` (**défaut : AUS**) | comme la prod : le serveur ne juge pas le mois (seul le client refuse, `antraege/repository.js:847, :1187, :1686`). |
| `"ein"` | 42501 « Monat AAAA-MM ist abgeschlossen — zuerst den Monat wieder öffnen » (errcode et texte de la garde Kraftstoff) dès qu'une retenue Vorschuss d'un mois clos apparaît, change de montant, part vers un autre mois, arrive depuis un autre mois, ou disparaît. |

« Retenue » = ce que la paie lit (`LohnBereich.jsx:1513-1517`) : Antrag `typ = vorschuss`, hors corbeille ; `abzuege[]` s'il est non vide, sinon, au statut `abgezogen`, `{abzugMonat, abzugBetrag ?? betrag}`. Le serveur compare, par Antrag (id) et par mois, la **somme** retenue avant / après.
Mois clos = `lohnmonat_geschlossen` (comme `lohndroits_lohnabzug_monat_garde`) : `state:monatsabschluss[mois].status = geschlossen` ou la ligne `monatsabschluesse` (kanal baustelle) ; le monde `demo:` juge par `demo:state:monatsabschluss`.
Non jugés : `service_role`, sessions sans claims (migrations) ; les champs bruts `abzugMonat`/`abzugBetrag` quand `abzuege` porte les coupes (le client les réécrit à chaque coupe) ; un changement de statut sans changement de somme (décider : trg_17 en juge comme avant).

## Qui perd quoi (droits de prod, `supabase/baseline/rollenrechte-produktion.json`, stand 2026-11-03)

- **Lohn, Geschäftsführung, Administrator** (`antraege.vorschuss_entscheiden`) : perdent, par REST et par la file hors ligne (update avec version, upsert), l'ajout / la modification / le déplacement / le retrait d'une retenue Vorschuss sur un mois clos. L'app le refuse déjà : aucun geste de l'écran ne se perd. Pour corriger : rouvrir le mois (module Abschluss), corriger, refermer.
- **Mitarbeiter** : là où ses gardes propres le laissaient encore faire, ne peut plus mettre à la corbeille ni retirer de la liste un Vorschuss dont une retenue tombe sur un mois clos (`20261107152800` ne protège que le Vorschuss `genehmigt`). Aucun geste de l'app MA ne le fait.
- **Teamleiter, Einsatzleiter, Verwaltung** : ne lisent pas la clé (0 ligne) — rien ne change.
- Tous : rien ne change sur les mois ouverts, ni sur les retenues Kraftstoff (`state:fuelreq`, garde propre), ni sur la table `public.sonstige_antraege` (faute a-2, hors de ce lot).

## Avant d'allumer (LECTURE SEULE)

Retenues Vorschuss déjà posées sur des mois clos (ce que la garde gèlera) :

```sql
with s as (
  select key, value::jsonb as v from public.app_state
   where key in ('state:sonstige_antraege', 'demo:state:sonstige_antraege') and value ~ '^\s*\{'
)
select s.key, r.monat,
       public.lohnmonat_geschlossen(r.monat, case when s.key like 'demo:%' then 'demo:' else '' end) as clos,
       count(*) as antraege, sum(r.summe) as summe
  from s, public.vorschuss_abzug_summen(s.v -> 'antraege') r
 group by 1, 2, 3
 order by 1, 2;
```
(`vorschuss_abzug_summen` n'est exécutable qu'en `service_role` / SQL editor ; elle ne lit que la liste passée.) Les lignes `clos = true` ne pourront plus bouger tant que leur mois reste clos.

## Allumer

```sql
update public.app_config set value = value || '{"lohn.abzug_vorschuss_monat": "ein"}'::jsonb where key = 'read_from';
```
Contrôle : `select public.lohn_abzug_vorschuss_monat_an();` (service_role) → `true`.

## Observer

- Une coupe Vorschuss sur un mois **ouvert** (écran Lohn → Vorschuss abziehen) passe comme avant.
- Erreurs 42501 « Monat … ist abgeschlossen » sur `PATCH/POST app_state?key=eq.state:sonstige_antraege` dans les journaux PostgREST : chacune est une écriture qui aurait changé une paie close (file hors ligne qui rejoue une coupe faite avant la clôture, outil externe). Une salve venant d'un poste précis = sa file hors ligne : vider la file sur ce poste après avoir vérifié que la coupe doit aller sur le mois suivant.

## Retour (immédiat)

```sql
update public.app_config set value = value - 'lohn.abzug_vorschuss_monat' where key = 'read_from';
```
La garde rend la main à sa première ligne : comportement de la prod.

## Rollback complet (si la migration doit sortir)

1. Retour AUS (ci-dessus) — suffit en pratique.
2. Greffe inverse : `pg_get_functiondef('public.app_state_vorschuss_garde()'::regprocedure)`, retirer la ligne marquée `/* 20261111429940 */` (une seule), `execute`.
3. `drop function public.vorschuss_abzug_monat_pruefen(text, text, text), public.vorschuss_abzug_summen(jsonb), public.lohn_abzug_vorschuss_monat_an();`
4. Retirer la ligne `"20261111429940"` de `supabase/baseline/manifest-abweichungen.json` (ausstehend) si la migration n'est pas posée.
