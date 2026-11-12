# Interrupteur `josan.vorwarnen` — Josan prévient avant qu'on demande

État 12.11.2026 · M2.josan-f5 · PLAN-SMART-1112 §5 JA7. Aucune migration. **Défaut : AUS** (clé absente).

## Clé

`app_config.read_from["josan.vorwarnen"]`, lue par la carte `JosanVorwarnung.jsx` elle-même (`josanSchalterAn`).

- **AUS** : la carte rend `null` sans rien calculer ; la Lage est au bit près celle d'avant.
- **EIN** (`'ein'`) : en tête de la Lage, la carte « Josan warnt vor » donne UNE phrase par fait, chez le profil qui
  doit agir (`VORWARN_ZIEL`, `src/modules/assistent/vorwarnen.js`), chacune avec « Warum? » (fonction lue, heure,
  filtre) et « Öffnen » :
  - ArbZG (`arbzgMap`, la semaine affichée) : une phrase par PERSONNE en infraction → Einsatzleitung, Teamleiter, GF ;
  - `auditKennzahlen` « Rückgaben, Pflichten und Kontrollen in Verzug » (compte > 0) → QM, GF, Verwaltung ;
  - `anomalien()` : un point hors série → Statistiker, Lohn, GF ;
  - `wachenPruefen()` : une veille réalisée → le profil qui l'a posée.
  Rien à dire : pas de carte.

Lecture seule : rien n'est écrit, aucun droit ne change.

## Branchement (PATCH A.chef-uniques)

`docs/patches/josan-ja7/A.chef-uniques-App.patch` : 2 remplacements, numérotation inchangée — l'import à la ligne 115,
et `<JosanVorwarnung drole week jetzt onGehZu/>` devant `<LageSchirm` (ligne 5683). Cumulable avec le patch JA4.
Ce que l'hôte passe aujourd'hui : la semaine (ArbZG). Les sources des Kennzahlen, la série des anomalies et les
veilles se branchent quand l'hôte les lit (la carte les accepte déjà ; sans elles : aucune phrase, jamais « zéro »).
La bande (CH1, `bandSieben.js`, fenêtre F1) peut reprendre `vorwarnungen()` : même format de phrase sans nombre.

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select value ->> 'josan.vorwarnen' as schalter from public.app_config where key = 'read_from';
rollback;
```

## Allumer / éteindre

```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.vorwarnen":"ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'josan.vorwarnen' where key = 'read_from';
```

## Banc

`src/modules/smart/__tests__/josan-vorwarnen.test.js` — 15 profils : chaque anomalie du banc donne exactement une
phrase chez le bon profil, aucune ailleurs ; « Woher? » sur chacune ; `auditKennzahlen` importé par `vorwarnen.js`
(0 importeur avant) et rendu par la carte ; AUS = rien sur les 15 profils ; le Mitarbeiter (16e profil) ne reçoit rien. Rouge avant 15 (assertions), vert 28/28.
