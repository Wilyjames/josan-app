# Interrupteur `josan.vorwarnen` — les Vorwarnungen chez le profil qui doit agir

État 12.11.2026 · M2.reste-partiel (JA7 repris à josan-f5) · PLAN-SMART-1112 §5 JA7. Aucune migration. **Défaut : AUS** (clé absente).

## Clé

`app_config.read_from["josan.vorwarnen"]`, lue par `josanSchalterAn` (`src/modules/assistent/josanSchalter.js`, le même fichier que JA4/JA6, à l'octet près).

- **AUS** : `vorwarnenFuer` rend `null` ; la Lage n'a pas de carte « Vorwarnungen » (rendu au bit près celui d'avant,
  mesuré sur les 15 profils de bureau) ; `bandMitVorwarnen` rend la bande TELLE QUELLE (même référence).
- **EIN** (`'ein'`) : `src/modules/smart/vorwarnen.js` fait des phrases à la forme de la bande (`fremderSatz`) à partir de
  ce que l'hôte a mesuré : anomalies d'une série (`anomalien`), veilles arrivées (`wachenPruefen`), `auditKennzahlen`,
  écarts ArbZG d'un jour (`arbzgPruefung`). Chaque phrase dit sa source sous « Warum? » (« Woher? … »).
  La Lage la montre dans la carte `lage.vorwarnen` ; la bande de l'écran visé la reçoit (max 3, sans doublon).

## Qui reçoit quoi (`VORWARN_ZIEL`)

| Fait | Profil(s) | Écran du geste |
|---|---|---|
| anomalie des heures | Teamleiter, Einsatzleitung | monat |
| anomalie des écarts (Abweichungen) | QM | abweichungen |
| anomalie d'une autre série | Statistiker | monat |
| Kennzahl « Rückstände » (retards) | Verwaltung | dokumente |
| Kennzahl « Wirksamkeit » (correction non efficace) | QM | qmcockpit |
| Kennzahl « Vorlauf » (risque vu après son échéance) | GF (chefin) | gfcockpit |
| écart ArbZG d'un jour (hinweis/verweigert) | Einsatzleitung, Lohn | plan / lohnmonat |
| veille arrivée | le profil de la veille, sinon GF | — |

Le Mitarbeiter et les autres profils ne reçoivent rien.

## Ce qui est branché aujourd'hui (et ce qui ne l'est pas)

Le PATCH `docs/patches/josan-ja7/A.chef-uniques-App.patch` (pour A.chef-uniques) passe à la Lage et à la bande la seule
source que la coque lit déjà : la série des heures par semaine (`vorwarnReihen(data.weeks)`, la même lecture que
`anomalieFrage`). Les Kennzahlen, les veilles et l'ArbZG sont prêts dans le module et mesurés au banc ; leur lecture
dans la coque viendra avec leurs magasins (sans source, aucune phrase : jamais « rien à signaler » inventé).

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

`src/modules/smart/__tests__/josan-vorwarnen.test.js` — 16 profils (15 + Mitarbeiter), AUS et EIN, rendu statique
(aucun navigateur). Rouge avant 9/9 (assertion « vorwarnen.js manque »), vert après 9/9.
