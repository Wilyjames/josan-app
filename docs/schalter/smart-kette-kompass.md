# Interrupteur `read_from["smart.kette_kompass"] = "an"` — les étapes des Ketten deviennent des tâches du Kompass

12.11.2026 · SMART CH7 (docs/PLAN-SMART-1112.md, fenêtre F3), M2.smart-f3. Pas de migration.
Bancs : `src/lib/ketten/__tests__/kette-kompass.test.js` (13), `src/modules/smart/__tests__/lage-ketten-gerendert.test.jsx` (4).
État : **AUS partout** (aucune entrée).

> **Sans effet tant que le patch lib CH7 n'est pas posé.** Sur la branche, aucune ligne de code ne LIT
> `smart.kette_kompass` : la lecture est dans `docs/patches/smart-ch7-lib-1112.patch` (v3), que A.chef-lib
> applique. Avant ce patch, allumer ne change rien. Ne pas allumer avant que A.chef-lib l'ait posé.

## Ce que l'interrupteur change

- **AUS (par défaut, aucune entrée)** : la file des décisions, le Kompass et la Lage sont ceux d'avant, au bit près
  (banc « AUS : rien ne change »).
- **EIN** :
  - une règle neuve de la file, `kette_schritt_wartet` (dimension Kette), produit **une ligne par chaîne ouverte**,
    chez le **seul profil** que l'étape en cours attend :
    - étape pas encore faite → le profil qui a ouvert la chaîne (« Kette wartet auf dein Ja ») ;
    - étape faite dont la condition annoncée n'est pas observée → le porteur de l'étape
      (« Kette wartet auf deine Antwort »). La ligne disparaît quand sa tâche est `erledigt`/`geprueft`.
  - la Lage montre une vue **« Ketten »** : combien de chaînes courent, ce qui attend CE profil, depuis quand.
  - la source n'est lue que sur la Lage (les chaînes y sont déjà lues). Ailleurs la règle se tait ;
    magasin muet → « nicht gemessen », jamais zéro.

Profils concernés (porteurs des étapes) : Einsatzleitung, Verwaltung, Material, Unterkunft, LN-Management,
Projektmanager, Teamleiter, QM (+ Administrator pour les étapes qui lui reviennent).
Aucun droit n'est donné ni retiré : la ligne n'apparaît que chez le profil nommé par l'étape, sur la Lage
(socle commun). Aucune écriture : la règle lit, l'humain décide.

## Allumer

```sql
update public.app_config set value = value || '{"smart.kette_kompass": "an"}'::jsonb where key = 'read_from';
```

Sans deploy (le client relit `read_from` toutes les 5 minutes).

## Retour (une ligne)

```sql
update public.app_config set value = value - 'smart.kette_kompass' where key = 'read_from';
```

Aucune donnée écrite, rien à réparer.

## Compter avant d'allumer (LECTURE SEULE, pour A)

```sql
-- chaînes enregistrées et chaînes ouvertes (ni interrompues, ni toutes les étapes faites)
-- app_state.value est du TEXTE : il passe en jsonb seulement s'il est un tableau.
select jsonb_array_length(case when value ~ '^\s*\[' then value::jsonb else '[]'::jsonb end) as ketten_gesamt,
       (select count(*) from jsonb_array_elements(case when value ~ '^\s*\[' then value::jsonb else '[]'::jsonb end) k
         where k->'abgebrochen' is null or k->'abgebrochen' = 'null'::jsonb) as nicht_abgebrochen
  from public.app_state where key = 'state:ketten';
-- l'interrupteur
select coalesce((select value ->> 'smart.kette_kompass' from public.app_config where key = 'read_from'), '(absent = AUS)') as schalter;
```

Attendu après EIN : au plus une ligne « Kette wartet … » par chaîne ouverte, chez un seul profil.

## Contrôle staging

Après EIN (et le patch CH7 posé), la Lage montre « Ketten » ; ouvrir une chaîne → la prévisualisation, rien
ne démarre ; AUS → la Lage d'avant.
