# Runbook · Schalter `smart.erfahrung_verbunden` (PLAN SMART 12.11 · CH10 — l'Erfahrung reliée partout)

Client : `src/modules/erfahrung/verbundenLehren.js` (`erfahrungVerbundenAn`, lu par `readFromKarte`).
Banc module : `src/modules/erfahrung/__tests__/erfahrung-verbunden.test.js`.
PATCHS pour A.chef-lib : `docs/smart-f4/PATCH-CH10-lib.diff` (+ banc `PATCH-CH10-banc.test.js.txt`) ;
`docs/smart-f4/PATCH-CH10-akte.diff` + `PATCH-CH10-garde-s6.diff` (+ banc `PATCH-CH10-akte-banc.test.js.txt`) : le garde
`s6-kette-erfahrung` (src/lib) n'autorise l'Akte qu'à `lehrenRepository` ; l'étendre est sa décision.
Aucune migration. Aucun droit ouvert ni retiré.

- AUS (défaut, aucune entrée) : rien ne change.
  · le volet Verbunden d'une Baustelle / d'un LN juge les leçons sous `{ kunde: null }` (comme hier) ;
  · la fin de chantier garde ses cinq étapes (contexte d'hier, octet pour octet) ;
  · l'Akte n'a pas de section « Erfahrung ».
- EIN :
  · Verbunden (Baustelle, LN) : les leçons du CLIENT du chantier (lu dans le plan) « gelten hier » ; celles d'un autre
    client sortent (patch lib) ;
  · fin de chantier (Akte › Abschluss vorbereiten) : une étape « Lektion der Baustelle beachten » par domaine dont
    une leçon du client porte une action (LN → LN-Management, Unterkunft, Material) ; une tâche réversible, rien d'autre ;
  · Akte : section « Erfahrung » (LN, Unterkunft, Material) sous le client du chantier ; le geste d'écrire ne se
    montre qu'aux profils qui ont le domaine `erfahrung` (Admin, GF, Teamleiter par défaut).
- Bande de planification : la leçon du chantier y était déjà (lektionenFuerLage) ; le banc le garde.

Comptage EN LECTURE SEULE (pour A) :

```sql
-- l'état du schalter (null = AUS)
select value->>'smart.erfahrung_verbunden' as smart_erfahrung_verbunden from public.app_config where key = 'read_from';
```

```sql
-- EIN (geste du propriétaire, par A)
update public.app_config set value = value || '{"smart.erfahrung_verbunden": "ein"}'::jsonb where key = 'read_from';
-- ROLLBACK (AUS) en une ligne
update public.app_config set value = value - 'smart.erfahrung_verbunden' where key = 'read_from';
```
Le client relit `read_from` toutes les cinq minutes. Une chaîne de fin ouverte sous EIN garde ses étapes de leçon
après un retour à AUS (elles sont dans SON contexte) ; elle se termine normalement.
