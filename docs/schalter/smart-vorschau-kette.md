# Interrupteur `read_from["smart.vorschau_kette"] = "an"` — une échéance propose sa chaîne

12.11.2026 · SMART CH8 (docs/PLAN-SMART-1112.md, fenêtre F3), M2.smart-f3. Pas de migration.
Banc : `src/lib/ketten/__tests__/erneuerung.test.js` (10). Dépend de CH7 (patch lib smart-ch7).
État : **AUS partout** (aucune entrée).

## Ce que l'interrupteur change

- **AUS (par défaut)** : la Lage d'avant, au bit près (pas de clé `fristKetten`, pas de bloc).
- **EIN** : la Lage montre « Fristen, die eine Kette brauchen ». Chaque échéance que la file connaît déjà
  (`nachweisLaeuftAb`, `fahrzeugTuevLaeuftAb`, `fuehrerscheinLaeuftAb`, `materialRueckgabeUeberfaellig`),
  dans les 30 jours (dépassée comprise), propose :
  - une chaîne de renouvellement : `erneuerung_nachweis` (Verwaltung), `erneuerung_tuev` et
    `erneuerung_fuehrerschein` (Fuhrpark), `erneuerung_material` (Material) ;
  - et, quand des Schichten sont touchées, `ersatz_schichten` (Einsatzleitung).
  Chaque proposition montre ses étapes. **Rien ne démarre** : un clic ouvre la prévisualisation, « Kette
  vorbereiten » ouvre le dossier (idempotent), et chaque étape attend son oui (`ohne_freigabe` sinon).

## Droits — rien n'est ajouté ni retiré

Ouvrir une chaîne = écrire `kette` (roles.js : Administrator, Geschäftsführung, Einsatzleitung, Teamleiter).
Ces profils voient toutes les propositions et peuvent les ouvrir. Verwaltung, Fuhrpark et Material voient
les leurs **en lecture**, avec la phrase « Die Kette öffnet die Einsatzleitung, der Teamleiter oder die
Geschäftsführung. ». Leur donner le droit d'ouvrir serait une décision (PATCH roles.js pour A.chef-uniques).

## Allumer

```sql
update public.app_config set value = value || '{"smart.vorschau_kette": "an"}'::jsonb where key = 'read_from';
```

## Retour (une ligne)

```sql
update public.app_config set value = value - 'smart.vorschau_kette' where key = 'read_from';
```

Les dossiers déjà ouverts restent (ils sont des chaînes ordinaires, interruptibles par « Kette abbrechen »).

## Compter (LECTURE SEULE, pour A)

```sql
select count(*) filter (where k->>'kette' like 'erneuerung_%' or k->>'kette' = 'ersatz_schichten') as frist_ketten,
       count(*) as ketten_gesamt
  from public.app_state, jsonb_array_elements(value) k where key = 'state:ketten';
select value->'smart.vorschau_kette' from public.app_config where key = 'read_from';
```
