# Interrupteur `read_from["smart.vorschau_kette"] = "an"` — une échéance propose sa chaîne

12.11.2026 · SMART CH8 (docs/PLAN-SMART-1112.md, fenêtre F3), M2.smart-f3. Pas de migration.
Banc : `src/lib/ketten/__tests__/erneuerung.test.js` (10). Dépend de CH7 (patch lib smart-ch7).
État : **AUS partout** (aucune entrée).

> **Interrupteur SANS EFFET tant que les patches lib ne sont pas posés.** Sur la branche, aucune ligne de code
> ne LIT `smart.vorschau_kette` (seulement un commentaire de Lage.jsx). La lecture est dans
> `docs/patches/smart-ch8-lib-1112.patch` (v2), qui s'applique après `smart-ch7-lib-1112.patch` (v3) ; A.chef-lib
> les pose. **Pas prête à allumer** avant que ces deux patches soient posés.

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

Les dossiers déjà ouverts restent (ils sont des chaînes ordinaires, interruptibles par « Kette abbrechen » dès qu'un oui est donné ; un dossier SANS oui ne part pas et ne s'interrompt pas — sous `ketten.vorbereitet_nicht_laeuft`, il ne compte plus comme « läuft »). <!-- FAUTE-A2-partiels-14, 13.11 -->

## Compter (LECTURE SEULE, pour A)

```sql
-- app_state.value est du TEXTE : il passe en jsonb seulement s'il est un tableau.
select count(*) filter (where k->>'kette' like 'erneuerung_%' or k->>'kette' = 'ersatz_schichten') as frist_ketten,
       count(*) as ketten_gesamt
  from public.app_state a, jsonb_array_elements(case when a.value ~ '^\s*\[' then a.value::jsonb else '[]'::jsonb end) k
 where a.key = 'state:ketten';
select coalesce((select value ->> 'smart.vorschau_kette' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```

## Contrôle staging

Après EIN (et les patches CH7 + CH8 posés), la Lage montre « Fristen, die eine Kette brauchen » ; un clic ouvre la
prévisualisation, rien ne démarre ; AUS → la Lage d'avant.
